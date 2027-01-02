// Aussehen der Gegner, Angriffswarnungen (Telegraphs), feindliche Geschosse und Effekte.
// Formen werden über def.visual gesteuert (shape, Farben, Waffe, Kopfbedeckung, Extras).
// Lokale Koordinaten: +x = Blickrichtung.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const OUTLINE = 'rgba(0, 0, 0, 0.6)';
  // Verwirrung (Mondbann, 0.5 C Teil 2): Mondlicht-Lavendel – Farbe der Spielerseite, klar getrennt von Gefahr und Betäubung (gelb)
  const CONFUSE_COLOR = '#c9d4ff';
  const CONFUSE_FILL = '#eef2ff';
  const CONFUSE_EDGE = 'rgba(11, 12, 16, 0.85)';

  // Detailstufe (drawDetail, nur Titelbildschirm): Zeichenhilfen aus equipmentLook.js; im Spiel immer null
  let pen = null;

  // Gemeinsame Zeichenhilfen (js/entities/drawKit.js, vorher geladen)
  const kit = G.drawKit;
  const kitCircle = kit.circle;
  // Ringe beim Treffer-Aufblitzen je Bild (Budget je Effektqualität, artStyle.feel.flashRings); enemySystem.render setzt es
  let flashRings = 0;
  function beginFrame(rings) {
    flashRings = rings;
  }
  // Schein unter Gegnern (theme.enemyLight { color, alpha, size }, 0.7 Nachbesserung Schattenreich): weicher, vorgebackener Lichtfleck
  // statt Bodenschatten, damit dunkle Gegner sich vom dunklen Boden abheben. Kein Ring, kein Rot – nie wie eine Warnung.
  let groundLight = null;
  function setGroundLight(cfg) {
    groundLight = cfg || null;
  }
  // "#rrggbb" → "rgba(r, g, b, a)": seit 0.5 in drawKit.rgba (Cache ohne Schlüssel-String), alter Name bleibt Alias
  const hexAlpha = kit.rgba;

  function circle(ctx, x, y, r, fill, stroke, lw) {
    if (pen) return pen.circle(ctx, x, y, r, fill, stroke === OUTLINE ? null : stroke, lw);
    kitCircle(ctx, x, y, r, fill, stroke, lw);
  }

  function line(ctx, x1, y1, x2, y2, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    if (pen) pen.edge(ctx);
    else ctx.stroke();
  }

  // Fläche füllen; in der Detailstufe mit Umriss und Schattierung
  function solid(ctx, fill, x, y, size) {
    pen.contour(ctx, 2.2);
    ctx.fillStyle = pen.tone(ctx, fill, x, y, size);
    ctx.fill();
  }

  function eyes(ctx, x, spread, size, color) {
    circle(ctx, x, -spread, size, color);
    circle(ctx, x, spread, size, color);
  }

  // ---------- Formen ----------

  // Formen in Ebenen (0.5 C Teil 3b, Leistung): motion = Bewegung der ganzen Form (Wackeln, Drehen), under/over = bewegte Teile
  // (live), body = unveränderlicher Teil (im Spiel als Formen-Bild, siehe „Formen-Bilder“ unten). Reihenfolge wie vorher;
  // wo ein fester Teil hinter einen bewegten gerückt ist, überlappen sie sich nicht. Live-Teile ohne neue Objekte je Bild.
  const L_BLOB = {
    motion(ctx, r, t) {
      const s = Math.sin(t * 6) * 0.08;
      ctx.scale(1 + s, 1 - s);
    },
    body(ctx, r, v) {
      circle(ctx, 0, 0, r, v.body, v.accent, 2.5);
      circle(ctx, -r * 0.3, -r * 0.35, r * 0.28, 'rgba(255, 255, 255, 0.35)');
      eyes(ctx, r * 0.35, r * 0.3, r * 0.14, v.eyes);
    },
  };
  function drawBlob(ctx, r, t, v) {
    layered(ctx, L_BLOB, r, t, v, false);
  }

  // Waffe komplett (Detailstufe); im Spiel getrennt in festen Teil (Formen-Bild) und bewegten Teil (live, drawWeaponLive)
  function drawWeapon(ctx, r, v, t) {
    drawWeaponStatic(ctx, r, v);
    drawWeaponLive(ctx, r, v, t);
  }

  // Bewegte Teile der Waffe: Leuchten des Stabs, Blitz des Sturmstabs (liegen außerhalb des Körpers → dürfen nach ihm kommen)
  function drawWeaponLive(ctx, r, v, t) {
    const hy = r * 0.8;
    if (v.weapon === 'staff') {
      const glow = 4 + Math.sin(t * 5) * 1.2;
      circle(ctx, r + 15, hy, glow + 4, hexAlpha(v.accent || '#ffffff', 0.3));
      circle(ctx, r + 15, hy, glow, v.accent || '#ffffff');
    } else if (v.weapon === 'stormStaff') {
      ctx.lineCap = 'round';
      ctx.beginPath();
      zap(ctx, r * 1.6, r * 0.69, r * 2.05, r * (0.35 + 0.3 * Math.sin(t * 9)), r * 0.16, t);
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }
  }

  function drawWeaponStatic(ctx, r, v) {
    const hy = r * 0.8; // rechte Hand
    ctx.lineCap = 'round';
    switch (v.weapon) {
      case 'sword':
        line(ctx, r * 0.3, hy, r + 18, hy - 4, '#d9dee4', 3);
        line(ctx, r * 0.3, hy - 5, r * 0.3, hy + 5, '#8a6a2a', 3);
        break;
      case 'dagger':
        line(ctx, r * 0.4, hy, r + 8, hy, '#cfd6dc', 2.5);
        break;
      case 'axe':
        line(ctx, r * 0.1, hy, r + 16, hy, '#6b4a24', 3);
        ctx.fillStyle = '#b8c0c8';
        ctx.beginPath();
        ctx.moveTo(r + 10, hy);
        ctx.lineTo(r + 18, hy - 9);
        ctx.lineTo(r + 22, hy + 6);
        ctx.closePath();
        ctx.fill();
        break;
      case 'club':
        line(ctx, r * 0.1, hy, r + 22, hy, '#7a5530', 6);
        circle(ctx, r + 24, hy, 8, '#8a6238', OUTLINE, 2);
        break;
      case 'bow':
        ctx.strokeStyle = '#8b5a2b';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(r - 2, 0, r * 0.95, -1.1, 1.1);
        ctx.stroke();
        line(ctx, r - 2 + r * 0.95 * Math.cos(1.1), -r * 0.95 * Math.sin(1.1), r - 2 + r * 0.95 * Math.cos(1.1), r * 0.95 * Math.sin(1.1), '#eee', 1);
        break;
      case 'staff': // Leuchten: drawWeaponLive
        line(ctx, -r * 0.3, hy, r + 14, hy, '#5a3a1e', 3);
        break;
      case 'stormStaff': // Stab mit Blitzspitze; Blitz: drawWeaponLive
        line(ctx, r * 0.1, r * 0.95, r * 1.55, r * 0.7, '#6b5138', r * 0.17);
        circle(ctx, r * 1.6, r * 0.69, r * 0.34, hexAlpha(v.accent, 0.35));
        circle(ctx, r * 1.6, r * 0.69, r * 0.17, '#fffbe6');
        break;
      case 'spear': // Himmelskrieger (T3 Teil 3): langer Speer, dünne Goldspitze (Gold nur als Linie)
        line(ctx, -r * 0.4, hy, r + 22, hy, '#4a3a2a', 2.5);
        line(ctx, r + 14, hy, r + 26, hy, v.accent, 1.5);
        break;
      case 'claws':
        for (const side of [-1, 1]) {
          for (let k = -1; k <= 1; k++) line(ctx, r * 0.5, side * r * 0.8 + k * 3, r + 7, side * r * 0.8 + k * 4, '#e8e0d0', 1.5);
        }
        break;
    }
  }

  function drawHeadgear(ctx, r, v) {
    const hr = r * 0.55;
    switch (v.headgear) {
      case 'helmet':
        circle(ctx, 0, 0, hr, '#7d8590', OUTLINE, 2);
        line(ctx, -hr, 0, hr * 0.6, 0, '#5a626c', 3);
        break;
      case 'hood':
        circle(ctx, -hr * 0.2, 0, hr * 1.05, v.body, OUTLINE, 1.5);
        circle(ctx, hr * 0.25, 0, hr * 0.55, '#0b0b10');
        break;
      case 'horns':
        ctx.fillStyle = '#e8dcc0';
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(hr * 0.1, s * hr * 0.6);
          ctx.quadraticCurveTo(hr * 1.4, s * hr * 1.6, hr * 1.5, s * hr * 0.7);
          ctx.lineTo(hr * 0.4, s * hr * 0.3);
          ctx.closePath();
          ctx.fill();
        }
        break;
      case 'ears':
        ctx.fillStyle = v.skin;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(-hr * 0.1, s * hr * 0.6);
          ctx.lineTo(-hr * 0.6, s * hr * 1.9);
          ctx.lineTo(hr * 0.3, s * hr * 0.8);
          ctx.closePath();
          ctx.fill();
        }
        break;
      case 'tusks':
        ctx.fillStyle = '#f3ecd8';
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(hr * 0.7, s * hr * 0.35);
          ctx.lineTo(hr * 1.35, s * hr * 0.5);
          ctx.lineTo(hr * 0.75, s * hr * 0.6);
          ctx.closePath();
          ctx.fill();
        }
        break;
      case 'feathers':
        // Federkrone nach hinten, jede zweite Feder mit gelbweißer Spitze
        for (let k = -2; k <= 2; k++) {
          const a = Math.PI + k * 0.42;
          const len = r * (1.35 - Math.abs(k) * 0.12);
          line(ctx, Math.cos(a) * r * 0.35, Math.sin(a) * r * 0.35, Math.cos(a) * len, Math.sin(a) * len, k % 2 ? '#7fb6e8' : '#e8eefc', r * 0.2);
          if (k % 2 === 0) circle(ctx, Math.cos(a) * len, Math.sin(a) * len, r * 0.11, v.accent);
        }
        line(ctx, r * 0.28, -r * 0.45, r * 0.28, r * 0.45, '#c9523a', r * 0.12); // Stirnband
        break;
      case 'witch':
        circle(ctx, 0, 0, hr * 1.35, '#1d2c4a', OUTLINE, 1.5);
        circle(ctx, -hr * 0.1, 0, hr * 0.7, '#2c4470');
        circle(ctx, -hr * 0.45, 0, 2.5, v.accent);
        break;
      case 'crown':
        ctx.fillStyle = '#ffd23f';
        for (let k = 0; k < 6; k++) {
          const a = (TAU * k) / 6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a - 0.3) * hr * 0.9, Math.sin(a - 0.3) * hr * 0.9);
          ctx.lineTo(Math.cos(a) * hr * 1.45, Math.sin(a) * hr * 1.45);
          ctx.lineTo(Math.cos(a + 0.3) * hr * 0.9, Math.sin(a + 0.3) * hr * 0.9);
          ctx.closePath();
          ctx.fill();
        }
        break;
    }
  }

  // Dieselbe Gestalt wie drawHumanoid, zum Betrachter gewandt: Füße vorn, Kopf zurück, Waffe aufrecht
  function detailHumanoid(ctx, r, t, v) {
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(r * 1.2, s * r * 0.4, r * 0.34, r * 0.28, 0, 0, TAU);
      solid(ctx, v.skin, r * 1.2, s * r * 0.4, r * 0.35);
    }
    ctx.beginPath(); // zerfranster Waffenrock
    ctx.moveTo(0, -r * 0.8);
    ctx.lineTo(r * 1.15, -r * 0.95);
    for (let k = 1; k <= 6; k++) ctx.lineTo(r * (k % 2 ? 0.92 : 1.15), r * (-0.95 + k * 0.316));
    ctx.lineTo(0, r * 0.8);
    ctx.closePath();
    solid(ctx, v.body, r * 0.5, 0, r);
    ctx.save(); // aufrechte Waffe in der rechten Hand
    ctx.translate(r * 0.45, r * 1.1);
    ctx.rotate(Math.PI - 0.2);
    ctx.translate(-r * 0.3, -r * 0.8);
    drawWeapon(ctx, r, v, t);
    ctx.restore();
    circle(ctx, 0, 0, r * 0.92, v.body);
    ctx.lineWidth = 1;
    ctx.strokeStyle = v.glow;
    ctx.globalAlpha *= 0.75;
    ctx.beginPath(); // leuchtende Risse in der Rüstung
    ctx.moveTo(r * 0.3, -r * 0.35);
    ctx.lineTo(r * 0.5, -r * 0.1);
    ctx.lineTo(r * 0.42, r * 0.1);
    ctx.lineTo(r * 0.72, r * 0.35);
    ctx.stroke();
    ctx.globalAlpha /= 0.75;
    for (const s of [-1, 1]) {
      circle(ctx, -r * 0.05, s * r * 0.85, r * 0.36, v.skin, v.glow, 0.8);
      circle(ctx, r * 0.45, s * r * 1.1, r * 0.24, v.skin);
    }
    ctx.translate(-r * 0.7, 0);
    ctx.scale(1.25, 1.25);
    if (v.headgear !== 'hood' && v.headgear !== 'witch' && v.headgear !== 'helmet') circle(ctx, 0, 0, r * 0.55, v.skin);
    drawHeadgear(ctx, r, v);
    if (v.headgear === 'helmet') { // Sehschlitz
      ctx.beginPath();
      ctx.ellipse(r * 0.22, 0, r * 0.13, r * 0.4, 0, 0, TAU);
      ctx.fillStyle = pen.INK;
      ctx.fill();
    }
    pen.circle(ctx, r * 0.22, 0, r * 0.42, hexAlpha(v.glow, 0.45));
    pen.eyes(ctx, r * 0.22, r * 0.17, Math.max(1.1, r * 0.08), v.eyes);
  }

  // Dieselbe Gestalt wie drawQuadruped, sitzend und zum Betrachter gewandt
  function detailQuadruped(ctx, r, t, v) {
    if (v.tail) {
      const wag = Math.sin(t * 3) * r * 0.15;
      ctx.beginPath();
      ctx.moveTo(r * 0.95, -r * 0.5);
      ctx.quadraticCurveTo(r * 1.1, -r * 1.5, r * 0.1, -r * 1.45 + wag);
      ctx.quadraticCurveTo(r * 0.5, -r * 1.05, r * 0.5, -r * 0.5);
      ctx.closePath();
      solid(ctx, v.body, r * 0.6, -r, r * 0.7);
    }
    for (const s of [-1, 1]) { // Hinterläufe
      ctx.beginPath();
      ctx.ellipse(r * 0.75, s * r * 0.62, r * 0.5, r * 0.36, 0, 0, TAU);
      solid(ctx, v.body, r * 0.75, s * r * 0.62, r * 0.5);
    }
    ctx.beginPath();
    ctx.ellipse(r * 0.25, 0, r * 0.95, r * 0.68, 0, 0, TAU);
    solid(ctx, v.body, r * 0.25, 0, r);
    for (const s of [-1, 1]) { // Vorderläufe mit Pfoten
      ctx.beginPath();
      ctx.ellipse(r * 0.85, s * r * 0.27, r * 0.5, r * 0.2, 0, 0, TAU);
      solid(ctx, v.body, r * 0.85, s * r * 0.27, r * 0.45);
      circle(ctx, r * 1.25, s * r * 0.29, r * 0.22, v.accent);
    }
    ctx.beginPath(); // Brustfell mit Zacken
    ctx.moveTo(-r * 0.2, -r * 0.45);
    for (let k = 0; k <= 4; k++) ctx.lineTo(r * (k % 2 ? 0.5 : 0.28 + (k === 2 ? 0.42 : 0)), r * (-0.45 + k * 0.225));
    ctx.lineTo(-r * 0.2, r * 0.45);
    ctx.closePath();
    solid(ctx, v.accent, r * 0.1, 0, r * 0.6);
    if (v.ears) {
      for (const s of [-1, 1]) {
        for (const [k, fill] of [[1, v.body], [0.55, v.accent]]) {
          ctx.beginPath();
          ctx.moveTo(-r * 0.95, s * r * (0.42 - 0.26 * k));
          ctx.lineTo(-r * (1.05 + 0.65 * k), s * r * 0.6);
          ctx.lineTo(-r * 0.8, s * r * (0.42 + 0.24 * k));
          ctx.closePath();
          solid(ctx, fill, -r * 1.1, s * r * 0.5, r * 0.4);
        }
      }
    }
    ctx.beginPath(); // Kopf mit Backenfell
    ctx.moveTo(-r * 1.1, 0);
    ctx.quadraticCurveTo(-r * 1.1, r * 0.6, -r * 0.6, r * 0.68);
    ctx.lineTo(-r * 0.4, r * 0.8);
    ctx.lineTo(-r * 0.2, r * 0.42);
    ctx.quadraticCurveTo(0, 0, -r * 0.2, -r * 0.42);
    ctx.lineTo(-r * 0.4, -r * 0.8);
    ctx.lineTo(-r * 0.6, -r * 0.68);
    ctx.quadraticCurveTo(-r * 1.1, -r * 0.6, -r * 1.1, 0);
    ctx.closePath();
    solid(ctx, v.body, -r * 0.55, 0, r * 0.75);
    ctx.beginPath(); // Schnauze
    ctx.ellipse(-r * 0.22, 0, r * 0.3, r * 0.27, 0, 0, TAU);
    solid(ctx, v.accent, -r * 0.22, 0, r * 0.32);
    ctx.beginPath();
    ctx.ellipse(-r * 0.36, 0, r * 0.1, r * 0.15, 0, 0, TAU);
    ctx.fillStyle = pen.INK;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = pen.INK;
    ctx.beginPath();
    ctx.moveTo(-r * 0.3, 0);
    ctx.lineTo(-r * 0.12, 0);
    ctx.stroke();
    for (const s of [-1, 1]) {
      circle(ctx, -r * 0.6, s * r * 0.32, Math.max(1.4, r * 0.12), v.eyes);
      circle(ctx, -r * 0.59, s * r * 0.31, Math.max(0.7, r * 0.055), '#1a1010');
    }
  }

  const L_HUMANOID = {
    motion(ctx, r, t) {
      ctx.rotate(Math.sin(t * 8) * 0.06);
    },
    body(ctx, r, v) {
      if (v.headgear === 'cape') {
        ctx.fillStyle = v.accent;
        ctx.beginPath();
        ctx.arc(-r * 0.2, 0, r * 1.25, Math.PI * 0.55, Math.PI * 1.45);
        ctx.closePath();
        ctx.fill();
      }
      drawWeaponStatic(ctx, r, v);
      circle(ctx, 0, 0, r, v.body, OUTLINE, 2.5);
      circle(ctx, r * 0.25, -r * 0.82, r * 0.28, v.skin, OUTLINE, 1.5); // Hände
      circle(ctx, r * 0.25, r * 0.82, r * 0.28, v.skin, OUTLINE, 1.5);
      const covered = v.headgear === 'hood' || v.headgear === 'witch' || v.headgear === 'helmet';
      if (!covered) circle(ctx, 0, 0, r * 0.55, v.skin, OUTLINE, 1.5);
      drawHeadgear(ctx, r, v);
      eyes(ctx, r * 0.3, r * 0.18, Math.max(1.6, r * 0.09), v.eyes);
    },
    over(ctx, r, t, v) {
      drawWeaponLive(ctx, r, v, t);
    },
  };
  function drawHumanoid(ctx, r, t, v) {
    if (pen) return detailHumanoid(ctx, r, t, v);
    layered(ctx, L_HUMANOID, r, t, v, false);
  }

  const QUAD_LEGS = [0.6, -0.55, 1, 0.6, 0.55, -1, -0.6, -0.55, -1, -0.6, 0.55, 1]; // je Bein: x, y, Schrittrichtung
  const L_QUADRUPED = {
    under(ctx, r, t, v) {
      const step = Math.sin(t * 14) * r * 0.25;
      if (v.tail) {
        const wag = Math.sin(t * 9) * r * 0.4;
        line(ctx, -r * 1.1, 0, -r * 1.9, wag, v.body, Math.max(2, r * 0.18));
      }
      ctx.fillStyle = v.body;
      for (let i = 0; i < QUAD_LEGS.length; i += 3) {
        ctx.beginPath();
        ctx.ellipse(r * QUAD_LEGS[i] + step * QUAD_LEGS[i + 2], r * QUAD_LEGS[i + 1], r * 0.28, r * 0.16, 0, 0, TAU);
        ctx.fill();
      }
    },
    body(ctx, r, v) {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.25, r * 0.7, 0, 0, TAU);
      ctx.fillStyle = v.body;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = OUTLINE;
      ctx.stroke();
      line(ctx, -r * 0.7, 0, r * 0.5, 0, v.accent, r * 0.18);
      circle(ctx, r * 1.15, 0, r * 0.5, v.body, OUTLINE, 2);
      if (v.ears) {
        ctx.fillStyle = v.accent;
        for (const s of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(r * 1.0, s * r * 0.3);
          ctx.lineTo(r * 0.8, s * r * 0.75);
          ctx.lineTo(r * 1.25, s * r * 0.4);
          ctx.closePath();
          ctx.fill();
        }
      }
      circle(ctx, r * 1.6, 0, r * 0.18, '#1a1010'); // Schnauze
      eyes(ctx, r * 1.35, r * 0.22, Math.max(1.6, r * 0.1), v.eyes);
    },
    over(ctx, r, t, v) {
      if (!v.flames) return;
      for (let k = 0; k < 4; k++) {
        const fx = -r * 0.8 + k * r * 0.45;
        const fl = r * (0.25 + 0.15 * Math.sin(t * 12 + k * 1.7));
        circle(ctx, fx, 0, fl, k % 2 ? 'rgba(255, 210, 63, 0.8)' : 'rgba(255, 122, 26, 0.8)');
      }
    },
  };
  function drawQuadruped(ctx, r, t, v) {
    if (pen) return detailQuadruped(ctx, r, t, v);
    layered(ctx, L_QUADRUPED, r, t, v, false);
  }

  const L_SPIDER = {
    under(ctx, r, t, v) {
      // acht Beine in einem Pfad (gleiche Farbe/Breite; sie berühren sich nur am Ansatz unter dem Körper)
      ctx.lineCap = 'round';
      ctx.strokeStyle = v.body;
      ctx.lineWidth = Math.max(2, r * 0.13);
      ctx.beginPath();
      for (let side = -1; side <= 1; side += 2) {
        for (let k = 0; k < 4; k++) {
          const base = -0.9 + k * 0.6;
          const wiggle = Math.sin(t * 14 + k * 1.3 + (side > 0 ? 1.5 : 0)) * 0.18;
          const a = side * (Math.PI / 2) + side * (base + wiggle) * -0.8;
          const kx = Math.cos(a) * r * 1.1;
          const ky = Math.sin(a) * r * 1.1;
          ctx.moveTo(r * 0.1, 0);
          ctx.lineTo(kx, ky);
          ctx.lineTo(kx * 1.35 + (base) * r * 0.4, ky * 1.5);
        }
      }
      ctx.stroke();
    },
    body(ctx, r, v) {
      circle(ctx, -r * 0.55, 0, r * 0.8, v.body, v.rim || OUTLINE, 2); // Hinterleib (v.rim: helle Kontur, Turm B1)
      circle(ctx, -r * 0.55, 0, r * 0.35, v.accent);
      if (v.core) circle(ctx, -r * 0.55, 0, r * 0.15, v.core); // Glutkern (Feuerspinne)
      circle(ctx, r * 0.45, 0, r * 0.5, v.body, v.rim || OUTLINE, 2);
      for (let k = 0; k < 4; k++) circle(ctx, r * 0.75, (k - 1.5) * r * 0.14, Math.max(1.2, r * 0.07), v.eyes);
      if (v.crown) {
        ctx.fillStyle = '#ffd23f';
        for (let k = -1; k <= 1; k++) {
          ctx.beginPath();
          ctx.moveTo(r * 0.3, k * r * 0.25 - 4);
          ctx.lineTo(r * 0.05, k * r * 0.25);
          ctx.lineTo(r * 0.3, k * r * 0.25 + 4);
          ctx.closePath();
          ctx.fill();
        }
      }
    },
  };
  function drawSpider(ctx, r, t, v) {
    layered(ctx, L_SPIDER, r, t, v, false);
  }

  // Netzkriecher (0.6 T3 Teil 2, art-director): hängender Sack statt Spinnenkörper – großer runder Hinterleib hinten, kleiner Kopf,
  // 6 lange dünne Beine in V-Form nach vorn, Spinnfaden nach hinten; pendelt (motion). Silhouette ≠ Feuerspinne (8 Beine, zwei Kugeln).
  const L_DANGLER = {
    motion(ctx, r, t) {
      ctx.rotate(Math.sin(t * 2.2) * 0.12);
    },
    body(ctx, r, v) {
      ctx.lineCap = 'round';
      line(ctx, -r * 1.0, 0, -r * 2.0, 0, kit.rgba(v.rim, 0.55), 1.2); // Faden
      for (let s = -1; s <= 1; s += 2) {
        for (let k = 0; k < 3; k++) {
          const a = s * (0.35 + k * 0.38);
          line(ctx, r * 0.15, s * r * 0.1, r * 0.15 + Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35, v.rim, 1.4);
        }
      }
      ctx.lineCap = 'butt';
      circle(ctx, -r * 0.35, 0, r * 0.78, v.body, v.rim, 2);   // Hinterleib
      circle(ctx, -r * 0.35, 0, r * 0.4, null, v.accent, 1.5);  // Muster-Ring
      circle(ctx, -r * 0.35, 0, r * 0.14, v.core);              // heller Kern
      circle(ctx, r * 0.42, 0, r * 0.3, v.body, v.rim, 1.5);   // Kopf
      eyes(ctx, r * 0.55, r * 0.11, Math.max(1.2, r * 0.07), v.eyes);
    },
  };
  function drawDangler(ctx, r, t, v) {
    layered(ctx, L_DANGLER, r, t, v, false);
  }

  const L_WINGED = {
    under(ctx, r, t, v) {
      const flap = 0.55 + 0.45 * Math.sin(t * 16);
      ctx.fillStyle = v.accent;
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        ctx.moveTo(r * 0.2, 0);
        ctx.lineTo(-r * 0.3, s * r * (1 + 1.4 * flap));
        ctx.lineTo(-r * 0.9, s * r * (0.6 + 0.9 * flap));
        ctx.lineTo(-r * 0.5, s * r * 0.3);
        ctx.closePath();
        ctx.fill();
      }
    },
    body(ctx, r, v) {
      circle(ctx, 0, 0, r * 0.75, v.body, OUTLINE, 2);
      if (v.skin) circle(ctx, r * 0.3, 0, r * 0.42, v.skin, OUTLINE, 1.5); // Harpyie: Gesicht
      eyes(ctx, r * 0.5, r * 0.2, Math.max(1.5, r * 0.1), v.eyes);
    },
  };
  function drawWinged(ctx, r, t, v) {
    layered(ctx, L_WINGED, r, t, v, false);
  }

  const L_GOLEM = {
    motion(ctx, r, t) {
      ctx.rotate(Math.sin(t * 3) * 0.05);
    },
    body(ctx, r, v) {
      const s = r * 0.85;
      ctx.fillStyle = v.body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      for (const sy of [-1, 1]) {
        ctx.fillRect(-s * 0.4, sy * s * 1.05 - s * 0.35, s * 0.8, s * 0.7);
        ctx.strokeRect(-s * 0.4, sy * s * 1.05 - s * 0.35, s * 0.8, s * 0.7);
      }
      ctx.fillRect(-s, -s, s * 2, s * 2);
      ctx.strokeRect(-s, -s, s * 2, s * 2);
      line(ctx, -s * 0.6, -s * 0.2, s * 0.2, s * 0.5, v.accent, 2);
      line(ctx, s * 0.1, -s * 0.7, s * 0.5, -s * 0.1, v.accent, 2);
      circle(ctx, 0, 0, s * 0.3, hexAlpha(v.eyes, 0.5));
      eyes(ctx, s * 0.65, s * 0.3, Math.max(2, r * 0.09), v.eyes);
    },
  };
  function drawGolem(ctx, r, t, v) {
    layered(ctx, L_GOLEM, r, t, v, false);
  }

  const L_DEMON = {
    under(ctx, r, t, v) {
      const flick = 0.85 + 0.15 * Math.sin(t * 13);
      circle(ctx, 0, 0, r * 1.3 * flick, hexAlpha(v.accent, 0.25));
      if (v.small) return;
      const flap = 0.6 + 0.4 * Math.sin(t * 7);
      ctx.fillStyle = hexAlpha(v.body, 0.9);
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.2, s * r * 0.4);
        ctx.lineTo(-r * 1.1, s * r * (1.2 + 0.5 * flap));
        ctx.lineTo(-r * 0.7, s * r * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    },
    body(ctx, r, v) {
      circle(ctx, 0, 0, r, v.body, OUTLINE, 2);
      ctx.fillStyle = '#2a0a05';
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(r * 0.2, s * r * 0.45);
        ctx.lineTo(r * 0.95, s * r * 0.95);
        ctx.lineTo(r * 0.5, s * r * 0.25);
        ctx.closePath();
        ctx.fill();
      }
      eyes(ctx, r * 0.5, r * 0.25, Math.max(1.8, r * 0.12), v.eyes);
    },
  };
  function drawDemon(ctx, r, t, v) {
    layered(ctx, L_DEMON, r, t, v, false);
  }

  function drawDragon(ctx, r, t, v) {
    const flap = 0.5 + 0.5 * Math.sin(t * 4);
    // Schwanz
    ctx.strokeStyle = v.body;
    ctx.lineCap = 'round';
    ctx.lineWidth = r * 0.3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, 0);
    ctx.quadraticCurveTo(-r * 1.6, Math.sin(t * 3) * r * 0.6, -r * 2.2, Math.sin(t * 3 + 1) * r * 0.4);
    ctx.stroke();
    // Flügel
    for (const s of [-1, 1]) {
      ctx.fillStyle = hexAlpha(v.body, 0.92);
      ctx.beginPath();
      ctx.moveTo(r * 0.2, s * r * 0.3);
      ctx.lineTo(-r * 0.2, s * r * (1.6 + 0.6 * flap));
      ctx.lineTo(-r * 0.9, s * r * (1.3 + 0.5 * flap));
      ctx.lineTo(-r * 1.1, s * r * 0.4);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.95, r * 0.6, 0, 0, TAU);
    ctx.fillStyle = v.body;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.stroke();
    line(ctx, -r * 0.6, 0, r * 0.6, 0, v.accent, r * 0.12);
    // Hals + Kopf
    line(ctx, r * 0.6, 0, r * 1.1, 0, v.body, r * 0.35);
    circle(ctx, r * 1.25, 0, r * 0.32, v.body, OUTLINE, 2);
    ctx.fillStyle = '#e8dcc0';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(r * 1.1, s * r * 0.2);
      ctx.lineTo(r * 0.85, s * r * 0.55);
      ctx.lineTo(r * 1.2, s * r * 0.28);
      ctx.closePath();
      ctx.fill();
    }
    eyes(ctx, r * 1.38, r * 0.13, r * 0.06, v.eyes);
  }

  function drawCrystal(ctx, r, t, v) {
    // Umkreisende Splitter
    for (let k = 0; k < 6; k++) {
      const a = t * 1.2 + (TAU * k) / 6;
      ctx.save();
      ctx.translate(Math.cos(a) * r * 1.25, Math.sin(a) * r * 1.25);
      ctx.rotate(a);
      diamond(ctx, r * 0.18, r * 0.28, v.accent);
      ctx.restore();
    }
    ctx.save();
    ctx.rotate(t * 0.4);
    diamond(ctx, r * 0.9, r * 1.05, v.body);
    ctx.rotate(Math.PI / 4);
    diamond(ctx, r * 0.55, r * 0.7, v.accent);
    ctx.restore();
    circle(ctx, 0, 0, r * 0.22 + Math.sin(t * 5) * 2, v.eyes);
  }

  // Eiskristall (0.6 T3 Teil 2, Prop der Kristallmutter): stacheliger Splitterstern (7 ungleich lange Zacken, „platzt gleich“) –
  // kein Rautenstern, keine umkreisenden Splitter (die gehören der Mutter); die Uhr bis zum Platzen zeichnet draw() darüber
  const ICICLE_LEN = [1.35, 0.8, 1.15, 0.7, 1.3, 0.85, 1.05];
  function drawIcicle(ctx, r, t, v) {
    const n = ICICLE_LEN.length, jit = 1 + Math.sin(t * 9) * 0.04; // leichtes Zittern
    ctx.beginPath();
    for (let k = 0; k < n; k++) {
      const a = (TAU * k) / n - Math.PI / 2, b = a + Math.PI / n;
      const L = r * ICICLE_LEN[k] * jit, w = r * 0.42;
      if (k) ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); else ctx.moveTo(Math.cos(a) * L, Math.sin(a) * L);
      ctx.lineTo(Math.cos(b) * w, Math.sin(b) * w);
    }
    ctx.closePath();
    ctx.fillStyle = v.body;
    ctx.strokeStyle = v.rim;
    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'miter';
    ctx.fill();
    ctx.stroke();
    circle(ctx, 0, 0, r * 0.32, v.accent);
    circle(ctx, 0, 0, r * 0.16 + Math.sin(t * 8) * 0.8, v.core);
  }

  // ----- Sturmgipfel -----

  // Zackige Linie von A nach B (nur Pfad); springt etwa 12-mal je Sekunde um, ohne Zufallszahlen je Bild
  function zap(ctx, x1, y1, x2, y2, wild, t) {
    const n = Math.floor(t * 12);
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    ctx.moveTo(x1, y1);
    for (let k = 1; k < 4; k++) {
      const off = Math.sin(n * 12.9 + k * 78.2 + x2) * wild;
      ctx.lineTo(x1 + (dx * k) / 4 - (dy / len) * off, y1 + (dy * k) / 4 + (dx / len) * off);
    }
    ctx.lineTo(x2, y2);
  }

  // Blitzpfad zweimal ziehen: violetter Schein, gelbweißer Kern
  function strokeZap(ctx, color, width) {
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(167, 125, 255, 0.55)';
    ctx.lineWidth = width * 2.4;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  // Funkenwicht: kleiner Kobold aus Gewitterglut, rundum züngeln Blitze
  const L_SPARK_IMP = {
    under(ctx, r, t, v) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 11);
      circle(ctx, 0, 0, r * (1.45 + 0.15 * pulse), hexAlpha(v.accent, 0.2));
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const a = t * 1.5 + (TAU * k) / 4;
        zap(ctx, Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8, Math.cos(a) * r * 1.75, Math.sin(a) * r * 1.75, r * 0.28, t + k);
      }
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
    },
    body(ctx, r, v) {
      ctx.fillStyle = v.body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.5;
      for (const s of [-1, 1]) { // spitze Ohren
        ctx.beginPath();
        ctx.moveTo(r * 0.35, s * r * 0.6);
        ctx.lineTo(-r * 0.65, s * r * 1.35);
        ctx.lineTo(-r * 0.35, s * r * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      circle(ctx, 0, 0, r * 0.92, v.body, OUTLINE, 2);
      eyes(ctx, r * 0.5, r * 0.34, r * 0.2, v.eyes); // Augen berühren den Kern nicht → vor dem Kern im Bild
      eyes(ctx, r * 0.58, r * 0.32, r * 0.09, '#1b1436');
    },
    over(ctx, r, t, v) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 11);
      circle(ctx, -r * 0.25, 0, r * (0.38 + 0.08 * pulse), v.accent); // glühender Kern
      circle(ctx, -r * 0.25, 0, r * 0.2, '#ffffff');
    },
  };
  function drawSparkImp(ctx, r, t, v) {
    layered(ctx, L_SPARK_IMP, r, t, v, false);
  }

  // Windgeist: durchscheinender Wirbel mit Schweif, zwei dunkle Augen
  function drawWindSpirit(ctx, r, t, v) {
    const sway = Math.sin(t * 7) * r * 0.35;
    ctx.fillStyle = hexAlpha(v.body, 0.5);
    ctx.beginPath(); // Schweif
    ctx.moveTo(r * 0.2, -r * 0.85);
    ctx.quadraticCurveTo(-r * 1.2, -r * 0.8 + sway, -r * 2.3, sway);
    ctx.quadraticCurveTo(-r * 1.2, r * 0.8 + sway, r * 0.2, r * 0.85);
    ctx.closePath();
    ctx.fill();
    circle(ctx, 0, 0, r * 0.9, hexAlpha(v.body, 0.85), '#3a6d96', 2);
    ctx.lineCap = 'round';
    ctx.strokeStyle = v.accent;
    for (let k = 0; k < 3; k++) { // umlaufende Windbögen
      const a = t * (5 + k) + k * 2.1;
      ctx.lineWidth = 3 - k * 0.6;
      ctx.beginPath();
      ctx.arc(-r * 0.12 * k, 0, r * (1.08 + 0.26 * k), a, a + 1.5);
      ctx.stroke();
    }
    ctx.lineWidth = r * 0.13;
    ctx.beginPath(); // Wirbel auf dem Rücken
    ctx.arc(-r * 0.3, 0, r * 0.38, t * 6, t * 6 + 4.2);
    ctx.stroke();
    for (const s of [-1, 1]) { // schräge Augen
      ctx.beginPath();
      ctx.ellipse(r * 0.45, s * r * 0.32, r * 0.2, r * 0.12, s * 0.5, 0, TAU);
      ctx.fillStyle = v.eyes;
      ctx.fill();
    }
  }

  // Sturmharpyie: Harpyie mit Schwungfedern und gelbweißen Spitzen
  const L_STORM_HARPY = {
    under(ctx, r, t, v) { // Schwungfedern schlagen mit den Flügeln
      const flap = 0.55 + 0.45 * Math.sin(t * 16);
      for (let s = -1; s <= 1; s += 2) {
        for (let k = 0; k < 4; k++) {
          const x = -r * (0.1 + 0.38 * k);
          const y = s * r * ((1.75 - 0.25 * k) * (0.85 + 0.5 * flap));
          line(ctx, r * 0.15 - r * 0.18 * k, s * r * 0.3, x, y, k % 2 ? v.accent : v.body, r * 0.36);
          circle(ctx, x, y, r * 0.13, '#ffe98a');
        }
      }
    },
    body(ctx, r, v) {
      for (const s of [-0.35, 0, 0.35]) line(ctx, -r * 0.4, s * r, -r * 1.35, s * r * 1.9, v.accent, r * 0.2); // Schwanzfedern
      circle(ctx, 0, 0, r * 0.75, v.body, OUTLINE, 2);
      circle(ctx, r * 0.3, 0, r * 0.42, v.skin, OUTLINE, 1.5);
      line(ctx, -r * 0.05, -r * 0.4, -r * 0.5, -r * 0.15, '#e6f7ff', r * 0.14); // Haarschopf
      line(ctx, -r * 0.05, r * 0.4, -r * 0.5, r * 0.15, '#e6f7ff', r * 0.14);
      eyes(ctx, r * 0.5, r * 0.2, Math.max(1.6, r * 0.11), v.eyes);
    },
  };
  function drawStormHarpy(ctx, r, t, v) {
    layered(ctx, L_STORM_HARPY, r, t, v, false);
  }

  // Donnerschamane: gefranster Umhang mit Blitzstickerei (live, flattert), darüber die gewohnte Gestalt (base: humanoid)
  const L_SHAMAN = {
    base: 'humanoid',
    under(ctx, r, t, v) {
      ctx.fillStyle = '#2b3157';
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r * 0.3, -r * 1.05);
      for (let k = 0; k <= 8; k++) ctx.lineTo(-r * (k % 2 ? 1.1 : 1.5), r * (-0.95 + k * 0.2375) + Math.sin(t * 4 + k) * r * 0.05);
      ctx.lineTo(r * 0.3, r * 1.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = 1.6;
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.35, s * r * 0.85);
        ctx.lineTo(-r * 0.75, s * r * 0.6);
        ctx.lineTo(-r * 0.7, s * r * 0.85);
        ctx.lineTo(-r * 1.15, s * r * 0.68);
        ctx.stroke();
      }
    },
  };
  function drawShaman(ctx, r, t, v) {
    layered(ctx, L_SHAMAN, r, t, v, false);
  }

  function plate(ctx, x, y, w, h, fill) {
    ctx.beginPath();
    ctx.moveTo(x - w, y - h * 0.5);
    ctx.lineTo(x - w * 0.5, y - h);
    ctx.lineTo(x + w * 0.6, y - h);
    ctx.lineTo(x + w, y - h * 0.3);
    ctx.lineTo(x + w, y + h * 0.4);
    ctx.lineTo(x + w * 0.5, y + h);
    ctx.lineTo(x - w * 0.6, y + h);
    ctx.lineTo(x - w, y + h * 0.5);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Blitzgolem: Panzerplatten aus Gewitterstein, leuchtende Adern, Entladungen zwischen den Fäusten
  // Fäuste (live, schwingen) liegen weder auf Kopf, Adern noch Augen → nach dem festen Teil; Reihenfolge Schulter → Faust bleibt
  const L_STORM_GOLEM = {
    motion(ctx, r, t) {
      ctx.rotate(Math.sin(t * 3) * 0.05);
    },
    body(ctx, r, v) {
      plate(ctx, -r * 0.15, 0, r * 0.8, r * 0.95, v.body); // Rumpf
      for (const s of [-1, 1]) plate(ctx, -r * 0.05, s * r * 0.92, r * 0.48, r * 0.36, '#544f80'); // Schulterplatten
      plate(ctx, r * 0.42, 0, r * 0.36, r * 0.36, '#9691c4'); // Kopf
      ctx.beginPath(); // Blitzadern
      ctx.moveTo(-r * 0.8, -r * 0.35);
      ctx.lineTo(-r * 0.45, -r * 0.5);
      ctx.lineTo(-r * 0.4, -r * 0.1);
      ctx.lineTo(0, -r * 0.3);
      ctx.moveTo(-r * 0.8, r * 0.4);
      ctx.lineTo(-r * 0.5, r * 0.2);
      ctx.lineTo(-r * 0.3, r * 0.55);
      ctx.lineTo(0, r * 0.4);
      ctx.moveTo(-r * 0.25, -r * 1.0);
      ctx.lineTo(r * 0.05, -r * 0.85);
      ctx.moveTo(-r * 0.25, r * 1.0);
      ctx.lineTo(r * 0.05, r * 0.85);
      strokeZap(ctx, v.accent, 2);
      eyes(ctx, r * 0.6, r * 0.16, Math.max(2, r * 0.09), v.eyes);
    },
    over(ctx, r, t, v) {
      const swing = Math.sin(t * 4) * r * 0.08;
      ctx.lineJoin = 'miter'; // wie vorher: Fäuste vor den Adern (strokeZap setzt 'round'), Entladung danach
      for (let s = -1; s <= 1; s += 2) plate(ctx, r * 0.72 + s * swing, s * r * 0.98, r * 0.34, r * 0.3, '#8d88bd'); // Fäuste
      ctx.lineJoin = 'round';
      ctx.beginPath(); // Entladung zwischen den Fäusten
      zap(ctx, r * 0.95, -r * 0.8, r * 0.95, r * 0.8, r * 0.22, t);
      ctx.strokeStyle = v.eyes;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    },
  };
  function drawStormGolem(ctx, r, t, v) {
    layered(ctx, L_STORM_GOLEM, r, t, v, false);
  }

  // Gewitterwolke: geballte Wolke mit Wetterleuchten im Inneren und finsterem Blick
  const PUFFS = [[-0.75, -0.45, 0.55], [-0.75, 0.45, 0.55], [0, -0.75, 0.6], [0, 0.75, 0.6], [0.6, -0.4, 0.5], [0.6, 0.4, 0.5], [-0.2, 0, 0.85]];
  function puffs(ctx, r, t, grow, from, step, fill) {
    ctx.beginPath();
    for (let k = from; k < PUFFS.length; k += step) {
      const p = PUFFS[k];
      const x = p[0] * r;
      const size = (p[2] + 0.05 * Math.sin(t * 2 + k)) * r + grow;
      ctx.moveTo(x + size, p[1] * r);
      ctx.arc(x, p[1] * r, size, 0, TAU);
    }
    ctx.fillStyle = fill;
    ctx.fill();
  }

  // Ballen atmen mit sin(2t) → der feste Teil wiederholt sich alle π s: im Bild-Cache als 16 Phasen (Schritt ≤ 0,02 r)
  const L_THUNDER_CLOUD = {
    phases: { period: Math.PI, count: 16 },
    under(ctx, r, t) {
      ctx.beginPath();
      for (let k = 0; k < 3; k++) { // Blitze rund um die Wolke
        const a = 0.8 + (TAU * k) / 3 + Math.sin(t + k) * 0.3;
        zap(ctx, Math.cos(a) * r, Math.sin(a) * r, Math.cos(a) * r * 1.65, Math.sin(a) * r * 1.65, r * 0.2, t + k * 3);
      }
      ctx.strokeStyle = '#ffe98a';
      ctx.lineWidth = 2.2;
      ctx.stroke();
    },
    body(ctx, r, v, t) {
      puffs(ctx, r, t, 2.5, 0, 1, '#141a2c'); // dunkler Rand, dann Ballen in zwei Tönen
      puffs(ctx, r, t, 0, 0, 2, '#4a5880');
      puffs(ctx, r, t, 0, 1, 2, v.body);
      circle(ctx, -r * 0.45, -r * 0.2, r * 0.42, hexAlpha(v.accent, 0.6));
      circle(ctx, -r * 0.15, r * 0.4, r * 0.3, hexAlpha(v.accent, 0.5));
    },
    over(ctx, r, t, v) {
      const flash = Math.max(0, Math.sin(t * 5) * Math.sin(t * 13));
      if (flash > 0.05) puffs(ctx, r, t, 0, 0, 1, hexAlpha('#b7a2ff', flash * 0.6)); // Wetterleuchten
      ctx.fillStyle = v.eyes;
      for (let s = -1; s <= 1; s += 2) { // finstere Augen
        ctx.beginPath();
        ctx.moveTo(r * 0.85, s * r * 0.12);
        ctx.lineTo(r * 0.4, s * r * 0.5);
        ctx.lineTo(r * 0.42, s * r * 0.16);
        ctx.closePath();
        ctx.fill();
      }
    },
  };
  function drawThunderCloud(ctx, r, t, v) {
    layered(ctx, L_THUNDER_CLOUD, r, t, v, false);
  }

  // Kantiger Felsbrocken (Vieleck mit festem Versatz je seed)
  function rock(ctx, x, y, s, fill, seed) {
    ctx.beginPath();
    for (let k = 0; k < 7; k++) {
      const a = (TAU * k) / 7 + seed;
      const d = s * (0.82 + 0.18 * Math.sin(seed * 7.3 + k * 2.9));
      if (k === 0) ctx.moveTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      else ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  // Zyklonwächter (Mini-Boss, freigegeben 03.12.2026): Steinwächter aus graublauen Felsbrocken, Windkern in der Brust,
  // leuchtende hellblaue Augenschlitze, ringsum ein Windmantel aus unterschiedlich dicken hellblauen Bögen
  function drawCycloneWarden(ctx, r, t, v) {
    ctx.lineCap = 'round';
    for (let k = 0; k < 6; k++) { // Windmantel
      const a = t * (2.2 + k * 0.35) * (k % 2 ? -1 : 1) + k * 1.7;
      ctx.strokeStyle = hexAlpha(k % 3 === 0 ? '#e6f7ff' : v.accent, 0.55 + 0.35 * ((k + 1) % 2));
      ctx.lineWidth = 2 + (k % 3) * 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * (1.3 + 0.09 * k), a, a + 1.1 + 0.25 * (k % 3));
      ctx.stroke();
    }
    const swing = Math.sin(t * 3.5) * r * 0.07;
    for (const s of [-1, 1]) {
      rock(ctx, r * 0.72 + s * swing, s * r * 0.9, r * 0.33, '#8494ab', 1.1 + s); // Fäuste
      rock(ctx, -r * 0.1, s * r * 0.78, r * 0.52, '#5d6c82', 2.3 + s);          // große Schultern
    }
    rock(ctx, -r * 0.15, 0, r * 0.74, v.body, 0.4); // Rumpf
    ctx.strokeStyle = 'rgba(20, 26, 40, 0.75)'; // Risse
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.2); ctx.lineTo(-r * 0.45, -r * 0.05); ctx.lineTo(-r * 0.5, r * 0.25);
    ctx.moveTo(-r * 0.25, r * 0.55); ctx.lineTo(-r * 0.05, r * 0.4);
    ctx.moveTo(-r * 0.2, -r * 0.62); ctx.lineTo(-r * 0.32, -r * 0.42);
    ctx.stroke();
    circle(ctx, r * 0.02, 0, r * 0.33, '#1b2333', OUTLINE, 2); // Windkern mit heller Spirale
    ctx.strokeStyle = '#e6f7ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    for (let i = 0; i <= 18; i++) {
      const a = -t * 6 + i * 0.55;
      const d = r * 0.03 + i * r * 0.015;
      if (i === 0) ctx.moveTo(r * 0.02 + Math.cos(a) * d, Math.sin(a) * d);
      else ctx.lineTo(r * 0.02 + Math.cos(a) * d, Math.sin(a) * d);
    }
    ctx.stroke();
    rock(ctx, r * 0.6, 0, r * 0.32, '#7d8ca3', 0.9); // kantiger Kopf
    ctx.strokeStyle = v.eyes; // leuchtende Augenschlitze
    ctx.lineWidth = Math.max(2, r * 0.07);
    ctx.shadowColor = v.accent;
    ctx.shadowBlur = 8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(r * 0.7, s * r * 0.05);
      ctx.lineTo(r * 0.8, s * r * 0.17);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;
  }

  // Blitzschmied (Mini-Boss, freigegeben 03.12.2026): gedrungener Zwerg, Schultern aus dunkelviolettem Gewitterstein mit
  // gelbweißen Blitzadern, heller geflochtener Bart, grauer Helm mit Blitzstreifen, leuchtende Augen, Lederschürze mit
  // goldener Schnalle; großer Blitzhammer mit Funken in der einen, Blitzstab mit leuchtender Spitze in der anderen Hand
  function drawStormSmith(ctx, r, t, v) {
    const swing = Math.sin(t * 3) * 0.12;
    // Blitzstab (linke Hand, -y)
    line(ctx, -r * 0.2, -r * 0.95, r * 1.35, -r * 1.0, '#2c2440', r * 0.13);
    circle(ctx, r * 1.38, -r * 1.0, r * 0.16 + Math.sin(t * 10) * 1.2, v.accent, OUTLINE, 1.5);
    ctx.beginPath();
    for (let k = 0; k < 2; k++) zap(ctx, r * 1.38, -r * 1.0, r * (1.7 + 0.1 * k), -r * (1.25 - 0.5 * k), r * 0.12, t + k * 2);
    ctx.strokeStyle = '#fff6cf';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    // Blitzhammer (rechte Hand, +y), schwingt leicht
    ctx.save();
    ctx.translate(r * 0.45, r * 0.9);
    ctx.rotate(swing);
    line(ctx, 0, 0, r * 1.05, 0, '#5a3d22', r * 0.14);
    ctx.fillStyle = '#7a7f8c';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.fillRect(r * 0.9, -r * 0.34, r * 0.5, r * 0.68);
    ctx.strokeRect(r * 0.9, -r * 0.34, r * 0.5, r * 0.68);
    ctx.beginPath(); // Blitzrune auf dem Hammerkopf
    ctx.moveTo(r * 1.08, -r * 0.24); ctx.lineTo(r * 1.2, -r * 0.02); ctx.lineTo(r * 1.1, r * 0.02); ctx.lineTo(r * 1.22, r * 0.24);
    strokeZap(ctx, v.accent, 1.6);
    ctx.beginPath(); // Funken am Kopf
    for (let k = 0; k < 3; k++) {
      const a = t * 4 + (TAU * k) / 3;
      zap(ctx, r * 1.15 + Math.cos(a) * r * 0.3, Math.sin(a) * r * 0.3, r * 1.15 + Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, r * 0.1, t + k);
    }
    ctx.strokeStyle = '#ffe98a';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
    // Schultern aus Gewitterstein mit Blitzadern
    for (const s of [-1, 1]) {
      plate(ctx, -r * 0.05, s * r * 0.7, r * 0.5, r * 0.38, v.body);
      ctx.beginPath();
      ctx.moveTo(-r * 0.4, s * r * 0.62); ctx.lineTo(-r * 0.15, s * r * 0.8); ctx.lineTo(-r * 0.05, s * r * 0.6); ctx.lineTo(r * 0.25, s * r * 0.78);
      strokeZap(ctx, v.accent, 1.6);
      circle(ctx, r * 0.45, s * r * 0.92, r * 0.17, v.skin, OUTLINE, 1.5); // Hände
    }
    circle(ctx, -r * 0.05, 0, r * 0.62, '#4b3a66', OUTLINE, 2); // gedrungener Rumpf
    // Lederschürze mit goldener Schnalle
    ctx.beginPath();
    ctx.moveTo(r * 0.1, -r * 0.45);
    ctx.lineTo(r * 0.55, -r * 0.35);
    ctx.lineTo(r * 0.62, r * 0.35);
    ctx.lineTo(r * 0.1, r * 0.45);
    ctx.closePath();
    ctx.fillStyle = '#7a5232';
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffd23f';
    ctx.fillRect(r * 0.22, -r * 0.09, r * 0.16, r * 0.18);
    // Geflochtener Bart nach vorn
    for (let k = 0; k < 4; k++) circle(ctx, r * (0.5 + k * 0.17), Math.sin(t * 2 + k) * r * 0.03, r * (0.2 - k * 0.03), v.beard, OUTLINE, 1.2);
    circle(ctx, r * 1.08, 0, r * 0.06, '#c79a3a'); // Bartring
    // Grauer Helm mit Blitzstreifen
    circle(ctx, r * 0.18, 0, r * 0.4, '#8a909c', OUTLINE, 2);
    ctx.beginPath();
    ctx.moveTo(-r * 0.18, -r * 0.05); ctx.lineTo(r * 0.05, r * 0.06); ctx.lineTo(r * 0.12, -r * 0.06); ctx.lineTo(r * 0.36, r * 0.05);
    strokeZap(ctx, v.accent, 2);
    eyes(ctx, r * 0.44, r * 0.14, Math.max(2, r * 0.08), v.eyes); // leuchtende Augen
  }

  // Blitzstab (Draufsicht): Steinsockel mit Blitzrune, leuchtende Spitze, kleine Entladungen
  function drawLightningRod(ctx, r, t, v) {
    ctx.beginPath(); // Sockel: Achteck aus Gewitterstein
    for (let k = 0; k < 8; k++) {
      const a = (TAU * k) / 8 + TAU / 16;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = v.body;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath(); // Blitzrune
    ctx.moveTo(-r * 0.15, -r * 0.7);
    ctx.lineTo(r * 0.25, -r * 0.1);
    ctx.lineTo(-r * 0.2, r * 0.05);
    ctx.lineTo(r * 0.15, r * 0.7);
    strokeZap(ctx, v.accent, 1.8);
    const pulse = 0.5 + 0.5 * Math.sin(t * 9);
    circle(ctx, 0, 0, r * (0.75 + 0.15 * pulse), hexAlpha(v.accent, 0.22));
    circle(ctx, 0, 0, r * 0.38, v.accent, OUTLINE, 1.5); // Spitze
    circle(ctx, 0, 0, r * 0.18, v.eyes);
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const a = t * 2 + (TAU * k) / 3;
      zap(ctx, Math.cos(a) * r * 0.4, Math.sin(a) * r * 0.4, Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35, r * 0.25, t + k);
    }
    ctx.strokeStyle = '#fff6cf';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  // Frostriese Ymrak „der Eisbrecher“ (0.7 WB3, Steckbrief W3): schwerer Klotz von oben, Blick nach +x – Pelzumhang hinten, breite
  // Schultern mit Eisharnisch (ab Phase 3 = visual.berserk weg, Umriss schmaler, Risse), Kopf mit hellem Bart, ungleiche Fäuste:
  // links Stein, rechts in einem Eisklumpen (Farben wie die Eisblöcke, kleiner als ein Block). Augen kühl türkis, nie Orange.
  function drawGiant(ctx, r, t, v) {
    ctx.lineJoin = 'round';
    const sw = Math.sin(t * 2.2) * 0.06, O = v.outline;
    // Pelzumhang (hinten, gezackter Saum)
    ctx.beginPath();
    ctx.moveTo(r * 0.1, -r * 0.78);
    for (let k = 0; k <= 8; k++) { const a = -Math.PI / 2 - (k / 8) * Math.PI, q = k % 2 ? r * 0.86 : r * 1.0; ctx.lineTo(-r * 0.12 + Math.cos(a) * q, Math.sin(a) * q * 0.92); }
    ctx.lineTo(r * 0.1, r * 0.78);
    ctx.closePath();
    ctx.fillStyle = v.fur; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = O; ctx.stroke();
    ctx.strokeStyle = v.furDark; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let k = 0; k < 5; k++) { const y = (-0.55 + k * 0.27) * r; ctx.moveTo(-r * 0.55, y); ctx.lineTo(-r * 0.9, y * 1.1); }
    ctx.stroke();
    // Fäuste (unter dem Rumpf hervor): links Stein, rechts im Eisklumpen
    const fl = r * (0.98 + sw), fr = r * (0.98 - sw);
    circle(ctx, r * 0.55, -fl * 0.82, r * 0.3, v.body, O, 2.5);
    circle(ctx, r * 0.62, -fl * 0.82, r * 0.12, v.dark, null, 0);
    ctx.beginPath(); // Eisklumpen: kantig, Füllung/Oberseite/Kante wie die Eisblöcke
    for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3 + 0.3, q = r * (k % 2 ? 0.36 : 0.42); const x = r * 0.58 + Math.cos(a) * q, y = fr * 0.84 + Math.sin(a) * q; if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.closePath();
    ctx.fillStyle = v.clump; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = v.clumpEdge; ctx.stroke();
    circle(ctx, r * 0.52, fr * 0.78, r * 0.2, v.clumpTop, null, 0);
    // Rumpf
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.66, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = O; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-r * 0.12, 0, r * 0.4, r * 0.52, 0, 0, Math.PI * 2); ctx.fillStyle = v.dark; ctx.fill();
    // Eisharnisch auf den Schultern (Phase 3: abgebrochen, nur Risse auf dem Rumpf)
    if (!v.berserk) {
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        ctx.moveTo(r * 0.28, s * r * 0.42); ctx.lineTo(r * 0.05, s * r * 0.98); ctx.lineTo(-r * 0.38, s * r * 0.86); ctx.lineTo(-r * 0.3, s * r * 0.4);
        ctx.closePath();
        ctx.fillStyle = v.armor; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = O; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(r * 0.22, s * r * 0.48); ctx.lineTo(r * 0.04, s * r * 0.9); ctx.lineWidth = 1; ctx.strokeStyle = v.armorHi; ctx.stroke();
      }
    } else {
      ctx.strokeStyle = v.armor; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.6); ctx.lineTo(r * 0.05, -r * 0.3); ctx.lineTo(-r * 0.05, -r * 0.1); ctx.moveTo(-r * 0.2, r * 0.55); ctx.lineTo(0, r * 0.3); ctx.stroke();
    }
    // Kopf mit Bart (vorn)
    circle(ctx, r * 0.42, 0, r * 0.3, v.body, O, 2.5);
    ctx.beginPath(); ctx.moveTo(r * 0.5, -r * 0.22); ctx.lineTo(r * 0.86, -r * 0.08); ctx.lineTo(r * 0.92, 0); ctx.lineTo(r * 0.86, r * 0.08); ctx.lineTo(r * 0.5, r * 0.22); ctx.closePath();
    ctx.fillStyle = v.beard; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = O; ctx.stroke();
    circle(ctx, r * 0.5, -r * 0.12, r * 0.06, v.eyes, null, 0);
    circle(ctx, r * 0.5, r * 0.12, r * 0.06, v.eyes, null, 0);
  }

  // Dämonendrache „der Schlackenfürst“ (0.7 WB4, Steckbrief W2): bodengebundener Lindwurm von oben, breit und flach wie ein Krokodil,
  // Blick nach +x – Hörnerkopf, Schulterstacheln, eng angelegte Flügel, Schwanz im S mit Knochenkeule; Kohlebraun statt Rot, Knochen hell,
  // Glutadern nur als dünne mattgelbe Linien, Kern glüht durch einen Rückenspalt (ab Phase 3 = visual.core heller, Risse).
  function drawSlag(ctx, r, t, v) {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const O = v.outline, wv = Math.sin(t * 2.4);
    // Schwanz im S (hinten), Knochenkeule am Ende
    ctx.beginPath();
    ctx.moveTo(-r * 0.5, 0);
    ctx.bezierCurveTo(-r * 0.95, r * 0.35 * wv, -r * 1.25, -r * 0.4 * wv, -r * 1.6, r * 0.12 * wv);
    ctx.strokeStyle = O; ctx.lineWidth = r * 0.36; ctx.stroke();
    ctx.strokeStyle = v.body; ctx.lineWidth = r * 0.26; ctx.stroke();
    const kx = -r * 1.62, ky = r * 0.12 * wv;
    ctx.beginPath();
    for (let k = 0; k < 6; k++) { const a = (k * Math.PI) / 3, q = r * (k % 2 ? 0.17 : 0.24); const x = kx + Math.cos(a) * q, y = ky + Math.sin(a) * q; if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
    ctx.closePath(); ctx.fillStyle = v.bone; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = O; ctx.stroke();
    // Beine (kurz, seitlich, Krallen hell)
    for (let k = 0; k < 4; k++) {
      const fx = k < 2 ? r * 0.38 : -r * 0.32, s = k % 2 ? 1 : -1, st = Math.sin(t * 4 + k * 1.7) * r * 0.06;
      ctx.beginPath(); ctx.moveTo(fx, s * r * 0.4); ctx.lineTo(fx + st + r * 0.12, s * r * 0.82);
      ctx.strokeStyle = O; ctx.lineWidth = r * 0.24; ctx.stroke(); ctx.strokeStyle = v.dark; ctx.lineWidth = r * 0.15; ctx.stroke();
      circle(ctx, fx + st + r * 0.14, s * r * 0.86, r * 0.06, v.bone, null, 0);
    }
    // Rumpf: breites, flaches Oval
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.82, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = O; ctx.stroke();
    // angelegte Flügel: schmale Dreiecke längs des Rückens
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.moveTo(r * 0.35, s * r * 0.2); ctx.lineTo(-r * 0.75, s * r * 0.5); ctx.lineTo(-r * 0.55, s * r * 0.18); ctx.closePath();
      ctx.fillStyle = v.wing; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = O; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.2, s * r * 0.24); ctx.lineTo(-r * 0.6, s * r * 0.42); ctx.lineWidth = 1; ctx.strokeStyle = v.vein; ctx.stroke(); // dünne Glutader
    }
    // Rückenspalt mit Kern
    ctx.beginPath(); ctx.ellipse(-r * 0.08, 0, r * 0.32, r * (v.molten ? 0.12 : 0.08), 0, 0, Math.PI * 2);
    ctx.fillStyle = v.core; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = O; ctx.stroke();
    if (v.molten) { // Phase 3 „Schmelzkern“: Risse vom Kern aus
      ctx.strokeStyle = v.vein; ctx.lineWidth = 1.4; ctx.beginPath();
      ctx.moveTo(r * 0.24, 0); ctx.lineTo(r * 0.5, -r * 0.2); ctx.moveTo(-r * 0.4, 0); ctx.lineTo(-r * 0.62, r * 0.22); ctx.moveTo(-r * 0.1, r * 0.1); ctx.lineTo(-r * 0.05, r * 0.38);
      ctx.stroke();
    }
    // Schulterstacheln (Knochen)
    for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 2; k++) {
      const bx = r * (0.42 - k * 0.22), by = s * r * (0.42 + k * 0.04);
      ctx.beginPath(); ctx.moveTo(bx + r * 0.08, by); ctx.lineTo(bx - r * 0.12, by + s * r * 0.2); ctx.lineTo(bx - r * 0.1, by); ctx.closePath();
      ctx.fillStyle = v.bone; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = O; ctx.stroke();
    }
    // Kopf: flache Schnauze, zwei Hörner nach hinten
    ctx.beginPath(); ctx.moveTo(r * 0.7, -r * 0.26); ctx.lineTo(r * 1.22, -r * 0.14); ctx.lineTo(r * 1.3, 0); ctx.lineTo(r * 1.22, r * 0.14); ctx.lineTo(r * 0.7, r * 0.26); ctx.closePath();
    ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = O; ctx.stroke();
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.moveTo(r * 0.82, s * r * 0.2); ctx.quadraticCurveTo(r * 0.6, s * r * 0.48, r * 0.38, s * r * 0.5); ctx.lineTo(r * 0.7, s * r * 0.14); ctx.closePath();
      ctx.fillStyle = v.bone; ctx.fill(); ctx.lineWidth = 1.8; ctx.strokeStyle = O; ctx.stroke();
      circle(ctx, r * 1.0, s * r * 0.11, r * 0.05, v.eyes, null, 0);
    }
  }

  // Waldgeist „der Hainhüter“ (0.7 WB2, Steckbrief W1): knorriger Stammkern mit Jahresringen und Moos, Kranz aus 6 kreisenden Ästen
  // (Laub an den Spitzen, in Phase 2 rosa Blüten = visual.bloom), Wurzelfüße; Augen gelblich (nicht Limette). Lokal, Blick nach +x.
  function drawGrove(ctx, r, t, v) {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Wurzelfüße (unter allem): 5 knorrige Wurzeln, leicht wiegend
    for (let k = 0; k < 5; k++) {
      const a = Math.PI * 0.62 + k * Math.PI * 0.19 + Math.sin(t * 1.3 + k) * 0.04;
      const ca = Math.cos(a), sa = Math.sin(a), l = r * (1.05 + (k % 2) * 0.12);
      ctx.beginPath();
      ctx.moveTo(ca * r * 0.4, sa * r * 0.4);
      ctx.quadraticCurveTo(ca * l * 0.7 - sa * r * 0.18, sa * l * 0.7 + ca * r * 0.18, ca * l, sa * l);
      ctx.strokeStyle = v.outline; ctx.lineWidth = r * 0.26; ctx.stroke();
      ctx.strokeStyle = v.root; ctx.lineWidth = r * 0.16; ctx.stroke();
    }
    // Kranz aus 6 Ästen, dreht sich langsam
    const spin = t * 0.5;
    for (let k = 0; k < 6; k++) {
      const a = spin + (k * Math.PI) / 3;
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(r * 0.5, 0);
      ctx.quadraticCurveTo(r * 0.95, -r * 0.22, r * 1.28, -r * 0.1);
      ctx.moveTo(r * 0.92, -r * 0.14);
      ctx.lineTo(r * 1.08, r * 0.16); // Zweig
      ctx.strokeStyle = v.outline; ctx.lineWidth = r * 0.2; ctx.stroke();
      ctx.strokeStyle = v.bark; ctx.lineWidth = r * 0.11; ctx.stroke();
      // Laub an der Spitze und am Zweig
      circle(ctx, r * 1.28, -r * 0.1, r * 0.17, v.moss, v.outline, 2);
      circle(ctx, r * 1.08, r * 0.16, r * 0.12, v.mossHi, v.outline, 1.5);
      if (v.blossom) {
        circle(ctx, r * 1.34, -r * 0.2, r * 0.1, v.blossom, v.outline, 1.5);
        circle(ctx, r * 1.16, r * 0.24, r * 0.08, v.blossom, v.outline, 1.2);
        circle(ctx, r * 1.34, -r * 0.2, r * 0.035, v.eyes);
      }
      ctx.restore();
    }
    // Stammkern: knorriges Zwölfeck mit Kerben, dunkler Rand und heller Lichtrand (lesbar auf dunklem Waldboden)
    ctx.beginPath();
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6, rr = r * (k % 2 ? 0.66 : 0.76) * (1 + 0.04 * Math.sin(k * 2.3));
      if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fillStyle = v.bark; ctx.fill();
    ctx.strokeStyle = v.outline; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.strokeStyle = v.rim; ctx.lineWidth = 1.2; ctx.globalAlpha = 0.6; ctx.stroke(); ctx.globalAlpha = 1;
    // Jahresringe (Draufsicht auf den Stamm)
    ctx.strokeStyle = v.ring; ctx.lineWidth = 1.6;
    for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.arc(-r * 0.06, 0, r * 0.15 * k, 0.4 * k, Math.PI * 2 - 0.5); ctx.stroke(); }
    // Moosflecken
    circle(ctx, -r * 0.36, -r * 0.34, r * 0.17, v.moss);
    circle(ctx, -r * 0.42, r * 0.3, r * 0.13, v.moss);
    circle(ctx, -r * 0.2, r * 0.48, r * 0.09, v.mossHi);
    if (v.blossom) circle(ctx, -r * 0.1, 0, r * 0.14, v.blossom, v.outline, 1.5); // Blüte im Herz des Stamms (Phase 2)
    // Augen: zwei gelbliche Schlitze nach vorn
    const glow = 0.75 + 0.25 * Math.sin(t * 2.4);
    ctx.fillStyle = v.eyes;
    ctx.globalAlpha = glow;
    for (let s2 = -1; s2 <= 1; s2 += 2) {
      ctx.beginPath();
      ctx.ellipse(r * 0.44, s2 * r * 0.2, r * 0.1, r * 0.055, s2 * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.lineCap = 'butt';
  }

  // Sturmfürst Aeryx: riesiger Donnervogel (Draufsicht, Blick in +x) – schiefergraue Schwingen mit gelbweißen Blitzadern,
  // Fächerschwanz, Federkamm, Hakenschnabel, leuchtende Augen; zwischen den Flügelspitzen springen Funken
  function drawAeryx(ctx, r, t, v) {
    const flap = 0.5 + 0.5 * Math.sin(t * 3.2);
    const pulse = 0.5 + 0.5 * Math.sin(t * 7);
    ctx.lineJoin = 'round';
    // Fächerschwanz
    for (let k = -3; k <= 3; k++) {
      const a = Math.PI + k * 0.17 + Math.sin(t * 2 + k) * 0.03;
      const len = r * (1.35 - Math.abs(k) * 0.08);
      ctx.save();
      ctx.rotate(a);
      ctx.beginPath();
      ctx.moveTo(r * 0.3, -r * 0.1);
      ctx.quadraticCurveTo(len * 0.7, -r * 0.2, len + r * 0.1, 0);
      ctx.quadraticCurveTo(len * 0.7, r * 0.2, r * 0.3, r * 0.1);
      ctx.closePath();
      ctx.fillStyle = k % 2 ? v.body : v.dark;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      circle(ctx, len, 0, r * 0.07, v.accent);
      ctx.restore();
    }
    // Schwingen: fünf Schwungfedern je Seite, Blitzader vom Bug zur Spitze
    for (let si = 0; si < 2; si++) {
      const s = si ? 1 : -1;
      const span = r * (2.2 + 0.35 * flap);
      for (let k = 4; k >= 0; k--) {
        const tipX = -r * (0.15 + 0.32 * k) - r * 0.25 * flap;
        const tipY = s * (span - k * r * 0.22);
        ctx.beginPath();
        ctx.moveTo(r * 0.25 - r * 0.12 * k, s * r * 0.35);
        ctx.quadraticCurveTo(tipX + r * 0.45, s * (r * 0.5 + (span - k * r * 0.22) * 0.55), tipX, tipY);
        ctx.quadraticCurveTo(tipX - r * 0.15, s * (r * 0.4 + (span - k * r * 0.22) * 0.5), -r * 0.35 - r * 0.1 * k, s * r * 0.3);
        ctx.closePath();
        ctx.fillStyle = k % 2 ? v.dark : v.body;
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 1.8;
        ctx.stroke();
        circle(ctx, tipX, tipY, r * 0.06, '#fff6cf');
      }
      ctx.beginPath(); // Blitzader
      ctx.moveTo(r * 0.15, s * r * 0.45);
      ctx.lineTo(-r * 0.05, s * r * 0.95);
      ctx.lineTo(r * 0.1, s * r * 1.15);
      ctx.lineTo(-r * 0.25, s * r * 1.65);
      ctx.lineTo(-r * 0.1, s * r * 1.8);
      ctx.lineTo(-r * 0.4 - r * 0.2 * flap, s * span * 0.95);
      strokeZap(ctx, v.accent, 2.2);
    }
    // Funken zwischen den Flügelspitzen (hinter dem Körper)
    ctx.beginPath();
    zap(ctx, -r * 0.5, -r * 1.9, -r * 1.1, -r * 0.6, r * 0.18, t);
    zap(ctx, -r * 0.5, r * 1.9, -r * 1.1, r * 0.6, r * 0.18, t + 0.5);
    ctx.strokeStyle = hexAlpha('#fff6cf', 0.5 + 0.4 * pulse);
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Körper
    ctx.beginPath();
    ctx.ellipse(-r * 0.05, 0, r * 0.85, r * 0.55, 0, 0, TAU);
    ctx.fillStyle = v.body;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let k = 0; k < 3; k++) { // Brustfedern
      ctx.beginPath();
      ctx.arc(r * (0.25 - k * 0.28), 0, r * 0.3, -1.1, 1.1);
      ctx.strokeStyle = v.dark;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.beginPath(); // Blitz über den Rücken
    ctx.moveTo(-r * 0.75, 0);
    ctx.lineTo(-r * 0.35, -r * 0.12);
    ctx.lineTo(-r * 0.2, r * 0.1);
    ctx.lineTo(r * 0.25, -r * 0.05);
    strokeZap(ctx, v.accent, 2.4);
    circle(ctx, -r * 0.05, 0, r * (0.13 + 0.04 * pulse), hexAlpha(v.accent, 0.8)); // glühender Kern
    // Kopf mit Federkamm (über dem Kopf nach hinten gelegt, weht leicht)
    circle(ctx, r * 0.85, 0, r * 0.36, v.body, OUTLINE, 2.5);
    for (let k = -2; k <= 2; k++) {
      ctx.save();
      ctx.translate(r * 1.0, 0);
      ctx.rotate(Math.PI + k * 0.3 + Math.sin(t * 5 + k) * 0.04);
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.08);
      ctx.lineTo(r * (0.95 - Math.abs(k) * 0.14), 0);
      ctx.lineTo(0, r * 0.08);
      ctx.closePath();
      ctx.fillStyle = k === 0 ? v.accent : v.crest;
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();
    }
    ctx.beginPath(); // Hakenschnabel
    ctx.moveTo(r * 1.1, -r * 0.16);
    ctx.quadraticCurveTo(r * 1.5, -r * 0.1, r * 1.55, r * 0.06);
    ctx.lineTo(r * 1.1, r * 0.16);
    ctx.closePath();
    ctx.fillStyle = v.beak;
    ctx.fill();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    circle(ctx, r * 0.98, -r * 0.17, r * (0.12 + 0.03 * pulse), hexAlpha(v.eyes, 0.35)); // Augenleuchten
    circle(ctx, r * 0.98, r * 0.17, r * (0.12 + 0.03 * pulse), hexAlpha(v.eyes, 0.35));
    eyes(ctx, r * 0.98, r * 0.17, Math.max(2, r * 0.07), v.eyes);
  }

  function diamond(ctx, w, h, fill) {
    ctx.beginPath();
    ctx.moveTo(h, 0);
    ctx.lineTo(0, w);
    ctx.lineTo(-h, 0);
    ctx.lineTo(0, -w);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
    ctx.stroke();
  }

  // ---------- Turm-Gegner B1–B4 (0.6 T3, Vorgaben art-director) ----------
  // Fester Teil als Formen-Bild (body), bewegte Teile live mit wenigen Umrissen (under/over). Blick nach +x.

  // Flammengeist (überarbeitet nach Kontaktbogen T3): Flamme mit Magenta-Feuer – runder Kopf vorn, flackernde Flammenzungen nach hinten
  // (live), heller Glutkern (gelbweiß, v.core) und helle Kontur (v.rim); Leuchtkugel an der Hand (Fernkampf). Kein Warn-Orange.
  const L_WISP = {
    motion(ctx, r, t) {
      ctx.translate(0, Math.sin(t * 3) * r * 0.08); // schwebt
    },
    under(ctx, r, t, v) {
      // drei Flammenzungen, unterschiedlich lang und flackernd
      for (let k = 0; k < 3; k++) {
        const y0 = (k - 1) * r * 0.38;
        const len = r * (1.25 + 0.35 * Math.sin(t * (9 + k * 2.3) + k * 1.7)) * (k === 1 ? 1.25 : 0.9);
        const sway = Math.sin(t * 7 + k * 2.1) * r * 0.25;
        ctx.fillStyle = hexAlpha(k === 1 ? v.accent : v.body, 0.85);
        ctx.beginPath();
        ctx.moveTo(-r * 0.3, y0 - r * 0.3);
        ctx.quadraticCurveTo(-r * 0.3 - len * 0.6, y0 - r * 0.2 + sway * 0.5, -r * 0.3 - len, y0 + sway);
        ctx.quadraticCurveTo(-r * 0.3 - len * 0.6, y0 + r * 0.2 + sway * 0.5, -r * 0.3, y0 + r * 0.3);
        ctx.closePath();
        ctx.fill();
      }
    },
    body(ctx, r, v) {
      ctx.fillStyle = v.body;
      ctx.strokeStyle = v.rim || OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath(); // Flammenkörper: rund vorn, drei Spitzen hinten
      ctx.moveTo(r * 0.9, 0);
      ctx.quadraticCurveTo(r * 0.8, -r * 0.85, 0, -r * 0.8);
      ctx.lineTo(-r * 0.75, -r * 0.62);
      ctx.lineTo(-r * 0.45, -r * 0.25);
      ctx.lineTo(-r * 0.95, 0);
      ctx.lineTo(-r * 0.45, r * 0.25);
      ctx.lineTo(-r * 0.75, r * 0.62);
      ctx.lineTo(0, r * 0.8);
      ctx.quadraticCurveTo(r * 0.8, r * 0.85, r * 0.9, 0);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = v.accent; // innere Flamme
      ctx.beginPath();
      ctx.moveTo(r * 0.6, 0);
      ctx.quadraticCurveTo(r * 0.5, -r * 0.5, -r * 0.1, -r * 0.42);
      ctx.lineTo(-r * 0.55, 0);
      ctx.lineTo(-r * 0.1, r * 0.42);
      ctx.quadraticCurveTo(r * 0.5, r * 0.5, r * 0.6, 0);
      ctx.fill();
      circle(ctx, r * 0.1, 0, r * 0.3, hexAlpha(v.core, 0.45)); // Glutkern mit Schein
      circle(ctx, r * 0.1, 0, r * 0.17, v.core);
      eyes(ctx, r * 0.5, r * 0.24, Math.max(1.5, r * 0.1), v.eyes);
    },
    over(ctx, r, t, v) {
      const p = 0.75 + 0.25 * Math.sin(t * 9);
      circle(ctx, r * 0.7, r * 0.75, r * 0.32 * p, hexAlpha(v.accent, 0.45)); // Leuchtkugel (Schein)
      circle(ctx, r * 0.7, r * 0.75, r * 0.17, v.core);
    },
  };

  // Lavagolem (nach Kontaktbogen T3, keine Kiste mehr): Draufsicht – breite Schultern, kleiner Kopf vorn, zwei Arme mit Fäusten
  // (live, schwingen gegenläufig), helle Glutrisse (v.crack, Magenta-Rosa) und gelbweißer Glutkern (v.core) in der Brust.
  const L_MAGMAGOLEM = {
    motion(ctx, r, t) {
      ctx.rotate(Math.sin(t * 3) * 0.04);
    },
    under(ctx, r, t, v) {
      ctx.lineCap = 'round';
      for (const side of [-1, 1]) {
        const swing = Math.sin(t * 3 + (side > 0 ? Math.PI : 0)) * r * 0.14;
        const fx = r * 0.62 + swing;
        const fy = side * r * 1.02;
        ctx.strokeStyle = v.body;
        ctx.lineWidth = r * 0.34;
        ctx.beginPath();
        ctx.moveTo(-r * 0.05, side * r * 0.7);
        ctx.lineTo(fx, fy);
        ctx.stroke();
        circle(ctx, fx, fy, r * 0.3, v.body); // gefüllte Faust mit drei hellen Knöcheln (kein Ring – sah wie ein Rad aus)
        for (let k = -1; k <= 1; k++) circle(ctx, fx + r * 0.18, fy + k * r * 0.13, Math.max(1.2, r * 0.07), v.crack);
      }
    },
    body(ctx, r, v) {
      ctx.fillStyle = v.body;
      ctx.strokeStyle = v.rim || OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); // Schultern/Rumpf: breiter Steinblock mit gebrochenen Kanten
      ctx.moveTo(r * 0.35, -r * 0.55);
      ctx.lineTo(r * 0.1, -r * 0.92);
      ctx.lineTo(-r * 0.45, -r * 0.85);
      ctx.lineTo(-r * 0.7, -r * 0.4);
      ctx.lineTo(-r * 0.7, r * 0.4);
      ctx.lineTo(-r * 0.45, r * 0.85);
      ctx.lineTo(r * 0.1, r * 0.92);
      ctx.lineTo(r * 0.35, r * 0.55);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = v.body; // Kopf vorn
      ctx.beginPath();
      ctx.moveTo(r * 0.3, -r * 0.32);
      ctx.lineTo(r * 0.72, -r * 0.24);
      ctx.lineTo(r * 0.82, 0);
      ctx.lineTo(r * 0.72, r * 0.24);
      ctx.lineTo(r * 0.3, r * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.lineCap = 'round'; // Glutrisse
      line(ctx, -r * 0.55, -r * 0.3, -r * 0.15, -r * 0.05, v.crack, 2);
      line(ctx, -r * 0.15, -r * 0.05, -r * 0.3, r * 0.45, v.crack, 2);
      line(ctx, 0, -r * 0.75, -r * 0.2, -r * 0.4, v.crack, 1.5);
      line(ctx, -r * 0.4, r * 0.7, -r * 0.05, r * 0.5, v.crack, 1.5);
      circle(ctx, -r * 0.15, 0, r * 0.26, hexAlpha(v.core, 0.4)); // Glutkern
      circle(ctx, -r * 0.15, 0, r * 0.14, v.core);
      line(ctx, r * 0.58, -r * 0.14, r * 0.7, -r * 0.1, v.eyes, 2.5); // Augenschlitze
      line(ctx, r * 0.58, r * 0.14, r * 0.7, r * 0.1, v.eyes, 2.5);
    },
  };

  // Erdwächter (eigene Form statt Golem): flacher, breiter Fels-Rücken mit Schildplatte vorn, Moosflecken (v.accent),
  // Runenspalt (v.eyes) – niedrig und breit, klar anders als der Lavagolem.
  const L_WARDEN = {
    motion(ctx, r, t) {
      ctx.scale(1, 1 + Math.sin(t * 2) * 0.03);
    },
    body(ctx, r, v) {
      ctx.fillStyle = v.body;
      ctx.strokeStyle = v.rim || OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); // Rücken: breites Oval aus Platten
      ctx.ellipse(-r * 0.15, 0, r * 0.7, r * 1.0, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = hexAlpha('#000000', 0.35); // Plattenfugen
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.15, -r * 1.0); ctx.lineTo(-r * 0.15, r * 1.0);
      ctx.moveTo(-r * 0.8, -r * 0.35); ctx.lineTo(r * 0.5, -r * 0.35);
      ctx.moveTo(-r * 0.8, r * 0.35); ctx.lineTo(r * 0.5, r * 0.35);
      ctx.stroke();
      circle(ctx, -r * 0.45, -r * 0.55, r * 0.18, v.accent); // Moos
      circle(ctx, -r * 0.3, r * 0.6, r * 0.14, v.accent);
      circle(ctx, -r * 0.6, r * 0.15, r * 0.1, v.accent);
      ctx.fillStyle = v.plate || v.body; // Schildplatte vorn
      ctx.strokeStyle = v.rim || OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(r * 0.35, -r * 0.85);
      ctx.quadraticCurveTo(r * 1.0, 0, r * 0.35, r * 0.85);
      ctx.lineTo(r * 0.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      line(ctx, r * 0.62, -r * 0.3, r * 0.62, r * 0.3, v.eyes, 2); // Runenspalt
    },
  };

  // Magmaschnecke: Körper vorn, hohe Spiralschale hinten (Magenta-Spirale), Augenstiele (live); Lava nur als schmaler Saum
  const L_SNAIL = {
    motion(ctx, r, t) {
      ctx.scale(1 + Math.sin(t * 2.4) * 0.04, 1);
    },
    body(ctx, r, v) {
      ctx.fillStyle = v.body;
      ctx.strokeStyle = v.rim || OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(r * 0.05, 0, r * 1.05, r * 0.55, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = hexAlpha(v.lava, 0.55); // glühender Saum am Fuß (Lava, sparsam)
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(r * 0.05, 0, r * 1.0, r * 0.5, 0, Math.PI * 0.6, Math.PI * 1.4);
      ctx.stroke();
      circle(ctx, -r * 0.25, 0, r * 0.72, v.shell, v.rim || OUTLINE, 2.5);
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = Math.max(1.5, r * 0.09);
      ctx.beginPath();
      for (let i = 0; i <= 28; i++) {
        const a = i * 0.42;
        const rr = r * 0.62 * (1 - i / 32);
        const x = -r * 0.25 + Math.cos(a) * rr;
        const y = Math.sin(a) * rr;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      if (v.core) circle(ctx, -r * 0.25, 0, r * 0.12, v.core); // Glutkern in der Schalenmitte
    },
    over(ctx, r, t, v) {
      ctx.lineCap = 'round';
      ctx.strokeStyle = v.body;
      ctx.lineWidth = Math.max(1.5, r * 0.09);
      const w = Math.sin(t * 4) * r * 0.08;
      ctx.beginPath();
      ctx.moveTo(r * 0.85, -r * 0.15);
      ctx.lineTo(r * 1.25, -r * 0.38 + w);
      ctx.moveTo(r * 0.85, r * 0.15);
      ctx.lineTo(r * 1.25, r * 0.38 - w);
      ctx.stroke();
      circle(ctx, r * 1.25, -r * 0.38 + w, Math.max(1.5, r * 0.1), v.eyes);
      circle(ctx, r * 1.25, r * 0.38 - w, Math.max(1.5, r * 0.1), v.eyes);
    },
  };

  // Brandungsgeist: Halbmond-Welle mit Schaumkrone (live), Spitze nach +x
  const L_WAVE = {
    motion(ctx, r, t) {
      const s = Math.sin(t * 8) * 0.07;
      ctx.scale(1 - s, 1 + s);
    },
    body(ctx, r, v) {
      ctx.fillStyle = v.body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(r * 1.05, 0);
      ctx.quadraticCurveTo(r * 0.2, -r * 1.25, -r * 0.9, -r * 0.75);
      ctx.quadraticCurveTo(-r * 0.2, -r * 0.2, -r * 0.35, 0);
      ctx.quadraticCurveTo(-r * 0.2, r * 0.2, -r * 0.9, r * 0.75);
      ctx.quadraticCurveTo(r * 0.2, r * 1.25, r * 1.05, 0);
      ctx.fill();
      ctx.stroke();
      eyes(ctx, r * 0.45, r * 0.22, Math.max(1.5, r * 0.12), v.eyes);
    },
    over(ctx, r, t, v) {
      ctx.fillStyle = hexAlpha(v.accent, 0.85);
      for (let k = 0; k < 3; k++) {
        const a = -1 + k + Math.sin(t * 6 + k) * 0.15;
        ctx.beginPath();
        ctx.arc(r * 0.65 + Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.55, r * 0.17, 0, TAU);
        ctx.fill();
      }
    },
  };

  // Tiefseeschlinger: längliche Walze mit Ringbändern (rollen live mit), Stachelreihen an den Seiten
  const L_ROLLER = {
    body(ctx, r, v) {
      ctx.fillStyle = v.body;
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.1, r * 0.72, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = v.accent;
      for (const s of [-1, 1]) {
        for (let k = 0; k < 5; k++) {
          const x = -r * 0.7 + k * r * 0.35;
          ctx.beginPath();
          ctx.moveTo(x - r * 0.1, s * r * 0.62);
          ctx.lineTo(x, s * r * 0.92);
          ctx.lineTo(x + r * 0.1, s * r * 0.62);
          ctx.fill();
        }
      }
      eyes(ctx, r * 0.85, r * 0.22, Math.max(2, r * 0.08), v.eyes);
    },
    over(ctx, r, t, v) {
      ctx.strokeStyle = hexAlpha(v.accent, 0.8);
      ctx.lineWidth = Math.max(2, r * 0.1);
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const u = ((k / 4 + t * 0.6) % 1) * 1.5 - 0.75;
        const x = u * r;
        const h = r * 0.68 * Math.sqrt(Math.max(0, 1 - (u / 1.1) * (u / 1.1)));
        ctx.moveTo(x, -h);
        ctx.lineTo(x, h);
      }
      ctx.stroke();
    },
  };

  // Quallenschirm: Halbkugel-Schirm (70 % Deckkraft, kein Cyan) mit 4 Fäden (live)
  const L_JELLY = {
    motion(ctx, r, t) {
      const s = Math.sin(t * 3.5) * 0.06;
      ctx.scale(1 + s, 1 - s);
    },
    under(ctx, r, t, v) {
      ctx.lineCap = 'round';
      ctx.strokeStyle = hexAlpha(v.accent, 0.8);
      ctx.lineWidth = Math.max(1.2, r * 0.08);
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const y = (k - 1.5) * r * 0.32;
        ctx.moveTo(-r * 0.3, y);
        ctx.quadraticCurveTo(-r * 1.0, y + Math.sin(t * 5 + k) * r * 0.25, -r * 1.6, y + Math.sin(t * 5 + k + 1) * r * 0.2);
      }
      ctx.stroke();
    },
    body(ctx, r, v) {
      ctx.fillStyle = hexAlpha(v.body, 0.7);
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, -Math.PI / 2, Math.PI / 2);
      ctx.quadraticCurveTo(-r * 0.25, r * 0.45, -r * 0.3, 0);
      ctx.quadraticCurveTo(-r * 0.25, -r * 0.45, 0, -r * 0.9);
      ctx.fill();
      ctx.stroke();
      circle(ctx, r * 0.3, -r * 0.3, r * 0.22, 'rgba(255, 255, 255, 0.35)');
      eyes(ctx, r * 0.5, r * 0.2, Math.max(1.5, r * 0.09), v.eyes);
    },
  };

  // Wurzelgreifer: Knäuel aus Wurzeln, 5 Wurzelfinger nach vorn (live), eine lange Wurzel
  const L_ROOTLING = {
    under(ctx, r, t, v) {
      ctx.lineCap = 'round';
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = Math.max(2, r * 0.14);
      ctx.beginPath();
      for (let k = 0; k < 5; k++) {
        const a = (k - 2) * 0.42 + Math.sin(t * 6 + k) * 0.12;
        const l = k === 2 ? 1.55 : 1.2;
        ctx.moveTo(r * 0.4, 0);
        ctx.quadraticCurveTo(r * 0.9 * Math.cos(a), r * 0.9 * Math.sin(a) + r * 0.15, r * l * Math.cos(a), r * l * Math.sin(a));
      }
      ctx.stroke();
    },
    body(ctx, r, v) {
      circle(ctx, 0, 0, r * 0.8, v.body, OUTLINE, 2.5);
      ctx.strokeStyle = v.accent;
      ctx.lineWidth = Math.max(1.5, r * 0.08);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.55, 0.4, 2.6);
      ctx.moveTo(-r * 0.5, -r * 0.2);
      ctx.quadraticCurveTo(-r * 0.1, -r * 0.6, r * 0.3, -r * 0.45);
      ctx.stroke();
      eyes(ctx, r * 0.4, r * 0.22, Math.max(1.5, r * 0.1), v.eyes);
    },
  };

  // Grabwurm: drei Segmente (live, wellend), vorn ein Ring aus Zähnen, Maul offen nach +x
  const L_WORM = {
    under(ctx, r, t, v) {
      for (let k = 2; k >= 1; k--) {
        const y = Math.sin(t * 8 - k * 1.3) * r * 0.25;
        circle(ctx, -k * r * 0.85, y, r * (0.85 - k * 0.12), v.body, OUTLINE, 2);
        circle(ctx, -k * r * 0.85, y, r * (0.45 - k * 0.08), hexAlpha(v.accent, 0.6));
      }
    },
    body(ctx, r, v) {
      circle(ctx, 0, 0, r * 0.9, v.body, OUTLINE, 2.5);
      circle(ctx, r * 0.2, 0, r * 0.52, '#1a160f');
      ctx.fillStyle = v.accent;
      for (let k = 0; k < 8; k++) {
        const a = (TAU * k) / 8;
        ctx.beginPath();
        ctx.moveTo(r * 0.2 + Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55);
        ctx.lineTo(r * 0.2 + Math.cos(a + 0.2) * r * 0.32, Math.sin(a + 0.2) * r * 0.32);
        ctx.lineTo(r * 0.2 + Math.cos(a + 0.4) * r * 0.55, Math.sin(a + 0.4) * r * 0.55);
        ctx.fill();
      }
      eyes(ctx, -r * 0.35, r * 0.55, Math.max(1.2, r * 0.1), v.eyes);
    },
  };

  function drawWisp(ctx, r, t, v) { layered(ctx, L_WISP, r, t, v, false); }
  function drawMagmaGolem(ctx, r, t, v) { layered(ctx, L_MAGMAGOLEM, r, t, v, false); }
  function drawWarden(ctx, r, t, v) { layered(ctx, L_WARDEN, r, t, v, false); }
  function drawSnail(ctx, r, t, v) { layered(ctx, L_SNAIL, r, t, v, false); }
  function drawWave(ctx, r, t, v) { layered(ctx, L_WAVE, r, t, v, false); }
  function drawRoller(ctx, r, t, v) { layered(ctx, L_ROLLER, r, t, v, false); }
  function drawJelly(ctx, r, t, v) { layered(ctx, L_JELLY, r, t, v, false); }
  function drawRootling(ctx, r, t, v) { layered(ctx, L_ROOTLING, r, t, v, false); }
  function drawWorm(ctx, r, t, v) { layered(ctx, L_WORM, r, t, v, false); }

  // feste Strichmuster (keine neuen Arrays beim Zeichnen)
  const DASH_ELITE = [6, 4];
  const DASH_LINE = [12, 9];
  const DASH_NONE = [];

  // ---------- Turm B8–B10 (0.6 T3 Teil 3, art-director): neue Formen, live gezeichnet (wenige Pfade, ohne Allokation) ----------
  // Geschützturm (N5): runde Bodenplatte mit 4 Schrauben, Sockelring, runder schlanker Lauf in Blickrichtung (+x), Mündungsring.
  // Boss-Geschütze (Ferrumgor, T4) bekommen einen eckigen Messing-Sockel – Unterschied am Umriss (boss-designer).
  function drawTurret(ctx, r, t, v) {
    circle(ctx, 0, 0, r, v.body, v.rim, 2);
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + (TAU * k) / 4;
      circle(ctx, Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78, Math.max(1.5, r * 0.09), v.accent);
    }
    circle(ctx, 0, 0, r * 0.6, kit.rgba('#1a1d22', 0.95), v.accent, 2);
    line(ctx, 0, 0, r * 1.15, 0, v.rim, r * 0.34);
    line(ctx, 0, 0, r * 1.12, 0, '#1a1d22', r * 0.2);
    circle(ctx, r * 1.15, 0, r * 0.2, null, v.accent, 2);
    circle(ctx, 0, 0, r * 0.22, v.eyes);
  }

  // Kampfroboter: abgerundetes Quadrat, Schulterleiste (Messing), rechter Arm mit Lauf, Kopf mit Augenstrich (Lampe)
  function drawRobot(ctx, r, t, v) {
    const s = r * 0.8;
    ctx.fillStyle = v.body;
    ctx.strokeStyle = v.rim;
    ctx.lineWidth = 2;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(-s, -s, s * 2, s * 2, r * 0.28);
    else ctx.rect(-s, -s, s * 2, s * 2);
    ctx.fill();
    ctx.stroke();
    line(ctx, -s * 0.2, -s * 1.05, -s * 0.2, s * 1.05, v.accent, r * 0.22); // Schulterleiste quer zur Blickrichtung
    line(ctx, r * 0.2, s * 0.95, r * 1.25, s * 0.95, v.rim, r * 0.26); // Arm mit Lauf
    line(ctx, r * 0.2, s * 0.95, r * 1.22, s * 0.95, '#1a1d22', r * 0.12);
    circle(ctx, r * 0.35, 0, r * 0.34, '#22262c', v.rim, 1.5);
    line(ctx, r * 0.5, -r * 0.18, r * 0.5, r * 0.18, v.eyes, 2.5);
    circle(ctx, r * 0.68, 0, r * 0.08, v.core);
  }

  // Seraphkugel: Kugel mit 6 kleinen Sechseck-Waben im Kranz und zwei kurzen Federflügeln, schwebt (leichtes Wippen)
  function drawSeraph(ctx, r, t, v) {
    const bob = Math.sin(t * 3) * r * 0.06;
    for (let k = 0; k < 2; k++) { // Flügel quer zur Blickrichtung (ohne Array je Bild)
      const side = k ? 1 : -1;
      ctx.fillStyle = kit.rgba(v.accent, 0.85);
      ctx.strokeStyle = v.rim;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, side * r * 0.4);
      ctx.quadraticCurveTo(-r * 0.9, side * (r * 1.25 + bob), -r * 0.55, side * r * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    for (let k = 0; k < 6; k++) {
      const a = t * 0.8 + (TAU * k) / 6;
      hexagon(ctx, Math.cos(a) * r * 0.85, Math.sin(a) * r * 0.85, r * 0.2, null, kit.rgba(v.accent, 0.9), 1.2);
    }
    circle(ctx, 0, bob, r * 0.55, v.body, v.rim, 2);
    circle(ctx, r * 0.12, bob, r * 0.22, v.core);
    circle(ctx, r * 0.18, bob, r * 0.09, v.eyes);
  }

  // Scherbe (Scherbenkern/Scherbchen): fünfspitzige ungleiche Scherbe, helle Bruchlinie quer (Kernfarbe), Augenpunkte
  const SHARD_LEN = [1.0, 0.62, 0.9, 0.7, 0.82];
  function drawShard(ctx, r, t, v) {
    ctx.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = (TAU * k) / 5 + t * 0.6, b = a + Math.PI / 5;
      const L = r * SHARD_LEN[k];
      if (k) ctx.lineTo(Math.cos(a) * L, Math.sin(a) * L); else ctx.moveTo(Math.cos(a) * L, Math.sin(a) * L);
      ctx.lineTo(Math.cos(b) * r * 0.45, Math.sin(b) * r * 0.45);
    }
    ctx.closePath();
    ctx.fillStyle = v.body;
    ctx.strokeStyle = v.rim;
    ctx.lineWidth = r < 9 ? 1.5 : 2;
    ctx.lineJoin = 'miter';
    ctx.fill();
    ctx.stroke();
    line(ctx, -r * 0.5, -r * 0.2, r * 0.45, r * 0.25, v.core, 1.5);
    eyes(ctx, r * 0.35, r * 0.2, Math.max(1.2, r * 0.12), v.eyes);
  }

  function hexagon(ctx, x, y, s, fill, stroke, lw) {
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (TAU * k) / 6;
      if (k) ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s); else ctx.moveTo(x + Math.cos(a) * s, y + Math.sin(a) * s);
    }
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); }
  }

  // ---------- Turm-Eliten T4 A3 (art-director): dunkle 2-px-Kontur, B1 mit hellem Rand, Silhouetten klar verschieden ----------
  function contour(ctx, dark, rim, lw) { // erst dunkler Umriss, dann heller Rand darüber
    ctx.strokeStyle = dark;
    ctx.lineWidth = lw + 2.5;
    ctx.stroke();
    if (rim) { ctx.strokeStyle = rim; ctx.lineWidth = lw; ctx.stroke(); }
  }

  // Brandhüter: massiger Basalt-Rumpf, breite Schultern; Kohlenkorb (live, drawExtra 'basket') auf dem Rücken, Kettenkugel schwingt
  const L_BRAND = {
    motion(ctx, r, t) { ctx.scale(1, 1 + Math.sin(t * 1.8) * 0.025); },
    under(ctx, r, t, v) { // Kettenkugel an der rechten Hand
      const a = Math.sin(t * 2.2) * 0.6 + 0.4;
      const hx = r * 0.35, hy = r * 0.95, bx = hx + Math.cos(a) * r * 0.75, by = hy + Math.sin(a) * r * 0.55;
      line(ctx, hx, hy, bx, by, v.strut, 2);
      circle(ctx, bx, by, r * 0.26, v.dark, v.rim, 1.5);
      circle(ctx, bx, by, r * 0.1, v.glow);
    },
    body(ctx, r, v) {
      ctx.fillStyle = v.shoulder;
      ctx.beginPath();
      ctx.ellipse(-r * 0.05, 0, r * 0.72, r * 1.08, 0, 0, TAU);
      ctx.fill();
      contour(ctx, v.dark, v.rim, 2);
      ctx.fillStyle = v.body;
      ctx.beginPath();
      ctx.ellipse(r * 0.05, 0, r * 0.55, r * 0.7, 0, 0, TAU);
      ctx.fill();
      contour(ctx, v.dark, null, 1.5);
      ctx.strokeStyle = hexAlpha(v.strut, 0.7); // Glutfugen im Basalt (sparsam)
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, -r * 0.7); ctx.lineTo(-r * 0.1, -r * 0.35);
      ctx.moveTo(-r * 0.25, r * 0.75); ctx.lineTo(-r * 0.05, r * 0.4);
      ctx.stroke();
      circle(ctx, r * 0.42, 0, r * 0.3, v.body, v.dark, 2.5); // Kopf
      circle(ctx, r * 0.42, 0, r * 0.3, null, v.rim, 1);
      eyes(ctx, r * 0.58, r * 0.12, Math.max(1.5, r * 0.07), v.eyes);
    },
  };
  function drawBrandHueter(ctx, r, t, v) { layered(ctx, L_BRAND, r, t, v, false); }

  // Steinhirte: Hirsch von oben – ovaler Leib, Kopf vorn, weit ausladendes Geweih mit Knospen
  const L_STAG = {
    motion(ctx, r, t) { ctx.rotate(Math.sin(t * 1.6) * 0.04); },
    body(ctx, r, v) {
      ctx.fillStyle = v.body;
      ctx.beginPath();
      ctx.ellipse(-r * 0.15, 0, r * 1.0, r * 0.66, 0, 0, TAU);
      ctx.fill();
      contour(ctx, v.dark, v.rim, 2);
      ctx.strokeStyle = hexAlpha('#000000', 0.3); // Rückenlinie
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-r * 1.0, 0); ctx.lineTo(r * 0.5, 0); ctx.stroke();
      // Geweih: zwei Stangen mit je zwei Enden, Holz mit heller Kante
      for (let s = -1; s <= 1; s += 2) {
        ctx.beginPath();
        ctx.moveTo(r * 0.9, s * r * 0.2);
        ctx.quadraticCurveTo(r * 0.8, s * r * 0.9, r * 0.35, s * r * 1.4);
        ctx.moveTo(r * 0.84, s * r * 0.62);
        ctx.lineTo(r * 1.25, s * r * 1.0);
        ctx.moveTo(r * 0.62, s * r * 1.08);
        ctx.lineTo(r * 0.9, s * r * 1.38);
        ctx.strokeStyle = v.dark; ctx.lineWidth = 8; ctx.stroke();
        ctx.strokeStyle = v.antler; ctx.lineWidth = 5; ctx.stroke();
        ctx.strokeStyle = v.antlerEdge; ctx.lineWidth = 1.2; ctx.stroke();
        circle(ctx, r * 0.35, s * r * 1.4, 4, v.bud, v.dark, 1.2);
        circle(ctx, r * 1.25, s * r * 1.0, 4, v.bud, v.dark, 1.2);
        circle(ctx, r * 0.9, s * r * 1.38, 3.5, v.bud, v.dark, 1.2);
      }
      ctx.fillStyle = v.body; // Kopf
      ctx.beginPath();
      ctx.ellipse(r * 0.95, 0, r * 0.38, r * 0.28, 0, 0, TAU);
      ctx.fill();
      contour(ctx, v.dark, v.rim, 1.5);
      circle(ctx, r * 1.3, 0, r * 0.08, v.dark); // Nase
      eyes(ctx, r * 1.05, r * 0.16, Math.max(1.5, r * 0.07), v.eyes);
    },
  };
  function drawSteinHirte(ctx, r, t, v) { layered(ctx, L_STAG, r, t, v, false); }

  // Polwächter: Stahlritter mit Hufeisen-Schultern; Brustpol zeigt den nächsten Wechsel (Plus gelb „+“, Minus weißblau „−“)
  const POLE_PLUS = '#fff6a0', POLE_MINUS = '#9fd4ff'; // warmweiß / blauweiß – klar getrennt vom goldenen Elite-Ring
  const L_POLE = {
    motion(ctx, r, t) { ctx.scale(1, 1 + Math.sin(t * 2.4) * 0.025); },
    body(ctx, r, v) {
      circle(ctx, 0, 0, r * 0.82, v.body, v.dark, 4.5);
      circle(ctx, 0, 0, r * 0.82, null, v.edge, 1.5);
      for (let s = -1; s <= 1; s += 2) { // Hufeisen-Schultern (offen nach außen)
        ctx.beginPath();
        ctx.arc(-r * 0.05, s * r * 0.78, r * 0.36, s > 0 ? Math.PI * 1.05 : Math.PI * 0.05, s > 0 ? Math.PI * 1.95 : Math.PI * 0.95, s < 0);
        ctx.strokeStyle = v.dark; ctx.lineWidth = 8; ctx.stroke();
        ctx.strokeStyle = v.edge; ctx.lineWidth = 5; ctx.stroke();
        const ex = -r * 0.05 + r * 0.36, ey = s * r * 0.78;
        circle(ctx, ex, ey, 2.5, s > 0 ? POLE_PLUS : POLE_MINUS, v.dark, 1);
        circle(ctx, ex - r * 0.72, ey, 2.5, s > 0 ? POLE_MINUS : POLE_PLUS, v.dark, 1);
      }
      circle(ctx, -r * 0.15, 0, r * 0.42, v.helm, v.dark, 2.5); // Helm
      line(ctx, -r * 0.15, -r * 0.3, -r * 0.15, r * 0.3, v.edge, 1.5);
      const plus = v.pole !== 'minus', c = plus ? POLE_PLUS : POLE_MINUS, pr = r * 0.32, q = pr * 0.55;
      circle(ctx, r * 0.45, 0, pr + 3, hexAlpha(c, 0.3)); // Schein
      circle(ctx, r * 0.45, 0, pr, v.dark, c, 2.5);
      line(ctx, r * 0.45 - q, 0, r * 0.45 + q, 0, c, 2.5);
      if (plus) line(ctx, r * 0.45, -q, r * 0.45, q, c, 2.5);
      eyes(ctx, r * 0.05, r * 0.14, Math.max(1.5, r * 0.06), v.eyes);
    },
  };
  function drawPolWaechter(ctx, r, t, v) { layered(ctx, L_POLE, r, t, v, false); }

  // Wurzelsamen (Hindernis, live): Samenkapsel mit zwei Keimblättern; die Zündschnur-Uhr zeichnet draw() (def.burst)
  function drawSeed(ctx, r, t, v) {
    const k = 1 + Math.sin(t * 6) * 0.05;
    ctx.fillStyle = v.body;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.95 * k, r * 0.75 * k, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = '#12140e'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = v.rim; ctx.lineWidth = 1; ctx.stroke();
    for (let s = -1; s <= 1; s += 2) {
      ctx.fillStyle = v.accent;
      ctx.beginPath();
      ctx.ellipse(r * 0.2, s * r * 0.45, r * 0.5, r * 0.22, s * 0.6, 0, TAU);
      ctx.fill();
    }
    circle(ctx, 0, 0, r * 0.2, v.core);
  }

  // Ableger (Morbarg, T4 B2b): kleiner getupfter Pilz von oben, matt (nie Limette); die Reife-Uhr zeichnet draw() (def.burst)
  function drawMoldSprout(ctx, r, t, v) {
    const k = 1 + Math.sin(t * 3) * 0.04;
    ctx.fillStyle = v.body;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.95 * k, 0, TAU); ctx.fill();
    ctx.strokeStyle = v.dark; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = v.cap;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.72 * k, 0, TAU); ctx.fill();
    ctx.fillStyle = v.dots;
    ctx.beginPath();
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + 0.3, d = r * (i ? 0.48 : 0), rr = r * (i ? 0.13 : 0.18); ctx.moveTo(Math.cos(a) * d + rr, Math.sin(a) * d); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, rr, 0, TAU); }
    ctx.fill();
    ctx.strokeStyle = v.rim; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, 0, r * 0.95 * k, 0, TAU); ctx.stroke();
  }

  // Keimling (live, klein): hüpfender Samen mit zwei Blättern
  function drawSprout(ctx, r, t, v) {
    const hop = Math.abs(Math.sin(t * 7));
    ctx.save();
    ctx.scale(1 + hop * 0.12, 1 - hop * 0.08);
    circle(ctx, 0, 0, r * 0.85, v.body, '#12140e', 2.5);
    circle(ctx, 0, 0, r * 0.85, null, v.rim, 1);
    for (let s = -1; s <= 1; s += 2) {
      ctx.fillStyle = v.accent;
      ctx.beginPath();
      ctx.ellipse(-r * 0.2, s * r * 0.75, r * 0.6, r * 0.28, s * 0.5, 0, TAU);
      ctx.fill();
    }
    eyes(ctx, r * 0.4, r * 0.26, Math.max(1.2, r * 0.12), v.eyes);
    ctx.restore();
  }

  // ---------- Turm-Eliten T4 B2 (B2 Flutsaal, B6 Frosthalle, B7 Sporenkeller): gleiche Machart wie A3 (dunkle Kontur + heller Rand) ----------
  // Muschelbrecher: Krebs von oben – breiter Perlmutt-Panzer mit Rillen, sechs Beine, EINE große korallrosa Schere (rechts) + kleine Schere
  const L_CRAB = {
    motion(ctx, r, t) { ctx.rotate(Math.sin(t * 3) * 0.05); },
    under(ctx, r, t, v) { // Beine (wackeln seitlich)
      for (let s = -1; s <= 1; s += 2) for (let k = 0; k < 3; k++) {
        const bx = -r * 0.45 + k * r * 0.35, w = Math.sin(t * 8 + k * 1.7 + s) * r * 0.08;
        line(ctx, bx, s * r * 0.55, bx - r * 0.2 + w, s * r * 1.05, v.dark, 4);
        line(ctx, bx, s * r * 0.55, bx - r * 0.2 + w, s * r * 1.05, v.shell, 2);
      }
    },
    body(ctx, r, v) {
      for (let s = -1; s <= 1; s += 2) { // Scheren: rechts groß, links klein
        const big = s > 0, cx = r * (big ? 0.95 : 0.7), cy = s * r * (big ? 0.72 : 0.55), cr = r * (big ? 0.42 : 0.22);
        line(ctx, r * 0.3, s * r * 0.45, cx - cr * 0.4, cy, v.dark, big ? 7 : 5);
        line(ctx, r * 0.3, s * r * 0.45, cx - cr * 0.4, cy, v.claw, big ? 4 : 3);
        ctx.fillStyle = v.claw;
        ctx.beginPath(); ctx.ellipse(cx, cy, cr * 1.15, cr * 0.75, s * 0.35, 0, TAU); ctx.fill();
        contour(ctx, v.dark, v.clawEdge, 1.5);
        ctx.strokeStyle = v.dark; ctx.lineWidth = 2; // Scherenspalt
        ctx.beginPath(); ctx.moveTo(cx + cr * 1.1, cy); ctx.lineTo(cx + cr * 0.1, cy + s * cr * 0.15); ctx.stroke();
      }
      ctx.fillStyle = v.body; // Panzer
      ctx.beginPath(); ctx.ellipse(-r * 0.05, 0, r * 0.78, r * 0.92, 0, 0, TAU); ctx.fill();
      contour(ctx, v.dark, v.rim, 2);
      ctx.strokeStyle = hexAlpha(v.shell, 0.9); ctx.lineWidth = 1.5; // Rillen
      for (let k = 1; k <= 3; k++) { ctx.beginPath(); ctx.ellipse(-r * 0.05 - k * r * 0.12, 0, r * 0.78 * (1 - k * 0.2), r * 0.92 * (1 - k * 0.2), 0, -1.3, 1.3); ctx.stroke(); }
      for (let s = -1; s <= 1; s += 2) { // Stielaugen vorn
        line(ctx, r * 0.6, s * r * 0.2, r * 0.82, s * r * 0.28, v.dark, 3);
        circle(ctx, r * 0.84, s * r * 0.28, Math.max(2, r * 0.1), v.eyes, v.rim, 1);
      }
    },
  };
  function drawMuschelBrecher(ctx, r, t, v) { layered(ctx, L_CRAB, r, t, v, false); }

  // Splitterjäger: Jäger von oben – tannengrüner Umhang, helle Fellkapuze, langer Speer mit Eisspitze rechts nach vorn
  const L_HUNTER = {
    motion(ctx, r, t) { ctx.scale(1, 1 + Math.sin(t * 2.6) * 0.03); },
    body(ctx, r, v) {
      ctx.fillStyle = v.body; // Umhang (Tropfenform nach hinten)
      ctx.beginPath();
      ctx.moveTo(r * 0.45, -r * 0.62);
      ctx.quadraticCurveTo(-r * 0.6, -r * 0.95, -r * 1.05, 0);
      ctx.quadraticCurveTo(-r * 0.6, r * 0.95, r * 0.45, r * 0.62);
      ctx.closePath(); ctx.fill();
      contour(ctx, v.dark, v.rim, 2);
      line(ctx, -r * 0.2, -r * 0.45, -r * 0.8, -r * 0.1, hexAlpha(v.dark, 0.6), 1.5); // Falten
      line(ctx, -r * 0.2, r * 0.45, -r * 0.8, r * 0.1, hexAlpha(v.dark, 0.6), 1.5);
      line(ctx, -r * 0.1, r * 0.55, r * 1.55, r * 0.35, v.dark, 5); // Speer
      line(ctx, -r * 0.1, r * 0.55, r * 1.55, r * 0.35, v.shaft, 2.5);
      ctx.fillStyle = v.spear; ctx.beginPath();
      ctx.moveTo(r * 1.95, r * 0.3); ctx.lineTo(r * 1.5, r * 0.22); ctx.lineTo(r * 1.5, r * 0.48); ctx.closePath(); ctx.fill();
      contour(ctx, v.dark, null, 1.2);
      circle(ctx, r * 0.15, 0, r * 0.5, v.fur, v.dark, 2.5); // Fellkapuze
      ctx.strokeStyle = v.furEdge; ctx.lineWidth = 2;
      for (let k = 0; k < 7; k++) { const a = -1.9 + k * 0.63; ctx.beginPath(); ctx.moveTo(r * 0.15 + Math.cos(a) * r * 0.36, Math.sin(a) * r * 0.36); ctx.lineTo(r * 0.15 + Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5); ctx.stroke(); }
      circle(ctx, r * 0.3, 0, r * 0.24, v.dark); // Gesicht im Schatten
      eyes(ctx, r * 0.4, r * 0.1, Math.max(1.4, r * 0.06), v.eyes);
    },
  };
  function drawSplitterJaeger(ctx, r, t, v) { layered(ctx, L_HUNTER, r, t, v, false); }

  // Mahlsteinträger: gedrungener Träger im gelbgrünen Kittel; der Mühlstein auf dem Rücken ist live (drawExtra 'millstone') und
  // fehlt, solange der abgerollte Stein liegt (e.coverTime)
  const L_MILL = {
    motion(ctx, r, t) { ctx.scale(1, 1 + Math.sin(t * 1.6) * 0.03); },
    body(ctx, r, v) {
      ctx.fillStyle = v.bodyDark; // Schultern
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.7, r * 1.02, 0, 0, TAU); ctx.fill();
      contour(ctx, v.dark, v.rim, 2);
      ctx.fillStyle = v.body; // Kittel
      ctx.beginPath(); ctx.ellipse(r * 0.08, 0, r * 0.55, r * 0.75, 0, 0, TAU); ctx.fill();
      contour(ctx, v.dark, null, 1.5);
      for (let s = -1; s <= 1; s += 2) line(ctx, -r * 0.45, s * r * 0.55, r * 0.2, s * r * 0.2, v.dark, 2.5); // Tragegurte
      circle(ctx, r * 0.45, 0, r * 0.28, v.bodyDark, v.dark, 2.5); // Kopf
      circle(ctx, r * 0.45, 0, r * 0.28, null, v.rim, 1);
      eyes(ctx, r * 0.6, r * 0.11, Math.max(1.5, r * 0.06), v.eyes);
    },
  };
  function drawMahlsteinTraeger(ctx, r, t, v) { layered(ctx, L_MILL, r, t, v, false); }

  // Sargschlepper (B5, T4 C3): schräg über dem Rücken ein langer Sargdeckel, der die Silhouette bestimmt
  const L_COFFIN = {
    motion(ctx, r, t) { ctx.scale(1, 1 + Math.sin(t * 1.6) * 0.03); },
    body(ctx, r, v) {
      ctx.fillStyle = v.body;
      ctx.beginPath(); ctx.ellipse(0, 0, r * 0.72, r * 0.95, 0, 0, TAU); ctx.fill();
      contour(ctx, v.dark, v.rim, 2);
      circle(ctx, r * 0.62, 0, r * 0.32, v.bodyDark, v.dark, 2.5); // Kopf (Kapuze)
      circle(ctx, r * 0.62, 0, r * 0.32, null, v.rim, 1.2);
      eyes(ctx, r * 0.76, r * 0.12, Math.max(1.5, r * 0.07), v.eyes);
      ctx.save(); ctx.translate(-r * 0.4, 0); ctx.rotate(1.15); // Sargdeckel: Sechseck, steht beidseitig über
      ctx.beginPath(); ctx.moveTo(-r * 1.55, -r * 0.24); ctx.lineTo(-r * 0.75, -r * 0.5); ctx.lineTo(r * 1.45, -r * 0.27); ctx.lineTo(r * 1.45, r * 0.27); ctx.lineTo(-r * 0.75, r * 0.5); ctx.lineTo(-r * 1.55, r * 0.24); ctx.closePath();
      ctx.fillStyle = v.lid; ctx.fill(); contour(ctx, v.dark, v.lidEdge, 2.5);
      line(ctx, -r * 1.1, 0, r * 0.6, 0, v.lidEdge, 2.5); line(ctx, -r * 0.6, -r * 0.26, -r * 0.6, r * 0.26, v.lidEdge, 2.5); // Kreuz
      ctx.restore();
    },
  };
  function drawSargSchlepper(ctx, r, t, v) { layered(ctx, L_COFFIN, r, t, v, false); }

  // Glockenträger (B8, T4 C3): große runde Glocke auf dem Rücken, kleiner Kopf vorn
  const L_BELL = {
    motion(ctx, r, t) { ctx.rotate(Math.sin(t * 1.8) * 0.04); },
    body(ctx, r, v) {
      ctx.fillStyle = v.body;
      ctx.beginPath(); ctx.ellipse(r * 0.12, 0, r * 0.7, r * 0.98, 0, 0, TAU); ctx.fill();
      contour(ctx, v.dark, v.rim, 2);
      circle(ctx, r * 0.72, 0, r * 0.28, v.bodyDark, v.dark, 2.5);
      circle(ctx, r * 0.72, 0, r * 0.28, null, v.rim, 1.2);
      eyes(ctx, r * 0.84, r * 0.1, Math.max(1.5, r * 0.07), v.eyes);
      circle(ctx, -r * 0.42, 0, r * 0.84, v.bell, v.dark, 4); // Glocke von oben: Rand, Wulst, Krone mit Bügel
      circle(ctx, -r * 0.42, 0, r * 0.84, null, v.bellEdge, 1.4);
      circle(ctx, -r * 0.42, 0, r * 0.56, null, v.dark, 1.6);
      circle(ctx, -r * 0.42, 0, r * 0.22, v.bodyDark, v.bellEdge, 1.6);
      line(ctx, -r * 0.42, -r * 0.34, -r * 0.42, r * 0.34, v.dark, 3);
    },
  };
  function drawGlockenTraeger(ctx, r, t, v) { layered(ctx, L_BELL, r, t, v, false); }

  // Kesselheizer (B9, T4 D2): runder Messingkessel mit zwei Rohrstutzen auf dem Rücken
  const L_KETTLE = {
    motion(ctx, r, t) { ctx.scale(1, 1 + Math.sin(t * 2.2) * 0.03); },
    body(ctx, r, v) {
      ctx.fillStyle = v.body;
      ctx.beginPath(); ctx.ellipse(r * 0.1, 0, r * 0.72, r * 0.98, 0, 0, TAU); ctx.fill();
      contour(ctx, v.dark, v.rim, 2);
      circle(ctx, r * 0.7, 0, r * 0.29, v.bodyDark, v.dark, 2.5);
      circle(ctx, r * 0.7, 0, r * 0.29, null, v.rim, 1.2);
      eyes(ctx, r * 0.83, r * 0.1, Math.max(1.5, r * 0.07), v.eyes);
      for (let s = -1; s <= 1; s += 2) { line(ctx, -r * 0.5, s * r * 0.5, -r * 1.25, s * r * 0.75, v.dark, 9); line(ctx, -r * 0.5, s * r * 0.5, -r * 1.22, s * r * 0.74, v.bodyDark, 5.5); } // Rohrstutzen
      circle(ctx, -r * 0.42, 0, r * 0.7, v.kettle, v.dark, 4);
      circle(ctx, -r * 0.42, 0, r * 0.7, null, v.rim, 1.2);
      circle(ctx, -r * 0.42, 0, r * 0.38, v.kettleDark, v.dark, 2);
      line(ctx, -r * 0.6, 0, -r * 0.24, 0, v.rim, 2.5); line(ctx, -r * 0.42, -r * 0.18, -r * 0.42, r * 0.18, v.rim, 2.5); // Handrad
    },
  };
  function drawKesselHeizer(ctx, r, t, v) { layered(ctx, L_KETTLE, r, t, v, false); }

  // Schollenwächter (B10, T4 D2): sechseckige Bodenplatte mit Magenta-Riss als Rückenschild
  const L_SLAB = {
    motion(ctx, r, t) { ctx.rotate(Math.sin(t * 1.5) * 0.04); },
    body(ctx, r, v) {
      ctx.fillStyle = v.body;
      ctx.beginPath(); ctx.ellipse(r * 0.15, 0, r * 0.68, r * 0.9, 0, 0, TAU); ctx.fill();
      contour(ctx, v.dark, v.rim, 2);
      circle(ctx, r * 0.72, 0, r * 0.29, v.bodyDark, v.dark, 2.5);
      circle(ctx, r * 0.72, 0, r * 0.29, null, v.rim, 1.2);
      eyes(ctx, r * 0.85, r * 0.1, Math.max(1.5, r * 0.07), v.eyes);
      ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.52; ctx.lineTo(-r * 0.4 + Math.cos(a) * r * 0.98, Math.sin(a) * r * 1.08); } ctx.closePath();
      ctx.fillStyle = v.slab; ctx.fill(); contour(ctx, v.dark, v.slabEdge, 2.5);
      ctx.beginPath(); ctx.moveTo(-r * 1.1, -r * 0.35); ctx.lineTo(-r * 0.6, -r * 0.05); ctx.lineTo(-r * 0.5, r * 0.25); ctx.lineTo(r * 0.1, r * 0.55); // Riss
      ctx.lineWidth = 3; ctx.strokeStyle = v.accent; ctx.stroke();
    },
  };
  function drawSchollenWaechter(ctx, r, t, v) { layered(ctx, L_SLAB, r, t, v, false); }

  // Tiefenqualle (Diener Kelvorn): Glocke mit Leuchtpunkt, Tentakel schwingen nach hinten
  function drawDeepJelly(ctx, r, t, v) {
    for (let k = 0; k < 4; k++) {
      const y0 = (k - 1.5) * r * 0.4, w = Math.sin(t * 6 + k) * r * 0.25;
      ctx.strokeStyle = hexAlpha(v.rim, 0.7); ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-r * 0.3, y0); ctx.quadraticCurveTo(-r * 1.0, y0 + w, -r * 1.6, y0 - w * 0.5); ctx.stroke();
    }
    const pulse = 1 + Math.sin(t * 5) * 0.08;
    circle(ctx, 0, 0, r * 0.9 * pulse, v.bell, v.dark, 2.5);
    circle(ctx, 0, 0, r * 0.9 * pulse, null, v.rim, 1);
    circle(ctx, r * 0.1, 0, r * 0.5, v.body);
    circle(ctx, r * 0.15, 0, Math.max(1.8, r * 0.2), v.glow);
  }

  // Erschöpft (Turm-Elite E2, art-director): Bodenring, eingesunken + entsättigt (in draw), Plakette mit Doppelpfeil nach unten
  function drawTired(ctx, x, y, r) { // seitlich oben – Name und Lebensbalken liegen darüber und verdecken sie nicht
    const px = x + r + 12, py = y - r * 0.6;
    circle(ctx, px, py, 9.5, '#14161e', '#ffd23f', 1.5);
    ctx.strokeStyle = '#e8eefc';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(px - 4, py - 4.5); ctx.lineTo(px, py - 0.5); ctx.lineTo(px + 4, py - 4.5);
    ctx.moveTo(px - 4, py + 0.5); ctx.lineTo(px, py + 4.5); ctx.lineTo(px + 4, py + 0.5);
    ctx.stroke();
  }

  // Knochenkönig Morvath „der Gruftherr“ (0.7 WB5, Steckbrief W4 + art-director): von oben, Blick nach +x – dunkler Umhang mit harter
  // Kontur, Schädel mit Kronenlinie (nur Linie), Knochenschultern, Knochenstab; Phase 1 flacher Rippenfächer (Thronlehne) hinter ihm
  // (visual.throne), Phase 3 zerfetzter Saum + schwebende Kronenhälfte (visual.torn). 3 Seelenglut-Orbs zeigen den Seelenstand
  // (SOUL, je Orb 2 Funken: leer / halb / voll), atmen ≤ 1,2 Hz.
  let SOUL = 0;
  function drawBoneKing(ctx, r, t, v) {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const O = v.outline;
    if (v.throne) { // Rippenfächer hinter dem König (kein Glühen)
      for (let k = 0; k < 8; k++) {
        const a = Math.PI + ((k - 3.5) / 3.5) * 1.15, x0 = -r * 0.55, y0 = 0;
        const x1 = x0 + Math.cos(a) * r * 0.95, y1 = y0 + Math.sin(a) * r * 0.95;
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 + Math.cos(a - 0.25) * r * 0.6, y0 + Math.sin(a - 0.25) * r * 0.6, x1, y1);
        ctx.strokeStyle = O; ctx.lineWidth = r * 0.16; ctx.stroke();
        ctx.strokeStyle = v.throneBone; ctx.lineWidth = r * 0.09; ctx.stroke();
      }
    }
    // Umhang: Tropfen nach hinten, Saum glatt bzw. zerfetzt (Phase 3)
    ctx.beginPath();
    ctx.moveTo(r * 0.55, 0);
    ctx.quadraticCurveTo(r * 0.45, -r * 0.78, -r * 0.2, -r * 0.8);
    if (v.torn) {
      const n = 7;
      for (let k = 0; k <= n; k++) {
        const a = -Math.PI / 2 - (k / n) * Math.PI, q = r * (k % 2 ? 0.62 : 0.92) * (1 + 0.04 * Math.sin(t * 3 + k));
        ctx.lineTo(-r * 0.2 + Math.cos(a) * q * 0.95, Math.sin(a) * q * 0.85);
      }
    } else {
      ctx.bezierCurveTo(-r * 0.85, -r * 0.75, -r * 1.0, r * 0.75, -r * 0.2, r * 0.8);
    }
    ctx.quadraticCurveTo(r * 0.45, r * 0.78, r * 0.55, 0);
    ctx.closePath();
    ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = O; ctx.stroke();
    if (v.rim) { ctx.lineWidth = 1.3; ctx.strokeStyle = kit.rgba(v.rim, 0.6); ctx.stroke(); } // fahle Randlinie: hebt den Umhang vom dunklen Gruftboden ab (0.7 Nachbesserung)
    ctx.beginPath(); ctx.moveTo(r * 0.1, -r * 0.5); ctx.quadraticCurveTo(-r * 0.4, 0, r * 0.1, r * 0.5); ctx.strokeStyle = v.dark; ctx.lineWidth = r * 0.1; ctx.stroke(); // Falte
    // Knochenschultern und Rippenbögen
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.ellipse(r * 0.08, s * r * 0.5, r * 0.26, r * 0.17, s * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = v.bone; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = O; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.02, s * r * 0.42); ctx.lineTo(r * 0.16, s * r * 0.58); ctx.strokeStyle = v.boneDark; ctx.lineWidth = 1.2; ctx.stroke();
    }
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.arc(r * 0.05 - k * r * 0.13, 0, r * (0.3 - k * 0.03), -0.9, 0.9);
      ctx.strokeStyle = O; ctx.lineWidth = r * 0.09; ctx.stroke(); ctx.strokeStyle = v.bone; ctx.lineWidth = r * 0.045; ctx.stroke();
    }
    // Knochenstab (rechte Hand), Schädelknauf
    ctx.beginPath(); ctx.moveTo(-r * 0.1, r * 0.62); ctx.lineTo(r * 1.0, r * 0.62);
    ctx.strokeStyle = O; ctx.lineWidth = r * 0.14; ctx.stroke(); ctx.strokeStyle = v.boneDark; ctx.lineWidth = r * 0.07; ctx.stroke();
    circle(ctx, r * 1.02, r * 0.62, r * 0.12, v.bone, O, 2);
    // Schädel mit Kronenlinie
    circle(ctx, r * 0.42, 0, r * 0.3, v.bone, O, 2.5);
    ctx.beginPath(); ctx.ellipse(r * 0.56, 0, r * 0.08, r * 0.16, 0, 0, Math.PI * 2); ctx.fillStyle = v.boneDark; ctx.fill(); // Nasen-/Kieferschatten
    circle(ctx, r * 0.5, -r * 0.12, r * 0.07, '#0a0c12', null, 0);
    circle(ctx, r * 0.5, r * 0.12, r * 0.07, '#0a0c12', null, 0);
    circle(ctx, r * 0.51, -r * 0.12, r * 0.035, v.eyes, null, 0);
    circle(ctx, r * 0.51, r * 0.12, r * 0.035, v.eyes, null, 0);
    ctx.strokeStyle = v.crown; ctx.lineWidth = 1.5;
    const half = v.torn ? Math.PI : Math.PI * 2;
    ctx.beginPath(); ctx.arc(r * 0.38, 0, r * 0.22, -Math.PI / 2, -Math.PI / 2 + half); ctx.stroke();
    for (let k = 0; k < (v.torn ? 3 : 5); k++) {
      const a = -Math.PI / 2 + (k + 0.5) * (half / (v.torn ? 3 : 5)), x = r * 0.38 + Math.cos(a) * r * 0.22, y = Math.sin(a) * r * 0.22;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(r * 0.38 + Math.cos(a) * r * 0.31, Math.sin(a) * r * 0.31); ctx.stroke();
    }
    if (v.torn) { // schwebende Kronenhälfte, dreht sich langsam
      const a0 = t * 0.6;
      ctx.beginPath(); ctx.arc(r * 0.38, 0, r * 0.42, a0, a0 + Math.PI * 0.6); ctx.stroke();
    }
    // Seelenglut-Orbs (Seelenstand), mit Bodenschatten
    const br = 1 + 0.08 * Math.sin(t * Math.PI * 2.2);
    for (let k = 0; k < 3; k++) {
      const a = t * 0.7 + (k * Math.PI * 2) / 3, x = Math.cos(a) * r * 1.2, y = Math.sin(a) * r * 1.2, q = r * 0.17 * br;
      const full = SOUL >= 2 * (k + 1), halfOn = SOUL >= 2 * k + 1;
      ctx.beginPath(); ctx.ellipse(x + 3, y + 5, q, q * 0.6, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
      circle(ctx, x, y, q, full ? v.soul : halfOn ? v.soulHalf : v.soulEmpty, O, 1.5);
      if (full) circle(ctx, x, y, q * 0.42, v.soulCore, null, 0);
    }
  }

  // Seelenfunke (0.7 WB5): Tropfen mit kurzem Schweif entgegen der Flugrichtung (Blick +x = zum König), fahl, kleiner Schein
  function drawSoulSpark(ctx, r, t, v) {
    circle(ctx, 0, 0, r * 1.55, hexAlpha(v.accent, 0.25));
    ctx.beginPath();
    ctx.moveTo(r * 0.75, 0);
    ctx.quadraticCurveTo(r * 0.7, -r * 0.72, 0, -r * 0.7);
    ctx.quadraticCurveTo(-r * 1.0, -r * 0.45 + Math.sin(t * 9) * r * 0.1, -r * 1.75, 0);
    ctx.quadraticCurveTo(-r * 1.0, r * 0.45 - Math.sin(t * 9) * r * 0.1, 0, r * 0.7);
    ctx.quadraticCurveTo(r * 0.7, r * 0.72, r * 0.75, 0);
    ctx.closePath();
    ctx.fillStyle = v.body; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = v.outline; ctx.stroke();
    circle(ctx, r * 0.15, 0, r * 0.32, v.core, null, 0);
  }

  // Kristallwächter „der Prismenhüter“ (0.7 WB6): dunkles Achteck mit Rosé-Facetten und kleinem hellem Kern, flache Spiegelschilde kreisen
  // (v.shields). cracked (Phase 2): helle Risse, 4 Schilde. split (Phase 3): Achteck klafft in zwei Hälften, Schildreste matt.
  function octa(ctx, R, ox, oy, from, to) {
    ctx.beginPath();
    for (let k = from; k <= to; k++) { const a = ((k + 0.5) / 8) * TAU; const x = ox + Math.cos(a) * R, y = oy + Math.sin(a) * R; if (k === from) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.closePath();
  }
  function drawPrism(ctx, r, t, v) {
    const n = v.shields, rot = t * 0.6, orb = r * 1.38;
    for (let i = 0; i < n; i++) { // Spiegelschilde
      const a = rot + (i / n) * TAU, x = Math.cos(a) * orb, y = Math.sin(a) * orb, s = v.split ? r * 0.22 : r * 0.3;
      ctx.save(); ctx.translate(x, y); ctx.rotate(a);
      ctx.beginPath(); ctx.ellipse(0, 0, s * 0.55, s, 0, 0, TAU);
      ctx.fillStyle = v.split ? v.shieldDead : v.shield; ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = v.shieldFrame; ctx.stroke();
      if (!v.split) { ctx.beginPath(); ctx.ellipse(-s * 0.12, 0, s * 0.2, s * 0.62, 0, -1.2, 1.2); ctx.lineWidth = 1.5; ctx.strokeStyle = v.shieldShine; ctx.stroke(); }
      ctx.restore();
    }
    const R = r * 0.92, gap = v.split ? r * 0.16 : 0;
    const halves = v.split ? 2 : 1;
    if (v.split) circle(ctx, 0, 0, r * 0.3, hexAlpha(v.core, 0.55)); // Innenlicht im Spalt
    for (let h = 0; h < halves; h++) {
      const oy = v.split ? (h ? gap : -gap) : 0;
      ctx.save();
      if (v.split) { ctx.beginPath(); ctx.rect(-r * 1.2, h ? 0 : -r * 1.2, r * 2.4, r * 1.2); ctx.translate(0, oy); ctx.clip(); }
      octa(ctx, R, 0, 0, 0, 7);
      ctx.fillStyle = v.body; ctx.fill();
      for (let k = 0; k < 8; k++) { // Facetten: abwechselnd Rosé und dunkel, Spitze zum kleinen Innenachteck
        const a0 = ((k + 0.5) / 8) * TAU, a1 = ((k + 1.5) / 8) * TAU;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a0) * R, Math.sin(a0) * R); ctx.lineTo(Math.cos(a1) * R, Math.sin(a1) * R);
        ctx.lineTo(Math.cos(a1) * R * 0.42, Math.sin(a1) * R * 0.42); ctx.lineTo(Math.cos(a0) * R * 0.42, Math.sin(a0) * R * 0.42); ctx.closePath();
        ctx.fillStyle = k % 2 ? hexAlpha(v.facet, 0.62) : v.dark; ctx.fill();
      }
      octa(ctx, R * 0.42, 0, 0, 0, 7); ctx.fillStyle = v.dark; ctx.fill();
      octa(ctx, R, 0, 0, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = v.outline; ctx.stroke();
      ctx.beginPath(); // helle Kantenlinie nur oben
      for (let k = 4; k <= 7; k++) { const a = ((k + 0.5) / 8) * TAU; const x = Math.cos(a) * (R - 2.5), y = Math.sin(a) * (R - 2.5); if (k === 4) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      ctx.lineWidth = 1.5; ctx.strokeStyle = v.rim; ctx.stroke();
      ctx.restore();
    }
    if (v.split) { ctx.beginPath(); ctx.moveTo(-r * 1.0, 0); ctx.lineTo(r * 1.0, 0); ctx.lineWidth = 2; ctx.strokeStyle = v.outline; ctx.stroke(); }
    if (v.cracked) { // Risse
      ctx.beginPath();
      ctx.moveTo(-R * 0.75, -R * 0.2); ctx.lineTo(-R * 0.45, -R * 0.05); ctx.lineTo(-R * 0.5, R * 0.3);
      ctx.moveTo(R * 0.6, -R * 0.55); ctx.lineTo(R * 0.35, -R * 0.3); ctx.lineTo(R * 0.5, -R * 0.1);
      ctx.moveTo(R * 0.2, R * 0.85); ctx.lineTo(R * 0.1, R * 0.55);
      ctx.lineWidth = 1.5; ctx.strokeStyle = hexAlpha(v.core, 0.8); ctx.stroke();
    }
    circle(ctx, r * 0.18, 0, r * 0.16, v.core, v.outline, 1.5); // kleiner Kern, leicht in Blickrichtung
  }

  // MIMO-Wächter „Hüter der Letzten Pforte“ (0.7 WB7, Steckbrief W7 + art-director): hohler Torring aus 8 Ringsegmenten um einen schwebenden
  // Prismakern. Das Frontsegment (Kerbe, zwei Silberzacken) zeigt fest nach +x, die übrigen wandern langsam um den Ring. cracked (P2): Risse, Segmente
  // auseinander; broken (P3): zwei Segmente treiben lose außen; last (P4): ohne Armringe, Kern fest silberweiß.
  function gateSeg(ctx, r, a, half, ro, ri, fill, v) {
    ctx.beginPath(); ctx.arc(0, 0, ro, a - half, a + half); ctx.arc(0, 0, ri, a + half, a - half, true); ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 7; ctx.strokeStyle = v.outline; ctx.stroke();
    ctx.fillStyle = v.dark; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, ro - 1, a - half, a + half); ctx.arc(0, 0, ri + (ro - ri) * 0.36, a + half, a - half, true); ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.beginPath(); ctx.arc(0, 0, ro - 1, a - half, a + half); ctx.lineWidth = 3; ctx.strokeStyle = v.rim; ctx.stroke(); // Silberrand außen
    ctx.beginPath(); ctx.arc(0, 0, ri + (ro - ri) * 0.36, a - half * 0.8, a + half * 0.8); ctx.lineWidth = 1.5; ctx.strokeStyle = v.gold; ctx.stroke();
  }
  // Kernfarben je Aussehen einmal vorberechnet (8 Stufen je Übergang durch coreHues, dazu der Schein) – beim Zeichnen nur noch nachschlagen
  const GATE_CORES = new Map();
  const GATE_STEPS = 8;
  function gateCores(v) {
    let c = GATE_CORES.get(v);
    if (c) return c;
    const L = v.coreHues, n = L.length;
    c = { col: [], glow: [], thread: hexAlpha(v.crack, 0.6), shine: hexAlpha('#ffffff', 0.55) };
    for (let i = 0; i < (n > 1 ? n * GATE_STEPS : 1); i++) {
      const col = mixHex(L[Math.floor(i / GATE_STEPS)], L[(Math.floor(i / GATE_STEPS) + 1) % n], (i % GATE_STEPS) / GATE_STEPS);
      c.col.push(col);
      c.glow.push(hexAlpha(col, v.broken ? 0.3 : 0.22));
    }
    GATE_CORES.set(v, c);
    return c;
  }
  function mixHex(a, b, k) {
    const p = parseInt(a.slice(1), 16), q = parseInt(b.slice(1), 16);
    const m = (s) => Math.round(((p >> s) & 255) + (((q >> s) & 255) - ((p >> s) & 255)) * k);
    return '#' + ((1 << 24) | (m(16) << 16) | (m(8) << 8) | m(0)).toString(16).slice(1);
  }
  function drawGateRing(ctx, r, t, v) {
    const ro = r * (v.cracked ? 1.04 : 1), ri = r * (v.cracked ? 0.64 : 0.6);
    if (!v.last) for (let s = -1; s <= 1; s += 2) { // Armringe: gekippt (Ellipse), schweben seitlich
      const y = s * r * 1.28, x = r * 0.12 + Math.sin(t * 1.4 + s) * r * 0.05;
      ctx.beginPath(); ctx.ellipse(x, y, r * 0.3, r * 0.17, s * 0.35, 0, TAU);
      ctx.lineWidth = r * 0.2; ctx.strokeStyle = v.outline; ctx.stroke();
      ctx.lineWidth = r * 0.12; ctx.strokeStyle = v.rim; ctx.stroke();
      ctx.lineWidth = r * 0.05; ctx.strokeStyle = v.body; ctx.stroke();
    }
    const half = (v.cracked ? 0.29 : 0.34), rot = (t * 0.12) % 1; // 7 wandernde Segmente zwischen +0,1 und −0,1 Umlauf (Front bleibt frei)
    const n = v.broken ? 5 : 7;
    const from = 0.45, span = TAU - 0.9;
    for (let i = 0; i < n; i++) {
      const w = span / n, a = from + w * (i + 0.5) + Math.sin(rot * TAU + i * 0.9) * (v.cracked ? 0.09 : 0.04);
      gateSeg(ctx, r, a, Math.min(half, w * 0.43), ro, ri, i % 2 ? v.body : v.segment, v);
    }
    if (v.broken) for (let s = -1; s <= 1; s += 2) { // zwei lose Segmente treiben außen
      ctx.save();
      const a = Math.PI + s * (0.75 + Math.sin(t * 0.8 + s) * 0.12), d = r * 0.42;
      ctx.translate(Math.cos(a) * d, Math.sin(a) * d); ctx.rotate(Math.sin(t * 0.6 + s) * 0.3);
      gateSeg(ctx, r, a, 0.24, ro * 0.92, ri * 1.05, v.body, v);
      ctx.restore();
    }
    // Silberzacken + Frontsegment (Blickrichtung +x)
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.moveTo(r * 0.86, s * r * 0.36); ctx.lineTo(r * 1.36, s * r * 0.2); ctx.lineTo(r * 0.98, s * r * 0.1); ctx.closePath();
      ctx.lineWidth = 5; ctx.strokeStyle = v.outline; ctx.stroke(); ctx.fillStyle = v.rim; ctx.fill();
    }
    gateSeg(ctx, r, 0, 0.42, ro * 1.03, ri * 0.92, v.segment, v);
    ctx.beginPath(); ctx.moveTo(r * 1.06, -r * 0.09); ctx.lineTo(r * 0.8, 0); ctx.lineTo(r * 1.06, r * 0.09); ctx.closePath(); ctx.fillStyle = v.outline; ctx.fill(); // Kerbe
    if (v.cracked) {
      ctx.beginPath();
      for (let i = 0; i < 4; i++) { const a = 1.1 + i * 1.37, c = Math.cos(a), s = Math.sin(a); ctx.moveTo(c * ro * 0.98, s * ro * 0.98); ctx.lineTo(c * ro * 0.86 - s * 5, s * ro * 0.86 + c * 5); ctx.lineTo(c * ro * 0.76 + s * 3, s * ro * 0.76 - c * 3); }
      ctx.lineWidth = 2; ctx.strokeStyle = v.crack; ctx.stroke();
    }
    // Prismakern: gestrecktes Achteck, schwebt frei in der dunklen Mitte
    const K = gateCores(v), ci = Math.floor(((t / v.coreTime) % 1) * K.col.length), q = r * (v.broken ? 0.36 : 0.32);
    circle(ctx, 0, 0, q * 1.45, K.glow[ci]);
    if (v.broken) { ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = 0.5 + i * TAU / 5 + t * 0.2; ctx.moveTo(Math.cos(a) * q, Math.sin(a) * q); ctx.lineTo(Math.cos(a) * ri, Math.sin(a) * ri); } ctx.lineWidth = 1.5; ctx.strokeStyle = K.thread; ctx.stroke(); }
    ctx.beginPath();
    ctx.moveTo(q * 1.25, 0); ctx.lineTo(q * 0.55, q * 0.72); ctx.lineTo(-q * 0.55, q * 0.72); ctx.lineTo(-q * 1.05, 0); ctx.lineTo(-q * 0.55, -q * 0.72); ctx.lineTo(q * 0.55, -q * 0.72); ctx.closePath();
    ctx.lineWidth = 5; ctx.strokeStyle = v.outline; ctx.stroke();
    ctx.fillStyle = K.col[ci]; ctx.fill();
    ctx.beginPath(); ctx.moveTo(q * 1.25, 0); ctx.lineTo(q * 0.55, -q * 0.72); ctx.lineTo(-q * 0.55, -q * 0.72); ctx.lineTo(-q * 0.1, 0); ctx.closePath(); ctx.fillStyle = K.shine; ctx.fill();
  }

  const SHAPES = {
    prism: drawPrism,
    gateRing: drawGateRing,
    pyrkarun: (ctx, r, t, v) => G.bossVisuals.shapes.pyrkarun(ctx, r, t, v), // eigener Turm-Boss (bossVisuals.js) – Sterbebild, Vorschau
    torgrund: (ctx, r, t, v) => G.bossVisuals.shapes.torgrund(ctx, r, t, v),
    mortheos: (ctx, r, t, v) => G.bossVisuals.shapes.mortheos(ctx, r, t, v),
    varkalon: (ctx, r, t, v) => G.bossVisuals.shapes.varkalon(ctx, r, t, v), // Dungeon (0.10 D4)
    voltharr: (ctx, r, t, v) => G.bossVisuals.shapes.voltharr(ctx, r, t, v),
    blob: drawBlob,
    humanoid: drawHumanoid,
    quadruped: drawQuadruped,
    spider: drawSpider,
    winged: drawWinged,
    golem: drawGolem,
    demon: drawDemon,
    dragon: drawDragon,
    crystal: drawCrystal,
    sparkImp: drawSparkImp,
    windSpirit: drawWindSpirit,
    stormHarpy: drawStormHarpy,
    shaman: drawShaman,
    stormGolem: drawStormGolem,
    thunderCloud: drawThunderCloud,
    lightningRod: drawLightningRod,
    cycloneWarden: drawCycloneWarden,
    stormSmith: drawStormSmith,
    aeryx: drawAeryx,
    grove: drawGrove,
    giant: drawGiant,
    slag: drawSlag,
    boneKing: drawBoneKing,
    soulSpark: drawSoulSpark,
    wisp: drawWisp, snail: drawSnail, wave: drawWave, roller: drawRoller, jelly: drawJelly, rootling: drawRootling, worm: drawWorm, // 0.6 T3
    magmaGolem: drawMagmaGolem, warden: drawWarden, // 0.6 T3 Nachbesserung
    dangler: drawDangler, // 0.6 T3 Teil 2 (Netzkriecher)
    icicle: drawIcicle, // 0.6 T3 Teil 2 (Eiskristall, Prop – immer live)
    turret: drawTurret, robot: drawRobot, seraph: drawSeraph, shard: drawShard, // 0.6 T3 Teil 3 (live)
    brandHueter: drawBrandHueter, steinHirte: drawSteinHirte, polWaechter: drawPolWaechter, seed: drawSeed, sprout: drawSprout, moldSprout: drawMoldSprout, // 0.6 T4 A3
    skorvash: (ctx, r, t, v) => G.bossVisuals.shapes.skorvash(ctx, r, t, v), ylvara: (ctx, r, t, v) => G.bossVisuals.shapes.ylvara(ctx, r, t, v),
    vrenn: (ctx, r, t, v) => G.bossVisuals.shapes.vrenn(ctx, r, t, v),
    merduun: (ctx, r, t, v) => G.bossVisuals.shapes.merduun(ctx, r, t, v),
    isvaldra: (ctx, r, t, v) => G.bossVisuals.shapes.isvaldra(ctx, r, t, v),
    muschelBrecher: drawMuschelBrecher, splitterJaeger: drawSplitterJaeger, mahlsteinTraeger: drawMahlsteinTraeger, deepJelly: drawDeepJelly, // 0.6 T4 B2
    sargSchlepper: drawSargSchlepper, glockenTraeger: drawGlockenTraeger, // 0.6 T4 C3
    kesselHeizer: drawKesselHeizer, schollenWaechter: drawSchollenWaechter, // 0.6 T4 D2
    tickwerk: (ctx, r, t, v) => G.bossVisuals.shapes.tickwerk(ctx, r, t, v), ysgrul: (ctx, r, t, v) => G.bossVisuals.shapes.ysgrul(ctx, r, t, v),
    nyxara: (ctx, r, t, v) => G.bossVisuals.shapes.nyxara(ctx, r, t, v), aurivar: (ctx, r, t, v) => G.bossVisuals.shapes.aurivar(ctx, r, t, v),
    kelvorn: (ctx, r, t, v) => G.bossVisuals.shapes.kelvorn(ctx, r, t, v), kaldrum: (ctx, r, t, v) => G.bossVisuals.shapes.kaldrum(ctx, r, t, v),
    gresmol: (ctx, r, t, v) => G.bossVisuals.shapes.gresmol(ctx, r, t, v),
    morbarg: (ctx, r, t, v) => G.bossVisuals.shapes.morbarg(ctx, r, t, v), // T4 B2b
    umbrakhal: (ctx, r, t, v) => G.bossVisuals.shapes.umbrakhal(ctx, r, t, v), // T4 C1
    umbraEcho: (ctx, r, t, v) => G.bossVisuals.shapes.umbraEcho(ctx, r, t, v),
    solvarael: (ctx, r, t, v) => G.bossVisuals.shapes.solvarael(ctx, r, t, v), // T4 C2
    ferrumgor: (ctx, r, t, v) => G.bossVisuals.shapes.ferrumgor(ctx, r, t, v), // T4 D1
    ferrumArm: (ctx, r, t, v) => G.bossVisuals.shapes.ferrumArm(ctx, r, t, v),
    vorgrath: (ctx, r, t, v) => G.bossVisuals.shapes.vorgrath(ctx, r, t, v), // T4 E1
    vorClone: (ctx, r, t, v) => G.bossVisuals.shapes.vorClone(ctx, r, t, v),
    lightStele: (ctx, r, t, v) => G.bossVisuals.shapes.lightStele(ctx, r, t, v),
  };

  // ---------- Formen-Bilder (0.5 C Teil 3b, Leistung) ----------
  // Formen mit Ebenen (L_*): der feste Teil (body) wird je Aussehen (def.visual), Radius und ggf. Phase einmal in doppelter
  // Auflösung vorgezeichnet, auf den sichtbaren Rand zugeschnitten und danach nur noch mit drawImage gesetzt (gedreht wie
  // vorher). Messung C Teil 3b: ein Umriss kostet beim Software-Rastern ≈ 5,5 µs, ein gedrehtes Bild ≈ 3 µs + 7 ns je Pixel –
  // deshalb eng zuschneiden, und Formen ohne viele Umrisse (Windgeist) bleiben live. Bosse, Turm-Mini-Bosse und Hindernisse werden
  // immer live gezeichnet (die Mini-Bosse der Hauptwelten haben seit 0.7 G2 eine vorgebackene Form, js/entities/enemyForms.js). Obergrenze SPRITE_MAX Bilder; danach wird der Cache geleert (neu aufgebaut bei Bedarf).
  const LAYERS = {
    blob: L_BLOB, humanoid: L_HUMANOID, quadruped: L_QUADRUPED, spider: L_SPIDER, winged: L_WINGED, golem: L_GOLEM,
    demon: L_DEMON, sparkImp: L_SPARK_IMP, stormHarpy: L_STORM_HARPY, shaman: L_SHAMAN, stormGolem: L_STORM_GOLEM,
    thunderCloud: L_THUNDER_CLOUD,
    wisp: L_WISP, snail: L_SNAIL, wave: L_WAVE, roller: L_ROLLER, jelly: L_JELLY, rootling: L_ROOTLING, worm: L_WORM, // 0.6 T3
    magmaGolem: L_MAGMAGOLEM, warden: L_WARDEN,
    dangler: L_DANGLER,
    brandHueter: L_BRAND, steinHirte: L_STAG, polWaechter: L_POLE, // 0.6 T4 A3
    muschelBrecher: L_CRAB, splitterJaeger: L_HUNTER, mahlsteinTraeger: L_MILL, // 0.6 T4 B2
    sargSchlepper: L_COFFIN, glockenTraeger: L_BELL, // 0.6 T4 C3
    kesselHeizer: L_KETTLE, schollenWaechter: L_SLAB, // 0.6 T4 D2
  };
  const SPRITE_MAX = 320; // 0.7 G1: neue Formen backen Beine und Flügel in 12 Stufen mit (vorher 160)
  const SPRITE_PAD = 44;             // Zeichenfläche um die Form: Radius × 2,6 + 44 px (Keule reicht bis r + 33 px)
  const spriteRows = new Map();      // def.visual → Map(Schlüssel → Canvas)
  let spriteCount = 0;
  const stats = { builds: 0 }; // Zähler für Messungen/Tests: wie oft ein Formen-Bild gebacken wurde (nur lesen)
  let scratch = null, scratchCtx = null; // Arbeitsfläche zum Zuschneiden (nur beim Aufbau, nie je Bild)

  function phaseOf(L, t) {
    const p = L.phases;
    const u = (t % p.period + p.period) % p.period;
    return Math.min(p.count - 1, Math.floor((u / p.period) * p.count));
  }

  // Festen Teil vorzeichnen und zuschneiden → Canvas mit ox/oy/w/h (Lage in Formkoordinaten); w = 0: nichts sichtbar
  function buildSprite(L, r, v, t) {
    const sc = kit.SPRITE_SCALE;
    const ext = Math.ceil(r * 2.6 + SPRITE_PAD);
    const size = ext * 2 * sc;
    if (!scratch) {
      scratch = document.createElement('canvas');
      scratchCtx = scratch.getContext('2d', { willReadFrequently: true });
    }
    if (scratch.width < size) scratch.width = scratch.height = size;
    const g = scratchCtx;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, size, size);
    g.save();
    g.setTransform(sc, 0, 0, sc, ext * sc, ext * sc);
    L.body(g, r, v, t);
    g.restore();
    const data = g.getImageData(0, 0, size, size).data;
    let x0 = size, y0 = size, x1 = -1, y1 = -1;
    for (let y = 0; y < size; y++) {
      const row = y * size * 4;
      for (let x = 0; x < size; x++) {
        if (data[row + x * 4 + 3] === 0) continue;
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        y1 = y;
      }
    }
    const c = document.createElement('canvas');
    if (x1 < 0) { c.width = c.height = 0; c.w = 0; return c; }
    c.width = x1 - x0 + 1;
    c.height = y1 - y0 + 1;
    c.getContext('2d').drawImage(scratch, x0, y0, c.width, c.height, 0, 0, c.width, c.height);
    c.ox = x0 / sc - ext;
    c.oy = y0 / sc - ext;
    c.w = c.width / sc;
    c.h = c.height / sc;
    return c;
  }

  function spriteFor(L, r, v, t) {
    const phase = L.phases ? phaseOf(L, t) : 0;
    const key = Math.round(r * 2) * 64 + phase; // Radius auf 0,5 px, bis 64 Phasen
    let row = spriteRows.get(v);
    let c = row ? row.get(key) : undefined;
    if (c) return c;
    if (spriteCount >= SPRITE_MAX) {
      clearSprites();
      row = undefined;
    }
    if (!row) spriteRows.set(v, (row = new Map()));
    c = buildSprite(L, r, v, L.phases ? (phase * L.phases.period) / L.phases.count : 0);
    stats.builds++;
    row.set(key, c);
    spriteCount++;
    return c;
  }

  function clearSprites() {
    spriteRows.clear();
    spriteCount = 0;
  }

  // Ebenen zeichnen: cached = fester Teil als Bild (nur im Spiel), sonst live (Detailstufe, Bosse, SHAPES)
  function layered(ctx, L, r, t, v, cached) {
    if (L.motion) {
      ctx.save();
      L.motion(ctx, r, t);
    }
    if (L.under) L.under(ctx, r, t, v);
    if (L.base) {
      if (cached) layered(ctx, LAYERS[L.base], r, t, v, true);
      else SHAPES[L.base](ctx, r, t, v);
    } else if (cached) {
      const c = spriteFor(L, r, v, t);
      if (c.w > 0) ctx.drawImage(c, c.ox, c.oy, c.w, c.h);
    } else {
      L.body(ctx, r, v, t);
    }
    if (L.over) L.over(ctx, r, t, v);
    if (L.motion) ctx.restore();
  }

  // Form eines Gegners im Spiel (Ursprung = Gegnermitte, +x = Blickrichtung)
  function drawShape(ctx, def, r, t, vv) {
    const v = vv || def.visual; // vv: Aussehen je Element (Wechselbalg, visual.cycle)
    const form = v.form && !pen ? G.enemyForms[v.form] : null; // neuer Look (0.7 G1, js/entities/enemyForms.js)
    if (form) return layered(ctx, form, r, t, v, true);
    const L = LAYERS[v.shape];
    if (!L || pen || def.category === 'boss' || def.category === 'miniboss' || def.prop) SHAPES[v.shape](ctx, r, t, v);
    else layered(ctx, L, r, t, v, true);
  }

  // Wie weit reicht die gezeichnete Form hinter die Mitte (px, Blick nach +x)? Größte hintere Kante aller Bewegungsstufen des vorgebackenen
  // Bildes (Schwanz, Umhang, Beine; live gezeichnete Teile under/over/extra zählen nicht), sonst der Radius. Für die Windstreifen „schnell“
  // (drawKit.variantMarksUnder): sie beginnen dahinter. Einmal je Aussehen und Radius ermittelt und gemerkt – bei einem neuen Radius
  // (z. B. Teile von „teilt sich“) backt das einmal alle Stufen, die drawShape für diesen Radius ohnehin braucht.
  const backRows = new Map(); // def.visual → Map(Radius-Schlüssel → px)
  function backOf(def, r, v) {
    const form = v.form && !pen ? G.enemyForms[v.form] : null;
    let L = form || LAYERS[v.shape];
    if (!L || pen || def.category === 'boss' || (def.category === 'miniboss' && !form) || def.prop) return r;
    if (L.base) L = LAYERS[L.base];
    const key = Math.round(r * 2);
    let row = backRows.get(v), b = row ? row.get(key) : undefined;
    if (b !== undefined) return b;
    const n = L.phases ? L.phases.count : 1;
    b = r;
    for (let k = 0; k < n; k++) {
      const c = spriteFor(L, r, v, n > 1 ? ((k + 0.5) * L.phases.period) / n : 0);
      if (c.w > 0) b = Math.max(b, -c.ox);
    }
    if (!row) backRows.set(v, (row = new Map()));
    row.set(key, b);
    return b;
  }

  // Bilder vorab erzeugen (Start/Weltwechsel statt im ersten Kampfbild): alle normalen Gegner mit Ebenen-Form
  function prewarm(enemies) {
    for (const id in enemies) {
      const d = enemies[id];
      const form = G.enemyForms[d.visual.form]; // neuer Look (0.7 G1/G2) – auch Mini-Bosse der Hauptwelten
      let L = form || LAYERS[d.visual.shape];
      if (!L || d.category === 'boss' || (d.category === 'miniboss' && !form) || d.prop) continue;
      if (L.base) L = LAYERS[L.base]; // Schamane: fester Teil = Gestalt (humanoid) mit seinem Aussehen
      const n = L.phases ? L.phases.count : 1;
      for (let k = 0; k < n; k++) spriteFor(L, d.radius, d.visual, n > 1 ? ((k + 0.5) * L.phases.period) / n : 0);
      if (d.visual.cycle) for (let c = 0; c < d.visual.cycle.length; c++) spriteFor(L, d.radius, d.visual.cycle[c], 0); // Wechselbalg: je Element
    }
  }

  // Detailstufe für große Ansichten (Verbündete auf dem Titelbildschirm), Blick in +x = zum Betrachter
  function drawDetail(ctx, shape, r, t, v) {
    G.equipmentLook.withDetail((tools) => {
      pen = tools;
      try { SHAPES[shape](ctx, r, t, v); } finally { pen = null; }
    });
  }


  // ---------- Turm B5–B7 (0.6 T3 Teil 2): Zusatzteile, helle Kontur, Tarnung ----------
  // Live gezeichnet (1–3 Grundformen je Gegner, ohne Allokation). Ursprung = Gegnermitte, +x = Blickrichtung (nach rotate).
  function drawExtra(ctx, e, r, t, v) {
    switch (v.extra) {
      case 'basket': { // Brandhüter (T4 A3): Kohlenkorb auf dem Rücken, fehlt, solange der abgeworfene Korb liegt (e.coverTime)
        if (e.coverTime > 0) break;
        const bx = -r * 0.6, br = r * 0.42;
        circle(ctx, bx, 0, br, v.basket, v.dark, 3.5);
        circle(ctx, bx, 0, br, null, v.strut, 1.5);
        line(ctx, bx - br * 0.7, -br * 0.7, bx + br * 0.7, br * 0.7, v.strut, 1.2);
        line(ctx, bx - br * 0.7, br * 0.7, bx + br * 0.7, -br * 0.7, v.strut, 1.2);
        const g = 0.55 + 0.45 * Math.sin(t * 5);
        circle(ctx, bx, 0, br * 0.8, hexAlpha(v.glow, 0.25 * g));
        circle(ctx, bx - br * 0.3, -br * 0.2, 2.6, v.coal);
        circle(ctx, bx + br * 0.25, br * 0.15, 2.2, v.coal);
        circle(ctx, bx - br * 0.05, br * 0.4, 1.8, v.coal);
        break;
      }
      case 'millstone': { // Mahlsteinträger (T4 B2): Mühlstein auf dem Rücken, fehlt, solange der abgerollte Stein liegt (e.coverTime)
        if (e.coverTime > 0) break;
        const bx = -r * 0.55, br = r * 0.62;
        circle(ctx, bx, 0, br, v.stone, v.dark, 3.5);
        circle(ctx, bx, 0, br, null, v.stoneEdge, 1.2);
        ctx.strokeStyle = hexAlpha(v.dark, 0.55); ctx.lineWidth = 1.2; // Mahlrillen
        ctx.beginPath();
        for (let k = 0; k < 6; k++) { const a = k * 1.047 + 0.3; ctx.moveTo(bx + Math.cos(a) * br * 0.3, Math.sin(a) * br * 0.3); ctx.lineTo(bx + Math.cos(a + 0.4) * br * 0.9, Math.sin(a + 0.4) * br * 0.9); }
        ctx.stroke();
        circle(ctx, bx, 0, br * 0.22, v.dark, v.stoneEdge, 1);
        break;
      }
      case 'nimbus': // Sturzengel (T3 Teil 3): dünner Goldring über dem Kopf (Gold nur als Linie)
        circle(ctx, r * 0.25, 0, r * 0.62, null, v.ringColor || v.accent, 1.2);
        break;
      case 'saw': { // Sägeschreck: Sägekranz am rechten Arm (Zähne in Stahl), dreht
        const cx = r * 0.55, cy = r * 0.85, rr = r * 0.48;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(t * 6);
        ctx.fillStyle = v.ringColor || '#b8c0c8';
        ctx.beginPath();
        for (let k = 0; k < 16; k++) {
          const a = (Math.PI * k) / 8, q = k % 2 ? rr * 0.78 : rr;
          if (k) ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); else ctx.moveTo(q, 0);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        circle(ctx, cx, cy, rr * 0.3, v.accent, '#1a1d22', 1.5);
        break;
      }
      case 'cracks': { // Wirrseher: Risse in Kernfarbe über dem Körper (rasend: heller)
        const k2 = e && e.frenzied ? 1 : 0.6;
        ctx.strokeStyle = kit.rgba(v.core, k2);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.6, -r * 0.3); ctx.lineTo(-r * 0.1, -r * 0.05); ctx.lineTo(r * 0.15, -r * 0.45);
        ctx.moveTo(-r * 0.3, r * 0.55); ctx.lineTo(r * 0.05, r * 0.15); ctx.lineTo(r * 0.5, r * 0.3);
        ctx.stroke();
        break;
      }
      case 'tail': { // Nebelschleicher: drei lange, ungleiche Nebelfahnen hinten (Jäger-Silhouette; hell, damit sie im Dunkeln lesen)
        for (let k = -1; k <= 1; k++) {
          const w = Math.sin(t * 6 + k) * r * 0.3;
          const len = r * (2.1 + 0.35 * k * k);
          ctx.fillStyle = kit.rgba(v.rim, 0.55 - 0.15 * k * k);
          ctx.beginPath();
          ctx.moveTo(-r * 0.7, k * r * 0.3 - r * 0.12);
          ctx.lineTo(-len, k * r * 0.65 + w);
          ctx.lineTo(-r * 0.75, k * r * 0.3 + r * 0.2);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case 'ring': { // Portalmagier: großer Portalring vor ihm (Beschwörer-Silhouette), dreht langsam – hellstes Teil der Figur
        const cx = r * 1.55, rr = r * 0.9;
        circle(ctx, cx, 0, rr, kit.rgba('#0a0c14', 0.6), v.accent, 3);
        circle(ctx, cx, 0, rr + 2.5, null, kit.rgba(v.rim, 0.8), 1.2);
        for (let k = 0; k < 4; k++) {
          const a = t * 1.2 + (TAU * k) / 4;
          circle(ctx, cx + Math.cos(a) * rr, Math.sin(a) * rr, 2.2, v.rim);
        }
        break;
      }
      case 'arc': { // Schleierträger: Frontschild als dicker Bogen (Breite = def.frontShield.arc), pulsiert leicht
        const f = e.def.frontShield;
        const half = ((f ? f.arc : 120) * Math.PI) / 360;
        const open = e.state === 'recover';
        ctx.lineWidth = open ? 2 : 4 + Math.sin(t * 3);
        ctx.strokeStyle = kit.rgba(v.arc || v.accent, open ? 0.3 : 0.7); // arc: eigene Schildfarbe (Lichtschildner perlweiß)
        ctx.beginPath();
        ctx.arc(0, 0, r + 7, -half, half);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = kit.rgba(v.rim, open ? 0.25 : 0.5);
        ctx.beginPath();
        ctx.arc(0, 0, r + 11, -half, half);
        ctx.stroke();
        break;
      }
      case 'eyes': // Flüsterschatten: Rautenkopf (rot-violetter Außenrand) + zwei große Augen – nicht rund wie der Portalmagier
        ctx.strokeStyle = v.outer || v.rim;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(r * 1.35, 0);
        ctx.lineTo(0, -r * 1.2);
        ctx.lineTo(-r * 1.1, 0);
        ctx.lineTo(0, r * 1.2);
        ctx.closePath();
        ctx.stroke();
        circle(ctx, r * 0.35, -r * 0.32, r * 0.2, v.eyes, v.rim, 1);
        circle(ctx, r * 0.35, r * 0.32, r * 0.2, v.eyes, v.rim, 1);
        circle(ctx, r * 0.42, -r * 0.32, r * 0.08, v.body);
        circle(ctx, r * 0.42, r * 0.32, r * 0.08, v.body);
        break;
      case 'anchor': { // Kristallmutter: feste Sockelplatte (Sechseck) + drei Wurzelzacken – „steht fest, Mutterfigur“
        ctx.save();
        ctx.rotate(-e.facing); // Sockel liegt fest im Raum, dreht nicht mit
        ctx.strokeStyle = kit.rgba(v.rim, 0.85);
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let k = 0; k <= 6; k++) {
          const a = (TAU * k) / 6 + Math.PI / 6;
          if (k) ctx.lineTo(Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6); else ctx.moveTo(Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6);
        }
        ctx.stroke();
        ctx.lineWidth = 3;
        for (let k = 0; k < 3; k++) {
          const a = (TAU * k) / 3 + Math.PI / 2;
          line(ctx, Math.cos(a) * r * 1.6, Math.sin(a) * r * 1.6, Math.cos(a) * r * 2.0, Math.sin(a) * r * 2.0, v.accent, 3);
        }
        ctx.restore();
        break;
      }
      case 'diamond': { // Schneehexe: Raute schwebt über der Stabspitze
        const y = -r * 0.9 + Math.sin(t * 3) * 2.5;
        ctx.fillStyle = v.core;
        ctx.strokeStyle = v.rim;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(r * 0.9, y - 6);
        ctx.lineTo(r * 1.15, y);
        ctx.lineTo(r * 0.9, y + 6);
        ctx.lineTo(r * 0.65, y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        break;
      }
      case 'spikes': { // v.spikes 'shoulder' = Gletscherklotz (zwei Schulterzacken), sonst Rückenkamm (Eiswolf): helle Eiszacken
        ctx.fillStyle = v.rim;
        const sh = v.spikes === 'shoulder';
        const n = sh ? 2 : 3;
        for (let k = 0; k < n; k++) {
          const x = sh ? 0 : -r * 0.6 + k * r * 0.4;
          const y = sh ? (k === 0 ? -r * 0.85 : r * 0.85) : 0;
          ctx.beginPath();
          ctx.moveTo(x - 4, y - 3);
          ctx.lineTo(x + (sh ? 0 : -6), y + (sh ? (k === 0 ? -9 : 9) : 0));
          ctx.lineTo(x + 4, y + 3);
          ctx.closePath();
          ctx.fill();
        }
        break;
      }
      case 'vents': // Sporenpilz: gedrungener Trichter mit dunkler Öffnung und Sporenkranz (kein Hut – den behält Morbarg)
        circle(ctx, 0, 0, r * 0.55, kit.rgba('#0e120a', 0.9), v.rim, 2);
        for (let k = 0; k < 6; k++) {
          const a = (TAU * k) / 6 + t * 0.4;
          circle(ctx, Math.cos(a) * r * 0.82, Math.sin(a) * r * 0.82, 2.2, v.core);
        }
        break;
      case 'lumps': // Seuchenklumpen: unregelmäßiger Umriss (drei Beulen) + steigende Blasen
        for (let k = 0; k < 3; k++) {
          const a = k * 2.2 + 0.6;
          circle(ctx, Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78, r * 0.38, v.body, v.rim, 2);
        }
      // fall through
      case 'bubbles': // Sporenpilz/Seuchenklumpen: steigende Blasen (kein Hut, keine Tupfen – Morbarg behält den Pilzhut)
        for (let k = 0; k < 3; k++) {
          const u = (t * 0.6 + k / 3) % 1;
          const a = k * 2.1;
          circle(ctx, Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45 - u * r * 0.5, 2 + 3 * (1 - u), null, kit.rgba(v.rim, 0.9 * (1 - u)), 1.5);
        }
        break;
    }
  }

  // Helle Kontur + kleiner heller Kern als Ring um vorhandene Formen (Kontrast zum dunklen Boden, Lehre aus B1)
  function drawHalo(ctx, r, v, alpha) {
    circle(ctx, 0, 0, r + 1.5, null, kit.rgba(v.rim, 0.85 * alpha), r < 13 ? 2.5 : 2); // kleine Figuren etwas kräftiger
    if (v.core && alpha > 0.5) circle(ctx, 0, 0, Math.max(1.5, r * 0.14), v.core);
  }

  // ---------- Öffentliche Zeichenfunktionen ----------

  // Anderes Aussehen derselben Gegner an einem Ort (0.10 D3: Dungeon, js/entities/dungeonEnemies.js); null = wie immer
  let skin = null;
  function setSkin(s) { skin = s || null; }
  function skinOf(def) { return skin && skin.has(def.id) ? skin : null; }

  function draw(ctx, e, x, y) {
    if (e.def.visual.boss && G.bossVisuals) { // eigene Turm-Bosse (0.6 T4): js/entities/bossVisuals.js (Zustand aus e.bk)
      G.bossVisuals.draw(ctx, e, x, y);
      return;
    }
    const def = e.def;
    const v0 = def.visual.cycle ? def.visual.cycle[e.cycleIdx % def.visual.cycle.length] : def.visual; // Wechselbalg: Farbe = nächstes Element
    let v = v0; // Welt-Boss ab Phase 2 (0.7 WB2 Hainhüter: Blütezeit; bloomAt 2 = ab Phase 3, WB3 Ymrak; WB5 Morvath: bloom.bloom = zweite Stufe)
    while (v.bloom && e.bk && e.bk.phase >= (v.bloomAt || 1)) v = v.bloom;
    const r = e.radius;

    if (groundLight) kit.groundGlow(ctx, x, y + r * 0.25, r * groundLight.size, groundLight.color, groundLight.alpha);
    kit.shadow(ctx, x, y, r); // gemeinsamer Figurenschatten (artStyle.shadow, gleiche Maße wie bisher)

    const tired = e.tiredTime > 0; // Turm-Elite erschöpft (E2)
    if (tired) circle(ctx, x, y, r + 5, null, hexAlpha('#e8eefc', 0.5 + 0.2 * Math.sin(e.animTime * 3.8)), 3); // atmet (≈ 0,6 Hz)
    if (v.aura) {
      const pulse = 0.5 + 0.5 * Math.sin(e.animTime * 4);
      circle(ctx, x, y, r * (1.35 + 0.1 * pulse), hexAlpha(v.aura, 0.18 + 0.1 * pulse));
    }
    if (def.category === 'elite' || def.category === 'miniboss') {
      // Elite-Aura: pulsierender Schein + rotierender Ring
      const color = def.category === 'elite' ? '#ffd23f' : '#ff7a3a';
      circle(ctx, x, y, r + 10, hexAlpha(color, 0.08 + 0.06 * Math.sin(e.animTime * 5)));
      ctx.setLineDash(DASH_ELITE);
      ctx.lineDashOffset = tired ? 0 : -e.animTime * 20; // erschöpft: Ring steht still und ist gedimmt („Ring aus“)
      circle(ctx, x, y, r + 7, null, tired ? hexAlpha(color, 0.4) : color, 2);
      ctx.setLineDash(DASH_NONE);
      ctx.lineDashOffset = 0;
    }
    // Entfesselt (0.5): durchgehender rot-goldener Doppelring – anders als Elite (gold, gestrichelt) und Mini-Boss (orange)
    const variant = e.affixCount > e.affixInnate;
    if (variant) kit.variantRing(ctx, x, y, r, e.animTime);
    // Tempo-Aura (Wolkenreiter, 0.6 T3): gestrichelter heller Ring, dreht sich – anders als der Verbündetenring (durchgehend)
    if (def.aura) {
      ctx.setLineDash(DASH_LINE);
      ctx.lineDashOffset = -e.animTime * 30;
      circle(ctx, x, y, def.aura.radius, null, hexAlpha('#fff0a0', 0.18), 1.5);
      ctx.setLineDash(DASH_NONE);
      ctx.lineDashOffset = 0;
    }

    ctx.save();
    ctx.translate(x, y);
    // Abgetaucht (Grabwurm, Aktion leap mit burrow): nur ein Erdhügel und blasse Gestalt bis zum Auftauchen
    const burrowed = e.state === 'windup' && e.action && e.action.burrow;
    if (burrowed) {
      circle(ctx, 0, 0, r * 1.1, hexAlpha('#2a2418', 0.7), hexAlpha(v.accent || v.body, 0.6), 2);
      ctx.globalAlpha = 0.3;
    }
    if (e.state === 'leap') ctx.scale(1.15, 1.15); // in der Luft: etwas größer
    // Erscheinen: kurz aus einem Wirbel herauswachsen
    if (e.spawnAge !== undefined && e.spawnAge < 0.35) {
      const k = e.spawnAge / 0.35;
      const s = 0.3 + 0.7 * (1 - (1 - k) * (1 - k));
      ctx.scale(s, s);
      ctx.globalAlpha = 0.4 + 0.6 * k;
    }
    // Windup: kurzes "Aufbäumen" als zusätzliche Warnung
    if (e.state === 'windup') {
      const s = 1 + 0.12 * (1 - e.stateTime / e.stateDuration);
      ctx.scale(s, s);
    }
    ctx.rotate(e.facing);
    if (tired) ctx.scale(0.94, 0.94); // eingesunken
    SOUL = e.bk && e.bk.souls ? e.bk.souls : 0; // Seelenstand für drawBoneKing (0.7 WB5)
    const sk = skinOf(def);
    const hidden = e.stealthK < 1; // Tarnung N3: Füllung fast weg, Kontur und Augen bleiben (nie unsichtbar)
    // Zusätze der Entfesselten (0.7 G2, drawKit.variantMarks…): je Eigenschaft einer, vorgebacken; „teilt sich“ = zwei versetzte Hälften
    const split = variant && kit.variantHas(e, 'split');
    const fast = variant && kit.variantHas(e, 'fast');
    if (sk) { // Dungeon-Aussehen: Laufen, Ausholen aus vorgezeichneten Bildern; Treffer, Zustände und Ringe unten wie immer
      if (fast) kit.variantMarksUnder(ctx, e, r, e.animTime, backOf(def, r, v));
      sk.draw(ctx, def.id, r, e.animTime, e.x !== e.prevX || e.y !== e.prevY, e.state === 'windup' ? Math.max(0.01, 1 - e.stateTime / e.stateDuration) : 0);
      if (variant) kit.variantMarksOver(ctx, e, r, e.animTime);
      if (tired) circle(ctx, 0, 0, r * 0.95, hexAlpha('#7a7f8a', 0.4));
    } else if (hidden) {
      const S = G.groundZoneData.stealth;
      ctx.globalAlpha = S.body + (1 - S.body) * e.stealthK;
      if (fast) kit.variantMarksUnder(ctx, e, r, e.animTime, backOf(def, r, v));
      if (split) drawSplit(ctx, def, r, e.animTime, v);
      else drawShape(ctx, def, r, e.animTime, v);
      if (variant) kit.variantMarksOver(ctx, e, r, e.animTime);
      ctx.globalAlpha = 1;
      circle(ctx, 0, 0, r + 1.5, null, kit.rgba(v.rim || '#c9d1ff', S.rim + (1 - S.rim) * e.stealthK), 2);
      eyes(ctx, r * 0.55, r * 0.22, Math.max(1.5, r * 0.11), v.eyes);
      if (v.extra) drawExtra(ctx, e, r, e.animTime, v);
    } else {
      if (fast) kit.variantMarksUnder(ctx, e, r, e.animTime, backOf(def, r, v));
      if (split) drawSplit(ctx, def, r, e.animTime, v);
      else drawShape(ctx, def, r, e.animTime, v);
      if (v.halo) drawHalo(ctx, r, v, 1);
      if (v.extra) drawExtra(ctx, e, r, e.animTime, v);
      if (variant) kit.variantMarksOver(ctx, e, r, e.animTime);
      if (tired) circle(ctx, 0, 0, r * 0.95, hexAlpha('#7a7f8a', 0.4)); // entsättigt (grauer Schleier statt Filter – billig)
    }
    if (def.burst && def.lifetime) { // Kristall: hellt in den letzten 0,6 s weiß auf, bevor er platzt
      const left = def.lifetime - e.spawnAge;
      if (left < 0.6) circle(ctx, 0, 0, r + 1, kit.rgba('#ffffff', 0.85 * (1 - left / 0.6)));
    }
    ctx.restore();
    ctx.globalAlpha = 1;
    if (def.burst && def.lifetime) { // Zündschnur-Uhr: weißer Bogen läuft von oben im Uhrzeigersinn ab (wie eine Zeitbombe)
      const k = Math.max(0, 1 - e.spawnAge / def.lifetime), R = r + 6;
      circle(ctx, x, y, R, null, 'rgba(10, 16, 28, 0.7)', v.clock ? 8 : 4);
      ctx.strokeStyle = k < 0.25 ? (Math.sin(e.animTime * 20) > 0 ? '#ffffff' : v.ripe || '#7fe8ff') : v.clock || v.rim; // letztes Viertel: Blinken (Cyan/Weiß, Ableger: Blassgelb/Weiß)
      ctx.lineWidth = v.clock ? 5 : 3;
      ctx.beginPath();
      ctx.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU * k);
      ctx.stroke();
    }

    if (v.orbiters) {
      for (let k = 0; k < v.orbiters; k++) {
        const a = e.animTime * 1.6 + (TAU * k) / v.orbiters;
        const ox = x + Math.cos(a) * (r + 18);
        const oy = y + Math.sin(a) * (r + 18);
        circle(ctx, ox, oy, 6, '#efe8d2', OUTLINE, 1.5);
        circle(ctx, ox + 1.5, oy - 1, 1.5, v.eyes);
        circle(ctx, ox + 1.5, oy + 2, 1.5, v.eyes);
      }
    }

    if (e.flash > 0) kit.hitFlash(ctx, x, y, r, Math.min(1, e.flash / G.artStyle.feel.hitFlash), flashRings-- <= 0); // Aufblitzen; Ring nur im Budget je Bild
    if (e.invulnTime > 0) { // Phasenwechsel: schimmernde Hülle = gerade unverwundbar
      const k = 0.5 + 0.5 * Math.sin(e.animTime * 18);
      circle(ctx, x, y, r + 12, hexAlpha('#ffffff', 0.12 + 0.1 * k), hexAlpha('#ffffff', 0.55 + 0.35 * k), 3);
    }
    if (e.shield > 0 && e.bubbleTime > 0 && e.bubbleLook === 'aegis') { // Schildblase der Schimmerblase (T3 Teil 3): Sechseck-Waben-Kontur
      const k = e.shield / e.shieldMax;
      hexagon(ctx, x, y, r + 7, hexAlpha('#e6e0cc', 0.1 + 0.12 * k), hexAlpha('#6a5a9e', 0.55 + 0.35 * k), 2);
      hexagon(ctx, x, y, r + 3, null, hexAlpha('#f2e8c8', 0.35 + 0.3 * k), 1);
    } else if (e.shield > 0 && e.bubbleTime > 0) { // Blasenschild (Quallenschirm, 0.6 T3): dünner Ring + Glanzpunkt (Form, nicht nur Farbe)
      const k = e.shield / e.shieldMax;
      circle(ctx, x, y, r + 4, hexAlpha('#a8e8ff', 0.06 + 0.08 * k), hexAlpha('#a8e8ff', 0.3 + 0.25 * k), 1.5);
      circle(ctx, x - r * 0.45, y - r * 0.6, Math.max(2, r * 0.16), hexAlpha('#ffffff', 0.7));
    } else if (e.shield > 0 && !(variant && kit.variantHas(e, 'shield'))) { // anderer Schild ohne eigenes Bild: helle Hülle, verblasst mit dem Rest
      // (Entfesselt „Schild“ zeigt seit 0.7 G2 die Schildplatten aus variantMarksOver)
      const k = e.shield / e.shieldMax;
      circle(ctx, x, y, r + 2.5, hexAlpha('#fff1e0', 0.08 + 0.12 * k), hexAlpha('#fff1e0', 0.35 + 0.5 * k), 2.5);
    }
    if (e.shellTime > 0) { // Schale geschlossen (Magmaschnecke): glatter Kreis mit hellem Rand = nimmt weniger Schaden
      circle(ctx, x, y, r * 0.95, v.shell || v.body, hexAlpha('#e0a0c8', 0.85), 2.5);
      circle(ctx, x, y, r * 0.5, null, hexAlpha(v.accent, 0.8), 2);
    }
    if (tired) drawTired(ctx, x, y, r);
    if (variant) kit.variantMarksTop(ctx, e, x, y, r, e.animTime); // „heilt“: aufsteigende Pluszeichen
    const bk = e.bk;
    const stun = bk && bk.mode === 'stun' && bk.stunT > 0; // Welt-Boss betäubt (0.7 WB3 Ymrak: Prall am Eisblock) = auch ein Fenster
    if (bk && bk.def.world && (bk.winT > 0 || stun)) { // Welt-Boss (0.7 WB1, Windstille): offenes Fenster wie bei den Turm-Bossen (bossVisuals) –
      // kühlweißer Bogen schrumpft mit der Restzeit (nicht violett = nie „Episch“)
      const a0 = ctx.globalAlpha, q = bk.winT > 0 ? bk.winT / Math.max(0.1, bk.winMax) : bk.stunT / Math.max(0.1, bk.stunMax);
      ctx.beginPath(); ctx.arc(x, y, r * 1.55, -Math.PI / 2, -Math.PI / 2 + TAU * q);
      ctx.strokeStyle = '#0a0c18'; ctx.lineWidth = 5.5; ctx.globalAlpha = a0 * 0.7; ctx.stroke();
      ctx.strokeStyle = '#e8f4ff'; ctx.lineWidth = 3; ctx.globalAlpha = a0 * 0.95; ctx.stroke();
      ctx.globalAlpha = a0;
    }
    if (bk && bk.guarded) { // Phasenschutz hält (0.7 WB8, art-director): Siegelring aus 6 Gliedern, stahlgrau, dreht langsam („Weniger Effekte“: steht)
      const a0 = ctx.globalAlpha, rot = G.roomPainter && G.roomPainter.calm ? 0 : e.animTime * 0.9, gr = r + 9;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) { const a = rot + k * (TAU / 6); ctx.moveTo(x + Math.cos(a) * gr, y + Math.sin(a) * gr); ctx.arc(x, y, gr, a, a + 38 * (Math.PI / 180)); }
      ctx.strokeStyle = '#0a0c18'; ctx.lineWidth = 8; ctx.globalAlpha = a0 * 0.8; ctx.stroke(); // dicker dunkler Grund: lesbar auf Eis (art-director)
      ctx.strokeStyle = '#9aa8b8'; ctx.lineWidth = 3.5; ctx.globalAlpha = a0 * 0.95; ctx.stroke();
      ctx.strokeStyle = '#e8f0ff'; ctx.lineWidth = 1.2; ctx.globalAlpha = a0 * 0.8; ctx.stroke(); // heller Innenstrich
      ctx.globalAlpha = a0;
    }
    drawStatuses(ctx, e, x, y, r);
  }

  // „Teilt sich“ (Entfesselt, 0.7 G2): Form in zwei Hälften längs der Blickrichtung, leicht auseinander und gegeneinander versetzt,
  // dazu ein gerader heller Spalt (kein Blitz – der gehört „rasend“). Lokal (gedreht); zwei Rechteck-Ausschnitte, sonst nichts Neues.
  function drawSplit(ctx, def, r, t, v) {
    const o = G.artStyle.variant.marks.split.offset, R = r * 3;
    for (let s = -1; s <= 1; s += 2) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-R, s < 0 ? -R : 0, R * 2, R);
      ctx.clip();
      ctx.translate(-s * o[0], s * o[1]);
      drawShape(ctx, def, r, t, v);
      ctx.restore();
    }
    kit.variantSeam(ctx, r);
  }

  // Gegner-Tod (0.5 C Teil 3): Aufblitzen → Form schrumpft und wird durchsichtig; k = 0 (gerade gestorben) … 1.
  // d = Eintrag aus enemySystem.dying: { def, x, y, r, facing, t }
  function drawDying(ctx, d, k) {
    if (k >= 1) return;
    const a0 = ctx.globalAlpha;
    ctx.save();
    ctx.translate(d.x, d.y);
    const s = 1 - 0.55 * k;
    ctx.scale(s, s);
    ctx.globalAlpha = a0 * (1 - k) * (1 - k);
    ctx.rotate(d.facing);
    const sk = skinOf(d.def);
    if (sk) sk.draw(ctx, d.def.id, d.r, d.t, false, 0);
    else drawShape(ctx, d.def, d.r, d.t);
    ctx.restore();
    ctx.globalAlpha = a0;
    if (k < 0.5) kit.hitFlash(ctx, d.x, d.y, d.r * s, 1 - k * 2, flashRings-- <= 0);
  }

  const ICE_STEP = Math.PI / 3;
  function drawSlowRing(ctx, x, y, r) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(150, 205, 255, 0.10)';
    ctx.fill();
    ctx.beginPath(); // Ring mit sechs Eiszacken nach außen (0.7 F7) – gestrichelt sind nur Verbündete
    ctx.arc(x, y, r, 0, Math.PI * 2);
    for (let k = 0; k < 6; k++) {
      const c = Math.cos(k * ICE_STEP + 0.3), s = Math.sin(k * ICE_STEP + 0.3);
      ctx.moveTo(x + c * r - s * 2.4, y + s * r + c * 2.4);
      ctx.lineTo(x + c * (r + 5), y + s * (r + 5));
      ctx.lineTo(x + c * r + s * 2.4, y + s * r - c * 2.4);
    }
    ctx.strokeStyle = 'rgba(30, 70, 120, 0.5)'; // dunkle Unterlage: Zacken auch auf Eis sichtbar
    ctx.lineWidth = 2.8;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(205, 236, 255, 0.85)';
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }

  // Zustandsanzeige: Flammen (Brennen), Blasen (Gift), Tropfen (Blutung), Eisring, Sterne (Betäubung)
  function drawStatuses(ctx, e, x, y, r) {
    const t = e.animTime;
    // 0.5 C Teil 4c: dünner und weißlicher (vorher Füllung 0.22, Rand 2 px), damit viele verlangsamte Gegner nicht überladen wirken.
    // Dunkle Unterkontur (lesbar auf Eis/Schnee) + heller Ring mit Eiszacken (unterscheidbar von „eingefroren“ und vom Verbündeten-Ring)
    if (e.slowTime > 0) drawSlowRing(ctx, x, y, r + 3);
    // Eingefroren (Talente): eckiger Eisblock über dem Gegner (0.7 G2, drawKit.frozenShell – dunkle Unterkontur, lesbar auch auf Eis)
    if (e.frozenTime > 0 && e.stunTime > 0) kit.frozenShell(ctx, x, y, r);
    // Markierungen/Flüche: Raute in der Farbe der Markierung über dem Kopf
    if (e.markCount > 0 && e.marks) {
      let k = 0;
      for (const id in e.marks) {
        const m = e.marks[id];
        if (m.time <= 0) continue;
        const mx = x - 6 + k * 12;
        const my = y - r - 14;
        if (m.shape === 'moon') {
          // Mondmal: kleine Sichel, ab 2 Stapeln mit Anzahl
          ctx.beginPath();
          ctx.arc(mx, my, 5.5, 0.6, TAU - 0.6);
          ctx.quadraticCurveTo(mx - 2.5, my, mx + 4.5, my + 3.1);
          ctx.fillStyle = m.color;
          ctx.fill();
          if (m.stacks > 1) {
            ctx.font = 'bold 10px system-ui, sans-serif';
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText(m.stacks, mx + 6, my);
          }
          k += m.stacks > 1 ? 2 : 1;
          continue;
        }
        ctx.beginPath();
        ctx.moveTo(mx, my - 5);
        ctx.lineTo(mx + 4, my);
        ctx.lineTo(mx, my + 5);
        ctx.lineTo(mx - 4, my);
        ctx.closePath();
        ctx.fillStyle = m.color;
        ctx.fill();
        k++;
      }
    }
    // Gestapelte Zustände: Anzahl neben dem Gegner
    const stacks = Math.max(e.burnTime > 0 ? e.burnStacks : 0, e.bleedTime > 0 ? e.bleedStacks : 0, e.poisonTime > 0 ? e.poisonStacks : 0);
    if (stacks > 1) {
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('×' + stacks, x + r + 3, y - r * 0.4);
    }
    if (e.burnTime > 0) {
      for (let k = 0; k < 3; k++) {
        const a = t * 3 + k * 2.1;
        const fy = y - r * 0.3 - ((t * 40 + k * 13) % (r * 1.2));
        // Geistbrand (Geistfüchsin): türkis-weiß statt orange – Rot/Orange gehört den Gegnern (Stilblatt 11.3)
        const col = e.burnSpirit ? (k % 2 ? 'rgba(223, 251, 255, 0.9)' : 'rgba(95, 227, 240, 0.9)')
          : e.burnGold ? G.effectData.mageFx.burn[k % 3 === 2 ? 2 : k % 2] // Magier-Feuer (0.7 F2)
          : k % 2 ? 'rgba(255, 210, 63, 0.9)' : 'rgba(255, 110, 30, 0.9)';
        circle(ctx, x + Math.cos(a) * r * 0.6, fy, 3 + Math.sin(t * 9 + k) * 1.2, col);
      }
    }
    if (e.poisonTime > 0) {
      for (let k = 0; k < 3; k++) {
        const by = y - ((t * 25 + k * 11) % (r * 1.4));
        circle(ctx, x - r * 0.5 + k * r * 0.5, by, 2.5, 'rgba(125, 220, 58, 0.85)');
      }
    }
    if (e.bleedTime > 0) {
      for (let k = 0; k < 2; k++) {
        const dy = y + ((t * 30 + k * 17) % (r * 1.2));
        circle(ctx, x - r * 0.3 + k * r * 0.6, dy, 2.2, 'rgba(200, 20, 30, 0.9)');
      }
    }
    if (e.confuseTime > 0) {
      // Verwirrt (Mondbann): zwei kreisende Mondsicheln über dem Kopf + blasser Mondlicht-Ring (Spielerseite, nie rot/orange)
      kit.ring(ctx, x, y, r + 2, '#080a12', 0.6, 3); // dunkler Unterstrich: lesbar auch auf hellen Gegnern
      kit.ring(ctx, x, y, r + 2, CONFUSE_COLOR, 0.85, 1.5);
      ctx.fillStyle = CONFUSE_FILL;
      ctx.strokeStyle = CONFUSE_EDGE;
      ctx.lineWidth = 2.5;
      for (let k = 0; k < 2; k++) {
        const a = t * 4 + k * Math.PI;
        kit.crescentPath(ctx, x + Math.cos(a) * r * 0.8, y - r - 10 + Math.sin(a) * 3, 7, a);
        ctx.stroke();
        ctx.fill();
      }
    }
    if (e.stunTime > 0) {
      ctx.fillStyle = '#ffe14a';
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let k = 0; k < 3; k++) {
        const a = t * 5 + (TAU * k) / 3;
        ctx.fillText('★', x + Math.cos(a) * r * 0.7, y - r - 6 + Math.sin(a) * 4);
      }
    }
  }

  // Landeschatten (Sprung/Auftauchen, 0.6 T3): dunkler Schatten am festen Landepunkt + gemeinsame Warnform
  function landShadow(ctx, e, a, progress, dense) {
    circle(ctx, e.aimX, e.aimY, e.radius * (0.6 + 0.4 * progress), hexAlpha('#000000', 0.25 + 0.2 * progress));
    kit.warnCircle(ctx, e.aimX, e.aimY, a.radius, progress, e.animTime, dense);
  }

  // Warnung während der Vorbereitungszeit – zeigt, WO der Angriff gleich trifft
  function drawTelegraph(ctx, e, x, y, dense) {
    // Eigene Turm-Bosse zeichnen ihre Warnungen selbst (bossKit.renderWarn); ein klassisches Muster eines Welt-Bosses (0.7 WB1, Manöver
    // kind 'classic': Sturzflug, Blitzlinie …) läuft über die Gegner-KI und behält seine Vorwarnung von hier
    if (e.def.behavior === 'scripted' && !(e.bk && e.bk.man && e.bk.man.kind === 'classic' && e.action)) return;
    const a = e.action;
    if (e.state === 'leap') { // in der Luft: Landeschatten bleibt bis zur Landung (0.6 T3)
      ctx.save();
      landShadow(ctx, e, a, 1, dense);
      ctx.restore();
      return;
    }
    if (e.state !== 'windup' && e.state !== 'charge' && !(e.state === 'channel' && a.type === 'vortex')) return;
    const progress = e.state === 'windup' ? 1 - e.stateTime / e.stateDuration : 1;
    ctx.save();
    switch (a.type) {
      case 'melee': {
        const reach = (a.aoe || a.range) + e.radius + 16;
        // Neue Warnformen (0.5, Stilblatt 13): Füllung, dunkle Kontur, Warnrand, heller pulsierender Innenrand
        if (a.aoe) kit.warnCircle(ctx, x, y, reach, progress, e.animTime, dense);
        else kit.warnCone(ctx, x, y, e.facing, 0.8, reach, progress, e.animTime, dense);
        break;
      }
      case 'charge': {
        const len = a.speed * a.duration + e.radius;
        kit.warnRect(ctx, x, y, Math.atan2(e.chargeDirY, e.chargeDirX), len, e.radius, progress, e.animTime, dense);
        break;
      }
      case 'explode':
        kit.warnCircle(ctx, x, y, a.radius, progress, e.animTime, dense);
        break;
      case 'barrage': { // Laser-/Geschützsalve (T3 Teil 3): Laserlinie + Punkt auf dem Ziel; eingerastet (lock) = Linie wird fest und dicker
        if (!a.lock) break;
        const locked = e.stateTime <= a.lock;
        const tx = e.aimX;
        const ty = e.aimY;
        ctx.lineCap = 'round';
        line(ctx, x, y, tx, ty, '#2a0806', locked ? 4.5 : 3.5);
        line(ctx, x, y, tx, ty, hexAlpha('#ff5a28', 0.55 + 0.4 * progress), locked ? 2.5 : 1.5);
        circle(ctx, tx, ty, locked ? 6 : 4.5, '#ff5a28', '#2a0806', 2);
        circle(ctx, tx, ty, 2, '#fff1e0');
        if (e.def.turret) circle(ctx, x + Math.cos(e.facing) * e.radius * 1.15, y + Math.sin(e.facing) * e.radius * 1.15, 4 + 4 * progress, hexAlpha(e.def.visual.core, 0.5 + 0.4 * progress)); // Mündung glüht
        ctx.lineCap = 'butt';
        break;
      }
      case 'groundStrike':
        // Beschwört Blitze: oranger Ring zieht sich zusammen, danach erscheinen die Warnkreise am Boden
        circle(ctx, x, y, e.radius + 8 + 20 * (1 - progress), null, hexAlpha('#ff823c', 0.5 + 0.5 * progress), 3.5);
        break;
      case 'strikeLine': {
        // Vorschau genau dort, wo gleich die Warnkreise der Linie (lines: 2 = Kreuz) liegen
        circle(ctx, x, y, e.radius + 8 + 20 * (1 - progress), null, hexAlpha('#ff823c', 0.5 + 0.5 * progress), 3.5);
        const half = ((a.strike.count - 1) / 2) * e.aimStep;
        ctx.translate(e.aimX, e.aimY);
        ctx.rotate(Math.atan2(e.chargeDirY, e.chargeDirX));
        ctx.strokeStyle = hexAlpha('#ff6e3c', 0.35 + 0.5 * progress);
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let k = 0; k < (a.lines || 1); k++) {
          const c = k === 0 ? 1 : 0;
          ctx.moveTo(-half * c, -half * (1 - c));
          ctx.lineTo(half * c, half * (1 - c));
          for (let i = 0; i < a.strike.count; i++) {
            const d = -half + i * e.aimStep;
            ctx.moveTo(d * c + a.strike.radius, d * (1 - c));
            ctx.arc(d * c, d * (1 - c), a.strike.radius, 0, TAU);
          }
        }
        ctx.stroke();
        break;
      }
      case 'tornado': {
        // Entstehungsorte: orange Kreise in Kerngröße, die sich füllen
        circle(ctx, x, y, e.radius + 8 + 20 * (1 - progress), null, hexAlpha('#ff823c', 0.5 + 0.5 * progress), 3.5);
        const r = a.tornado.radius;
        const sp = e.spots; // beim Ausholen festgelegt (enemyAI)
        for (let k = 0; k < e.spotCount; k++) kit.warnCircle(ctx, sp[2 * k], sp[2 * k + 1], r, progress, e.animTime, dense);
        break;
      }
      case 'leap': // Landepunkt steht fest: Schatten + Warnkreis (Grabwurm: Auftauchstelle)
        landShadow(ctx, e, a, progress, dense);
        break;
      case 'vortex': {
        if (a.cone) { // Sog-Kegel (Sirene, 0.6 T3): genau der Kegel, in dem gezogen wird
          const total = e.state === 'windup' ? progress : 1;
          kit.warnCone(ctx, x, y, Math.atan2(e.chargeDirY, e.chargeDirX), a.cone * Math.PI / 180, a.pullRadius, total, e.animTime, dense || e.state !== 'windup'); // Sogphase nur schwach gefüllt (Stapel lesbar)
          break;
        }
        // Sog: hellblaue Windbögen laufen zur Mitte; Druckwelle: oranger Kreis füllt sich bis zum Knall
        const total = e.state === 'windup' ? progress * 0.3 : 0.3 + 0.7 * (1 - e.stateTime / e.stateDuration);
        ctx.lineCap = 'round';
        for (let k = 0; k < 6; k++) {
          const rr = a.pullRadius * (1 - ((e.animTime * 0.9 + k / 6) % 1));
          const start = e.animTime * 3 + k * 1.1;
          ctx.strokeStyle = hexAlpha('#bfe9ff', 0.15 + 0.4 * (1 - rr / a.pullRadius));
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(x, y, rr, start, start + 1.6);
          ctx.stroke();
        }
        kit.warnCircle(ctx, x, y, a.radius, total, e.animTime, dense);
        break;
      }
      case 'rods': {
        // Wo die Stäbe landen (orange Rauten) und wo sich die Stromwände schließen (gestrichelt)
        circle(ctx, x, y, e.radius + 8 + 20 * (1 - progress), null, hexAlpha('#ff823c', 0.5 + 0.5 * progress), 3.5);
        ctx.setLineDash(DASH_LINE);
        ctx.strokeStyle = hexAlpha('#ff7832', 0.3 + 0.5 * progress);
        ctx.lineWidth = 2.5;
        const sp = e.spots;
        const n = e.spotCount;
        ctx.beginPath();
        for (let k = 0; k <= n; k++) {
          const i = (k % n) * 2;
          if (k === 0) ctx.moveTo(sp[i], sp[i + 1]);
          else ctx.lineTo(sp[i], sp[i + 1]);
        }
        ctx.stroke();
        ctx.setLineDash(DASH_NONE);
        for (let k = 0; k < n; k++) {
          ctx.save();
          ctx.translate(sp[2 * k], sp[2 * k + 1]);
          diamond(ctx, 9 + 4 * progress, 9 + 4 * progress, hexAlpha('#ff7832', 0.5 + 0.4 * progress));
          ctx.restore();
        }
        break;
      }
      default: {
        // Fernkampf / Magie: leuchtender Ring, der sich zusammenzieht
        const color = e.def.visual.warn || e.def.visual.accent || e.def.visual.eyes;
        circle(ctx, x, y, e.radius + 6 + 18 * (1 - progress), null, hexAlpha(color, 0.4 + 0.5 * progress), 3);
      }
    }
    ctx.restore();
  }

  // Lebensbalken + Name (Elite, Mini-Boss) über dem Gegner; Entfesselte nur Balken + Symbol-Plaketten (kein Name, 0.5 B Teil 2)
  function drawOverhead(ctx, e, x, y) {
    const cat = e.def.category;
    const affixed = e.affixCount > 0;
    const showName = cat === 'elite' || cat === 'miniboss';
    if (e.hp >= e.maxHp && !showName && !affixed) return;
    const w = Math.max(28, e.radius * 2.2);
    const bx = x - w / 2;
    const by = y - e.radius - (affixed ? 14 : 12); // Entfesselt: über dem Doppelring
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(bx - 1, by - 1, w + 2, 6);
    ctx.fillStyle = cat === 'elite' ? '#ffd23f' : '#e5534b';
    ctx.fillRect(bx, by, (w * e.hp) / e.maxHp, 4);
    if (e.shield > 0) { // Schild über dem Lebensbalken: muss zuerst weg
      ctx.fillStyle = '#fff1e0';
      ctx.fillRect(bx, by, (w * e.shield) / e.shieldMax, 2);
    }
    if (showName) {
      const sk = skinOf(e.def), name = sk ? sk.name(e.def.id) : e.def.name;
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.75)';
      ctx.strokeText(name, x, by - 3);
      ctx.fillStyle = cat === 'elite' ? '#ffd23f' : '#ffb07a';
      ctx.fillText(name, x, by - 3);
    }
    // Symbol-Plaketten (max. 2) direkt über dem Lebensbalken
    if (affixed) kit.variantSymbols(ctx, x, by - 12, e.affixSymbols, e.affixCount);
  }

  function drawProjectile(ctx, h, x, y) {
    const c = Math.cos(h.angle);
    const s = Math.sin(h.angle);
    if (h.kind === 'orb') {
      circle(ctx, x, y, h.radius * 1.8, hexAlpha(h.color, 0.3));
      circle(ctx, x, y, h.radius, h.color, h.rim || undefined, h.rim ? 2 : undefined);
      circle(ctx, x, y, h.radius * 0.4, h.core || '#ffffff');
      return;
    }
    const len = h.kind === 'shard' ? 12 : 16;
    ctx.lineCap = 'round';
    line(ctx, x - c * len, y - s * len, x, y, h.color, h.kind === 'bone' ? 4 : h.kind === 'shard' ? 5 : 2.5);
    if (h.kind === 'arrow' || h.kind === 'feather') {
      circle(ctx, x, y, 2.5, '#c4ccd4');
    } else if (h.kind === 'bone') {
      circle(ctx, x, y, 3.5, h.color);
      circle(ctx, x - c * len, y - s * len, 3.5, h.color);
    } else {
      circle(ctx, x, y, 3, '#ffffff');
    }
  }

  // dense: viele Bodenwarnungen gleichzeitig (drawKit.warnCircle)
  function drawGroundAoe(ctx, g, dense) {
    const p = Math.min(1, g.time / g.delay);
    kit.warnCircle(ctx, g.x, g.y, g.radius, p, g.time, dense); // gleiche Warnform wie alle Angriffe (0.5)
  }

  function drawEffect(ctx, fx) {
    const t = fx.time / fx.duration;
    ctx.globalAlpha = 1 - t;
    switch (fx.kind) {
      case 'explosion':
        circle(ctx, fx.x, fx.y, fx.radius * (0.5 + 0.5 * t), 'rgba(255, 140, 40, 0.45)', '#ffd23f', 3);
        break;
      case 'slam':
        circle(ctx, fx.x, fx.y, fx.radius * (0.6 + 0.4 * t), 'rgba(255, 90, 60, 0.25)', fx.color, 3);
        break;
      case 'slash':
        circle(ctx, fx.x, fx.y, fx.radius * (0.5 + 0.5 * t), null, fx.color, 2);
        break;
      case 'death':
        // Zerfall: Körper schrumpft und verblasst, Ring breitet sich aus
        circle(ctx, fx.x, fx.y, Math.max(0.5, (fx.radius - 6) * (1 - t)), fx.color);
        circle(ctx, fx.x, fx.y, fx.radius * (1 + t), null, fx.color, 3);
        break;
      case 'healPulse': // Entfesselt „heilt“: Ring läuft bis zum Heilradius, schwache Fläche (fx.color = artStyle.danger.variantHeal)
        circle(ctx, fx.x, fx.y, fx.radius * (0.25 + 0.75 * t), hexAlpha(fx.color, 0.14), 'rgba(20, 30, 8, 0.6)', 5.5); // dunkle Kontur
        circle(ctx, fx.x, fx.y, fx.radius * (0.25 + 0.75 * t), null, hexAlpha(fx.color, 0.95), 3);
        break;
      case 'healPlus': { // Plus über geheilten Gegnern, steigt auf
        const y = fx.y - 14 * t;
        const s = fx.radius;
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(20, 30, 8, 0.7)';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(fx.x - s, y); ctx.lineTo(fx.x + s, y);
        ctx.moveTo(fx.x, y - s); ctx.lineTo(fx.x, y + s);
        ctx.stroke();
        ctx.strokeStyle = fx.color;
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.lineCap = 'butt';
        break;
      }
      default: // blink, summon, hit
        circle(ctx, fx.x, fx.y, fx.radius * (0.4 + 0.8 * t), null, fx.color, 2.5);
    }
    ctx.globalAlpha = 1;
  }

  G.enemyVisuals = Object.freeze({
    SHAPES, stats, drawDetail, drawShape, prewarm, clearSprites, draw, drawDying, beginFrame, setGroundLight, setSkin, skinOf, drawTelegraph, drawOverhead, drawProjectile, drawGroundAoe, drawEffect, hexAlpha,
    zap, strokeZap, // Blitzpfade (auch für Stromwände in worldHazards)
  });
})();
