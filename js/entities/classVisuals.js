// Aussehen und Angriffsanimationen der Klassen (Draufsicht).
// Gezeichnet wird in lokalen Koordinaten: +x zeigt in Blickrichtung, +y ist die rechte Hand.
// progress: 0 = Angriff gerade ausgelöst … 1 = Animation fertig; -1 = keine Animation.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;

  // Gemeinsame Kreisfunktion aus js/entities/drawKit.js (seit 0.5, vorher geladen)
  const circle = G.drawKit.circle;

  const plainCircle = circle;

  function easeOut(t) {
    return 1 - (1 - t) * (1 - t);
  }

  // ---------- Magier: seit 0.7 F1 eine Figur für alle Ansichten (js/entities/mageLook.js, ohne Ausrüstung) ----------
  function drawMage(ctx, def, r, progress) {
    G.mageLook.drawTop(ctx, null, def, r, progress, null);
  }

  // ---------- Krieger: seit 0.7 F3 eine Figur für alle Ansichten (js/entities/warriorLook.js, ohne Ausrüstung) ----------
  const warOpts = { time: 0, walk: 0, swingOffset: 0 };
  function drawWarrior(ctx, def, r, progress, swingOffset) {
    warOpts.swingOffset = swingOffset || 0;
    G.warriorLook.drawTop(ctx, null, def, r, progress, warOpts);
  }

  // ---------- Waldläufer: seit 0.7 F4 eine Figur für alle Ansichten (js/entities/rangerLook.js, ohne Ausrüstung) ----------
  function drawRanger(ctx, def, r, progress) {
    G.rangerLook.drawTop(ctx, null, def, r, progress, null);
  }

  // ---------- Nekromant: dunkle Kapuzenrobe, leuchtende Augen, Schattenklinge ----------
  function necroBlade(ctx, def, r, progress) {
    const c = def.colors;
    const casting = progress >= 0;
    const thrust = casting ? 9 * (1 - easeOut(progress)) : 0;
    const hx = r * 0.55 + thrust;
    const hy = r * 0.78;
    // gebogene Klinge aus Schatten
    ctx.beginPath();
    ctx.moveTo(hx, hy - 2.5);
    ctx.quadraticCurveTo(hx + 16, hy - 9, hx + 26, hy - 2);
    ctx.quadraticCurveTo(hx + 14, hy + 1, hx, hy + 2.5);
    ctx.closePath();
    ctx.fillStyle = '#2a1450';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = c.accent;
    ctx.stroke();
    ctx.fillStyle = c.trim;
    ctx.fillRect(hx - 3, hy - 4, 3, 8);
    if (casting && progress < 0.6) {
      circle(ctx, hx + 22, hy - 3, 5 + 14 * progress, `rgba(143, 107, 255, ${0.6 * (1 - progress / 0.6)})`, null);
    }
  }

  // shape (optional, auch beastHead/furCloak): eigene Kreisfunktion, z. B. die Detailstufe aus equipmentLook.js
  function necroHood(ctx, def, r, shape) {
    const c = def.colors;
    const circle = shape || plainCircle;
    circle(ctx, -r * 0.1, 0, r * 0.66, '#0b0814', c.trim, 1.5);
    circle(ctx, r * 0.08, 0, r * 0.36, '#05030a', null); // dunkles Gesicht
    const glow = c.glow || c.accent;
    for (const side of [-1, 1]) {
      circle(ctx, r * 0.26, side * r * 0.14, 3.2, 'rgba(111, 211, 255, 0.35)', null);
      circle(ctx, r * 0.26, side * r * 0.14, 1.5, glow, null);
    }
  }

  // Figur ohne Ausrüstung seit 0.7 F5 aus js/entities/necromancerLook.js
  function drawNecromancer(ctx, def, r, progress) {
    G.necromancerLook.drawTop(ctx, null, def, r, progress, null);
  }

  // ---------- Bestienzähmer: Fellumhang, Wolfspelz-Kapuze, Peitsche ----------
  // Schwung der Peitsche (wie beim Krieger, aber schmal und lang); gibt den Winkel zurück
  function whipSwing(ctx, def, progress, swingOffset, color) {
    if (progress < 0) return 0.6;
    const halfArc = (def.attack.arcDegrees * Math.PI) / 360;
    const t = easeOut(Math.min(1, progress * 1.4));
    const start = swingOffset - halfArc;
    const a = start + 2 * halfArc * t;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, def.attack.range, start, a);
    ctx.closePath();
    ctx.fillStyle = color ? color.replace('ALPHA', String(0.28 * (1 - progress))) : `rgba(217, 179, 140, ${0.28 * (1 - progress)})`;
    ctx.fill();
    return a;
  }

  // edge (optional): Linienfunktion der Detailstufe; die Peitsche hängt dann in mehreren Schlaufen
  function whipLash(ctx, def, r, angle, progress, lashColor, edge) {
    ctx.save();
    ctx.rotate(angle);
    ctx.lineCap = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#3a2414';
    ctx.beginPath();
    ctx.moveTo(r * 0.4, 0);
    ctx.lineTo(r + 4, 0); // Griff
    if (edge) edge(ctx);
    else ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = lashColor || def.colors.trim;
    if (edge) {
      for (const [x, y, w, h] of [[r + 9, 5, 8, 7], [r + 8, 4, 6, 5], [r + 10, 7, 9, 6]]) {
        ctx.beginPath();
        ctx.ellipse(x, y, w, h, 0.4, 0, TAU);
        edge(ctx);
      }
      ctx.restore();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(r + 4, 0);
    if (progress >= 0) {
      const len = def.attack.range - r;
      const wave = Math.sin(progress * Math.PI) * 10;
      ctx.quadraticCurveTo(r + len * 0.5, wave, r + len, 0); // ausgestreckt
    } else {
      // aufgerollt an der Seite
      ctx.arc(r + 9, 3, 5, Math.PI, Math.PI * 3);
    }
    ctx.stroke();
    ctx.restore();
  }

  function beastHead(ctx, def, r, shape) {
    const c = def.colors;
    const circle = shape || plainCircle;
    // Wolfspelz mit Ohren und Schnauze nach vorne
    ctx.fillStyle = '#7a6a5a';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.05, side * r * 0.36);
      ctx.lineTo(-r * 0.42, side * r * 0.72);
      ctx.lineTo(-r * 0.45, side * r * 0.28);
      ctx.closePath();
      ctx.fill();
    }
    circle(ctx, -r * 0.1, 0, r * 0.6, '#8a7a6a', c.outline, 1.5);
    circle(ctx, r * 0.16, 0, r * 0.3, '#e0b48a', null); // Gesicht
    ctx.fillStyle = '#6a5a4a';
    ctx.beginPath();
    ctx.ellipse(r * 0.28, 0, r * 0.2, r * 0.32, 0, -Math.PI / 2, Math.PI / 2, true); // Pelzrand über der Stirn
    ctx.fill();
  }

  function furCloak(ctx, def, r, shape) {
    const circle = shape || plainCircle;
    for (let k = 0; k < 5; k++) {
      const a = Math.PI - 0.9 + k * 0.45;
      circle(ctx, Math.cos(a) * r * 0.95, Math.sin(a) * r * 0.95, r * 0.34, k % 2 ? '#a08a6a' : '#8a7458', null);
    }
  }

  // Figur ohne Ausrüstung seit 0.7 F6 aus js/entities/beastmasterLook.js
  const beastOpts = { time: 0, walk: 0, swingOffset: 0, elCol: null, form: null };
  function drawBeastmaster(ctx, def, r, progress, swingOffset) {
    beastOpts.swingOffset = swingOffset || 0;
    G.beastmasterLook.drawTop(ctx, null, def, r, progress, beastOpts);
  }

  // ---------- Geistfüchsin „Mondschweif“ (0.5 Etappe C, Figur freigegeben Runde 3, Stilblatt 12.1) ----------
  // Übernommen aus entwurf/stilprobe/foxVisuals.js. Gezeichnet in Skizzen-Einheiten: rotate(π/2) macht „oben“ (−y) zur
  // Blickrichtung, scale(r / fox.unit) bringt die Figur auf den Spielerradius. Maße/Farben: G.artStyle.fox.
  // look (Schweife, Nachschwingen, Atmen, Erwachen) lebt am Spieler (player.foxLook) und wird nur in update(dt) über
  // updateLook verändert; ohne look (Klassenwahl, Inventar) zeigt sie eine ruhige Haltung mit 5 Schweifen.
  // Trefferfläche bleibt der Radius – Schweife und Erwachen sind nur Optik.
  const DEG = Math.PI / 180;
  const STILL_LOOK = Object.freeze({ tails: 5, grow: 1, swing: 0, swingV: 0, moving: 0, time: 0, awaken: 0, spend: 0, charge: 0 });

  function clamp01(v) {
    return v > 0 ? (v < 1 ? v : 1) : 0;
  }

  function createLook() {
    // spend/charge: Vorschau beim Aufladen (SpiritTails.setPreview), awaken 0 … 1: Überblendung zur Fuchsgestalt
    return { tails: 1, grow: 1, swing: 0, swingV: 0, moving: 0, time: 0, awaken: 0, spend: 0, charge: 0, lastFacing: NaN };
  }

  // vx/vy: Laufgeschwindigkeit (px/s), facing: Blickwinkel, maxSpeed: Grundtempo der Klasse, form: buffs.transformForm
  // (Verwandlung, gemeinsamer Baustein mit Bestienform). Nur aus update(dt).
  function updateLook(look, dt, vx, vy, facing, maxSpeed, form) {
    const fox = G.artStyle.fox;
    const sw = fox.swing;
    const aim = form === fox.awakenForm ? 1 : 0;
    if (look.awaken !== aim) {
      const step = dt / fox.awakenBlend;
      look.awaken = aim > look.awaken ? Math.min(aim, look.awaken + step) : Math.max(aim, look.awaken - step);
    }
    const h = Math.min(dt, sw.maxDt); // Feder bleibt bei Rucklern stabil
    look.time += dt;
    const c = Math.cos(facing), s = Math.sin(facing);
    const side = -vx * s + vy * c; // seitliche Bewegung relativ zur Blickrichtung
    if (look.lastFacing !== look.lastFacing) look.lastFacing = facing; // erster Aufruf: kein Dreh-Impuls
    let turn = facing - look.lastFacing;
    if (turn > Math.PI) turn -= TAU;
    else if (turn < -Math.PI) turn += TAU;
    look.lastFacing = facing;
    let target = side * sw.perSpeed + (h > 0 ? -turn / Math.max(dt, 1e-3) : 0) * 0.04;
    if (target > sw.max) target = sw.max;
    else if (target < -sw.max) target = -sw.max;
    look.swingV += (sw.stiffness * (target - look.swing) - sw.damping * look.swingV) * h;
    look.swing += look.swingV * h;
    const speed = Math.sqrt(vx * vx + vy * vy);
    const m = Math.min(1, speed / (maxSpeed || 1));
    look.moving += (m - look.moving) * Math.min(1, dt * 8);
    if (look.grow < 1) look.grow = Math.min(1, look.grow + dt * 2.5); // neuer Schweif fächert sich auf
  }

  // Blütenblatt von der Wurzel (±4 | 6) zur Spitze (b | len + 6); b = seitliche Biegung durch Nachschwingen
  function foxPetalPath(ctx, len, b) {
    ctx.beginPath();
    ctx.moveTo(-4, 6);
    ctx.bezierCurveTo(-12, 20, -9 + b * 0.5, len - 4, b, len + 6);
    ctx.bezierCurveTo(9 + b * 0.5, len - 4, 12, 20, 4, 6);
    ctx.closePath();
  }
  // türkise Sichel an der Spitze = die Zähl-Information
  function foxTipPath(ctx, len, b) {
    const o = b * 0.8;
    ctx.beginPath();
    ctx.moveTo(-6 + o, len - 6);
    ctx.quadraticCurveTo(b, len + 12, 6 + o, len - 6);
    ctx.quadraticCurveTo(o, len - 1, -6 + o, len - 6);
    ctx.closePath();
  }

  // Lage eines Schweifs (beide Durchgänge): setzt die Transformation, Länge/Biegung in Modul-Variablen (keine Allokation)
  let tailLen = 0;
  let tailBend = 0;
  function foxTailTransform(ctx, f, n, k, look, spread, lenN, flame) {
    const j = k % 2 === 0 ? k / 2 : n - 1 - (k - 1) / 2; // Reihenfolge außen → innen, Mitte zuletzt (oben)
    const u = n === 1 ? 0 : j / (n - 1) - 0.5;          // -0,5 … 0,5
    const lag = 0.6 + 0.8 * Math.abs(u);                 // äußere Schweife schwingen stärker nach
    ctx.rotate(u * spread + look.swing * lag + 0.05 * Math.sin(look.time * 2.1 + j) + (flame ? 0.06 * Math.sin(look.time * 5.3 + j * 2.3) : 0));
    if (j === n - 1 && look.grow < 1 && n > 1) {
      const g = easeOut(look.grow);
      ctx.scale(g, g);
    }
    tailLen = n >= 5 && j % 2 === 1 ? lenN * (1 - f.tailStagger) : lenN;
    if (flame) tailLen *= 1 + f.flame.amp * Math.sin(look.time * TAU * f.flame.hz * 0.5 + j * 1.7); // lodern
    else if (k >= n - look.spend) tailLen *= 1 - 0.18 * look.charge; // Aufladen: verbrauchte Schweife ziehen sich zusammen
    tailBend = look.swing * lag * 0.9 * f.unit;
  }

  // flame: Erwachen (Flammenspitzen, starker Schein)
  function foxTails(ctx, f, n, look, flame) {
    const col = f.colors, K = G.drawKit, ln = f.line;
    const a0 = ctx.globalAlpha; // Deckkraft des Aufrufers (unsichtbar/unverwundbar/Überblendung) bleibt erhalten
    // Erwachen: weiter, fester Fächer hinter der Fuchsgestalt (lodert, schließt sich beim Laufen nur halb so stark)
    const spread = flame
      ? f.flame.spread * DEG * (1 - 0.5 * f.runClose * look.moving)
      : (f.tailSpreadBase + f.tailSpreadPer * n) * DEG * (1 - f.runClose * look.moving);
    const lenN = f.tailLenBase + f.tailLenPer * (n - 1);
    const dim = n >= 7 && !flame;
    // 1. Durchgang: weiße, durchsichtige Blätter (Gegner dahinter bleiben sichtbar)
    ctx.globalAlpha = a0 * (dim || flame ? f.tailAlphaFrom7 : f.tailAlpha); // ab 7 und im Erwachen durchsichtiger (Warnkreise sichtbar)
    ctx.fillStyle = dim ? col.tailDim : col.tail;
    for (let k = 0; k < n; k++) {
      ctx.save();
      foxTailTransform(ctx, f, n, k, look, spread, lenN, flame);
      foxPetalPath(ctx, tailLen, tailBend);
      ctx.fill();
      K.outline(ctx, ln.tail, f.tailOutline);
      ctx.restore();
    }
    // 2. Durchgang: Spitzen voll deckend über allen Blättern (zählbar auch bei 9). Beim Aufladen leuchten die Schweife,
    // die gleich verbraucht werden (look.spend, die innersten), weiß mit wachsendem Schein
    ctx.globalAlpha = a0;
    const spendFrom = flame ? n : n - look.spend;
    for (let k = 0; k < n; k++) {
      ctx.save();
      foxTailTransform(ctx, f, n, k, look, spread, lenN, flame);
      if (k >= spendFrom) {
        K.groundGlow(ctx, tailBend, tailLen + 4, 10 + 10 * look.charge, col.fire, 0.6 + 0.35 * look.charge);
        ctx.fillStyle = f.spendTip;
      } else {
        if (flame || n >= 7) K.groundGlow(ctx, tailBend, tailLen + 4, flame ? 16 : 9, col.fire, flame ? 0.75 : 0.5);
        ctx.fillStyle = flame ? col.tipFlame : col.tip;
      }
      foxTipPath(ctx, tailLen, tailBend);
      ctx.fill();
      ctx.restore();
    }
  }

  // Schweiffächer für die Titelfigur (js/entities/foxLook.js), gleiche Zeichnung wie im Spiel; look null = ruhig mit 5 Schweifen.
  // time bewegt die Schweife in der ruhigen Haltung (ein wiederverwendetes Objekt, keine Allokation je Bild)
  const fanLook = { tails: 5, grow: 1, swing: 0, swingV: 0, moving: 0, time: 0, awaken: 0, spend: 0, charge: 0 };
  function foxTailFan(ctx, look, time) {
    fanLook.time = time;
    fanLook.tails = look ? look.tails : 5;
    foxTails(ctx, G.artStyle.fox, Math.max(1, Math.min(9, fanLook.tails | 0)), fanLook, false);
  }

  // gear (optional, aus equipmentLook): { robe, robeEdge, circlet, gem } – sichtbare Rüstung färbt das Gewand, ein Helm wird
  // zum Stirnreif (die großen Ohren bleiben frei)
  function foxBody(ctx, f, look, cast, gear) {
    const col = f.colors, K = G.drawKit, ln = f.line;
    foxTails(ctx, f, Math.max(1, Math.min(9, look.tails | 0)), look, false);
    // Gewand: rund, fließend
    ctx.beginPath();
    ctx.ellipse(0, 3, 15, 13, 0, 0, TAU);
    ctx.fillStyle = gear && gear.robe ? gear.robe : col.robe;
    ctx.fill();
    K.outline(ctx, ln.body, col.outline);
    if (gear && gear.robeEdge) {
      ctx.beginPath();
      ctx.ellipse(0, 3, 11.5, 9.5, 0, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.lineWidth = ln.gold;
      ctx.strokeStyle = gear.robeEdge;
      ctx.stroke();
    }
    // Kragen A: Schulterstücke karmesin mit Goldborte (freigegeben, fest verdrahtet)
    for (let side = -1; side <= 1; side += 2) {
      ctx.beginPath(); // seit 0.7 F7 spitz nach außen (Hauptvorlage), Farben unverändert
      ctx.moveTo(side * 6.5, -9);
      ctx.quadraticCurveTo(side * 14, -9.5, side * 19, -1);
      ctx.quadraticCurveTo(side * 14, 4.5, side * 8.5, 4);
      ctx.closePath();
      ctx.fillStyle = col.collar;
      ctx.fill();
      K.outline(ctx, ln.body, col.outline);
      ctx.lineWidth = ln.gold;
      ctx.strokeStyle = gear && gear.collarRim ? gear.collarRim : col.collarRim;
      ctx.stroke();
    }
    // Fuchsfeuer in den Händen (beim Wirken größer)
    for (let side = -1; side <= 1; side += 2) {
      K.groundGlow(ctx, side * 16, -12, 11 * (1 + 0.4 * cast), col.fire, 0.9);
      ctx.beginPath();
      ctx.arc(side * 16, -12, 3 * (1 + 0.3 * cast), 0, TAU);
      ctx.fillStyle = col.fireCore;
      ctx.fill();
    }
    // Ohren: groß, aufrecht, rosa Innenseite; Spitzen kippen beim Nachschwingen leicht mit
    const sw = look.swing * 2;
    for (let side = -1; side <= 1; side += 2) {
      ctx.beginPath();
      ctx.moveTo(side * 9, -8);
      ctx.lineTo(side * 12 + sw, -22);
      ctx.lineTo(side * 3, -13);
      ctx.closePath();
      ctx.fillStyle = col.ear;
      ctx.fill();
      K.outline(ctx, ln.detail, col.outline);
      ctx.beginPath();
      ctx.moveTo(side * 9, -10);
      ctx.lineTo(side * 11 + sw * 0.8, -19);
      ctx.lineTo(side * 5, -13);
      ctx.closePath();
      ctx.fillStyle = col.earInner;
      ctx.fill();
    }
    // Kopf: weißes Haar, Mittelscheitel, goldene Stirnmarke
    for (let side = -1; side <= 1; side += 2) { // zwei getrennte lange Strähnen nach hinten außen (0.7 F7), Enden schwingen mit
      const ex = side * 9.5 - sw * 0.8;
      ctx.beginPath();
      ctx.moveTo(side * 2.6, -1);
      ctx.quadraticCurveTo(side * 3.4, 6, ex - side * 2.6, 12);
      ctx.quadraticCurveTo(ex, 14.5, ex + side * 1.4, 11);
      ctx.quadraticCurveTo(side * 9, 3, side * 7.4, -4);
      ctx.closePath();
      ctx.fillStyle = col.head;
      ctx.fill();
      K.outline(ctx, ln.detail * 0.8, col.outline);
    }
    ctx.beginPath();
    ctx.arc(0, -6, 9, 0, TAU);
    ctx.fillStyle = col.head;
    ctx.fill();
    K.outline(ctx, ln.body, col.outline);
    ctx.beginPath(); // Schattenseite rechts
    ctx.arc(0, -6, 7.6, -Math.PI * 0.32, Math.PI * 0.42);
    ctx.quadraticCurveTo(5, -4, 0 + Math.cos(-Math.PI * 0.32) * 7.6, -6 + Math.sin(-Math.PI * 0.32) * 7.6);
    ctx.fillStyle = col.hairShade;
    ctx.fill();
    ctx.beginPath(); // Scheitel und zwei geschwungene Strähnen
    ctx.moveTo(0, -14);
    ctx.lineTo(0, 2);
    for (let side = -1; side <= 1; side += 2) {
      ctx.moveTo(side * 2.2, -13);
      ctx.quadraticCurveTo(side * 6.4, -7, side * 4.2, 0.5);
    }
    ctx.lineWidth = ln.hair;
    ctx.strokeStyle = col.hairLine;
    ctx.stroke();
    if (gear && gear.circlet) {
      // Stirnreif statt Helm
      ctx.beginPath();
      ctx.arc(0, -6, 7.2, Math.PI * 1.08, Math.PI * 1.92);
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = gear.circlet;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, -3, 2.2, 0, TAU);
    ctx.fillStyle = gear && gear.gem ? gear.gem : col.gold;
    ctx.fill();
  }

  // Erwachen: große weiße Fuchsgestalt (C Teil 3 nach Entwurf awakened(): breiter Körper, Kopf mit Wangen, Ohren und Schnauze,
  // Schweife als lodernder Fächer an der Hüfte). Befund C Teil 2: schmaler Rumpf wirkte in 1:1 wie ein weißer Pfeil.
  // Gezeichnet um f.awaken.shift nach hinten versetzt, damit der Trefferkreis (Radius 16) in der Brust liegt.
  function foxAwakened(ctx, f, look) {
    const col = f.colors, K = G.drawKit, ln = f.line, aw = f.awaken;
    ctx.save();
    ctx.translate(0, aw.shift);
    ctx.save(); // Schweiffächer setzt an der Hüfte an
    ctx.translate(0, aw.tailRoot);
    ctx.scale(aw.tailScale, aw.tailScale);
    foxTails(ctx, f, 9, look, true);
    ctx.restore();
    ctx.fillStyle = col.awakenFur;
    for (let side = -1; side <= 1; side += 2) { // Vorderpfoten vor den Schultern
      ctx.beginPath();
      ctx.ellipse(side * 8, -13, 3.2, 4.2, side * 0.2, 0, TAU);
      ctx.fill();
      K.outline(ctx, ln.detail, col.outline);
    }
    ctx.beginPath(); // Rumpf: breite Schultern, Taille, rundes Hinterteil
    ctx.moveTo(0, -12);
    ctx.bezierCurveTo(10, -12, 14.5, -6, 13.5, 3);
    ctx.bezierCurveTo(13, 9, 10, 11, 11, 16);
    ctx.bezierCurveTo(11.5, 22, 5.5, 25.5, 0, 25.5);
    ctx.bezierCurveTo(-5.5, 25.5, -11.5, 22, -11, 16);
    ctx.bezierCurveTo(-10, 11, -13, 9, -13.5, 3);
    ctx.bezierCurveTo(-14.5, -6, -10, -12, 0, -12);
    ctx.closePath();
    ctx.fill();
    K.outline(ctx, ln.body, col.outline);
    ctx.beginPath(); // Rückenlinie
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 18);
    ctx.lineWidth = ln.hair;
    ctx.strokeStyle = col.hairLine;
    ctx.stroke();
    for (let side = -1; side <= 1; side += 2) { // große Ohren schräg nach außen, rosa Innenseite
      ctx.beginPath();
      ctx.moveTo(side * 3.5, -23);
      ctx.lineTo(side * 16, -31);
      ctx.lineTo(side * 11, -14);
      ctx.closePath();
      ctx.fillStyle = col.awakenFur;
      ctx.fill();
      K.outline(ctx, ln.detail, col.outline);
      ctx.beginPath();
      ctx.moveTo(side * 6, -22);
      ctx.lineTo(side * 14, -28.5);
      ctx.lineTo(side * 10.5, -17);
      ctx.closePath();
      ctx.fillStyle = col.earInner;
      ctx.fill();
    }
    ctx.beginPath(); // Kopf: breite Wangen, spitze Schnauze nach vorn
    ctx.moveTo(-11.5, -12);
    ctx.quadraticCurveTo(-14, -19, -8.5, -23.5);
    ctx.lineTo(-3, -31);
    ctx.quadraticCurveTo(0, -35.5, 3, -31);
    ctx.lineTo(8.5, -23.5);
    ctx.quadraticCurveTo(14, -19, 11.5, -12);
    ctx.quadraticCurveTo(0, -6.5, -11.5, -12);
    ctx.closePath();
    ctx.fillStyle = col.awakenFur;
    ctx.fill();
    K.outline(ctx, ln.body, col.outline);
    ctx.fillStyle = col.outline; // Nase
    ctx.beginPath();
    ctx.arc(0, -33.5, 1.9, 0, TAU);
    ctx.fill();
    for (let side = -1; side <= 1; side += 2) { // mandelförmige türkise Augen mit dunklem Rand
      ctx.beginPath();
      ctx.ellipse(side * 4.6, -22.5, 2.6, 1.7, side * -0.5, 0, TAU);
      ctx.fillStyle = col.outline;
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(side * 4.6, -22.6, 1.8, 1.1, side * -0.5, 0, TAU);
      ctx.fillStyle = col.eye;
      ctx.fill();
    }
    ctx.beginPath(); // goldener Bogen am Hals
    ctx.moveTo(-9, -10);
    ctx.quadraticCurveTo(0, -4.5, 9, -10);
    ctx.lineWidth = ln.gold;
    ctx.strokeStyle = col.gold;
    ctx.stroke();
    ctx.beginPath(); // Stirnmarke
    ctx.arc(0, -17, 1.9, 0, TAU);
    ctx.fillStyle = col.gold;
    ctx.fill();
    ctx.restore();
  }

  // Zeichner wie die anderen Klassen + look/gear; Atmen im Stand, Erwachen × awakenScale (Überblendung)
  function drawFoxSpirit(ctx, def, r, progress, swingOffset, look, gear) {
    const L = look || STILL_LOOK;
    const f = G.artStyle.fox;
    const aw = clamp01(L.awaken);
    const br = G.artStyle.figure.breath;
    const k = (r / f.unit) * (1 + br.amp * Math.sin(L.time * TAU * br.hz) * (1 - L.moving)) * (1 + aw * (f.awakenScale - 1));
    const cast = progress >= 0 ? 1 - progress : 0;
    const a0 = ctx.globalAlpha;
    ctx.save();
    ctx.rotate(Math.PI / 2);
    ctx.scale(k, k);
    if (aw < 1) {
      ctx.globalAlpha = a0 * (1 - aw);
      foxBody(ctx, f, L, cast, gear);
    }
    if (aw > 0) {
      ctx.globalAlpha = a0 * aw;
      foxAwakened(ctx, f, L);
    }
    ctx.restore();
    ctx.globalAlpha = a0;
  }

  // Bodenebene (unter Gegnern und Vorwarnungen): türkiser Lichtschein, Zeichenkreis bei 9 Schweifen / Erwachen, Schatten
  function drawFoxGround(ctx, x, y, r, look) {
    const L = look || STILL_LOOK;
    const f = G.artStyle.fox, K = G.drawKit, aw = clamp01(L.awaken);
    const n = Math.max(1, Math.min(9, L.tails | 0));
    const scale = 1 + aw * (f.awakenScale - 1);
    K.groundGlow(ctx, x, y, r * (f.glow.base + f.glow.perTail * n) * scale, f.colors.fire, f.glow.alpha + f.glow.awakenAlpha * aw);
    // Zeichenkreis so groß wie der Schweiffächer; beim Laufen blasser, damit Gegner in der Nähe lesbar bleiben
    if (n >= 9 || aw > 0) {
      const base = n >= 9 ? 0.75 - 0.4 * L.moving : 0;
      const a = base + (1 - base) * aw; // stetig bis 1 beim Erwachen
      K.ring(ctx, x, y, r * 2.3 * scale, f.colors.outline, 0.35 * a, 3.5); // dunkle Unterlage: trägt Gold auf Eis
      K.sigil(ctx, x, y, r * 2.3 * scale, L.time, f.colors.gold, a);
    }
    K.shadow(ctx, x, y, r * scale, 1 + 0.03 * n);
  }

  // Fundring der Grundform (0.7 Abschluss A2): über den Gegnern, direkt unter der Figur, damit sie im Gewühl auffindbar bleibt.
  // Türkis auf dunkler Unterlage, beim Laufen etwas blasser; beim Erwachen und ab 9 Schweifen (Zeichenkreis am Boden) aus
  function drawFoxMarker(ctx, x, y, r, look) {
    const L = look || STILL_LOOK;
    const f = G.artStyle.fox, K = G.drawKit, fr = f.findRing;
    if ((L.tails | 0) >= 9) return;
    const fa = (1 - clamp01(L.awaken)) * (1 - fr.moving * L.moving);
    if (fa <= 0) return;
    K.ring(ctx, x, y, r * fr.r, f.colors.outline, fr.underAlpha * fa, fr.under);
    K.ring(ctx, x, y, r * fr.r, f.colors.fire, fr.alpha * fa, fr.width);
  }

  // ---------- Paladin (0.9 P2): Figur in js/entities/paladinLook.js; Glaube-Ring unter der Figur als Fundmarke ----------
  const palOpts = { time: 0, walk: 0, swingOffset: 0 };
  function drawPaladin(ctx, def, r, progress, swingOffset) {
    palOpts.swingOffset = swingOffset || 0;
    palOpts.time = performance.now() / 1000;
    G.paladinLook.drawTop(ctx, null, def, r, progress, palOpts);
  }
  // look = G.HolyFaith des Spielers (player.js übergibt foxLook || faith); ohne: kein Ring
  function drawPaladinMarker(ctx, x, y, r, faith) {
    if (!faith || !faith.player || !G.paladinLook) return;
    const p = faith.player;
    G.paladinLook.drawFaithRing(ctx, x, y, r, p.mana, p.maxMana, performance.now() / 1000, G.paladinLook.path()); // dunkler Weg (P3)
    if (faith.wrath > 0) G.paladinLook.drawWrathMarker(ctx, x, y, r, faith.wrath, performance.now() / 1000, p._talent && p._talent('blackWrath') > 0); // Zorn über den Gegnern (P2b); Schwarzer Zorn dunkel
  }

  const DRAWERS = { mage: drawMage, warrior: drawWarrior, ranger: drawRanger, necromancer: drawNecromancer, beastmaster: drawBeastmaster, foxspirit: drawFoxSpirit, paladin: drawPaladin };
  // Paladin: Heiliger Zorn unter der Figur (look = HolyFaith)
  function drawPaladinGround(ctx, x, y, r, faith) {
    if (!faith || !(faith.wrath > 0) || !G.paladinLook) return;
    G.paladinLook.drawWrathAura(ctx, x, y, r, faith.wrath, faith.wrathTotal, performance.now() / 1000, faith.player._talent && faith.player._talent('blackWrath') > 0);
  }
  const GROUND_DRAWERS = { foxspirit: drawFoxGround, paladin: drawPaladinGround };
  const MARKER_DRAWERS = { foxspirit: drawFoxMarker, paladin: drawPaladinMarker };

  // Fundmarke einer Klasse (falls vorhanden) über den Gegnern, vor der Figur, in Weltkoordinaten
  function drawMarker(ctx, def, x, y, r, look) {
    const m = MARKER_DRAWERS[def.id];
    if (m) m(ctx, x, y, r, look);
  }

  // Zeichnet eine Klasse an (x, y). attackAngle wird für Animationen gebraucht, die in
  // Angriffsrichtung bleiben sollen, auch wenn der Spieler die Maus weiterbewegt.
  // look/gear: nur Klassen mit lebender Figur (Geistfüchsin), andere ignorieren sie.
  function draw(ctx, def, x, y, r, aimAngle, attackAngle, progress, look, gear) {
    const drawer = DRAWERS[def.id];
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(aimAngle);
    drawer(ctx, def, r, progress, normalizeAngle(attackAngle - aimAngle), look, gear);
    ctx.restore();
  }

  // Bodenebene einer Klasse (falls vorhanden), in Weltkoordinaten
  function drawGround(ctx, def, x, y, r, look) {
    const g = GROUND_DRAWERS[def.id];
    if (g) g(ctx, x, y, r, look);
  }

  function hasGround(def) {
    return !!GROUND_DRAWERS[def.id];
  }

  function normalizeAngle(a) {
    while (a > Math.PI) a -= TAU;
    while (a < -Math.PI) a += TAU;
    return a;
  }

  G.classVisuals = Object.freeze({ draw, foxTailFan, drawGround, hasGround, drawMarker, createLook, updateLook, normalizeAngle, parts: Object.freeze({ necroHood, necroBlade, beastHead, furCloak, whipSwing, whipLash }) });
})();
