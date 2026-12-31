// Sichtbare Ausrüstung: Die Spielfigur wird aus Ebenen gezeichnet (Körper, Schuhe, Rüstung, Helm,
// Waffe, Amulett, Ringe). Aussehen hängt ab von Grundgegenstand, Seltenheit, Herkunftswelt,
// Gegenstandsstufe und Verbesserung (+1 … +10). Daten: js/data/effects.js (worldLooks, rarityLooks).
//
// Leistung: Alles Unbewegliche (Umhang, Schulterplatten, Rüstung, Helm, Amulett) wird einmal in ein
// Offscreen-Canvas gezeichnet und zwischengespeichert – neu gezeichnet wird nur beim Wechsel der
// Ausrüstung. Live gezeichnet werden nur Waffe (Angriffsanimation), Füße (Laufen) und Leuchteffekte.
// Ohne angelegte Ausrüstung bleibt das bisherige Klassenaussehen (js/entities/classVisuals.js) unverändert.
// Magier seit 0.7 F1: Figur in js/entities/mageLook.js (Draufsicht und Titelfigur, auch ohne Ausrüstung), hier nur Auren/Schimmer.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const SLOTS = ['weapon', 'helmet', 'armor', 'boots', 'amulet', 'ring1', 'ring2'];
  const SET_SLOTS = ['weapon', 'helmet', 'armor', 'boots'];
  const RANK = { normal: 0, epic: 1, legendary: 2, mimo: 3 };

  const HUE = [];
  const HUE_SOFT = [];
  const HUE_DETAIL = []; // Detailstufe: gedämpft
  for (let i = 0; i < 36; i++) {
    HUE.push(`hsl(${i * 10}, 100%, 65%)`);
    HUE_DETAIL.push(`hsl(${i * 10}, 62%, 72%)`);
    HUE_SOFT.push(`hsla(${i * 10}, 100%, 65%, 0.35)`);
  }
  function rainbow(time, offset) {
    return (detail ? HUE_DETAIL : HUE)[(Math.floor(time * (detail ? 4 : 12) + (offset || 0)) % 36 + 36) % 36];
  }
  function rainbowSoft(time, offset) {
    return HUE_SOFT[(Math.floor(time * 12 + (offset || 0)) % 36 + 36) % 36];
  }
  // MIMO in Klassenfarbe statt Regenbogen (seit 0.7 F1 der Magier: Türkis, art-direction.md 11.4); sonst null
  function mimoTint(classId) {
    if (classId === 'mage') return G.artStyle.mage.colors.glow;
    const A = G.artStyle[classId]; // übrige Klassen ab 0.7 F4: G.artStyle.<klasse>.glow
    return (A && typeof A.glow === 'string' && A.glow) || null;
  }

  function ha(hex, a) {
    return G.enemyVisuals ? G.enemyVisuals.hexAlpha(hex, a) : hex;
  }

  // ---------- Detailstufe für große Ansichten (opts.detail, z. B. Titelbildschirm) ----------
  // Dieselben Zeichenfunktionen für beide Stufen: Ist detail an, kommen Kontur, Schattierungsstufen und
  // Materialkanten dazu, und die Teile werden leicht versetzt (Kopf zurück, Füße vor, Waffe in der Hand),
  // damit jedes Teil einzeln zu sehen ist. Ist detail aus (Spiel, Inventar), bleibt jedes Pixel wie bisher.
  let detail = false;
  const INK = '#150d14';
  const SKIN = '#e0b48a';
  const shades = new Map();

  function isHex(c) {
    return typeof c === 'string' && c.length === 7 && c.charAt(0) === '#';
  }

  // k > 0: heller (warmes Weiß), k < 0: dunkler (dunkles Violett)
  function shade(hex, k) {
    const key = hex + k;
    let v = shades.get(key);
    if (!v) {
      const n = parseInt(hex.slice(1), 16);
      const to = k > 0 ? [255, 240, 215] : [18, 8, 26];
      const a = Math.abs(k);
      const mix = (c, t) => Math.round(c + (t - c) * a);
      v = `rgb(${mix((n >> 16) & 255, to[0])}, ${mix((n >> 8) & 255, to[1])}, ${mix(n & 255, to[2])})`;
      shades.set(key, v);
    }
    return v;
  }

  // Füllung mit drei Schattierungsstufen und harten Kanten (Licht von links oben, wenn die Figur nach unten schaut)
  function tone(ctx, fill, x, y, size) {
    if (!detail || !isHex(fill)) return fill;
    const n = parseInt(fill.slice(1), 16);
    const bright = ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11;
    if (bright < 8) return fill; // Schwarz bleibt Schwarz (Gesichtsschatten)
    const mid = bright < 45 ? shade(fill, 0.09) : fill; // sehr dunkle Stoffe etwas aufhellen
    const lx = x - size * 0.4;
    const ly = y + size * 0.4;
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, size * 1.6);
    g.addColorStop(0, shade(fill, 0.32));
    g.addColorStop(0.27, shade(fill, 0.26));
    g.addColorStop(0.31, mid);
    g.addColorStop(0.66, mid);
    g.addColorStop(0.7, shade(fill, -0.32));
    g.addColorStop(1, shade(fill, -0.5));
    return g;
  }

  // Dunkle Umrisslinie um den aktuellen Pfad (vor dem Füllen aufrufen)
  function contour(ctx, width) {
    if (!detail) return;
    ctx.save();
    ctx.setLineDash([]);
    ctx.lineJoin = 'round';
    ctx.lineWidth = width || 1.8;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.restore();
  }

  // Linie (Schaft, Naht, Kante): in der Detailstufe mit Umriss und Lichtkante
  function edge(ctx) {
    if (detail) contour(ctx, ctx.lineWidth + 1.3);
    ctx.stroke();
    if (!detail) return;
    ctx.save();
    ctx.lineWidth *= 0.3;
    ctx.strokeStyle = 'rgba(255, 244, 220, 0.45)';
    ctx.stroke();
    ctx.restore();
  }

  // Leuchten weich auslaufend statt als flache Scheibe (Farben mit Deckkraft am Ende)
  function softGlow(ctx, color, x, y, r) {
    if (!/^(rgba|hsla)/.test(color)) return color;
    const g = ctx.createRadialGradient(x, y, r * 0.25, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
    return g;
  }

  function eyes(ctx, x, spread, size, color) {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(x, side * spread, size * 1.35, size, 0, 0, TAU);
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  function circle(ctx, x, y, r, fill, stroke, lw) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    if (detail && r >= 1.2 && isHex(fill)) {
      contour(ctx, (stroke ? lw || 2 : 0) + Math.min(1.6, r * 0.5));
      fill = tone(ctx, fill, x, y, r);
    } else if (detail && r > 2.4 && typeof fill === 'string' && !isHex(fill)) fill = softGlow(ctx, fill, x, y, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.lineWidth = lw || 2;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function easeOut(t) {
    return 1 - (1 - t) * (1 - t);
  }

  function worldIndex(id) {
    const list = G.worldData ? G.worldData.worlds : [];
    for (let i = 0; i < list.length; i++) if (list[i].id === id) return i;
    return 0;
  }

  // ---------- Aussehen eines einzelnen Items ----------

  function pieceStyle(item) {
    if (!item) return null;
    const E = G.effectData;
    const worldId = item.world && E.worldLooks[item.world] ? item.world : 'none';
    const w = E.worldLooks[worldId];
    const rl = E.rarityLooks[item.rarity] || E.rarityLooks.normal;
    const rank = RANK[item.rarity] || 0;
    // Stufe 0–6: höhere Welten, hohe Gegenstandsstufe und Seltenheit machen das Teil prächtiger
    let tier = worldId === 'none' ? 0 : worldIndex(worldId);
    if (item.ilvl >= 60) tier++;
    if (rank >= 2) tier++;
    tier = Math.min(6, tier);
    return {
      baseId: item.baseId,
      rarity: item.rarity,
      rank,
      world: worldId,
      tier,
      upgrade: item.upgrade || 0,
      metal: w.metal,
      cloth: w.cloth,
      leather: w.leather,
      glow: w.glow,
      element: item.rarity === 'mimo' ? 'rainbow' : worldId === 'none' ? null : w.element,
      fx: w.fx,
      trim: rl.trim,
      shimmer: rl.shimmer,
      particles: rl.particles,
    };
  }

  // getItem(slot) → Item oder null (z. B. Ausrüstung, Transmog oder Vorschau)
  // options.bare: auch ohne Ausrüstung ein Aussehen liefern (Detailstufe zeichnet dann die Klassenteile)
  function build(classId, getItem, options) {
    const def = G.classes[classId];
    if (!def || !G.effectData) return null;
    const look = { classId, key: '', pieces: {}, any: false, set: null, setCount: 0, mimo: 0, upgradeGlow: 0, element: null, fx: [] };
    const keyParts = [classId];
    let upSum = 0;
    let upN = 0;
    for (const slot of SLOTS) {
      const item = getItem(slot);
      const p = item && (!item.classId || item.classId === classId) ? pieceStyle(item) : null;
      look.pieces[slot] = p;
      keyParts.push(p ? `${p.baseId}:${p.rarity}:${p.world}:${p.tier}` : '-');
      if (!p) continue;
      look.any = true;
      if (p.rank === 3) look.mimo++;
      upSum += p.upgrade;
      upN++;
    }
    if (!look.any && !(options && options.bare)) return null;
    look.upgradeGlow = upN > 0 ? upSum / (upN * 10) : 0;
    // Set: Teile aus derselben Welt ergeben ein einheitliches Aussehen, alle 4 → Set-Aura
    const counts = {};
    for (const slot of SET_SLOTS) {
      const p = look.pieces[slot];
      if (p && p.world !== 'none') counts[p.world] = (counts[p.world] || 0) + 1;
    }
    for (const id of Object.keys(counts)) {
      if (counts[id] > look.setCount) {
        look.setCount = counts[id];
        look.set = id;
      }
    }
    const wp = look.pieces.weapon;
    look.element = wp ? wp.element : null;
    // Partikelquellen (werden im Update ausgesendet, nicht beim Zeichnen)
    const mc = mimoTint(classId);
    for (const slot of SLOTS) {
      const p = look.pieces[slot];
      if (!p) continue;
      // Magier (0.7 F1): MIMO-Funken (Welt und Seltenheit) in Klassenfarbe, seltener und am Rand statt auf der Figur,
      // damit Hut, Umhang und Stab im Gedränge lesbar bleiben
      if (p.fx === 'rainbow' && mc) look.fx.push({ kind: p.fx, rate: 0.4, slot: 'aura', color: mc });
      else if (p.fx) look.fx.push({ kind: p.fx, rate: slot === 'weapon' ? 3 : 1.2, slot });
      if (p.particles === 'rainbow' && mc) look.fx.push({ kind: p.particles, rate: 0.4, slot: 'aura', color: mc });
      else if (p.particles) look.fx.push({ kind: p.particles, rate: p.rank === 3 ? 3 : 1.5, slot });
    }
    if (look.setCount >= 4) look.fx.push({ kind: 'aura', rate: 5, slot: 'set', color: G.effectData.worldLooks[look.set].glow });
    if (look.mimo > 0) look.fx.push({ kind: 'star', rate: 1 + look.mimo, slot: 'aura' });
    look.key = keyParts.join('|');
    return look;
  }

  // Für Vorschau/Anzeige: "Set: Vulkan 3/4"
  function setInfo(look) {
    if (!look || !look.set) return null;
    const w = G.worldData.byId[look.set];
    return { worldId: look.set, name: w ? w.name : look.set, count: look.setCount, full: look.setCount >= 4 };
  }

  // ---------- Statische Ebenen (für den Cache) ----------

  // MIMO verändert Kanten und Leuchten, aber nie die Klassenfarbe (colors.cosmic überschreibt einzelne Werte)
  const cosmicCache = new Map();
  function cosmic(def) {
    let v = cosmicCache.get(def.id);
    if (!v) {
      const c = def.colors;
      v = Object.assign({ light: c.body, dark: c.outline, cloth: mixHex(c.body, c.outline, 0.35), cape: mixHex(c.body, c.outline, 0.5), plate: mixHex(c.body, c.outline, 0.2) }, c.cosmic);
      cosmicCache.set(def.id, v);
    }
    return v;
  }

  // Kräftiger: Abstand jeder Farbe zum Grauwert vergrößern und etwas aufhellen
  function vivid(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    const grey = (c[0] + c[1] + c[2]) / 3;
    return '#' + c.map((v) => Math.max(0, Math.min(255, Math.round((grey + (v - grey) * (1 + k)) * (1 + k * 0.5)))).toString(16).padStart(2, '0')).join('');
  }

  function mixHex(a, b, k) {
    const x = parseInt(a.slice(1), 16);
    const y = parseInt(b.slice(1), 16);
    let out = 0;
    for (const s of [16, 8, 0]) out |= Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k) << s;
    return '#' + out.toString(16).padStart(6, '0');
  }

  function materialFor(p, def) {
    if (!p) return def.colors.body;
    if (p.rank === 3) return cosmic(def).cloth;
    if (p.baseId === 'plate') return p.world === 'none' ? '#8a96a3' : p.metal;
    if (p.baseId === 'leather') return p.leather;
    return p.cloth || def.colors.body; // Robe: ohne Welt in Klassenfarbe
  }

  function trimColor(p, fallback) {
    if (!p || !p.trim) return fallback;
    if (p.trim === 'rainbow') return '#ff7ad9';
    return p.trim;
  }

  // Deterministische "Sterne" im Kosmosmaterial
  function cosmicSpecks(ctx, radius, count) {
    let s = 12345;
    for (let i = 0; i < count; i++) {
      s = (s * 16807) % 2147483647;
      const a = (s / 2147483647) * TAU;
      s = (s * 16807) % 2147483647;
      const d = Math.sqrt(s / 2147483647) * radius;
      circle(ctx, Math.cos(a) * d, Math.sin(a) * d, i % 4 === 0 ? 1.1 : 0.6, i % 3 === 0 ? '#fff3a0' : '#ffffff');
    }
  }

  function rainbowStroke(ctx, r) {
    const g = ctx.createLinearGradient(-r, -r, r, r);
    if (detail) { // große Ansicht: gedämpft, damit die Figur lesbar bleibt
      ['#c98bb0', '#b39bdc', '#8fb6dc', '#b9a0e0', '#d79bc4'].forEach((c, i) => g.addColorStop(i / 4, c));
      return g;
    }
    g.addColorStop(0, '#ff5a5a');
    g.addColorStop(0.2, '#ffd23f');
    g.addColorStop(0.4, '#5ee08a');
    g.addColorStop(0.6, '#7fe3ff');
    g.addColorStop(0.8, '#9b59ff');
    g.addColorStop(1, '#ff7ad9');
    return g;
  }

  function drawCape(ctx, p, def, r) {
    const len = r * (1.25 + 0.1 * p.tier);
    const wide = r * (0.85 + 0.04 * p.tier);
    ctx.save();
    if (detail) ctx.scale(-1, 1.12); // Figur schaut zum Betrachter: Umhang hängt hinter den Beinen
    ctx.beginPath();
    ctx.moveTo(r * 0.15, -wide);
    ctx.quadraticCurveTo(-len * 0.6, -wide * 1.15, -len, -wide * 0.7);
    ctx.lineTo(-len * 1.05, 0);
    ctx.lineTo(-len, wide * 0.7);
    ctx.quadraticCurveTo(-len * 0.6, wide * 1.15, r * 0.15, wide);
    ctx.closePath();
    contour(ctx, 3.4);
    ctx.fillStyle = tone(ctx, p.rank === 3 ? cosmic(def).cape : p.cloth || def.colors.outline, -len * 0.4, 0, len);
    ctx.fill();
    ctx.lineWidth = detail ? 1.3 : 2;
    ctx.strokeStyle = p.rank === 3 ? rainbowStroke(ctx, len) : trimColor(p, def.colors.outline);
    ctx.stroke();
    if (detail) { // Falten
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(10, 4, 14, 0.5)';
      ctx.beginPath();
      for (const u of [-0.55, -0.2, 0.2, 0.55]) {
        ctx.moveTo(-len * 0.3, wide * u);
        ctx.quadraticCurveTo(-len * 0.7, wide * u * 1.3, -len * 0.95, wide * u * 1.1);
      }
      ctx.stroke();
    }
    if (p.world === 'storm' && p.rank !== 3) { // Blitz über dem Umhang
      ctx.save();
      ctx.translate(-len * 0.62, 0);
      drawVeins(ctx, wide * 0.8);
      ctx.restore();
    }
    if (p.rank === 3) {
      ctx.save();
      ctx.clip();
      ctx.translate(-len * 0.5, 0);
      cosmicSpecks(ctx, len * 0.6, 14);
      ctx.restore();
    }
    ctx.restore();
  }

  function drawShoulders(ctx, p, def, r) {
    const size = r * (0.26 + 0.045 * p.tier);
    const fill = p.rank === 3 ? cosmic(def).plate : p.world === 'none' ? '#8a96a3' : p.metal;
    for (const side of [-1, 1]) {
      circle(ctx, -r * 0.05, side * r * 0.86, size, fill, def.colors.outline, 2);
      if (p.trim) circle(ctx, -r * 0.05, side * r * 0.86, size - 2.5, null, p.trim === 'rainbow' ? rainbowStroke(ctx, size) : p.trim, 1.5);
      // Stacheln ab hoher Stufe
      if (p.tier >= 4) {
        ctx.fillStyle = p.trim && p.trim !== 'rainbow' ? p.trim : '#e8edf2';
        ctx.beginPath();
        ctx.moveTo(-r * 0.05 - 3, side * (r * 0.86 + size - 1));
        ctx.lineTo(-r * 0.05, side * (r * 0.86 + size + 5 + p.tier));
        ctx.lineTo(-r * 0.05 + 3, side * (r * 0.86 + size - 1));
        ctx.closePath();
        contour(ctx);
        ctx.fill();
      }
      if (detail) { // Plattenkante und Nieten
        ctx.lineWidth = 0.9;
        ctx.strokeStyle = 'rgba(15, 6, 18, 0.6)';
        ctx.beginPath();
        ctx.arc(-r * 0.35, side * r * 0.86, size * 0.95, -0.75, 0.75);
        ctx.stroke();
        for (const k of [-0.45, 0.45]) circle(ctx, r * 0.02 + size * 0.2, side * r * 0.86 + size * k, 0.7, '#fff0cf');
      }
    }
  }

  // Nur Detailstufe: Rock/Schöße, Beine und Arme (verbinden die Teile, Farbe wie Rüstung bzw. Klasse)
  function drawLimbs(ctx, look, def, r) {
    const armor = look.pieces.armor;
    const fill = materialFor(armor, def);
    const robe = armor ? armor.baseId === 'robe' : def.id === 'necromancer';
    const end = r * (robe ? 1.32 : 1.02);
    const wide = r * (robe ? 0.98 : 0.8);
    ctx.beginPath();
    ctx.moveTo(r * 0.2, -r * 0.8);
    ctx.quadraticCurveTo(r * 0.8, -wide, end, -wide);
    ctx.quadraticCurveTo(end + r * 0.14, 0, end, wide);
    ctx.quadraticCurveTo(r * 0.8, wide, r * 0.2, r * 0.8);
    ctx.closePath();
    contour(ctx, 3);
    ctx.fillStyle = tone(ctx, fill, r * 0.7, 0, r * 1.1);
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(10, 4, 14, 0.45)';
    ctx.beginPath();
    for (const u of robe ? [-0.6, -0.25, 0.25, 0.6] : [-0.4, 0, 0.4]) {
      ctx.moveTo(r * 0.8, wide * u * 0.8);
      ctx.lineTo(end, wide * u);
    }
    ctx.stroke();
    ctx.lineWidth = 1.4;
    ctx.strokeStyle = armor && armor.rank === 3 ? rainbowStroke(ctx, r) : trimColor(armor, def.colors.trim);
    ctx.beginPath();
    ctx.moveTo(end - 1, -wide + 1);
    ctx.quadraticCurveTo(end + r * 0.1, 0, end - 1, wide - 1);
    ctx.stroke();
    for (const side of [-1, 1]) {
      ctx.lineCap = 'round';
      ctx.lineWidth = r * 0.42;
      ctx.strokeStyle = isHex(fill) ? shade(fill, side > 0 ? 0.08 : -0.22) : fill;
      ctx.beginPath();
      ctx.moveTo(0, side * r * 0.82);
      ctx.lineTo(r * 0.4, handY(look, side) * r);
      contour(ctx, r * 0.42 + 2);
      ctx.stroke();
    }
  }

  const HAND_X = 0.52; // Lage der Hände in der Detailstufe (Anteile des Körperradius)
  const HAND_Y = 1.06;
  const BOW_HAND_Y = 1.5; // Bogenhand weiter außen, sonst liegt die Sehne vor dem Gesicht

  // side: 1 = rechte, -1 = linke Hand
  function handY(look, side) {
    const wp = look.pieces.weapon;
    return side * (side < 0 && look.classId === 'ranger' && !(wp && wp.baseId === 'crossbow') ? BOW_HAND_Y : HAND_Y);
  }

  function drawHands(ctx, look, def, r) {
    const armor = look.pieces.armor;
    const glove = def.id === 'necromancer' ? '#b9a6d0' : armor && armor.baseId === 'plate' ? materialFor(armor, def) : SKIN;
    for (const side of [-1, 1]) circle(ctx, r * HAND_X, r * handY(look, side), r * 0.21, glove, null);
  }

  // Materialdetails auf der Brust (nur Detailstufe)
  function drawArmorDetail(ctx, p, r) {
    ctx.lineCap = 'round';
    if (p.baseId === 'plate') {
      ctx.lineWidth = 1.1; // Mittelgrat und Bauchplatten
      for (const [c, o] of [['rgba(15, 6, 18, 0.6)', 0], ['rgba(255, 246, 225, 0.5)', 0.9]]) {
        ctx.strokeStyle = c;
        ctx.beginPath();
        ctx.moveTo(r * 0.05, o);
        ctx.lineTo(r * 0.5, o);
        for (const x of [0.55, 0.78]) {
          ctx.moveTo(r * x + o, -r * 0.62);
          ctx.quadraticCurveTo(r * (x + 0.14) + o, 0, r * x + o, r * 0.62);
        }
        ctx.stroke();
      }
      for (const side of [-1, 1]) for (const x of [0.25, 0.5]) circle(ctx, r * x, side * r * 0.72, 0.8, '#fff0cf');
    } else {
      ctx.lineWidth = r * 0.17; // Gürtel mit Schnalle
      ctx.strokeStyle = '#3c2416';
      ctx.beginPath();
      ctx.moveTo(r * 0.62, -r * 0.74);
      ctx.quadraticCurveTo(r * 0.86, 0, r * 0.62, r * 0.74);
      edge(ctx);
      ctx.beginPath();
      ctx.rect(r * 0.62, -r * 0.15, r * 0.24, r * 0.3);
      contour(ctx);
      ctx.fillStyle = p.rank === 3 ? '#ff7ad9' : p.trim || '#c9a227';
      ctx.fill();
      ctx.lineWidth = 0.9; // Kragenaufschlag
      ctx.strokeStyle = 'rgba(255, 244, 220, 0.5)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.4);
      ctx.lineTo(r * 0.48, 0);
      ctx.lineTo(0, r * 0.4);
      ctx.stroke();
    }
  }

  function drawArmor(ctx, p, def, r) {
    const c = def.colors;
    const fill = materialFor(p, def);
    circle(ctx, 0, 0, r, fill, c.outline, 3);
    if (p.rank === 3) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 1.5, 0, TAU);
      ctx.clip();
      const k = cosmic(def);
      // Detailstufe: Licht auf der Brust statt im Nacken, Rand weniger dunkel – so bleibt die Klassenfarbe von vorne kräftig
      const g = detail ? ctx.createRadialGradient(r * 0.35, r * 0.2, 1, r * 0.2, 0, r * 1.15) : ctx.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
      g.addColorStop(0, detail ? vivid(k.light, 0.35) : k.light);
      if (detail) g.addColorStop(0.55, vivid(k.light, 0.12));
      g.addColorStop(1, detail ? mixHex(k.light, k.dark, 0.6) : k.dark);
      ctx.fillStyle = g;
      ctx.fillRect(-r, -r, r * 2, r * 2);
      cosmicSpecks(ctx, r, 18);
      ctx.restore();
      circle(ctx, 0, 0, r - 1, null, rainbowStroke(ctx, r), detail ? 1.2 : 2);
      if (detail) drawArmorDetail(ctx, p, r);
      return;
    }
    const trim = trimColor(p, c.trim);
    if (detail) drawArmorDetail(ctx, p, r);
    ctx.lineWidth = detail ? 1.5 : 2;
    ctx.strokeStyle = trim;
    if (p.baseId === 'plate') {
      // Mittelgrat + Plattenkanten
      ctx.beginPath();
      ctx.moveTo(-r * 0.5, -r * 0.8);
      ctx.lineTo(-r * 0.5, r * 0.8);
      ctx.moveTo(r * 0.55, -r * 0.7);
      if (detail) ctx.quadraticCurveTo(r * 0.69, 0, r * 0.55, r * 0.7);
      else ctx.lineTo(r * 0.55, r * 0.7);
      edge(ctx);
    } else if (p.baseId === 'leather') {
      // Nähte und Gurt
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.arc(0, 0, r - 4, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(-r * 0.7, -r * 0.6);
      ctx.lineTo(r * 0.7, r * 0.6);
      edge(ctx);
    } else {
      // Robe: Saum vorne + Schärpe
      ctx.beginPath();
      ctx.arc(0, 0, r - 4, -0.9, 0.9);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, r - 4, Math.PI - 0.6, Math.PI + 0.6);
      ctx.stroke();
    }
    // Verzierungen: Episch = violette Ornamente, Legendär = goldener Rand + Runen
    if (p.rank === 1) {
      ctx.fillStyle = trim;
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(r * 0.2, side * r * 0.45);
        ctx.lineTo(r * 0.35, side * r * 0.6);
        ctx.lineTo(r * 0.2, side * r * 0.75);
        ctx.lineTo(r * 0.05, side * r * 0.6);
        ctx.closePath();
        contour(ctx);
        ctx.fill();
      }
    } else if (p.rank === 2) {
      circle(ctx, 0, 0, r - 1.5, null, '#ffd23f', 1.5);
      ctx.strokeStyle = '#fff3a0';
      ctx.lineWidth = 1.2;
      for (let k = 0; k < 4; k++) {
        const a = -0.9 + k * 0.6;
        const x = Math.cos(a) * r * 0.72;
        const y = Math.sin(a) * r * 0.72;
        ctx.beginPath();
        ctx.moveTo(x - 1.5, y - 2);
        ctx.lineTo(x + 1.5, y);
        ctx.lineTo(x - 1.5, y + 2);
        ctx.stroke();
      }
    }
  }

  // Sturmgipfel: Blitzadern auf der Rüstung (violetter Schein, gelbweißer Kern)
  const VEINS = [
    [-0.1, -0.85, 0.12, -0.6, 0, -0.48, 0.34, -0.2, 0.24, -0.06, 0.62, 0.12],
    [0.2, 0.82, 0.3, 0.55, 0.1, 0.42, 0.28, 0.2],
    [-0.75, 0.3, -0.48, 0.38, -0.4, 0.2, -0.16, 0.5],
  ];
  function drawVeins(ctx, r) {
    ctx.lineJoin = 'miter';
    ctx.lineCap = 'round';
    for (const [color, width] of [['rgba(176, 140, 255, 0.55)', r * 0.17], ['#fff3bd', r * 0.06]]) {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      for (const v of VEINS) for (let i = 0; i < v.length; i += 2) ctx[i ? 'lineTo' : 'moveTo'](v[i] * r, v[i + 1] * r);
      ctx.stroke();
    }
  }

  function drawDefaultBody(ctx, def, r) {
    const c = def.colors;
    circle(ctx, 0, 0, r, c.body, c.outline, 3);
    ctx.lineWidth = 2;
    ctx.strokeStyle = c.trim;
    ctx.beginPath();
    if (def.id === 'necromancer') ctx.arc(0, 0, r - 4, -1.1, 1.1);
    else if (def.id === 'beastmaster') {
      ctx.moveTo(-r * 0.6, -r * 0.7);
      ctx.lineTo(r * 0.6, r * 0.7);
    }
    else if (def.id === 'warrior') {
      ctx.moveTo(-r * 0.5, -r * 0.8);
      ctx.lineTo(-r * 0.5, r * 0.8);
    }
    ctx.stroke();
    if (detail) drawArmorDetail(ctx, { baseId: def.id === 'warrior' ? 'plate' : 'robe', rank: 0, trim: c.trim }, r);
  }

  function drawDefaultHead(ctx, def, r) {
    const c = def.colors;
    if (def.id === 'warrior') {
      circle(ctx, 0, 0, r * 0.55, c.trim, c.outline, 2);
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.strokeStyle = c.accent;
      ctx.beginPath();
      ctx.moveTo(-r * 0.75, 0);
      ctx.lineTo(r * 0.15, 0);
      edge(ctx);
      ctx.fillStyle = c.outline;
      if (detail) drawVisor(ctx, r * 0.55, c.accent);
      else ctx.fillRect(r * 0.3, -4, 3, 8);
    } else if (def.id === 'necromancer') {
      G.classVisuals.parts.necroHood(ctx, def, r, circle);
    } else if (def.id === 'beastmaster') {
      G.classVisuals.parts.beastHead(ctx, def, r, circle);
      if (detail) { // Gesicht größer, Pelzrand auf der Stirn
        circle(ctx, r * 0.24, 0, r * 0.4, SKIN, null);
        ctx.beginPath();
        ctx.arc(r * 0.24, 0, r * 0.42, Math.PI * 0.52, Math.PI * 1.48);
        ctx.quadraticCurveTo(r * 0.3, 0, r * 0.24 + Math.cos(Math.PI * 0.52) * r * 0.42, Math.sin(Math.PI * 0.52) * r * 0.42);
        ctx.fillStyle = '#6a5a4a';
        ctx.fill();
        eyes(ctx, r * 0.36, r * 0.17, 0.85, INK);
      }
    } else {
      circle(ctx, -r * 0.18, 0, r * 0.62, c.outline, c.trim, 1.5);
      circle(ctx, r * 0.12, 0, r * (detail ? 0.42 : 0.3), '#e0b48a', null);
      if (detail) hoodDetail(ctx, r, INK);
    }
  }

  // Detailstufe: Visier mit Sehschlitz und Atemlöchern
  function drawVisor(ctx, size) {
    ctx.beginPath();
    ctx.moveTo(size * 0.3, -size * 0.62);
    ctx.quadraticCurveTo(size * 0.62, 0, size * 0.3, size * 0.62);
    ctx.lineTo(size * 0.12, size * 0.6);
    ctx.quadraticCurveTo(size * 0.38, 0, size * 0.12, -size * 0.6);
    ctx.closePath();
    ctx.fillStyle = INK;
    ctx.fill();
    eyes(ctx, size * 0.34, size * 0.26, 0.9, '#ffe9b0');
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    for (const u of [-0.3, -0.1, 0.1, 0.3]) {
      ctx.moveTo(size * 0.68, size * u);
      ctx.lineTo(size * 0.86, size * u * 0.9);
    }
    ctx.stroke();
  }

  // Detailstufe: Augen und Schattenkante in der Kapuze, Stofffalten
  function hoodDetail(ctx, r, eyeColor) {
    ctx.fillStyle = 'rgba(30, 12, 18, 0.62)'; // Schatten der Kapuze auf der Stirn
    ctx.beginPath();
    ctx.arc(r * 0.12, 0, r * 0.42, Math.PI * 0.56, Math.PI * 1.44);
    ctx.quadraticCurveTo(r * 0.16, 0, r * 0.12 + Math.cos(Math.PI * 0.56) * r * 0.42, Math.sin(Math.PI * 0.56) * r * 0.42);
    ctx.fill();
    eyes(ctx, r * 0.2, r * 0.19, 0.85, eyeColor);
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = 'rgba(255, 244, 220, 0.28)';
    ctx.beginPath();
    for (const side of [-1, 1]) ctx.arc(-r * 0.1, side * r * 0.04, r * 0.48, side > 0 ? 0.9 : -2.4, side > 0 ? 2.4 : -0.9);
    ctx.stroke();
  }

  function drawHorns(ctx, p, r, big) {
    const len = r * (big ? 0.75 : 0.5);
    ctx.fillStyle = p.rank === 3 ? '#e8d8ff' : p.rank === 2 ? '#ffe58a' : '#efe8d2';
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.05, side * r * 0.42);
      ctx.quadraticCurveTo(-r * 0.2, side * (r * 0.55 + len), -r * 0.6, side * (r * 0.5 + len * 0.9));
      ctx.lineTo(-r * 0.25, side * r * 0.38);
      ctx.closePath();
      contour(ctx, 2.4);
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#3a2f20';
      ctx.stroke();
    }
  }

  function drawCrown(ctx, p, r, radius) {
    const n = 6 + Math.min(4, p.tier);
    const spike = 3 + p.tier * 0.8;
    ctx.fillStyle = p.rank === 3 ? '#ffffff' : p.rank >= 2 ? '#ffd23f' : p.world === 'none' ? '#c9a227' : p.glow;
    if (detail) { // schräg von vorne: Reif als Oval, alle Zacken nach oben, die hinteren zuerst
      const flat = radius * 0.5;
      const list = [];
      for (let k = 0; k < n; k++) list.push(Math.PI + (TAU * k) / n);
      list.sort((a, b) => Math.cos(a) - Math.cos(b));
      for (const a of list) {
        const x = Math.cos(a) * flat;
        const y = Math.sin(a) * radius;
        ctx.beginPath();
        ctx.moveTo(x, y - radius * 0.24);
        ctx.lineTo(x - spike * (Math.cos(a) > 0.1 ? 0.6 : 1.15), y * 1.12);
        ctx.lineTo(x, y + radius * 0.24);
        contour(ctx);
        ctx.fill();
      }
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = ctx.fillStyle;
      ctx.beginPath();
      ctx.ellipse(0, 0, flat, radius, 0, -Math.PI / 2, Math.PI / 2);
      edge(ctx);
      for (const u of [-0.9, 0, 0.9]) circle(ctx, Math.cos(u) * flat, Math.sin(u) * radius, 1.5, p.rank === 3 ? '#ff7ad9' : isHex(p.glow) ? p.glow : '#7fe3ff');
      return;
    }
    ctx.beginPath();
    for (let k = 0; k < n; k++) {
      const a = (TAU * k) / n;
      const a2 = a + TAU / n / 2;
      ctx.moveTo(Math.cos(a - 0.18) * radius, Math.sin(a - 0.18) * radius);
      ctx.lineTo(Math.cos(a2 - TAU / n / 2) * (radius + spike), Math.sin(a2 - TAU / n / 2) * (radius + spike));
      ctx.lineTo(Math.cos(a + 0.18) * radius, Math.sin(a + 0.18) * radius);
    }
    contour(ctx);
    ctx.fill();
    // Edelsteine
    for (let k = 0; k < n; k += 2) {
      const a = (TAU * k) / n;
      circle(ctx, Math.cos(a) * radius, Math.sin(a) * radius, 1.3, p.rank === 3 ? HUE[(k * 5) % 36] : p.glow);
    }
  }

  function drawHelmet(ctx, p, def, r) {
    const c = def.colors;
    if (p.baseId === 'hood') {
      const fill = p.rank === 3 ? cosmic(def).cloth : p.cloth || p.leather || c.outline;
      circle(ctx, -r * 0.18, 0, r * 0.62, fill, p.rank === 3 ? rainbowStroke(ctx, r) : trimColor(p, c.trim), 1.5);
      if (def.id === 'necromancer') {
        // Dunkles Gesicht mit leuchtenden Augen bleibt unter jeder Kapuze sichtbar
        circle(ctx, r * 0.08, 0, r * 0.32, '#05030a', null);
        for (const side of [-1, 1]) circle(ctx, r * 0.24, side * r * 0.13, 1.6, c.glow || c.accent, null);
      } else {
        circle(ctx, r * 0.12, 0, r * (detail ? 0.42 : 0.3), '#e0b48a', null);
        if (detail) hoodDetail(ctx, r, INK);
      }
      if (p.rank >= 2) circle(ctx, -r * 0.18, 0, r * 0.5, null, ha(p.rank === 3 ? '#ff7ad9' : '#ffd23f', 0.6), 1);
      if (p.tier >= 4) drawHorns(ctx, p, r, false);
      return;
    }
    if (p.baseId === 'circlet') {
      if (detail) { // Gesicht unter dem Haaransatz
        circle(ctx, r * 0.2, 0, r * 0.52, def.id === 'necromancer' ? '#b9a6d0' : SKIN, null);
        eyes(ctx, r * 0.4, r * 0.2, 0.95, def.id === 'necromancer' ? c.glow : INK);
      }
      if (detail) { // Haar mit Strähnen, reicht seitlich bis zu den Wangen
        ctx.beginPath();
        ctx.moveTo(r * 0.62, -r * 0.6);
        ctx.quadraticCurveTo(-r * 0.72, -r * 0.86, -r * 0.62, 0);
        ctx.quadraticCurveTo(-r * 0.72, r * 0.86, r * 0.62, r * 0.6);
        ctx.quadraticCurveTo(r * 0.3, r * 0.4, r * 0.1, r * 0.36);
        ctx.lineTo(r * 0.1, -r * 0.36);
        ctx.quadraticCurveTo(r * 0.3, -r * 0.4, r * 0.62, -r * 0.6);
        ctx.closePath();
        contour(ctx, 2.4);
        ctx.fillStyle = tone(ctx, def.id === 'necromancer' ? '#3a2f52' : '#6b4526', -r * 0.1, 0, r * 0.7);
        ctx.fill();
      } else circle(ctx, -1, 0, r * 0.5, '#5a3a1e', c.outline, 1.5); // Haar
      const ring = p.rank === 3 ? rainbowStroke(ctx, r) : p.rank === 2 ? '#ffd23f' : p.world === 'none' ? '#c9a227' : p.glow;
      if (detail) {
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = ring;
        ctx.beginPath();
        ctx.ellipse(-r * 0.12, 0, r * 0.26, r * 0.58, 0, -Math.PI / 2, Math.PI / 2);
        edge(ctx);
      } else circle(ctx, -1, 0, r * 0.46, null, ring, 2.5);
      if (p.tier >= 2 || p.rank >= 2) {
        ctx.save();
        ctx.translate(detail ? -r * 0.14 : -1, 0);
        drawCrown(ctx, p, r, r * (detail ? 0.6 : 0.46));
        ctx.restore();
      } else {
        circle(ctx, r * (detail ? 0.14 : 0.42), 0, 2, p.glow);
      }
      return;
    }
    // Helm
    const metal = p.rank === 3 ? cosmic(def).plate : p.world === 'none' ? '#a8b2bc' : p.metal;
    const size = r * (0.56 + 0.025 * p.tier);
    circle(ctx, 0, 0, size, metal, c.outline, 2);
    if (p.rank === 3) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, size - 1, 0, TAU);
      ctx.clip();
      cosmicSpecks(ctx, size, 8);
      ctx.restore();
      circle(ctx, 0, 0, size - 1, null, rainbowStroke(ctx, size), 1.5);
    } else if (p.trim) {
      circle(ctx, 0, 0, size - 2, null, p.trim, 1.5);
    }
    // Kamm/Federbusch
    ctx.lineWidth = 3 + (p.tier >= 3 ? 1 : 0);
    ctx.lineCap = 'round';
    ctx.strokeStyle = p.rank === 3 ? '#ff7ad9' : p.rank >= 1 ? trimColor(p, c.accent) : def.id === 'warrior' ? c.accent : c.outline;
    ctx.beginPath();
    ctx.moveTo(-size * 1.3, 0);
    ctx.lineTo(size * (detail ? 0.05 : 0.25), 0);
    edge(ctx);
    ctx.fillStyle = c.outline; // Visier
    if (detail) drawVisor(ctx, size);
    else ctx.fillRect(size * 0.55, -4, 3, 8);
    if (p.tier >= 3 || p.rank >= 2) drawHorns(ctx, p, r, p.tier >= 5 || p.rank === 3);
    if (p.tier >= 6) {
      ctx.save();
      ctx.translate(-r * (detail ? 0.28 : 0.05), 0);
      drawCrown(ctx, p, r, size * 0.7);
      ctx.restore();
    }
  }

  function drawAmulet(ctx, p, r) {
    // Kette + Anhänger vorne auf der Brust
    ctx.lineWidth = 1;
    ctx.strokeStyle = p.rank >= 2 ? '#ffd23f' : '#c9d1d9';
    ctx.beginPath();
    if (detail) {
      ctx.moveTo(0, -r * 0.5);
      ctx.quadraticCurveTo(r * 0.75, -r * 0.25, r * 0.7, 0);
      ctx.quadraticCurveTo(r * 0.75, r * 0.25, 0, r * 0.5);
    } else ctx.arc(r * 0.1, 0, r * 0.62, -0.7, 0.7);
    edge(ctx);
    const gem = p.rank === 3 ? '#ff7ad9' : p.rank === 2 ? '#ffb020' : p.rank === 1 ? '#b072ff' : p.world === 'none' ? '#7fe3ff' : p.glow;
    circle(ctx, r * 0.74, 0, p.baseId === 'talisman' ? 3.2 : 2.6, gem, '#ffffff', 0.8);
  }

  function drawQuiver(ctx, def, r, p) {
    ctx.save();
    if (detail) { // schräg über der Schulter, Pfeilenden oben
      ctx.translate(-r * 0.75, -r * 0.85);
      ctx.rotate(-0.95);
      ctx.scale(1.25, 1.25);
    } else {
      ctx.translate(-r * 0.7, -r * 0.45);
      ctx.rotate(-0.5);
    }
    ctx.beginPath();
    ctx.rect(-4, -9, 8, 18);
    contour(ctx);
    if (detail) {
      ctx.beginPath();
      ctx.rect(-3, -12, 2, 4);
      ctx.rect(1, -12, 2, 4);
      contour(ctx);
    }
    ctx.fillStyle = tone(ctx, p && p.world !== 'none' ? p.leather : def.colors.accent, 0, 0, 9);
    ctx.fillRect(-4, -9, 8, 18);
    ctx.fillStyle = p && p.rank === 3 ? '#ff7ad9' : p && p.rank === 2 ? '#ffd23f' : '#e9e2cf';
    ctx.fillRect(-3, -12, 2, 4);
    ctx.fillRect(1, -12, 2, 4);
    ctx.restore();
  }

  // Alles Unbewegliche in lokalen Koordinaten (+x = Blickrichtung)
  function drawStatic(ctx, look, def, r) {
    const P = look.pieces;
    const armor = P.armor;
    if (armor && (armor.tier >= 2 || armor.rank >= 2)) drawCape(ctx, armor, def, r);
    if (def.id === 'ranger') drawQuiver(ctx, def, r, P.weapon);
    const shoulders = armor && (armor.baseId === 'plate' || armor.tier >= 3 || armor.rank >= 2);
    if (detail) {
      drawFeet(ctx, look, def, r, 0);
      drawLimbs(ctx, look, def, r);
      ctx.save();
      ctx.scale(1, 0.88);
    }
    if (def.id === 'beastmaster' && !(armor && (armor.tier >= 2 || armor.rank >= 2))) G.classVisuals.parts.furCloak(ctx, def, r, circle);
    if (shoulders && !detail) drawShoulders(ctx, armor, def, r);
    if (armor) drawArmor(ctx, armor, def, r);
    else drawDefaultBody(ctx, def, r);
    if (armor && armor.world === 'storm') drawVeins(ctx, r);
    if (detail) {
      ctx.restore();
      if (shoulders) drawShoulders(ctx, armor, def, r);
    }
    if (P.amulet) drawAmulet(ctx, P.amulet, r);
    ctx.save();
    if (detail) {
      ctx.translate(-r * 0.68, 0);
      ctx.scale(1.12, 1.12);
    }
    if (P.helmet) drawHelmet(ctx, P.helmet, def, r);
    else drawDefaultHead(ctx, def, r);
    ctx.restore();
  }

  // ---------- Cache ----------

  const CACHE_LIMIT = 10;
  const cache = new Map(); // key → { canvas, half }

  function cached(look, def, r, res) {
    const key = look.key + '@' + r + '@' + res + (detail ? '@d' : '');
    let entry = cache.get(key);
    if (entry) {
      cache.delete(key); // LRU: ans Ende
      cache.set(key, entry);
      return entry;
    }
    const half = Math.ceil(r * 2.6);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = Math.ceil(half * 2 * res);
    const c = canvas.getContext('2d');
    c.setTransform(res, 0, 0, res, half * res, half * res);
    drawStatic(c, look, def, r);
    entry = { canvas, half };
    cache.set(key, entry);
    if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value);
    stats.renders++;
    return entry;
  }

  const stats = { renders: 0 };

  // ---------- Waffen (live, wegen Angriffsanimation) ----------

  function weaponColors(p, def) {
    if (!p) return null;
    return {
      blade: p.rank === 3 ? '#e8d8ff' : p.world === 'none' ? '#e8edf2' : p.world === 'shadow' ? '#6a5a8a' : p.world === 'volcano' ? '#3a2a2a' : p.metal,
      edge: p.rank === 3 ? '#ffffff' : p.world === 'volcano' ? '#ff7a1a' : p.world === 'storm' ? '#fff0a8' : '#59636d',
      wood: p.world === 'none' ? '#5a3a1e' : p.leather,
      trim: p.trim === 'rainbow' ? null : p.trim || '#c9a227',
      glow: p.glow,
      gem: p.rank === 3 ? null : p.world === 'none' ? def.colors.accent : p.glow,
    };
  }

  // Schwung des Kriegers (gleiche Rechnung wie das bisherige Aussehen)
  function swordAngleFor(def, progress, swingOffset, ctx, elementColor) {
    if (progress < 0) return 0.9;
    const halfArc = (def.attack.arcDegrees * Math.PI) / 360;
    const t = easeOut(Math.min(1, progress * 1.4));
    const start = swingOffset - halfArc;
    const a = start + 2 * halfArc * t;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, def.attack.range, start, a);
    ctx.closePath();
    ctx.fillStyle = elementColor ? ha(elementColor, 0.32 * (1 - progress)) : `rgba(255, 245, 220, ${0.32 * (1 - progress)})`;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.8 * (1 - progress)})`;
    ctx.beginPath();
    ctx.arc(0, 0, def.attack.range, start, a);
    ctx.stroke();
    return a;
  }

  function drawBlade(ctx, p, col, r, time) {
    const big = p && p.baseId === 'greatsword';
    const len = (big ? 44 : 30) + (p ? p.tier * 1.5 : 0);
    const w = (big ? 4.5 : 3) * (detail ? 1.35 : 1);
    const base = r * (big ? 0.35 : 0.6);
    if (detail) { // Griff mit Knauf (sonst vom Körper verdeckt)
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#4a2c1c';
      ctx.beginPath();
      ctx.moveTo(base - (big ? 15 : 10), 0);
      ctx.lineTo(base, 0);
      edge(ctx);
      circle(ctx, base - (big ? 16 : 11), 0, 2.4, col.trim || '#ff7ad9');
    }
    ctx.fillStyle = p && p.rank === 3 ? rainbow(time, 0) : col.blade;
    ctx.strokeStyle = col.edge;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(base, -w);
    ctx.lineTo(r + len, -w + 1);
    ctx.lineTo(r + len + 6, 0);
    ctx.lineTo(r + len, w - 1);
    ctx.lineTo(base, w);
    ctx.closePath();
    contour(ctx, 3);
    ctx.fill();
    ctx.stroke();
    if (detail) { // dunkle Klingenhälfte, Lichtkante
      ctx.fillStyle = 'rgba(24, 12, 34, 0.32)';
      ctx.fillRect(base, 0, r + len - base, w - 0.8);
      ctx.fillStyle = 'rgba(255, 250, 235, 0.6)';
      ctx.fillRect(base + 2, -w + 1.2, r + len - base - 4, 0.8);
    }
    if (p && p.rank >= 2) {
      // leuchtende Rune auf der Klinge
      ctx.strokeStyle = p.rank === 3 ? '#ffffff' : '#fff3a0';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(base + 6, 0);
      ctx.lineTo(r + len - 4, 0);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.rect(base - 2, -(big ? 9 : 7), 4, big ? 18 : 14);
    contour(ctx);
    ctx.fillStyle = col.trim || rainbow(time, 9);
    ctx.fillRect(base - 2, -(big ? 9 : 7), 4, big ? 18 : 14);
  }

  function drawAxe(ctx, p, col, r, time) {
    const len = 26 + p.tier * 1.5;
    ctx.lineCap = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = col.wood;
    ctx.beginPath();
    ctx.moveTo(r * 0.5, 0);
    ctx.lineTo(r + len, 0);
    edge(ctx);
    ctx.fillStyle = p.rank === 3 ? rainbow(time, 0) : tone(ctx, col.blade, r + len, -8, 11);
    ctx.strokeStyle = col.edge;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(r + len - 10, 0);
    ctx.quadraticCurveTo(r + len - 2, -14 - p.tier, r + len + 6, -12 - p.tier);
    ctx.lineTo(r + len + 2, 2);
    ctx.closePath();
    contour(ctx, 3);
    ctx.fill();
    ctx.stroke();
    if (p.rank >= 2) circle(ctx, r + len - 6, -2, 2, p.rank === 3 ? '#ffffff' : '#ffd23f');
  }

  function drawMace(ctx, p, col, r, time) {
    const len = 24 + p.tier * 1.5;
    ctx.lineCap = 'round';
    ctx.lineWidth = 3;
    ctx.strokeStyle = col.wood;
    ctx.beginPath();
    ctx.moveTo(r * 0.5, 0);
    ctx.lineTo(r + len, 0);
    edge(ctx);
    const hr = 6 + p.tier * 0.6;
    ctx.fillStyle = col.trim || rainbow(time, 0);
    for (let k = 0; k < 6; k++) {
      const a = (TAU * k) / 6;
      ctx.beginPath();
      ctx.moveTo(r + len + Math.cos(a - 0.3) * hr, Math.sin(a - 0.3) * hr);
      ctx.lineTo(r + len + Math.cos(a) * (hr + 4), Math.sin(a) * (hr + 4));
      ctx.lineTo(r + len + Math.cos(a + 0.3) * hr, Math.sin(a + 0.3) * hr);
      contour(ctx);
      ctx.fill();
    }
    circle(ctx, r + len, 0, hr, p.rank === 3 ? '#2a1050' : col.blade, col.edge, 1.5);
    if (p.rank === 3) circle(ctx, r + len, 0, hr * 0.5, rainbow(time, 0));
  }

  function drawShield(ctx, p, def, col, r, time) {
    const c = def.colors;
    const tier = p ? p.tier : 0;
    ctx.save();
    if (detail) { // von vorne: Wappenschild statt schmaler Kante
      ctx.translate(r * 0.5, -r * 1.12);
      ctx.scale(1 + tier * 0.04, 1 + tier * 0.04);
      ctx.beginPath();
      ctx.moveTo(-11, -9);
      ctx.quadraticCurveTo(-13, 0, -11, 9);
      ctx.quadraticCurveTo(6, 11, 14, 0);
      ctx.quadraticCurveTo(6, -11, -11, -9);
      ctx.closePath();
      contour(ctx, 3.6);
    } else {
      ctx.translate(r * 0.45, -r * 0.85);
      ctx.rotate(-0.35);
      ctx.beginPath();
      ctx.ellipse(0, 0, 6 + tier * 0.4, 12 + tier * 0.8, 0, 0, TAU);
    }
    ctx.fillStyle = tone(ctx, !p ? c.accent : p.rank === 3 ? '#1a0a33' : p.world === 'none' ? c.accent : p.metal, 0, 0, 12);
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = !p ? c.trim : p.rank === 3 ? rainbow(time, 0) : p.trim || c.trim;
    ctx.stroke();
    if (detail) { // Kreuzbeschlag
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(11, 0);
      ctx.moveTo(-3, -8.5);
      ctx.lineTo(-3, 8.5);
      edge(ctx);
      circle(ctx, -3, 0, 2.8, !p ? c.trim : p.trim && p.trim !== 'rainbow' ? p.trim : '#dfe5ea');
    } else if (p && p.rank >= 1) circle(ctx, 0, 0, 2.5, p.rank === 3 ? rainbow(time, 18) : p.trim);
    ctx.restore();
  }

  // Magier: Kristallkugel und Zauberbuch in der Draufsicht (seit 0.7 F1; Stab, Zauberstab und Titelfigur zeichnet
  // js/entities/mageLook.js). MIMO in Klassenfarbe Türkis statt Regenbogen (art-direction.md 11.4).
  function drawMageHeld(ctx, p, def, r, progress, time) {
    const casting = progress >= 0;
    const glow = casting ? 1 - progress : 0;
    const col = weaponColors(p, def);
    const mimoGlow = G.artStyle.mage.colors.glow;
    const handY = r * 0.75;
    const thrust = casting ? 6 * (1 - easeOut(progress)) : 0;
    const orbColor = p.rank === 3 ? mimoGlow : col.gem;
    const up = p.upgrade / 10;
    if (p.baseId === 'tome') {
      // Zauberbuch vor der Brust; beim Zaubern öffnen sich die Seiten
      const open = casting ? 0.6 + 0.4 * (1 - progress) : 0.35;
      ctx.save();
      ctx.translate(r * 0.85 + thrust * 0.5, handY * 0.55);
      ctx.fillStyle = p.rank === 3 ? G.artStyle.mage.colors.mimoDeep : p.world === 'none' ? '#6a2a1e' : p.cloth || p.leather;
      ctx.fillRect(-5, -8 - open * 4, 10, 16 + open * 8);
      ctx.fillStyle = '#f2ead8';
      ctx.fillRect(-3.5, -7 - open * 3, 7, 14 + open * 6);
      ctx.strokeStyle = p.rank === 3 ? mimoGlow : col.trim;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(-5, -8 - open * 4, 10, 16 + open * 8);
      ctx.beginPath();
      ctx.moveTo(0, -7 - open * 3);
      ctx.lineTo(0, 7 + open * 3);
      ctx.stroke();
      circle(ctx, 0, 0, 5 + 8 * glow + 3 * up, ha(isHex(orbColor) ? orbColor : mimoGlow, 0.2 + 0.4 * glow), null);
      ctx.restore();
      return;
    }
    // Kristallkugel schwebt vor der rechten Hand
    const bob = Math.sin(time * 3) * 2;
    const ox = r + 8 + thrust;
    const oy = handY * 0.7 + bob;
    // MIMO: hell leuchtender Kern (Türkis-Weiß) wie in der Titelfigur, keine dunkle Scheibe
    circle(ctx, ox, oy, 9 + 8 * glow + 4 * up, ha(orbColor, (p.rank === 3 ? 0.34 : 0.22) + 0.35 * glow), null);
    if (p.rank === 3 && G.effectData) circle(ctx, ox, oy, 7.1 + p.tier * 0.3, G.effectData.mageFx.orbEdge, null); // dunkle Kontur (0.7 F2): auf hellem Boden sichtbar
    circle(ctx, ox, oy, 5.5 + p.tier * 0.3, p.rank === 3 ? G.artStyle.mage.colors.crystalCore : orbColor, '#ffffff', 1);
    if (p.rank === 3) circle(ctx, ox - 1.6, oy - 1.6, 1.8, '#ffffff', null);
    if (p.rank === 3) cosmicOrbiters(ctx, ox, oy, 9, time, mimoGlow);
  }

  function cosmicOrbiters(ctx, x, y, radius, time, color) {
    for (let k = 0; k < 3; k++) {
      const a = time * 2.5 + (TAU * k) / 3;
      circle(ctx, x + Math.cos(a) * radius, y + Math.sin(a) * radius * 0.6, 1.4, color || rainbow(time, k * 12));
    }
  }

  function drawRangerBow(ctx, p, def, r, progress, time) {
    const c = def.colors;
    const base = p ? p.baseId : 'bow';
    const shooting = progress >= 0;
    const recoil = shooting ? 4 * (1 - easeOut(progress)) : 0;
    const drawK = shooting ? progress : detail ? 0 : 1; // Detailstufe: ruhig gehalten, kein Pfeil auf der Sehne
    const limb = !p ? c.accent : p.rank === 3 ? rainbow(time, 0) : p.world === 'none' ? (p.rank === 2 ? '#c9a227' : c.accent) : p.leather;
    if (base === 'crossbow') {
      // Armbrust: Schaft nach vorne, Bogen quer
      const sx = r - 6 - recoil;
      ctx.lineCap = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = p.world === 'none' ? '#5a3a1e' : p.leather;
      ctx.beginPath();
      ctx.moveTo(sx - 4, 0);
      ctx.lineTo(sx + 18, 0);
      edge(ctx);
      ctx.lineWidth = 3;
      ctx.strokeStyle = limb;
      ctx.beginPath();
      ctx.arc(sx + 24, 0, 11 + p.tier * 0.5, Math.PI - 1.1, Math.PI + 1.1);
      edge(ctx);
      if (drawK > 0.45) {
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#d8c39a';
        ctx.beginPath();
        ctx.moveTo(sx + 2, 0);
        ctx.lineTo(sx + 20, 0);
        ctx.stroke();
      }
      if (p.trim) circle(ctx, sx + 8, 0, 1.8, p.trim === 'rainbow' ? rainbow(time, 9) : p.trim);
      return;
    }
    const bowCx = r - 4 - recoil;
    const bowR = (base === 'longbow' ? 19 : 15) + (p ? p.tier * 0.6 : 0);
    const tipAngle = 1.15;
    const tipX = bowCx + bowR * Math.cos(tipAngle);
    const tipY = bowR * Math.sin(tipAngle);
    const pullX = tipX - 9 * drawK;
    ctx.lineCap = 'round';
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = p && p.rank === 3 ? rainbow(time, 18) : '#f2efe6';
    ctx.beginPath();
    ctx.moveTo(tipX, -tipY);
    ctx.lineTo(pullX, 0);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();
    ctx.lineWidth = 3.5 + (p ? p.tier * 0.15 : 0);
    ctx.strokeStyle = limb;
    ctx.beginPath();
    ctx.arc(bowCx, 0, bowR, -tipAngle, tipAngle);
    edge(ctx);
    if (p && p.trim) {
      // Verzierte Bogenenden
      ctx.fillStyle = p.trim === 'rainbow' ? rainbow(time, 9) : p.trim;
      circle(ctx, tipX, -tipY, 2, ctx.fillStyle);
      circle(ctx, tipX, tipY, 2, ctx.fillStyle);
    }
    if (drawK > 0.45) {
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#d8c39a';
      ctx.beginPath();
      ctx.moveTo(pullX, 0);
      ctx.lineTo(bowCx + bowR + 6, 0);
      ctx.stroke();
      ctx.fillStyle = p && p.element ? elementColor(p.element, time) : '#b8c0c8';
      ctx.beginPath();
      ctx.moveTo(bowCx + bowR + 10, 0);
      ctx.lineTo(bowCx + bowR + 4, -3);
      ctx.lineTo(bowCx + bowR + 4, 3);
      ctx.closePath();
      ctx.fill();
    }
  }

  function elementColor(id, time) {
    if (id === 'rainbow') return rainbow(time, 0);
    const el = G.effectData.elements[id];
    return el ? el.color : '#b8c0c8';
  }

  // ---------- Nekromant: Schattenklinge, Knochenstab, Schädel (schwarz-violetter Stil) ----------
  function necroGlow(p, def, time) {
    if (!p) return def.colors.glow || def.colors.accent;
    if (p.rank === 3) return rainbow(time, 0);
    if (p.rank === 2) return '#ffd23f';
    return p.world === 'none' ? (def.colors.glow || def.colors.accent) : p.glow;
  }

  function drawSkullShape(ctx, x, y, s, bone, eye) {
    circle(ctx, x, y, s, bone, '#3a2f20', 1);
    ctx.fillStyle = bone;
    ctx.fillRect(x + s * 0.3, y - s * 0.55, s * 0.9, s * 1.1); // Kiefer (nach vorne)
    if (detail) { // Kieferumriss, Nase, Zahnlücken, dunkle Augenhöhlen
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = INK;
      ctx.beginPath();
      ctx.moveTo(x + s * 0.85, y - s * 0.55);
      ctx.lineTo(x + s * 1.2, y - s * 0.55);
      ctx.lineTo(x + s * 1.2, y + s * 0.55);
      ctx.lineTo(x + s * 0.85, y + s * 0.55);
      for (const k of [-0.28, 0, 0.28]) { ctx.moveTo(x + s * 0.92, y + s * k); ctx.lineTo(x + s * 1.18, y + s * k); }
      ctx.moveTo(x + s * 0.5, y);
      ctx.lineTo(x + s * 0.68, y);
      ctx.stroke();
      for (const side of [-1, 1]) circle(ctx, x + s * 0.2, y + side * s * 0.38, s * 0.3, INK, null);
      for (const side of [-1, 1]) circle(ctx, x + s * 0.22, y + side * s * 0.38, s * 0.15, eye, null);
      return;
    }
    for (const side of [-1, 1]) circle(ctx, x + s * 0.25, y + side * s * 0.38, s * 0.28, eye, null);
  }

  function drawNecroWeapon(ctx, p, def, r, progress, time, front) {
    const base = p ? p.baseId : 'shadowBlade';
    const casting = progress >= 0;
    const glow = necroGlow(p, def, time);
    const tier = p ? p.tier : 0;
    const handY = r * 0.78;
    const thrust = casting ? 9 * (1 - easeOut(progress)) : 0;
    const up = p ? p.upgrade / 10 : 0;
    if (base === 'boneStaff') {
      const tipX = r + 12 + tier * 1.5 + thrust;
      if (!front) {
        ctx.lineCap = 'round';
        ctx.lineWidth = 4;
        ctx.strokeStyle = p && p.rank === 3 ? '#e8d8ff' : '#e8dcc0';
        ctx.beginPath();
        ctx.moveTo(-6 + thrust, handY);
        ctx.lineTo(tipX - 4, handY);
        edge(ctx);
        ctx.fillStyle = '#cbbd9e'; // Knochengelenke
        for (const u of [0.3, 0.6]) circle(ctx, -6 + thrust + (tipX - 4 + 6 - thrust) * u, handY, 3, '#cbbd9e', null);
        return;
      }
      const glowA = (casting ? 1 - progress : 0) * 0.5 + 0.15 + up * 0.3;
      circle(ctx, tipX, handY, 8 + 6 * glowA, typeof glow === 'string' && glow.charAt(0) === '#' ? ha(glow, glowA) : rainbowSoft(time, 0), null);
      ctx.save();
      if (detail) { // Stab steht aufrecht – der Schädel darauf bleibt richtig herum
        ctx.translate(tipX, handY);
        ctx.scale(-1, 1);
        ctx.translate(-tipX, -handY);
      }
      drawSkullShape(ctx, tipX, handY, 5 + tier * 0.4, '#efe6cf', glow);
      ctx.restore();
      return;
    }
    if (base === 'skull') {
      if (!front) return;
      const bob = Math.sin(time * 3) * 2;
      const sx = r + 6 + thrust;
      const sy = handY * 0.7 + bob;
      circle(ctx, sx, sy, 10 + 4 * up, p && p.rank === 3 ? rainbowSoft(time, 0) : ha('#8f6bff', 0.22 + 0.2 * up), null);
      drawSkullShape(ctx, sx, sy, 6 + tier * 0.4, p && p.rank === 3 ? '#e8d8ff' : '#e9dfc6', glow);
      if (p && p.rank >= 2) cosmicOrbiters(ctx, sx, sy, 11, time);
      return;
    }
    // Schattenklinge (Standard)
    if (!front) return;
    const hx = r * 0.55 + thrust;
    const len = 26 + tier * 1.6;
    ctx.beginPath();
    ctx.moveTo(hx, handY - 2.5);
    ctx.quadraticCurveTo(hx + len * 0.6, handY - 9 - tier * 0.4, hx + len, handY - 2);
    ctx.quadraticCurveTo(hx + len * 0.55, handY + 1, hx, handY + 2.5);
    ctx.closePath();
    contour(ctx, 3.2);
    ctx.fillStyle = p && p.rank === 3 ? '#1a0a33' : detail ? '#4a2a86' : '#2a1450';
    ctx.fill();
    ctx.lineWidth = detail ? 1 : 1.5;
    ctx.strokeStyle = glow;
    ctx.stroke();
    if (detail) { // Griff
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#3a2a4a';
      ctx.beginPath();
      ctx.moveTo(hx - 9, handY);
      ctx.lineTo(hx - 1, handY);
      edge(ctx);
    }
    ctx.fillStyle = p && p.trim && p.trim !== 'rainbow' ? p.trim : def.colors.trim;
    ctx.fillRect(hx - 3, handY - 4, 3, 8);
    if (up > 0) circle(ctx, hx + len * 0.7, handY - 3, 4 + 6 * up, typeof glow === 'string' && glow.charAt(0) === '#' ? ha(glow, 0.15 + 0.3 * up) : rainbowSoft(time, 3), null);
    if (casting && progress < 0.6) circle(ctx, hx + len - 4, handY - 3, 5 + 14 * progress, `rgba(143, 107, 255, ${0.6 * (1 - progress / 0.6)})`, null);
  }

  // ---------- Bestienzähmer: Peitsche, Speer, Horn ----------
  function drawBeastWeapon(ctx, p, def, r, progress, swing, time, front, elCol) {
    const base = p ? p.baseId : 'whip';
    const tier = p ? p.tier : 0;
    const lash = !p ? def.colors.trim : p.rank === 3 ? rainbow(time, 0) : p.rank === 2 ? '#ffd23f' : p.rank === 1 ? '#b072ff' : p.world === 'none' ? def.colors.trim : p.glow;
    if (front) {
      if (base !== 'horn') return;
      // Horn in der linken Hand
      ctx.save();
      ctx.translate(r * 0.5, -r * 0.85);
      ctx.rotate(-0.5);
      const len = 14 + tier * 0.8;
      ctx.beginPath();
      if (detail) { // Mundstück schmal in der Hand, Schalltrichter nach oben
        ctx.moveTo(-4, 1);
        ctx.quadraticCurveTo(len * 0.6, 1, len, -7);
        ctx.lineTo(len + 5, 2);
        ctx.quadraticCurveTo(len * 0.5, 10, -4, 4);
      } else {
        ctx.moveTo(0, -3.5);
        ctx.quadraticCurveTo(len * 0.6, -6, len, -1.5);
        ctx.lineTo(len, 1.5);
        ctx.quadraticCurveTo(len * 0.6, 3, 0, 3.5);
      }
      ctx.closePath();
      contour(ctx, 2.8);
      ctx.fillStyle = tone(ctx, p.rank === 3 ? '#e8d8ff' : '#efe2c4', len * 0.5, 0, len * 0.5);
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = p.rank === 3 ? rainbow(time, 6) : p.trim && p.trim !== 'rainbow' ? p.trim : '#8b6a3a';
      ctx.stroke();
      ctx.fillStyle = ctx.strokeStyle;
      if (detail) {
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(len * 0.3, 0.6);
        ctx.lineTo(len * 0.36, 6);
        ctx.moveTo(len * 0.72, -2.2);
        ctx.lineTo(len * 0.9, 5.2);
        edge(ctx);
        ctx.beginPath();
        ctx.ellipse(len + 2.6, -2.6, 5, 2, 1.05, 0, TAU);
        ctx.fillStyle = INK;
        ctx.fill();
        ctx.restore();
        return;
      }
      ctx.fillRect(len * 0.25, -4, 2, 8);
      ctx.fillRect(len * 0.6, -3.5, 2, 7);
      ctx.restore();
      return;
    }
    const tint = elCol && elCol.charAt(0) === '#' ? G.enemyVisuals.hexAlpha(elCol, 0.5).replace(/[\d.]+\)$/, 'ALPHA)') : null;
    const angle = detail ? 0 : G.classVisuals.parts.whipSwing(ctx, def, progress, swing, tint);
    if (base === 'spear') {
      ctx.save();
      ctx.rotate(angle);
      const len = def.attack.range * 0.55 + tier * 2;
      ctx.lineCap = 'round';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = p.world === 'none' ? '#8b5a2b' : p.leather;
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, 0);
      ctx.lineTo(r + len, 0);
      edge(ctx);
      ctx.fillStyle = p.rank === 3 ? rainbow(time, 0) : tone(ctx, p.world === 'none' ? '#d8dee6' : p.metal, r + len + 4, 0, 8);
      ctx.beginPath();
      ctx.moveTo(r + len + 12 + tier, 0);
      ctx.lineTo(r + len - 2, -5);
      ctx.lineTo(r + len - 2, 5);
      ctx.closePath();
      contour(ctx, 2.6);
      ctx.fill();
      if (p.trim) {
        ctx.fillStyle = p.trim === 'rainbow' ? rainbow(time, 9) : p.trim;
        ctx.fillRect(r + len - 5, -3, 3, 6);
      }
      ctx.restore();
      return;
    }
    G.classVisuals.parts.whipLash(ctx, def, r, angle, progress, lash, detail ? edge : null); // Peitsche (auch beim Horn in der rechten Hand)
  }

  // ---------- Geistfüchsin: Geisterfächer, Glöckchenstab, Fuchsmaske (0.5) ----------
  // Lokale Koordinaten wie alle Waffen (+x Blickrichtung, +y rechte Hand). Ohne Waffe hält sie nur ihre Fuchsfeuer.
  // Farben: Papier/Lack hell, Gold, Glanz in Welt-/Seltenheitsfarbe; Karmesin nur als kleiner Akzent (Stilblatt 11.3).
  function foxWeaponGlow(p) {
    if (p.rank === 3) return G.artStyle.foxspirit.mimo; // MIMO türkis-weiß (0.7 F7)
    if (p.rank === 2) return '#ffd23f';
    if (p.rank === 1) return '#b072ff';
    return p.world === 'none' || !p.glow ? '#5fe3f0' : p.glow;
  }
  function drawFoxWeapon(ctx, p, def, r, progress, time) {
    if (!p) return;
    const casting = progress >= 0;
    const k = casting ? 1 - easeOut(progress) : 0;
    const tier = p.tier || 0;
    const trim = p.rank === 3 ? G.artStyle.foxspirit.mimoHi : trimColor(p, def.colors.trim);
    const glow = foxWeaponGlow(p);
    const glowHex = typeof glow === 'string' && glow.charAt(0) === '#';
    const up = p.upgrade / 10;
    if (p.baseId === 'bellStaff') {
      // Glöckchenstab in der rechten Hand, beim Wirken nach vorn gestoßen; Glöckchen an der Spitze
      const hy = r * 0.86;
      const thrust = 6 * k;
      const tipX = r + 11 + tier * 1.2 + thrust;
      ctx.lineCap = 'round';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = p.rank === 3 ? '#2b6a74' : '#3a2a3e';
      ctx.beginPath();
      ctx.moveTo(-5 + thrust, hy);
      ctx.lineTo(tipX - 3, hy);
      contour(ctx, 5);
      ctx.stroke();
      ctx.lineWidth = 2;
      ctx.strokeStyle = trim;
      ctx.beginPath();
      ctx.moveTo(tipX - 7, hy - 4);
      ctx.lineTo(tipX - 7, hy + 4);
      ctx.stroke();
      circle(ctx, tipX + 1, hy, 6 + 4 * (k + up * 0.5), glowHex ? ha(glow, 0.22 + 0.25 * k) : rainbowSoft(time, 0), null);
      circle(ctx, tipX, hy, 3.6 + tier * 0.2, trim, INK, 1.4); // Glöckchen
      circle(ctx, tipX + 1.6, hy, 1.1, INK, null);
      return;
    }
    if (p.baseId === 'foxMask') {
      // Fuchsmaske in der linken Hand, schwebt leicht; karmesinrote Zeichnung als kleiner Akzent
      const bob = Math.sin(time * 3) * 1.5;
      const mx = r * 0.85 + 4 * k;
      const my = -r * 0.92 + bob;
      const s = 6 + tier * 0.3;
      circle(ctx, mx, my, s + 5 + 4 * up, glowHex ? ha(glow, 0.18 + 0.2 * k) : rainbowSoft(time, 2), null);
      ctx.beginPath(); // Maske: spitze Schnauze nach vorn, zwei Ohren nach hinten
      ctx.moveTo(mx + s * 1.25, my);
      ctx.quadraticCurveTo(mx + s * 0.2, my - s * 1.0, mx - s * 0.7, my - s * 0.95);
      ctx.lineTo(mx - s * 1.25, my - s * 1.25);
      ctx.lineTo(mx - s * 0.95, my - s * 0.35);
      ctx.lineTo(mx - s * 0.95, my + s * 0.35);
      ctx.lineTo(mx - s * 1.25, my + s * 1.25);
      ctx.lineTo(mx - s * 0.7, my + s * 0.95);
      ctx.quadraticCurveTo(mx + s * 0.2, my + s * 1.0, mx + s * 1.25, my);
      ctx.closePath();
      contour(ctx, 2.6);
      ctx.fillStyle = p.rank === 3 ? '#e8fffb' : '#f6f3ee';
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = '#b3142c';
      ctx.beginPath(); // Zeichnung über den Augen
      ctx.moveTo(mx - s * 0.2, my - s * 0.55);
      ctx.lineTo(mx + s * 0.5, my - s * 0.25);
      ctx.moveTo(mx - s * 0.2, my + s * 0.55);
      ctx.lineTo(mx + s * 0.5, my + s * 0.25);
      ctx.stroke();
      circle(ctx, mx + s * 0.15, my - s * 0.3, 1.1, INK, null);
      circle(ctx, mx + s * 0.15, my + s * 0.3, 1.1, INK, null);
      circle(ctx, mx - s * 0.4, my, 1.4, trim, null); // Stirnmarke
      return;
    }
    // Geisterfächer (Standard) in der rechten Hand: öffnet sich beim Wirken weiter
    const hx = r * 0.72;
    const hy = r * 0.88;
    const R = 11 + tier * 0.8;
    const open = 0.9 + 0.5 * k;
    const a0 = -0.35 - open / 2;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.arc(hx, hy, R, a0, a0 + open);
    ctx.closePath();
    contour(ctx, 2.6);
    ctx.fillStyle = p.rank === 3 ? '#e8fffb' : '#f6f3ee';
    ctx.fill();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = 'rgba(11, 12, 16, 0.45)';
    ctx.beginPath(); // Stäbe
    for (let i = 1; i < 5; i++) {
      const a = a0 + (open * i) / 5;
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + Math.cos(a) * R, hy + Math.sin(a) * R);
    }
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = glowHex ? glow : trim;
    ctx.beginPath();
    ctx.arc(hx, hy, R, a0, a0 + open);
    ctx.stroke();
    circle(ctx, hx, hy, 2, trim, null);
  }

  // Ausrüstung → Farbhinweise für die lebende Figur (classVisuals): Rüstung färbt das Gewand leicht, Helm wird Stirnreif.
  // Einmal je Aussehen (look wird bei Ausrüstungswechsel neu gebaut).
  function foxGear(look, def) {
    if (look.foxGear !== undefined) return look.foxGear;
    const a = look.pieces.armor;
    const h = look.pieces.helmet;
    let g = null;
    if (a || h) {
      g = {};
      if (a) {
        g.robe = a.rank === 3 ? cosmic(def).light : mixHex('#f5f2ee', materialFor(a, def), a.baseId === 'robe' ? 0.25 : 0.4);
        g.robeEdge = a.rank === 3 ? G.artStyle.foxspirit.mimo : trimColor(a, def.colors.trim);
        if (a.rank === 3) g.collarRim = G.artStyle.foxspirit.mimo; // Goldborte nur ohne MIMO-Rüstung
      }
      if (h) {
        g.circlet = h.rank === 3 ? G.artStyle.foxspirit.mimo : trimColor(h, def.colors.trim);
        g.gem = h.rank >= 2 ? (h.rank === 3 ? G.artStyle.foxspirit.mimoHi : '#ffd23f') : null;
      }
    }
    look.foxGear = g;
    return g;
  }

  // Geistfüchsin mit Ausrüstung: Auren, Flügel, Füße und Waffe wie bei allen, die Figur selbst lebt (kein Cache –
  // Schweife bewegen sich). detail: große Ansicht (Titelbildschirm) mit Gesicht.
  function drawFox(ctx, look, def, x, y, r, aimAngle, attackAngle, progress, opts) {
    const time = opts.time;
    const P = look.pieces;
    drawAuras(ctx, look, x, y, r, time);
    if (opts.detail && G.foxLook) { // Titelfigur von vorn (0.7 F7), MIMO-Flügel wie bei den anderen Klassen
      if (P.armor && P.armor.rank === 3) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(aimAngle);
        ctx.globalAlpha *= 0.6;
        drawWings(ctx, look, r, time);
        ctx.restore();
      }
      G.foxLook.drawFront(ctx, look, def, x, y, r, time, opts.figure || null);
      return;
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(aimAngle);
    // Erwachen (Fuchsgestalt): Flügel, Füße und Waffe blenden aus
    const a0 = ctx.globalAlpha;
    const human = 1 - (opts.figure && opts.figure.awaken > 0 ? Math.min(1, opts.figure.awaken) : 0);
    if (P.armor && P.armor.rank === 3 && human > 0) {
      ctx.save();
      ctx.globalAlpha = a0 * human;
      drawWings(ctx, look, r, time);
      ctx.restore();
    }
    ctx.globalAlpha = a0 * human;
    if (human > 0) drawFeet(ctx, look, def, r, opts.walk || 0);
    ctx.globalAlpha = a0;
    ctx.restore();
    const gear = foxGear(look, def);
    G.classVisuals.draw(ctx, def, x, y, r, aimAngle, attackAngle, progress, opts.figure, gear);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(aimAngle);
    ctx.globalAlpha = a0 * human;
    if (human > 0) drawFoxWeapon(ctx, P.weapon, def, r, progress, time);
    ctx.globalAlpha = a0;
    drawShimmer(ctx, look, def, r, time);
    ctx.restore();
  }

  // ---------- Live-Ebenen ----------

  function drawFeet(ctx, look, def, r, walk) {
    const p = look ? look.pieces.boots : null;
    const step = Math.sin(walk) * 4;
    const fill = !p ? def.colors.outline : p.rank === 3 ? cosmic(def).cloth : p.baseId === 'sandals' ? '#5f6f82' : p.tier >= 2 ? (p.world === 'none' ? '#8a96a3' : p.metal) : p.leather;
    const stroke = !p ? null : p.rank === 3 ? mimoTint(def.id) || '#ff7ad9' : p.trim || null;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      if (detail) ctx.ellipse(r * 1.3, side * r * 0.42, 5.8 + (p ? p.tier * 0.2 : 0), 4.8, 0, 0, TAU);
      else ctx.ellipse(r * 0.15 + step * side, side * r * 0.45, 5.5 + (p ? p.tier * 0.25 : 0), 3.6, 0, 0, TAU);
      contour(ctx, 2.8);
      ctx.fillStyle = tone(ctx, detail && !p ? '#5a4030' : fill, r * 1.3, side * r * 0.42, 6);
      ctx.fill();
      // Schleichschuhe (ID sandals, seit 0.5): weiches Leder schiefergrau wie das Symbol, zwei helle Wickelbänder
      if (detail) { // Wickelbänder (Schleichschuhe zwei, Stiefel Kappennaht)
        ctx.lineWidth = 1;
        ctx.strokeStyle = p && p.baseId === 'sandals' ? '#d9a066' : 'rgba(255, 244, 220, 0.5)';
        ctx.beginPath();
        for (const x of p && p.baseId === 'sandals' ? [1.4, 1.54] : [1.48]) {
          ctx.moveTo(r * x, side * r * 0.42 - 4);
          ctx.quadraticCurveTo(r * (x - 0.1), side * r * 0.42, r * x, side * r * 0.42 + 4);
        }
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(r * 1.3, side * r * 0.42, 5.8 + (p ? p.tier * 0.2 : 0), 4.8, 0, 0, TAU);
      }
      if (stroke) {
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = stroke;
        ctx.stroke();
      }
    }
  }

  function drawWings(ctx, look, r, time) {
    const mc = mimoTint(look.classId);
    const flap = Math.sin(time * 3) * 0.18;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.rotate(side * flap);
      if (mc) { // Magier: kleiner (bis ≈ 1,5 r) und blasser, damit Hut, Umhang und Stab vorn bleiben
        ctx.scale(0.72, 0.72);
        ctx.globalAlpha *= 0.55;
      }
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, side * r * 0.4);
      ctx.quadraticCurveTo(-r * 1.2, side * r * 2.4, -r * 2.1, side * r * 1.9);
      ctx.quadraticCurveTo(-r * 1.4, side * r * 1.3, -r * 1.7, side * r * 0.9);
      ctx.quadraticCurveTo(-r * 1.1, side * r * 0.8, -r * 0.6, side * r * 0.3);
      ctx.closePath();
      ctx.fillStyle = mc ? ha(mc, 0.3) : rainbowSoft(time, side * 9);
      ctx.fill();
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = mc || rainbow(time, side * 9 + 4);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Unter der Figur, nicht gedreht: Set-Aura, MIMO-Aura, Verbesserungs-Leuchten
  // Detailstufe: alles flach am Boden und zurückhaltend, damit es die Figur nicht verdeckt
  function drawGroundAuras(ctx, look, x, y, r, time) {
    const mc = mimoTint(look.classId);
    ctx.save();
    ctx.translate(x, y + r * 1.42);
    ctx.scale(1, 0.26);
    if (look.upgradeGlow > 0) {
      const wp = look.pieces.weapon || look.pieces.armor;
      const color = wp && isHex(wp.glow) ? wp.glow : '#fff3c4';
      circle(ctx, 0, 0, r * 1.75, ha(color, 0.06 + 0.16 * look.upgradeGlow));
    }
    if (look.setCount >= 4) circle(ctx, 0, 0, r * 1.95, null, ha(look.set === 'mimo' && mc ? mc : G.effectData.worldLooks[look.set].glow, 0.35 + 0.1 * Math.sin(time * 3)), 1.2);
    if (look.mimo > 0 && mc) { // Magier: ein dünner, blasser, durchgehender Ring – und nie zusammen mit der Set-Aura
      if (look.setCount < 4) circle(ctx, 0, 0, r * 2.15, null, ha(mc, 0.3), 1);
    } else if (look.mimo > 0) {
      ctx.globalAlpha = 0.6;
      ctx.lineWidth = 1.4;
      for (let k = 0; k < 12; k++) {
        const a = time * 0.4 + (TAU * k) / 12;
        ctx.beginPath();
        ctx.arc(0, 0, r * 2.15, a, a + TAU / 12 - 0.12);
        ctx.strokeStyle = mc ? ha(mc, 0.45) : HUE_SOFT[(k * 3 + Math.floor(time * 4)) % 36];
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawAuras(ctx, look, x, y, r, time) {
    const mc = mimoTint(look.classId);
    if (detail) {
      drawGroundAuras(ctx, look, x, y, r, time);
      return;
    }
    if (look.upgradeGlow > 0) {
      const k = look.upgradeGlow;
      const wp = look.pieces.weapon || look.pieces.armor;
      const color = wp && wp.glow ? wp.glow : '#fff3c4';
      circle(ctx, x, y, r + 4 + 6 * k, ha(color.charAt(0) === '#' ? color : '#fff3c4', 0.08 + 0.22 * k * (0.75 + 0.25 * Math.sin(time * 4))));
    }
    if (look.setCount >= 4) {
      const color = look.set === 'mimo' && mc ? mc : G.effectData.worldLooks[look.set].glow;
      const pulse = 0.5 + 0.5 * Math.sin(time * 3);
      if (mc) circle(ctx, x, y + 2, r + 12 + pulse * 2, null, ha(color, 0.3 + 0.15 * pulse), 1.2); // Magier: der einzige Ring, dünn
      else circle(ctx, x, y + 2, r + 12 + pulse * 3, ha(color, 0.1), ha(color, 0.45 + 0.25 * pulse), 2);
    }
    if (look.mimo > 0 && mc) { // Magier: ein dünner, blasser, durchgehender Ring – und nie zusammen mit der Set-Aura
      if (look.setCount < 4) circle(ctx, x, y, r + 14 + look.mimo, null, ha(mc, 0.3), 1.2);
    } else if (look.mimo > 0) {
      const rr = r + 14 + look.mimo;
      ctx.lineWidth = 2;
      const seg = 12;
      for (let k = 0; k < seg; k++) {
        const a = time * 1.2 + (TAU * k) / seg;
        ctx.beginPath();
        ctx.arc(x, y, rr, a, a + TAU / seg - 0.12);
        ctx.strokeStyle = mc ? ha(mc, 0.45) : HUE_SOFT[(k * 3 + Math.floor(time * 12)) % 36];
        ctx.stroke();
      }
    }
  }

  // Schimmer/Leuchten über der Figur (gedreht)
  function drawShimmer(ctx, look, def, r, time) {
    const mc = mimoTint(def.id);
    const P = look.pieces;
    const armor = P.armor;
    if (armor && !(detail && armor.rank !== 2)) { // Detailstufe: keine Ringe um die Figur, nur Runenglanz
      // Magier (0.7 F2): kein violetter Ring und keine Goldpunkte – sie lagen als Flecken auf den Armen; Saum und Hutband zeigen die Seltenheit
      if (armor.rank === 1 && !mc) circle(ctx, 0, 0, r + 1, null, ha('#b072ff', 0.25 + 0.25 * Math.sin(time * 3)), 2);
      else if (armor.rank === 2 && !mc) {
        const pulse = 0.5 + 0.5 * Math.sin(time * 4);
        for (let k = 0; k < 4; k++) {
          const a = -0.9 + k * 0.6;
          circle(ctx, Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72, 2.5, ha('#ffd23f', 0.25 + 0.4 * pulse));
        }
      } else if (armor.rank === 3 && !mc) circle(ctx, 0, 0, r + 1, null, rainbow(time, 0), 1.5); // Magier: kein Ring, der Leuchtrand zeigt MIMO
      // Weltthemen: Eis glitzert, Kristall funkelt
      if (armor.world === 'ice' || armor.world === 'crystal') {
        const a = time * 2.3;
        const s = 0.5 + 0.5 * Math.sin(time * 7);
        const gx = Math.cos(a) * r * 0.6, gy = Math.sin(a * 1.3) * r * 0.6;
        if (mc && G.effectData) { // Magier (0.7 F2): weicher Schimmer statt hartem Punkt
          const gl = G.effectData.mageFx.glitter;
          circle(ctx, gx, gy, 2.5 + 1.5 * s, ha(gl[0], 0.1 + 0.12 * s));
          circle(ctx, gx, gy, 0.8 + 0.4 * s, ha(gl[1], 0.3 + 0.3 * s));
        } else circle(ctx, gx, gy, 1.5 + s, ha('#ffffff', 0.4 + 0.5 * s));
      } else if (armor.world === 'storm' && !detail) { // Gewitterglühen: ruhiges Violett, kurzes helles Aufflackern
        const s = Math.sin(time * 1.7) * Math.sin(time * 5.3);
        circle(ctx, 0, 0, r - 1, null, s > 0.7 ? ha('#fff0a8', 0.75) : ha('#b08cff', 0.25 + 0.15 * s), 2);
      } else if (armor.world === 'volcano' && !detail) {
        circle(ctx, 0, 0, r - 2, null, ha('#ff7a1a', 0.2 + 0.2 * Math.sin(time * 5)), 2);
      }
    }
    const h = P.helmet;
    // Magier: kein Ring über dem Hut (der Hut zeigt die Seltenheit selbst)
    if (h && h.rank >= 2 && !detail && !mc) circle(ctx, 0, 0, r * 0.62, null, h.rank === 3 ? rainbowSoft(time, 6) : ha('#ffd23f', 0.3 + 0.2 * Math.sin(time * 4)), 1.5);
    // Amulett: kleines Leuchten
    const am = P.amulet;
    if (am) {
      const color = am.rank === 3 ? mc || '#ff7ad9' : am.rank === 2 ? '#ffb020' : am.rank === 1 ? '#b072ff' : '#7fe3ff';
      if (mc) circle(ctx, r * 0.74, 0, 2.5 + am.rank * 0.5 + 0.5 * Math.sin(time * 5), ha(color, 0.18 + 0.05 * am.rank)); // Magier: klein, Hutkrempe bleibt frei
      else circle(ctx, r * 0.74, 0, 4 + am.rank * 1.5 + Math.sin(time * 5), am.rank === 3 && !mc ? rainbowSoft(time, 0) : ha(color, 0.25 + 0.1 * am.rank));
    }
    // Ringe: farbige Aura an den Händen
    const mageHands = def.id === 'mage'; // Magier 0.7: Hände bei (0,73 r; ±0,63 r)
    const ownHands = !detail && G.artStyle[def.id] ? G.artStyle[def.id].hands : null; // ab 0.7 F4: [x1, y1, x2, y2] × Radius je Klasse
    if (detail && classLook(def)) return; // Titelfigur von vorn: Hände liegen anders
    const handX = r * (detail ? HAND_X + 0.06 : mageHands ? 0.73 : 0.55);
    const hands = detail ? [r * handY(look, 1), r * handY(look, -1)] : mageHands ? [r * 0.64, -r * 0.62] : [r * 0.75, -r * 0.75];
    for (let k = 0; k < 2; k++) {
      const ring = P[k === 0 ? 'ring1' : 'ring2'];
      if (!ring) continue;
      if (ownHands) {
        const col = ring.rank === 3 ? mc : ring.rank === 2 ? '#ffb020' : ring.rank === 1 ? '#b072ff' : ring.world === 'none' ? '#c9d1d9' : ring.glow;
        const hx = r * ownHands[k * 2], hy = r * ownHands[k * 2 + 1];
        circle(ctx, hx, hy, 2.6 + 0.4 * ring.rank + 0.4 * Math.sin(time * 4 + k), ha(col, 0.2 + 0.06 * ring.rank)); // dezent wie beim Magier
        circle(ctx, hx, hy, 1.3, col);
        continue;
      }
      const color = ring.rank === 3 ? mc : ring.rank === 2 ? '#ffb020' : ring.rank === 1 ? '#b072ff' : ring.world === 'none' ? '#c9d1d9' : ring.glow;
      if (mageHands) circle(ctx, handX, hands[k], (1.8 + 0.4 * ring.rank + 0.4 * Math.sin(time * 4 + k)) * (detail ? 0.75 : 1), ha(color, 0.2 + 0.06 * ring.rank)); // Magier: dezent
      else circle(ctx, handX, hands[k], (2.5 + ring.rank + 0.8 * Math.sin(time * 4 + k)) * (detail ? 0.75 : 1), color ? ha(color, 0.35 + 0.1 * ring.rank) : rainbowSoft(time, k * 18));
      circle(ctx, handX, hands[k], 1.4, color || rainbow(time, k * 18));
    }
  }

  // ---------- Öffentliche Zeichenfunktion ----------

  // Haltung der Waffe in der Detailstufe: [Griffpunkt x, y, Zielpunkt x, y, Drehung, Größe].
  // Neue Grundgegenstände ohne Eintrag nutzen die Haltung der Klassenwaffe.
  const POSES = {
    shadowBlade: (r) => [r * 0.55 - 5, r * 0.78, r * HAND_X, r * HAND_Y, Math.PI - 0.3, 1.3],
    boneStaff: (r) => [4, r * 0.75, r * HAND_X, r * HAND_Y, Math.PI, 1.4],
    skull: (r) => [r + 6, r * 0.546, r * 0.12, r * 1.75, 0, 1.15],
    sword: (r) => [r * 0.6 - 5, 0, r * HAND_X, r * HAND_Y, Math.PI - 0.3, 1.05],
    greatsword: (r) => [r * 0.35 - 8, 0, r * HAND_X, r * HAND_Y, Math.PI - 0.25, 0.68],
    axe: (r) => [r * 0.95, 0, r * HAND_X, r * HAND_Y, Math.PI - 0.25, 1.15],
    mace: (r) => [r * 0.95, 0, r * HAND_X, r * HAND_Y, Math.PI - 0.25, 1],
    bow: (r) => [r + 11, 0, r * HAND_X, -r * BOW_HAND_Y, -Math.PI / 2, 1.2],
    longbow: (r) => [r + 15, 0, r * HAND_X, -r * BOW_HAND_Y, -Math.PI / 2, 1.25],
    crossbow: (r) => [r - 4, 0, r * HAND_X, r * HAND_Y, Math.PI - 0.5, 1.15],
    whip: (r) => [r * 0.7, 0, r * HAND_X, r * HAND_Y, 0.35, 0.95],
    spear: (r) => [26, 0, r * HAND_X, r * HAND_Y, Math.PI, 0.56],
    horn: (r) => [r * 0.5 + 4, -r * 0.85 - 2, r * HAND_X, -r * HAND_Y, Math.PI + 1, 1.15],
  };
  // Geistfüchsin fehlt hier bewusst: sie zeichnet ihre Waffen selbst (drawFox/drawFoxWeapon), ohne Körper-Cache und POSES
  const CLASS_WEAPON = { warrior: 'sword', ranger: 'bow', necromancer: 'shadowBlade', beastmaster: 'whip', paladin: 'mace' };

  function pose(ctx, def, base, r) {
    const [fx, fy, tx, ty, angle, size] = (POSES[base] || POSES[CLASS_WEAPON[def.id]])(r);
    ctx.translate(tx, ty);
    ctx.rotate(angle);
    ctx.scale(size, size);
    ctx.translate(-fx, -fy);
  }

  // Detailstufe: Körper zuerst, dann die Waffe (beide Ebenen) in der Hand, darüber die Hände
  function drawDetail(ctx, look, def, r, time, res) {
    const wp = look.pieces.weapon;
    const base = wp ? wp.baseId : CLASS_WEAPON[def.id];
    const entry = cached(look, def, r, res);
    ctx.drawImage(entry.canvas, -entry.half, -entry.half, entry.half * 2, entry.half * 2);
    ctx.save();
    pose(ctx, def, base === 'horn' ? 'whip' : base, r);
    if (def.id === 'necromancer') {
      drawNecroWeapon(ctx, wp, def, r, -1, time, false);
      drawNecroWeapon(ctx, wp, def, r, -1, time, true);
    } else if (def.id === 'beastmaster') drawBeastWeapon(ctx, wp, def, r, -1, 0, time, false, null);
    else if (def.id === 'warrior') drawWarriorWeapon(ctx, wp, def, r, time);
    else drawRangerBow(ctx, wp, def, r, -1, time);
    ctx.restore();
    drawHands(ctx, look, def, r);
    if (base === 'horn') {
      ctx.save();
      pose(ctx, def, base, r);
      drawBeastWeapon(ctx, wp, def, r, -1, 0, time, true, null);
      ctx.restore();
    }
    if (def.id === 'warrior' && base !== 'greatsword') drawShield(ctx, wp, def, wp ? weaponColors(wp, def) : null, r, time);
    drawShimmer(ctx, look, def, r, time);
  }

  function drawWarriorWeapon(ctx, wp, def, r, time) {
    const col = wp ? weaponColors(wp, def) : { blade: '#e8edf2', edge: '#59636d', trim: '#c9a227' };
    ctx.lineCap = 'butt';
    if (!wp || wp.baseId === 'sword' || wp.baseId === 'greatsword') drawBlade(ctx, wp, col, r, time);
    else if (wp.baseId === 'axe') drawAxe(ctx, wp, col, r, time);
    else drawMace(ctx, wp, col, r, time);
  }

  // Zeichenhilfen der Detailstufe für andere Gestalten (js/entities/enemyVisuals.js: Verbündete auf dem Titelbildschirm)
  const pen = Object.freeze({ INK, circle, tone, contour, edge, eyes });
  function withDetail(fn) {
    const before = detail;
    detail = true;
    try { fn(pen); } finally { detail = before; }
  }

  // Magier (seit 0.7 F1): Figur aus js/entities/mageLook.js (vorgebacken). Hier bleiben die Teile, die alle Klassen
  // teilen: Auren, MIMO-Flügel, Füße, Kristallkugel/Zauberbuch und Schimmer (MIMO dabei in Klassenfarbe Türkis).
  const mageHeld = { wp: null, def: null, r: 16, progress: -1, time: 0 };
  function drawHeldNow(ctx) {
    drawMageHeld(ctx, mageHeld.wp, mageHeld.def, mageHeld.r, mageHeld.progress, mageHeld.time);
  }
  const mageOpts = { time: 0, walk: 0, res: 1, darkFloor: false, preview: false, front: null, interval: 0 };
  // Heller Außenschein nur auf dunklen Böden (Welten mit Abdunklung, art-direction.md 15)
  function darkFloor() {
    const w = G.game && G.game.worlds ? G.game.worlds.current() : null;
    return !!(w && G.artStyle.feel.darkness[w.id]);
  }
  function drawMage(ctx, look, def, x, y, r, aimAngle, progress, opts) {
    const time = opts.time || 0;
    if (opts.detail) {
      detail = true;
      try {
        drawAuras(ctx, look, x, y, r, time);
        if (look.pieces.armor && look.pieces.armor.rank === 3) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(aimAngle);
          ctx.globalAlpha *= 0.6;
          drawWings(ctx, look, r, time);
          ctx.restore();
        }
        G.mageLook.drawFront(ctx, look, def, x, y, r, time, opts.res || 1);
      } finally {
        detail = false;
      }
      return;
    }
    drawAuras(ctx, look, x, y, r, time);
    const sh = G.artStyle.shadow;
    ctx.fillStyle = sh.color;
    ctx.beginPath();
    ctx.ellipse(x, y + sh.offset * r, sh.w * r, sh.h * r, 0, 0, TAU);
    ctx.fill();
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(aimAngle);
    const P = look.pieces;
    if (P.armor && P.armor.rank === 3) drawWings(ctx, look, r, time);
    drawFeet(ctx, look, def, r, opts.walk || 0);
    const wp = P.weapon;
    const held = wp && (wp.baseId === 'orb' || wp.baseId === 'tome');
    if (held) {
      mageHeld.wp = wp;
      mageHeld.def = def;
      mageHeld.r = r;
      mageHeld.progress = progress;
      mageHeld.time = time;
    }
    mageOpts.time = time;
    mageOpts.walk = opts.walk || 0;
    mageOpts.res = opts.res || 1;
    mageOpts.interval = opts.interval || 0; // Angriffstempo: Aufleuchten bei schnellen Angriffen schwächer (0.7 F2)
    mageOpts.darkFloor = darkFloor();
    mageOpts.preview = !!opts.preview; // Inventarvorschau: eigener Zwischenspeicher, verdrängt die Spielfigur nicht
    mageOpts.front = held ? drawHeldNow : null;
    G.mageLook.drawTop(ctx, look, def, r, progress, mageOpts);
    drawShimmer(ctx, look, def, r, time);
    ctx.restore();
  }

  // Eigene Zeichnung je Klasse seit 0.7 F3 (js/entities/<klasse>Look.js: drawTop = Spiel, drawFront = Titelfigur); sonst null
  function classLook(def) {
    if (def.id === 'warrior') return G.warriorLook || null;
    if (def.id === 'ranger') return G.rangerLook || null;
    if (def.id === 'necromancer') return G.necromancerLook || null;
    if (def.id === 'beastmaster') return G.beastmasterLook || null;
    if (def.id === 'paladin') return G.paladinLook || null; // 0.9 P2
    return null;
  }
  function hasOwnLook(classId) {
    return !!G.classes[classId] && !!classLook(G.classes[classId]);
  }
  const topOpts = { time: 0, walk: 0, swingOffset: 0, interval: 0, elCol: null, form: null, attack: null, side: 1, wrath: false, path: 'light' }; // einmal angelegt, keine Allokation je Bild
  // opts: { walk (Laufphase), time, res (Auflösung für den Cache), detail (große Ansicht), preview (Inventarvorschau) }
  function draw(ctx, look, def, x, y, r, aimAngle, attackAngle, progress, opts) {
    if (def.id === 'mage') return drawMage(ctx, look, def, x, y, r, aimAngle, progress, opts);
    if (def.id === 'foxspirit') { // lebende Figur ohne Körper-Cache (opts.figure = player.foxLook)
      if (!opts.detail) return drawFox(ctx, look, def, x, y, r, aimAngle, attackAngle, progress, opts);
      detail = true;
      try {
        drawFox(ctx, look, def, x, y, r, aimAngle, attackAngle, progress, opts);
      } finally {
        detail = false;
      }
      return;
    }
    const own = classLook(def);
    if (opts.detail && !own) {
      detail = true;
      try {
        drawAuras(ctx, look, x, y, r, opts.time);
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(aimAngle);
        if (look.pieces.armor && look.pieces.armor.rank === 3) {
          ctx.save();
          ctx.globalAlpha *= 0.6;
          drawWings(ctx, look, r, opts.time);
          ctx.restore();
        }
        drawDetail(ctx, look, def, r, opts.time, opts.res || 1);
        ctx.restore();
      } finally {
        detail = false;
      }
      return;
    }
    if (opts.detail) { // Klassen mit eigener Zeichnung: Titelfigur von vorn wie beim Magier (0.7 F3)
      detail = true;
      try {
        drawAuras(ctx, look, x, y, r, opts.time);
        if (look.pieces.armor && look.pieces.armor.rank === 3 && def.id !== 'paladin') {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(aimAngle);
          ctx.globalAlpha *= 0.6;
          drawWings(ctx, look, r, opts.time);
          ctx.restore();
        }
        own.drawFront(ctx, look, def, x, y, r, opts.time);
      } finally {
        detail = false;
      }
      return;
    }
    drawTopView(ctx, look, def, x, y, r, aimAngle, attackAngle, progress, opts);
  }

  // Spielansicht (alle Klassen außer Magier/Füchsin); Klassen mit eigener Zeichnung zweigen nach den Füßen ab (0.7 F3)
  function drawTopView(ctx, look, def, x, y, r, aimAngle, attackAngle, progress, opts) {
    const time = opts.time;
    const walk = opts.walk || 0;
    drawAuras(ctx, look, x, y, r, time);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(aimAngle);
    const swing = G.classVisuals.normalizeAngle(attackAngle - aimAngle);
    const P = look.pieces;
    if (P.armor && P.armor.rank === 3 && def.id !== 'paladin') drawWings(ctx, look, r, time); // Paladin: eigene Flügel zeigen die Seltenheit
    drawFeet(ctx, look, def, r, walk);
    const own = classLook(def);
    if (own) { // Ausrüstung = Kantenfarbe und Material, die Klassenform bleibt
      topOpts.time = time;
      topOpts.walk = walk;
      topOpts.swingOffset = swing;
      topOpts.interval = opts.interval || 0;
      topOpts.attack = opts.attack || null; // echte Trefferfläche (Paladin, 0.9 P2b); ohne: Klassenwerte
      topOpts.side = opts.side || 1;
      topOpts.wrath = !!opts.wrath;
      topOpts.path = opts.path || 'light'; // dunkler Weg (Paladin, 0.9 P3)
      topOpts.form = opts.form || null; // Verwandlung mit eigener Zeichnung (Bestienform)
      const looks = G.effectData.classElementLooks[def.id]; // Optik der Klasse (z. B. Waldläufer-Feuer gold-weiß), auch in Vorschauen richtig
      topOpts.elCol = look.element && look.element !== 'physical' ? elementColor((looks && looks[look.element]) || look.element, time) : null;
      own.drawTop(ctx, look, def, r, progress, topOpts);
      drawShimmer(ctx, look, def, r, time);
      ctx.restore();
      return;
    }

    // Waffe hinter dem Körper
    const wp = P.weapon;
    const elCol = look.element ? elementColor(look.element, time) : null;
    if (def.id === 'necromancer') drawNecroWeapon(ctx, wp, def, r, progress, time, false);
    else if (def.id === 'beastmaster') drawBeastWeapon(ctx, wp, def, r, progress, swing, time, false, elCol);
    else if (def.id === 'warrior') {
      const a = swordAngleFor(def, progress, swing, ctx, elCol && elCol.charAt(0) === '#' ? elCol : null);
      ctx.save();
      ctx.rotate(a);
      drawWarriorWeapon(ctx, wp, def, r, time);
      ctx.restore();
    }

    // Körper aus dem Cache
    const entry = cached(look, def, r, opts.res || 1);
    ctx.drawImage(entry.canvas, -entry.half, -entry.half, entry.half * 2, entry.half * 2);

    // Waffe vor dem Körper
    if (def.id === 'necromancer') drawNecroWeapon(ctx, wp, def, r, progress, time, true);
    else if (def.id === 'beastmaster') drawBeastWeapon(ctx, wp, def, r, progress, swing, time, true, elCol);
    else if (def.id === 'warrior') {
      if (!wp || wp.baseId !== 'greatsword') drawShield(ctx, wp, def, wp ? weaponColors(wp, def) : null, r, time);
    } else drawRangerBow(ctx, wp, def, r, progress, time);

    drawShimmer(ctx, look, def, r, time);
    ctx.restore();
  }

  // Füße für das bisherige Aussehen (ohne Ausrüstung), damit auch dort die Laufanimation sichtbar ist
  function drawPlainFeet(ctx, def, x, y, r, aimAngle, walk) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(aimAngle);
    drawFeet(ctx, null, def, r, walk);
    ctx.restore();
  }

  G.equipmentLook = Object.freeze({ build, draw, drawPlainFeet, withDetail, hasOwnLook, pieceStyle, setInfo, stats, clearCache: () => { cache.clear(); if (G.mageLook) G.mageLook.clearCache(); } });
})();
