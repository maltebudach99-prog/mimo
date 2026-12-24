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

  G.warriorLook = Object.freeze({ drawTop, swing });
})();
