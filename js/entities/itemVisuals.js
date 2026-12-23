// Aussehen der Items am Boden und beim Drop. Symbol: G.icons.drawItem mit Seltenheitsrahmen (gecacht).
// Seit 0.7 F2 (figuren-optik-0.7.md „Drops“): Normal ohne Lichtsäule; Episch schmale Säule; Legendär breite Säule
// mit Strahlenkranz; MIMO Säule mit Doppelring und kreisenden Kristallsplittern. Legendär und MIMO unterscheiden
// sich auch ohne Farbe (Strahlen ↔ Ringe + Splitter). Säulen sind vorgebackene Verläufe (ein Bild je Seltenheit).
// MIMO am Boden türkis-weiß (Beschluss 23.12.2026). Alle Farben stehen in G.itemData.dropLook (js/data/items.js).
// Farben werden zwischengespeichert (keine neuen Strings pro Frame).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;

  // Regenbogenfarben in 36 Stufen (Welt-Rahmen, Wetter, Partikel nutzen sie weiter)
  const HUES = [];
  const HUES_SOFT = [];
  for (let i = 0; i < 36; i++) {
    HUES.push(`hsl(${i * 10}, 100%, 65%)`);
    HUES_SOFT.push(`hsla(${i * 10}, 100%, 65%, 0.35)`);
  }
  function hue(t, offset) {
    const i = Math.floor(((t * 120 + offset) % 360 + 360) % 360 / 10);
    return i;
  }

  // MIMO-Ton am Boden: ruhiger Wechsel Türkis ↔ Weiß aus den Daten
  function mimoTone(t, offset) {
    const tones = G.itemData.dropLook.mimo.tones;
    const n = tones.length;
    return tones[((Math.floor(t * 2 + offset) % n) + n) % n];
  }

  function rarityColor(rarity) {
    return G.itemData.rarities[rarity].color;
  }

  // ---------- Vorgebackene Lichtsäulen ----------
  // Weicher Verlauf: unten hell, nach oben und zu den Seiten durchsichtig, heller Kern in der Mitte (Maße/Farben: dropLook.pillars)
  const pillarCache = {};
  function pillarSprite(rarity) {
    let c = pillarCache[rarity];
    if (c !== undefined) return c;
    const spec = G.itemData.dropLook.pillars[rarity];
    const S = 2;
    c = null;
    if (typeof document !== 'undefined') {
      c = document.createElement('canvas');
      c.width = spec.w * S;
      c.height = spec.h * S;
      const g = c.getContext('2d');
      const rgba = G.drawKit.rgba;
      const hx = g.createLinearGradient(0, 0, c.width, 0);
      hx.addColorStop(0, rgba(spec.color, 0));
      hx.addColorStop(0.5 - spec.core / 2, rgba(spec.color, spec.alpha));
      hx.addColorStop(0.5, rgba(G.itemData.dropLook.pillarCore, Math.min(1, spec.alpha + 0.3)));
      hx.addColorStop(0.5 + spec.core / 2, rgba(spec.color, spec.alpha));
      hx.addColorStop(1, rgba(spec.color, 0));
      g.fillStyle = hx;
      g.fillRect(0, 0, c.width, c.height);
      if (spec.edge) { // dunkler Saum links und rechts: auf hellem Boden (Eis) sichtbar
        g.fillStyle = spec.edge;
        const ex = (0.5 - spec.core / 2 - 0.1) * c.width;
        g.fillRect(Math.max(0, ex - S), 0, 1.5 * S, c.height);
        g.fillRect(Math.min(c.width - 1.5 * S, c.width - ex - 0.5 * S), 0, 1.5 * S, c.height);
      }
      // nach oben ausblenden
      g.globalCompositeOperation = 'destination-in';
      const hy = g.createLinearGradient(0, 0, 0, c.height);
      hy.addColorStop(0, 'rgba(0,0,0,0)');
      hy.addColorStop(0.55, 'rgba(0,0,0,0.55)');
      hy.addColorStop(1, 'rgba(0,0,0,1)');
      g.fillStyle = hy;
      g.fillRect(0, 0, c.width, c.height);
    }
    pillarCache[rarity] = c;
    return c;
  }
  // weicher Bodenschein unter MIMO-Beute (vorgebacken), heller Kern
  let glowCache;
  function glowSprite() {
    if (glowCache !== undefined) return glowCache;
    glowCache = null;
    if (typeof document === 'undefined') return null;
    const spec = G.itemData.dropLook.mimoGlow;
    const S = 2, R = spec.r * S;
    const c = document.createElement('canvas');
    c.width = c.height = R * 2;
    const g = c.getContext('2d');
    const rgba = G.drawKit.rgba;
    const gr = g.createRadialGradient(R, R, 0, R, R, R);
    gr.addColorStop(0, rgba(spec.core, spec.coreAlpha));
    gr.addColorStop(0.25, rgba(spec.color, spec.alpha));
    gr.addColorStop(1, rgba(spec.color, 0));
    g.fillStyle = gr;
    g.fillRect(0, 0, R * 2, R * 2);
    glowCache = c;
    return c;
  }
  // Alle Beute-Bilder einmal beim Start bauen (kein Aufbau beim ersten Drop)
  function prewarm() {
    for (const r of ['epic', 'legendary', 'mimo']) pillarSprite(r);
    glowSprite();
  }

  function drawPillar(ctx, rarity, x, y, a) {
    const img = pillarSprite(rarity);
    if (!img) return;
    const spec = G.itemData.dropLook.pillars[rarity];
    const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * a;
    ctx.drawImage(img, x - spec.w / 2, y - spec.h, spec.w, spec.h);
    ctx.globalAlpha = a0;
  }

  // Kristallsplitter (Raute) mit dunkler Kontur – MIMO-Erkennungszeichen statt Textsternen
  function splinter(ctx, x, y, s, angle, color, edge) {
    const c = Math.cos(angle), n = Math.sin(angle);
    ctx.beginPath();
    ctx.moveTo(x + c * s * 1.6, y + n * s * 1.6);
    ctx.lineTo(x - n * s * 0.6, y + c * s * 0.6);
    ctx.lineTo(x - c * s, y - n * s);
    ctx.lineTo(x + n * s * 0.6, y - c * s * 0.6);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = edge;
    ctx.stroke();
  }

  // Strahlenkranz (Legendär): 8 kurze, ruhende Strahlen am Boden, dunkel umrandet
  function rays(ctx, x, y, r0, r1, color, edge, a) {
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const ang = (TAU * k) / 8 + Math.PI / 8;
      const c = Math.cos(ang), n = Math.sin(ang);
      ctx.moveTo(x + c * r1, y + n * r1);
      ctx.lineTo(x + c * r0 - n * 3, y + n * r0 + c * 3);
      ctx.lineTo(x + c * r0 + n * 3, y + n * r0 - c * 3);
      ctx.closePath();
    }
    const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * a;
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = edge;
    ctx.stroke();
    ctx.globalAlpha = a0;
  }

  // nameY: Höhe des Namens (pickups stapelt Namen dicht liegender Beute), sonst y - 22
  function drawGroundItem(ctx, item, x, y, age, nameY) {
    const r = item.rarity;
    const L = G.itemData.dropLook;
    const pulse = 0.75 + 0.25 * Math.sin(age * 4);

    if (r === 'mimo') { // Bodenschein zuerst (unter Säule und Symbol)
      const gl = glowSprite();
      if (gl) {
        const gr = L.mimoGlow.r;
        const a0 = ctx.globalAlpha;
        ctx.globalAlpha = a0 * (0.8 + 0.2 * pulse);
        ctx.drawImage(gl, x - gr, y - gr, gr * 2, gr * 2);
        ctx.globalAlpha = a0;
      }
    }
    if (r === 'epic' || r === 'legendary' || r === 'mimo') drawPillar(ctx, r, x, y + 4, pulse);

    if (r === 'legendary') {
      rays(ctx, x, y, 19, 30, L.legendary.rays, L.legendary.rayEdge, 0.55 + 0.25 * pulse);
    } else if (r === 'mimo') {
      // Doppelring (durchgehend) mit dunkler Unterlage: auch auf hellem Eisboden lesbar, ruhiger Wechsel Türkis ↔ Weiß
      const r2 = 24 + Math.sin(age * 3) * 1.5;
      ctx.lineWidth = 4.5;
      ctx.strokeStyle = L.mimo.ringEdge;
      ctx.beginPath();
      ctx.arc(x, y, 19, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r2, 0, TAU);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, 19, 0, TAU);
      ctx.strokeStyle = mimoTone(age, 0);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, r2, 0, TAU);
      ctx.strokeStyle = mimoTone(age, 3);
      ctx.stroke();
      // vier kreisende Kristallsplitter
      for (let k = 0; k < 4; k++) {
        const a = age * 1.6 + (TAU * k) / 4;
        splinter(ctx, x + Math.cos(a) * 32, y + Math.sin(a) * 32, 4.6, a + Math.PI / 2, mimoTone(age, k), L.mimo.splinterEdge);
      }
    }

    // Gezeichnetes Symbol mit Seltenheitsrahmen (gecacht); MIMO am Boden mit türkis-weißem Rahmen
    if (r === 'mimo') G.icons.draw(ctx, item.baseId, x, y, 30, G.icons.accentFor(L.mimo.frame), undefined, L.mimo.frame);
    else G.icons.drawItem(ctx, item, x, y, 30, true);

    // Name über Legendär/MIMO
    if (r === 'legendary' || r === 'mimo') {
      ctx.font = 'bold 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      const ny = nameY === undefined ? y - 22 : nameY;
      ctx.lineWidth = 3;
      ctx.strokeStyle = L.nameEdge;
      if (r === 'mimo') { // türkiser Schein: Name auch im dunklen Schattenreich gut lesbar
        ctx.shadowColor = L.mimo.nameGlow;
        ctx.shadowBlur = 6;
      }
      ctx.strokeText(item.name, x, ny);
      ctx.shadowBlur = 0;
      ctx.fillStyle = r === 'mimo' ? L.mimo.name : L.legendary.name;
      ctx.fillText(item.name, x, ny);
    }
  }

  // Drop-Effekt (Bildschirm-unabhängig, in Weltkoordinaten), t = 0…1
  function drawDropBurst(ctx, rarity, x, y, t, age) {
    const ha = G.enemyVisuals.hexAlpha;
    const L = G.itemData.dropLook;
    if (rarity === 'mimo') {
      for (let k = 0; k < 3; k++) {
        const rk = t - k * 0.12;
        if (rk <= 0 || rk >= 1) continue;
        ctx.beginPath();
        ctx.arc(x, y, 20 + rk * 200, 0, TAU);
        ctx.lineWidth = 6 * (1 - rk);
        ctx.strokeStyle = mimoTone(age, k * 2);
        ctx.stroke();
      }
      // Splitterexplosion (statt Textsternen)
      ctx.globalAlpha = Math.max(0, 1 - t);
      const d = 20 + t * 150;
      for (let k = 0; k < 12; k++) {
        const a = (TAU * k) / 12;
        splinter(ctx, x + Math.cos(a) * d, y + Math.sin(a) * d, 5, a, mimoTone(age, k), L.mimo.splinterEdge);
      }
      ctx.globalAlpha = 1;
    } else {
      const color = rarityColor(rarity);
      ctx.beginPath();
      ctx.arc(x, y, 15 + t * 60, 0, TAU);
      ctx.lineWidth = 4 * (1 - t);
      ctx.strokeStyle = ha(color, 1 - t);
      ctx.stroke();
      if (rarity === 'legendary') rays(ctx, x, y, 20 + t * 40, 32 + t * 70, L.legendary.rays, L.legendary.rayEdge, 1 - t); // Strahlen laufen nach außen
    }
  }

  G.itemVisuals = Object.freeze({ drawGroundItem, drawDropBurst, prewarm, HUES, hue, mimoTone, rarityColor });
})();
