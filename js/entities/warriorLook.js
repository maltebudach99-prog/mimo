// Krieger in der Draufsicht (seit 0.7 F3, Entwurf entwurf/0.7-krieger/krieger.js): runder Helm mit rotem Busch, breite Schulterplatten,
// kurzer gerader Umhang, Waffe beidhändig ohne Schild. Ausrüstung ändert nur Kantenfarbe/Größe (Episch Violett, Legendär Gold, MIMO
// Türkis-Weiß), nie die Klassenform. Lokale Koordinaten: +x = Blickrichtung, +y = rechte Hand (Aufrufer hat verschoben und gedreht).
// Trefferfläche bleibt der Radius; die Waffe reicht nie weiter als artStyle.warrior.bladeMax × Radius vom Mittelpunkt.
// Wird live gezeichnet (wenige Pfade, keine Allokationen pro Bild); Farben/Maße in G.artStyle.warrior.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;
  const S = () => G.artStyle.warrior;

  function ease(t) { return 1 - (1 - t) * (1 - t); }
  // Rang eines Teils: −1 kein Teil · 0 Normal · 1 Episch · 2 Legendär · 3 MIMO
  function rankOf(look, slot) {
    const p = look && look.pieces ? look.pieces[slot] : null;
    return p ? p.rank : -1;
  }
  function trim(rank, C) {
    return rank === 3 ? C.mimo : rank === 2 ? C.gold : rank === 1 ? C.epic : null;
  }

  function cape(ctx, r, sway, rank, C) {
    ctx.save();
    ctx.rotate(sway);
    ctx.beginPath();
    ctx.moveTo(-r * 0.15, -r * 0.95);
    ctx.lineTo(-r * 1.25, -r * 0.85);
    ctx.lineTo(-r * 1.38, 0);
    ctx.lineTo(-r * 1.25, r * 0.85);
    ctx.lineTo(-r * 0.15, r * 0.95);
    ctx.closePath();
    ctx.fillStyle = C.cape;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.7, -r * 0.45); ctx.lineTo(-r * 1.25, -r * 0.4);
    ctx.moveTo(-r * 0.7, r * 0.45); ctx.lineTo(-r * 1.25, r * 0.4);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = C.capeLo;
    ctx.stroke();
    const t = trim(rank, C);
    if (t) {
      ctx.beginPath();
      ctx.moveTo(-r * 1.25, -r * 0.85); ctx.lineTo(-r * 1.38, 0); ctx.lineTo(-r * 1.25, r * 0.85);
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = t;
      ctx.stroke();
    }
    ctx.restore();
  }

  function pauldron(ctx, r, side, rank, C) {
    const big = rank >= 0;
    const pr = r * (big ? 0.62 : 0.5);
    const cx = -r * 0.05;
    const cy = side * r * (big ? 0.78 : 0.7);
    ctx.beginPath();
    ctx.arc(cx, cy, pr, 0, TAU);
    ctx.fillStyle = big ? C.steel : C.plain;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - pr * 0.18, cy + side * pr * 0.18, pr * 0.62, 0, TAU);
    const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0 * 0.55;
    ctx.fillStyle = big ? C.steelHi : C.plainHi;
    ctx.fill();
    ctx.globalAlpha = a0;
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = C.steelLo;
    ctx.stroke();
    if (big) {
      ctx.fillStyle = C.outline;
      for (let i = -1; i <= 1; i++) {
        const a = side * Math.PI * 0.5 + i * 0.6;
        ctx.beginPath();
        ctx.arc(cx + Math.cos(a) * pr * 0.78, cy + Math.sin(a) * pr * 0.78, 1.1, 0, TAU);
        ctx.fill();
      }
    }
    const t = trim(rank, C);
    if (t) { // Kante nur außen
      const m = side * Math.PI / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, pr - 1.4, m - 1.25, m + 1.25);
      ctx.lineWidth = 2;
      ctx.strokeStyle = t;
      ctx.stroke();
    }
  }

  function helmet(ctx, r, rank, time, C) {
    const hr = r * 0.56;
    ctx.beginPath();
    ctx.arc(r * 0.05, 0, hr, 0, TAU);
    ctx.fillStyle = rank >= 0 ? C.steel : C.plain;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-r * 0.03, -r * 0.08, hr * 0.62, Math.PI * 0.9, Math.PI * 1.7);
    ctx.lineWidth = 2;
    ctx.strokeStyle = C.steelHi;
    ctx.stroke();
    const t = trim(rank, C);
    if (t) {
      ctx.beginPath();
      ctx.arc(r * 0.05, 0, hr - 1.4, 0, TAU);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = t;
      ctx.stroke();
    }
    ctx.fillStyle = C.outline; // Visier
    ctx.fillRect(r * 0.42, -r * 0.26, r * 0.12, r * 0.52);
    // Busch: einzige rote Stelle der Figur (Nutzer 23.12.2026)
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, -r * 0.13);
    ctx.quadraticCurveTo(-r * 0.1, -r * 0.2, r * 0.38, 0);
    ctx.quadraticCurveTo(-r * 0.1, r * 0.2, -r * 0.78, r * 0.13);
    ctx.closePath();
    ctx.fillStyle = C.plume;
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = C.outline;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r * 0.6, -r * 0.03);
    ctx.quadraticCurveTo(-r * 0.05, -r * 0.08, r * 0.25, 0);
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = C.plumeHi;
    ctx.stroke();
    if (rank === 3) {
      const a0 = ctx.globalAlpha;
      ctx.globalAlpha = a0 * (0.55 + 0.35 * Math.sin(time * TAU * S().mimoHz));
      ctx.beginPath();
      ctx.arc(-r * 0.2, 0, 1.8, 0, TAU);
      ctx.fillStyle = C.mimoHi;
      ctx.fill();
      ctx.globalAlpha = a0;
    }
  }

  // Waffe an den Händen; base: sword | greatsword | axe | mace (ohne Waffe: Zweihänder-Form)
  function weapon(ctx, r, ang, rank, base, C) {
    const W = S();
    const hx = r * W.hand[0], hy = r * W.hand[1];
    const reach = r * W.bladeMax - Math.hypot(hx, hy); // in jeder Schwungstellung ≤ bladeMax × r
    const tip = base === 'sword' ? reach * W.sword : reach;
    const t = trim(rank, C);
    const baseX = r * 0.32;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(ang);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    if (base === 'axe' || base === 'mace') {
      // Stiel
      ctx.beginPath();
      ctx.moveTo(-r * 0.32, 0); ctx.lineTo(tip - 3, 0);
      ctx.lineWidth = 4.4; ctx.strokeStyle = C.outline; ctx.stroke();
      ctx.lineWidth = 2.4; ctx.strokeStyle = C.grip; ctx.stroke();
      ctx.beginPath();
      if (base === 'axe') { // Doppelkopf
        const hxp = tip - 6;
        ctx.moveTo(hxp - 3, -2); ctx.quadraticCurveTo(hxp - 9, -11, hxp - 1, -13); ctx.quadraticCurveTo(hxp + 4, -7, hxp + 3, -2);
        ctx.lineTo(hxp + 3, 2); ctx.quadraticCurveTo(hxp + 4, 7, hxp - 1, 13); ctx.quadraticCurveTo(hxp - 9, 11, hxp - 3, 2); ctx.closePath();
      } else { // Hammerkopf
        ctx.rect(tip - 11, -7, 9, 14);
      }
      ctx.fillStyle = rank === 1 ? C.bladeEpic : C.blade;
      ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = C.outline; ctx.stroke();
      if (t) { ctx.lineWidth = 1.3; ctx.strokeStyle = t; ctx.stroke(); }
    } else {
      const w = base === 'sword' ? 3.4 : 4.2;
      ctx.beginPath();
      ctx.moveTo(baseX, -w); ctx.lineTo(tip - 5, -w); ctx.lineTo(tip, 0); ctx.lineTo(tip - 5, w); ctx.lineTo(baseX, w); ctx.closePath();
      ctx.fillStyle = rank === 1 ? C.bladeEpic : C.blade;
      ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = C.outline; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(baseX + 2, 0); ctx.lineTo(tip - 7, 0); // Hohlkehle
      ctx.lineWidth = 1.2; ctx.strokeStyle = t || C.bladeLo; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(baseX, -r * 0.52); ctx.lineTo(baseX, r * 0.52); // Parierstange
      ctx.lineWidth = 4.6; ctx.strokeStyle = C.outline; ctx.stroke();
      ctx.lineWidth = 2.6; ctx.strokeStyle = t || C.steelHi; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(baseX - 1, 0); ctx.lineTo(-r * 0.32, 0); // Griff
      ctx.lineWidth = 4.4; ctx.strokeStyle = C.outline; ctx.stroke();
      ctx.lineWidth = 2.4; ctx.strokeStyle = C.grip; ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(-r * 0.36, 0, 2.6, 0, TAU); // Knauf
    ctx.fillStyle = t || C.steel; ctx.fill();
    ctx.lineWidth = 1.4; ctx.strokeStyle = C.outline; ctx.stroke();
    const glove = rank >= 0 ? C.steelLo : C.skin;
    ctx.beginPath(); ctx.arc(baseX - 3, 0, 2.9, 0, TAU); ctx.fillStyle = glove; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-r * 0.12, 0, 2.9, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  function arm(ctx, sx, sy, gx, gy, rank, C) {
    ctx.beginPath();
    ctx.moveTo(sx, sy); ctx.lineTo(gx, gy);
    ctx.lineCap = 'round';
    ctx.lineWidth = 6.4; ctx.strokeStyle = C.outline; ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = rank >= 0 ? C.steel : C.plain; ctx.stroke();
  }
  function arms(ctx, r, ang, rank, C) {
    const W = S();
    const hx = r * W.hand[0], hy = r * W.hand[1];
    const c = Math.cos(ang), s = Math.sin(ang);
    const f = r * 0.32 - 3, b = -r * 0.12;
    arm(ctx, r * 0.1, r * 0.72, hx + c * f, hy + s * f, rank, C);
    arm(ctx, r * 0.15, -r * 0.62, hx + c * b, hy + s * b, rank, C);
  }

  // Schwung des Grundangriffs: holt hinter dem Bogen aus (rechts), läuft durch den ganzen Schlagbogen, kehrt in Ruhe zurück
  function swing(progress, offset, half) {
    const W = S();
    if (progress < 0) return W.rest;
    const from = offset + half + W.behind, to = offset - half;
    const a = from + (to - from) * ease(Math.min(1, progress * 1.4));
    return progress > 0.85 ? a + (W.rest - to) * (progress - 0.85) / 0.15 : a;
  }
  // Spur im Wirkungsbereich (Reichweite des Angriffs), hell stahlblau mit dunkelblauem Saum (lesbar auf Eis), nie orange
  function trail(ctx, range, offset, half, progress, C) {
    if (progress < 0 || progress > 0.95) return;
    const a0 = offset + half;
    const a1 = offset + half - 2 * half * ease(Math.min(1, progress * 1.4));
    if (a0 - a1 < 0.05) return;
    const fade = Math.max(0, 1 - progress * progress * 1.15);
    const w = S().trailWidth;
    const ga = ctx.globalAlpha;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, range, a1, a0);
    ctx.closePath();
    ctx.globalAlpha = ga * 0.16 * fade;
    ctx.fillStyle = C.trail;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, range, a1, a0);
    ctx.lineCap = 'round';
    ctx.globalAlpha = ga * 0.55 * fade; ctx.lineWidth = w + 5; ctx.strokeStyle = C.trailEdge; ctx.stroke();
    ctx.globalAlpha = ga * 0.8 * fade; ctx.lineWidth = w + 2; ctx.strokeStyle = C.trail; ctx.stroke();
    ctx.globalAlpha = ga * Math.min(1, 1.6 * fade); ctx.lineWidth = Math.max(1.2, w * 0.4); ctx.strokeStyle = C.trailCore; ctx.stroke();
    ctx.globalAlpha = ga;
  }

  // look: Aussehen aus equipmentLook.build (oder null = ohne Ausrüstung); opts: { time, walk (Laufphase), swingOffset }
  function drawTop(ctx, look, def, r, progress, opts) {
    const C = S().colors;
    const time = opts ? opts.time || 0 : 0;
    const walk = opts ? opts.walk || 0 : 0;
    const offset = opts ? opts.swingOffset || 0 : 0;
    const armor = rankOf(look, 'armor'), helm = rankOf(look, 'helmet'), wr = rankOf(look, 'weapon');
    const wp = look && look.pieces ? look.pieces.weapon : null;
    const base = wp ? wp.baseId : 'greatsword';
    const att = def.attack;
    const half = att && att.arcDegrees ? (att.arcDegrees * Math.PI) / 360 : 1;
    const ang = swing(progress, offset, half);
    const w = Math.sin(walk);
    ctx.lineJoin = 'round';
    cape(ctx, r, 0.06 * w + 0.02 * Math.sin(time * 1.1), armor, C);
    ctx.beginPath(); // Rumpf (fast ganz verdeckt)
    ctx.ellipse(0, 0, r * 0.62, r * 0.82, 0, 0, TAU);
    ctx.fillStyle = C.steelLo; ctx.fill();
    ctx.lineWidth = 2.4; ctx.strokeStyle = C.outline; ctx.stroke();
    if (att && att.range) trail(ctx, att.range, offset, half, progress, C);
    const behind = Math.sin(ang) > 0.55; // Ausholen hinten rechts: Waffe unter der Schulter
    if (behind) { arms(ctx, r, ang, armor, C); weapon(ctx, r, ang, wr, base, C); }
    pauldron(ctx, r, -1, armor, C);
    pauldron(ctx, r, 1, armor, C);
    if (!behind) { arms(ctx, r, ang, armor, C); weapon(ctx, r, ang, wr, base, C); }
    helmet(ctx, r, helm, time, C);
  }

  function trimOf(rank, C) { return trim(rank, C); }
  function out(ctx, w, C) { ctx.lineWidth = w; ctx.strokeStyle = C.outline; ctx.stroke(); }
  function edge(ctx, w, col) { if (!col) return; ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); }
  function rrect(ctx, x, y, w, h, rad) {
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y); ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad); ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad); ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function weaponFront(ctx, u, base, rank, C) {
    const tr = trimOf(rank, C);
    const blade = rank === 1 ? C.bladeEpic : C.blade;
    if (base === 'axe' || base === 'mace') {
      // Schaft senkrecht vor dem Körper, Kopf unten auf dem Boden
      ctx.beginPath(); ctx.moveTo(0, -6.9 * u); ctx.lineTo(0, -1.2 * u);
      ctx.lineCap = 'round'; ctx.lineWidth = 0.75 * u + 2.4; ctx.strokeStyle = C.outline; ctx.stroke();
      ctx.lineWidth = 0.75 * u; ctx.strokeStyle = C.grip; ctx.stroke();
      if (base === 'axe') {
        ctx.beginPath();
        ctx.moveTo(0, -2.4 * u); ctx.quadraticCurveTo(-2.2 * u, -3.0 * u, -2.4 * u, -1.2 * u); ctx.quadraticCurveTo(-1.2 * u, -1.0 * u, 0, -0.6 * u);
        ctx.quadraticCurveTo(1.2 * u, -1.0 * u, 2.4 * u, -1.2 * u); ctx.quadraticCurveTo(2.2 * u, -3.0 * u, 0, -2.4 * u);
        ctx.closePath();
      } else {
        rrect(ctx, -1.25 * u, -2.6 * u, 2.5 * u, 2.2 * u, 0.4 * u);
      }
      ctx.fillStyle = blade; ctx.fill(); out(ctx, 2.2, C); edge(ctx, 1.4, tr);
      return;
    }
    const long = base !== 'sword';
    const half = (long ? 0.62 : 0.5) * u;
    const tip = long ? -0.25 * u : -1.6 * u;
    // Klinge von der Parierstange bis zur Spitze am Boden
    ctx.beginPath();
    ctx.moveTo(-half, -5.0 * u); ctx.lineTo(half, -5.0 * u); ctx.lineTo(half * 0.9, tip - 0.9 * u); ctx.lineTo(0, tip); ctx.lineTo(-half * 0.9, tip - 0.9 * u);
    ctx.closePath();
    ctx.fillStyle = blade; ctx.fill(); out(ctx, 2.2, C);
    ctx.beginPath(); ctx.moveTo(0, -4.8 * u); ctx.lineTo(0, tip - 1.1 * u); ctx.lineWidth = 1.2; ctx.strokeStyle = C.bladeLo; ctx.stroke(); // Hohlkehle
    ctx.beginPath(); ctx.moveTo(-half * 0.55, -4.8 * u); ctx.lineTo(-half * 0.5, tip - 1.2 * u); ctx.lineWidth = 1; ctx.strokeStyle = C.steelHi; ctx.stroke();
    // Parierstange, Griff, Knauf
    rrect(ctx, -(long ? 2.0 : 1.6) * u, -5.45 * u, (long ? 4.0 : 3.2) * u, 0.6 * u, 0.25 * u);
    ctx.fillStyle = tr || C.steel; ctx.fill(); out(ctx, 2, C);
    rrect(ctx, -0.32 * u, -6.9 * u, 0.64 * u, 1.5 * u, 0.2 * u);
    ctx.fillStyle = C.grip; ctx.fill(); out(ctx, 1.8, C);
    ctx.beginPath(); ctx.arc(0, -7.15 * u, 0.42 * u, 0, TAU);
    ctx.fillStyle = tr || C.steel; ctx.fill(); out(ctx, 1.8, C);
  }

  // Titelfigur von vorn (Titel, Klassenwahl-Detail): Zweihänder vor dem Körper aufgestützt, Einheit u = r × artStyle.mage.frontUnit
  function drawFront(ctx, look, def, x, y, r, time) {
    const A = G.artStyle;
    const C = A.warrior.colors;
    const u = r * A.mage.frontUnit;
    const t = time || 0;
    const rHelm = rankOf(look, 'helmet'), rArm = rankOf(look, 'armor'), rWp = rankOf(look, 'weapon');
    const tHelm = trimOf(rHelm, C), tArm = trimOf(rArm, C);
    const wp = look && look.pieces ? look.pieces.weapon : null;
    const base = wp ? wp.baseId : 'greatsword';
    const big = rArm >= 0;
    const a0 = ctx.globalAlpha;
    ctx.save();
    ctx.translate(x, y + 1.4 * r);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Schatten
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 0, 4.0 * u, 0.75 * u, 0, 0, TAU); ctx.fill();
    // Umhang hinter dem Körper, Saum pendelt leicht
    const sway = 0.25 * Math.sin(t * 1.1) * u;
    ctx.beginPath();
    ctx.moveTo(-3.0 * u, -8.3 * u); ctx.lineTo(3.0 * u, -8.3 * u);
    ctx.lineTo(3.6 * u + sway, -2.0 * u); ctx.lineTo(1.2 * u + sway, -1.6 * u); ctx.lineTo(-1.2 * u + sway, -2.0 * u); ctx.lineTo(-3.6 * u + sway, -1.7 * u);
    ctx.closePath();
    ctx.fillStyle = C.cape; ctx.fill(); out(ctx, 2.4, C);
    // Beine (Beinschienen) und Stiefel
    for (let s = -1; s <= 1; s += 2) {
      rrect(ctx, s * 0.35 * u - (s < 0 ? 1.25 * u : 0), -3.7 * u, 1.25 * u, 3.0 * u, 0.35 * u);
      ctx.fillStyle = C.steelLo; ctx.fill(); out(ctx, 2, C);
      rrect(ctx, s * 0.3 * u - (s < 0 ? 1.45 * u : 0), -0.95 * u, 1.45 * u, 0.95 * u, 0.3 * u);
      ctx.fillStyle = C.grip; ctx.fill(); out(ctx, 2, C);
    }
    // Rumpf: Brustpanzer mit Mittelgrat, Gürtel, Schurzplatten
    rrect(ctx, -2.2 * u, -8.3 * u, 4.4 * u, 4.8 * u, 1.0 * u);
    ctx.fillStyle = big ? C.steel : C.plain; ctx.fill(); out(ctx, 2.4, C); edge(ctx, 1.4, tArm);
    ctx.beginPath(); ctx.moveTo(0, -8.0 * u); ctx.lineTo(0, -4.2 * u); ctx.lineWidth = 1.3; ctx.strokeStyle = C.steelLo; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1.5 * u, -7.6 * u); ctx.quadraticCurveTo(-1.8 * u, -6.0 * u, -1.2 * u, -4.6 * u); ctx.lineWidth = 1.2; ctx.strokeStyle = big ? C.steelHi : C.plainHi; ctx.stroke();
    rrect(ctx, -2.3 * u, -4.05 * u, 4.6 * u, 0.6 * u, 0.2 * u);
    ctx.fillStyle = C.grip; ctx.fill(); out(ctx, 1.8, C);
    for (let s = -1; s <= 1; s += 2) {
      rrect(ctx, s > 0 ? 0.15 * u : -2.15 * u, -3.5 * u, 2.0 * u, 1.1 * u, 0.3 * u);
      ctx.fillStyle = big ? C.steel : C.plain; ctx.fill(); out(ctx, 1.8, C); edge(ctx, 1.1, tArm);
    }
    // Arme von den Schultern zu den Händen am Griff
    for (let s = -1; s <= 1; s += 2) {
      ctx.beginPath(); ctx.moveTo(s * 2.5 * u, -7.4 * u); ctx.quadraticCurveTo(s * 2.4 * u, -5.4 * u, s * 0.5 * u, -6.2 * u);
      ctx.lineWidth = 1.05 * u + 2.4; ctx.strokeStyle = C.outline; ctx.stroke();
      ctx.lineWidth = 1.05 * u; ctx.strokeStyle = C.steelLo; ctx.stroke();
    }
    weaponFront(ctx, u, base, rWp, C);
    for (let s = -1; s <= 1; s += 2) { // Fäuste am Griff
      ctx.beginPath(); ctx.arc(s * 0.42 * u, -6.15 * u, 0.55 * u, 0, TAU);
      ctx.fillStyle = C.steelLo; ctx.fill(); out(ctx, 1.8, C);
    }
    // Schulterplatten: rechte (Bildseite links) breiter
    for (let s = -1; s <= 1; s += 2) {
      const pr = (s < 0 ? (big ? 1.75 : 1.4) : (big ? 1.45 : 1.2)) * u;
      ctx.beginPath(); ctx.ellipse(s * 2.55 * u, -7.75 * u, pr, pr * 0.82, 0, 0, TAU);
      ctx.fillStyle = big ? C.steel : C.plain; ctx.fill(); out(ctx, 2.2, C); edge(ctx, 1.3, tArm);
      ctx.beginPath(); ctx.ellipse(s * 2.55 * u - 0.3 * u, -8.05 * u, pr * 0.55, pr * 0.32, 0, 0, TAU);
      ctx.fillStyle = big ? C.steelHi : C.plainHi; ctx.globalAlpha = a0 * 0.6; ctx.fill(); ctx.globalAlpha = a0;
    }
    // Helm mit Sehschlitz und rotem Busch
    const hy = -10.0 * u, hr = 1.9 * u;
    ctx.beginPath(); ctx.arc(0, hy, hr, 0, TAU);
    ctx.fillStyle = rHelm >= 0 ? C.steel : C.plain; ctx.fill(); out(ctx, 2.4, C); edge(ctx, 1.4, tHelm);
    ctx.beginPath(); ctx.arc(-0.5 * u, hy - 0.6 * u, 0.7 * u, 0, TAU); ctx.fillStyle = C.steelHi; ctx.globalAlpha = a0 * 0.5; ctx.fill(); ctx.globalAlpha = a0;
    // Kamm von vorn: breiter roter Bogen auf dem Helm (einziges Rot der Figur)
    ctx.beginPath();
    ctx.moveTo(-0.5 * u, hy - hr * 0.55);
    ctx.quadraticCurveTo(-0.75 * u, hy - hr - 1.5 * u, 0, hy - hr - 1.7 * u);
    ctx.quadraticCurveTo(0.75 * u, hy - hr - 1.5 * u, 0.5 * u, hy - hr * 0.55);
    ctx.closePath();
    ctx.fillStyle = C.plume; ctx.fill(); out(ctx, 2.2, C);
    ctx.beginPath(); ctx.moveTo(-0.15 * u, hy - hr * 0.7); ctx.quadraticCurveTo(-0.3 * u, hy - hr - 1.1 * u, 0.05 * u, hy - hr - 1.35 * u);
    ctx.lineWidth = 1.4; ctx.strokeStyle = C.plumeHi; ctx.stroke();
    rrect(ctx, -1.35 * u, hy - 0.05 * u, 2.7 * u, 0.42 * u, 0.2 * u); ctx.fillStyle = C.outline; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, hy + 0.5 * u); ctx.lineTo(0, hy + 1.45 * u); ctx.lineWidth = 0.32 * u; ctx.strokeStyle = C.outline; ctx.stroke();
    if (rHelm === 3) { // MIMO: kleiner Funke am Helm (≤ 1 Hz)
      const k = 0.5 + 0.5 * Math.sin(t * TAU * A.warrior.mimoHz);
      ctx.beginPath(); ctx.arc(0.95 * u, hy - 1.1 * u, (0.22 + 0.1 * k) * u, 0, TAU); ctx.fillStyle = C.mimoHi; ctx.fill();
    }
    ctx.restore();
  }

  G.warriorLook = Object.freeze({ drawTop, drawFront, swing });
})();
