// HUD auf dem Canvas (kein DOM im Game Loop). Look 0.7 M4 (Entwürfe Ausgaben/0.7-menue-m4/, freigegeben 25.12.2026):
// oben links Prestige · Stufe · XP · Glüglü; unten links Klasse, Leben, Mana, darüber Ausrüstung, Inventar und Zustände;
// unten Mitte Fähigkeiten (Taste als Reiter, Mana darunter); rechts unter den Knöpfen Quests.
// Lage: G.hudFit (nur neu bei anderem Bildschirm, Einstellung oder Inhalt) – nichts überdeckt sich; reicht der Platz nicht,
// rückt die Leiste unter das Feld links und die Anzeige wird kleiner. Texte nur bei Änderung neu (memo).
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;

  // ---------- Stil (gemeinsam mit waveHud.js über G.hudKit) ----------
  const OUTLINE = 'rgba(0, 0, 0, 0.9)'; // Textkontur: über dem gemalten Weltrand (Lava, All) lesbar
  const PANEL = 'rgba(12, 10, 32, 0.8)';
  const EDGE = 'rgba(168, 116, 255, 0.42)';
  const SANS = 'system-ui, "Segoe UI", sans-serif';
  const HEAD = '"MIMO Ziffern", Georgia, serif'; // Überschriften mit gleich hohen Ziffern (css/style.css @font-face)
  const F = {
    b12: 'bold 12px ' + SANS, b13: 'bold 13px ' + SANS, b14: 'bold 14px ' + SANS, b15: 'bold 15px ' + SANS,
    b16: 'bold 16px ' + SANS, b18: 'bold 18px ' + SANS, r13: '13px ' + SANS, i11: 'italic 11px ' + SANS,
    emoji: '24px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif',
  };
  if (document.fonts && document.fonts.load) document.fonts.load('bold 20px "MIMO Ziffern"', '0123456789').catch(() => {});
  const onPad = () => G.controls.device === 'pad';
  // Tastenbuchstaben auf den Reitern: mindestens 12 Bildpunkte auch bei kleiner Anzeige (Reiter 20 Einheiten hoch → höchstens 16)
  const keyFonts = [];
  function keyFont() {
    const size = Math.min(16, Math.max(onPad() ? 14 : 13, Math.ceil(12 / L.s)));
    return keyFonts[size] || (keyFonts[size] = 'bold ' + size + 'px ' + SANS);
  }

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  }
  function panel(ctx, x, y, w, h, r, edge) {
    rr(ctx, x, y, w, h, r);
    ctx.fillStyle = PANEL;
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = edge || EDGE;
    ctx.stroke();
  }
  // Text mit Kontur; Schrift und Ausrichtung je Aufruf
  function txt(ctx, s, x, y, font, color, align, base, ow) {
    ctx.font = font;
    ctx.textAlign = align || 'left';
    ctx.textBaseline = base || 'middle';
    ctx.lineWidth = ow || 3;
    ctx.strokeStyle = OUTLINE;
    ctx.strokeText(s, x, y);
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
  }
  function diamond(ctx, x, y, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r, y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }
  // Balken mit runden Enden; Füllung mindestens so breit wie hoch, sobald etwas übrig ist
  function bar(ctx, x, y, w, h, ratio, color, back) {
    rr(ctx, x, y, w, h, h / 2);
    ctx.fillStyle = back || 'rgba(0, 0, 0, 0.55)';
    ctx.fill();
    if (ratio > 0) {
      rr(ctx, x + 2, y + 2, Math.max(h - 4, (w - 4) * Math.min(1, ratio)), h - 4, (h - 4) / 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  // Textbreite je Schrift und Text einmal messen (measureText legt bei jedem Aufruf ein Objekt an); Texte kommen aus memo/G.t
  const widths = new Map();
  function textW(ctx, font, s) {
    let m = widths.get(font);
    if (!m) widths.set(font, (m = new Map()));
    let w = m.get(s);
    if (w === undefined) {
      if (m.size > 400) m.clear(); // Zahlen ändern sich laufend: alte Einträge verwerfen
      ctx.font = font;
      w = ctx.measureText(s).width;
      m.set(s, w);
    }
    ctx.font = font;
    return w;
  }
  // Pulsierende Farben: Abstufungen einmal als Text, je Bild nur nachschlagen
  const PULSE_STEPS = 40; // Stufen je Puls (0,02 Deckkraft je Stufe beim Talentpunkt-Schild – nicht sichtbar gestuft)
  function alphaSteps(r, g, b, a0, a1) {
    const out = [];
    for (let i = 0; i <= PULSE_STEPS; i++) out.push(`rgba(${r}, ${g}, ${b}, ${(a0 + ((a1 - a0) * i) / PULSE_STEPS).toFixed(3)})`);
    return out;
  }
  const step = (list, t) => list[Math.max(0, Math.min(PULSE_STEPS, Math.round(t * PULSE_STEPS)))];
  const clsIds = {};
  const classIds = (id) => clsIds[id] || (clsIds[id] = { basic: 'basic-' + id, frame: 'cls-' + id });
  const LOW_EDGE = alphaSteps(255, 90, 90, 0.55, 0.95);
  const LOW_GLOW = alphaSteps(255, 59, 59, 0.18, 0.4);
  const TALENT_EDGE = alphaSteps(255, 210, 63, 0.2, 1);
  const icon = (ctx, id, x, y, size, color, frame) => G.icons && G.icons.has(id) && G.icons.draw(ctx, id, x, y, size, color, 1, frame);
  function sep(ctx, x, y, h) {
    ctx.fillStyle = 'rgba(168, 116, 255, 0.35)';
    ctx.fillRect(x, y, 1.5, h);
  }
  function drawBag(ctx, x, y) {
    ctx.fillStyle = '#d9c2ff';
    rr(ctx, x - 7, y - 5, 14, 12, 3);
    ctx.fill();
    ctx.fillRect(x - 3, y - 8, 6, 3);
  }

  // ---------- Texte: nur neu bauen, wenn sich die Werte ändern (keine Strings je Bild) ----------
  const cache = () => ({ a: NaN, b: NaN, s: '', w: 0 });
  function memo(c, a, b, make) {
    if (c.a !== a || c.b !== b) {
      c.a = a;
      c.b = b;
      c.s = make(a, b);
      c.w = 0;
    }
    return c.s;
  }
  const de = (n) => n.toLocaleString('de-DE');
  const T = {
    level: cache(), prestige: cache(), xp: cache(), gold: cache(), hp: cache(), mana: cache(), inv: cache(), poison: cache(), slow: cache(),
    talent: cache(), cd: [cache(), cache(), cache(), cache(), cache(), cache()], cost: [cache(), cache(), cache(), cache(), cache(), cache()],
    life: [cache(), cache(), cache(), cache(), cache(), cache()], // Lebenspreis (Paladin, dunkler Weg)
    quest: [cache(), cache(), cache(), cache()], questSmall: cache(),
  };
  const mkQuestSmall = (count) => G.t('hud.questsSmall', { count });
  const mkLevel = (lvl) => G.t('hud.level', { level: lvl });
  const mkPrestige = (p) => G.t('hud.prestige', { level: p });
  const mkPrestigeLevel = (p, lvl) => G.t('hud.prestigeLevel', { prestige: p, level: lvl });
  const mkXp = (xp, need) => G.t('hud.xp', { xp: de(xp), need: de(need) });
  const mkGold = (amount) => G.t('hud.glueglue', {
    amount: amount < 1e12 ? de(amount) : amount.toLocaleString('de-DE', { notation: 'compact', maximumFractionDigits: 2 }),
  });
  const mkValue = (v, max) => G.t('hud.value', { value: de(v), max: de(max) });
  const mkInv = (count, full) =>
    full ? G.t('hud.inventoryFull', { count, capacity: G.itemData.capacity }) : G.t('hud.inventory', { count, capacity: G.itemData.capacity });
  const mkPoison = (s) => G.t('hud.poisoned', { seconds: s });
  const mkSlow = (s) => G.t('hud.slowed', { seconds: s });
  const mkTalent = (count) => G.t('hud.talentPoints', { count, key: G.controlText.hint('menuSkills') });
  const mkSeconds = (tenths) => G.t('hud.seconds', { seconds: tenths >= 100 ? String(Math.ceil(tenths / 10)) : (tenths / 10).toFixed(1).replace('.', ',') });
  const mkCost = (n) => String(n);
  const mkLife = (pct) => G.t('hud.lifeCost', { value: pct });
  const mkQuest = (p, t) => (t < 0 ? G.t('hud.questMinutes', { progress: p, target: -t }) : `${de(p)} / ${de(t)}`);

  // ---------- Lage aller Felder ----------
  // In HUD-Einheiten (Bildschirm geteilt durch L.s). m = Abstand zum Rand (Einstellung in CSS-Pixeln, hier umgerechnet).
  const SLOT = 56, GAP = 12, ULT = 66;          // Fähigkeitenplätze
  const EQ = 30, EQ_GAP = 5;                     // Ausrüstung unten links
  const PANEL_W = 318;                           // Feld Klasse/Leben/Mana
  const BAR_H = 18;                              // Lebens-/Manabalken (aus dem Augenwinkel erkennbar): Füllung = Höhe − 4
  const BAR_FILL_PX = 14;                        // Füllung auch bei kleiner Anzeige mindestens so viele Bildpunkte (bis 22 Einheiten)
  const barH = (s) => Math.min(22, Math.max(BAR_H, Math.ceil(BAR_FILL_PX / s) + 4));
  const UP = 20 + 70;                            // über der Leiste: Tastenreiter, Geistenergie, Talentpunkte, Talent-Stapel
  const SUPPLY = 44;                             // Turm-Vorräte
  const QUEST_SMALL = { w: 140, h: 28 };         // Quests „Klein“: Schild mit Zahl (Einstellung questHud)
  const L = {
    s: 1, m: 12, W: 0, H: 0, stack: false, ok: true, // ok: false nur, wenn selbst der kleinste Versuch nicht ohne Überdeckung passt
    tl: { x: 0, y: 0, w: 0, h: 0, tier: 0 },      // tier 2: eine Zeile, 1: zwei Zeilen, 0: schmal
    left: { x: 0, w: 0, py: 0, ph: 0, ey: 0, sy: 0, bh: BAR_H },
    bar: { x0: 0, y0: 0, total: 0, right: 0, top: 0, plaque: 0, stackTop: 0 },
    sup: { x: 0, y: 0 },
    wave: { cx: 0, y: 0, w: 0, h: 0, below: false },
    quest: { on: false, x: 0, y: 0, w: 280, small: false, tx: 0, ty: 0, tw: 0, th: 0 }, // t*: Klickfläche Pfeil bzw. Schild (HUD-Einheiten)
  };
  const SIG = new Float64Array(16).fill(NaN);
  let changed = false;
  function put(i, v) {
    if (SIG[i] !== v) {
      SIG[i] = v;
      changed = true;
    }
  }
  const R = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]; // TL, WAVE, BTN, LEFT, BAR, QUEST, MITTE
  function setR(r, x0, y0, x1, y1) {
    r[0] = x0;
    r[1] = y0;
    r[2] = x1;
    r[3] = y1;
  }
  const hit = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  const inside = (r, W, H) => r[0] >= -0.5 && r[1] >= -0.5 && r[2] <= W + 0.5 && r[3] <= H + 0.5;

  // Ein Versuch mit Maßstab s; stack = Fähigkeiten unter dem Feld links (schmale Bildschirme). false = etwas überdeckt sich
  function place(s, stack, vw, vh, o) {
    const W = vw / s;
    const H = vh / s;
    const m = Math.min(o.margin, 0.08 * Math.min(vw, vh)) / s; // Rand höchstens 8 % der kürzeren Seite (wie die Knöpfe im CSS: 8vmin)
    const btn = Number.isFinite(o.btnLeft) && o.btnBottom > 0;
    const bl = btn ? o.btnLeft / s : W;
    const bb = btn ? o.btnBottom / s : 0;
    // oben links (Breite: Platz für die längsten Texte)
    const tier = W >= 1500 ? 2 : W >= 1000 ? 1 : 0;
    const tlw = tier === 2 ? 640 : tier === 1 ? 400 : 232;
    const tlh = tier === 2 ? 36 : tier === 1 ? 68 : 58;
    setR(R[0], m, m, m + tlw, m + tlh);
    setR(R[2], bl, 0, W, bb);
    // unten links und Fähigkeiten
    const lbh = barH(s);
    const ph = o.mana ? 64 + 2 * lbh : 44 + lbh; // Zeile: Text, darunter Balken; Abstand der Zeilen lbh + 24
    const lw = Math.max(PANEL_W, 7 * (EQ + EQ_GAP) - EQ_GAP + 4 + o.chipW);
    const lh = ph + 10 + EQ + 8 + 26;
    const bt = o.slots * SLOT + (o.slots - 1) * GAP + (o.ult ? GAP + 6 + ULT : 0);
    const sw = o.tower ? 18 + SUPPLY * 2 + 6 : 0;
    const bh = UP + SLOT + 18;
    let x0;
    let leftBottom;
    if (!stack) {
      x0 = Math.max((W - bt) / 2, m + lw + 14);
      leftBottom = H - m;
    } else {
      x0 = Math.max(m, (W - bt - sw) / 2);
      leftBottom = H - m - bh - 8;
    }
    setR(R[3], m, leftBottom - lh, m + lw, leftBottom);
    setR(R[4], x0, H - m - bh, x0 + bt + sw, H - m);
    // oben Mitte: Welt/Welle bzw. Boss zwischen dem Feld oben links und den Knöpfen, sonst darunter
    const boss = o.boss;
    const wh = boss ? (o.guard ? 118 : 92) : 104;
    const need = boss ? 300 : 340;
    let y = m;
    let l = R[0][2] + 12;
    let r = Math.min(W - m, bl - 12);
    let below = false;
    if (r - l < need) {
      below = true;
      y = R[0][3] + 8;
      l = m;
      r = bb > y ? Math.min(W - m, bl - 12) : W - m;
    }
    if (r - l < 220) return false;
    let ww = Math.min(boss === 2 ? 640 : boss === 1 ? 440 : need, r - l);
    let cx = Math.min(Math.max(W / 2, l + ww / 2), r - ww / 2);
    // Bildmitte vor voller Breite: lieber etwas schmaler als zur Seite gerückt (1920×1080 mit Boss: sonst 24 Einheiten zu weit rechts)
    const half = Math.min(W / 2 - l, r - W / 2);
    if (cx !== W / 2 && 2 * half >= need) {
      ww = Math.min(ww, 2 * half);
      cx = W / 2;
    }
    setR(R[1], cx - ww / 2, y, cx + ww / 2, y + wh);
    // nichts überdeckt sich, alles im Bild, zwischen oben und unten mindestens 24 Einheiten Spielfeld
    if (!inside(R[0], W, H) || !inside(R[1], W, H) || !inside(R[3], W, H) || !inside(R[4], W, H)) return false;
    if (hit(R[0], R[2]) || hit(R[1], R[2]) || hit(R[0], R[1]) || hit(R[3], R[4]) || hit(R[3], R[2]) || hit(R[4], R[2])) return false;
    // Bildmitte = eigene Figur mit Namen (Kamera folgt ihr): bleibt frei, in CSS-Pixeln wie gezeichnet
    setR(R[6], W / 2 - 60 / s, H / 2 - 75 / s, W / 2 + 60 / s, H / 2 + 55 / s);
    if (hit(R[6], R[0]) || hit(R[6], R[1]) || hit(R[6], R[3]) || hit(R[6], R[4])) return false;
    const top = Math.max(R[0][3], R[1][3]) + 24;
    if (top > R[3][1] || top > R[4][1]) return false;
    // Quests (nur große Bildschirme): unter den Knöpfen bzw. unter dem Bossblock; passt es nicht, entfallen sie.
    // Lage und „passt“ immer nach dem vollen Fenster – „Klein“ sitzt rechtsbündig an derselben Stelle (Umschalten verschiebt nichts)
    let qon = false;
    let qx = 0;
    let qy = 0;
    if (o.quests > 0) {
      const qh = 24 + Math.min(4, o.quests) * 36;
      qx = W - m - 280;
      qy = Math.max(bb, m) + 8;
      setR(R[5], qx, qy, W - m, qy + qh);
      if (hit(R[5], R[1])) {
        qy = R[1][3] + 8;
        setR(R[5], qx, qy, W - m, qy + qh);
      }
      qon = inside(R[5], W, H) && !hit(R[5], R[0]) && !hit(R[5], R[1]) && !hit(R[5], R[3]) && !hit(R[5], R[4]) && !hit(R[5], R[2]) && !hit(R[5], R[6]);
    }
    // übernehmen
    L.s = s; L.m = m; L.W = W; L.H = H; L.stack = stack;
    L.tl.x = m; L.tl.y = m; L.tl.w = tlw; L.tl.h = tlh; L.tl.tier = tier;
    L.left.x = m; L.left.w = lw; L.left.ph = ph; L.left.bh = lbh; L.left.py = leftBottom - ph; L.left.ey = L.left.py - 10 - EQ; L.left.sy = L.left.ey - 8 - 26;
    L.bar.x0 = x0; L.bar.total = bt; L.bar.right = x0 + bt; L.bar.y0 = H - m - 18 - SLOT; L.bar.top = L.bar.y0 - 20;
    L.sup.x = x0 + bt + 18; L.sup.y = L.bar.y0 + SLOT - SUPPLY;
    L.wave.cx = cx; L.wave.y = y; L.wave.w = ww; L.wave.h = wh; L.wave.below = below;
    const small = !!o.questSmall;
    L.quest.on = qon; L.quest.small = small; L.quest.w = small ? QUEST_SMALL.w : 280; L.quest.x = small ? W - m - QUEST_SMALL.w : qx; L.quest.y = qy;
    L.quest.tx = small ? L.quest.x : W - m - 44; L.quest.ty = qy; L.quest.tw = small ? QUEST_SMALL.w : 44; L.quest.th = small ? QUEST_SMALL.h : 28; // Pfeil: Fläche größer als gezeichnet (Touch, 80 %)
    return true;
  }

  // Maßstab der Anzeige für dieses Bild (main.js setzt damit die Transformation). o: Einstellungen und Inhalt (main.js, wiederverwendet)
  function hudFit(vw, vh, o) {
    changed = false;
    put(0, vw); put(1, vh); put(2, o.scale); put(3, o.margin); put(4, o.mana ? 1 : 0); put(5, o.slots); put(6, o.ult ? 1 : 0);
    put(7, o.tower ? 1 : 0); put(8, o.quests); put(9, o.boss); put(10, o.guard ? 1 : 0); put(11, o.btnLeft); put(12, o.btnBottom); put(13, o.chipW); put(14, o.questSmall ? 1 : 0);
    if (!changed) return L.s;
    const base = vw < 640 ? Math.max(0.62, vw / 640) : 1; // Handy hochkant wie bisher verkleinert
    let s = base * o.scale;
    for (let i = 0; i < 40; i++, s *= 0.96) {
      if (place(s, false, vw, vh, o) || place(s, true, vw, vh, o)) {
        L.ok = true;
        return L.s;
      }
    }
    L.ok = place(s, true, vw, vh, o); // winzige Fenster: kleinster Versuch
    return L.s;
  }

  // Breite des Inventar-Schilds (für die Lage), nur bei anderem Text neu gemessen
  const measureCtx = document.createElement('canvas').getContext('2d');
  function chipWidth(inventory) {
    const s = memo(T.inv, inventory.count, inventory.isFull() ? 1 : 0, mkInv);
    if (!T.inv.w) {
      measureCtx.font = onPad() ? F.b15 : F.b13;
      T.inv.w = Math.ceil(measureCtx.measureText(s).width) + 38;
    }
    return T.inv.w;
  }

  // ---------- oben links: Prestige · Stufe · XP · Glüglü ----------
  function renderProgress(ctx, prog, prestige) {
    const { x, y, tier } = L.tl;
    const level = memo(T.level, prog.level, 0, mkLevel);
    const gText = memo(T.gold, prog.glueglue, 0, mkGold);
    const need = prog.xpToNext();
    if (tier === 0) { // schmal: Prestige · Stufe, Glüglü, XP als dünner Balken ohne Zahl
      const l1 = prestige > 0 ? memo(T.prestige, prestige, prog.level, mkPrestigeLevel) : level;
      const w = Math.max(textW(ctx, F.b14, l1), textW(ctx, F.b14, gText)) + 44;
      panel(ctx, x, y, w, 58, 10);
      icon(ctx, 'bd-elite', x + 16, y + 15, 18, '#e8b23e');
      txt(ctx, l1, x + 30, y + 15, F.b14, '#ffd25a');
      icon(ctx, 'bd-glueglue', x + 16, y + 35, 18, '#ffd25a');
      txt(ctx, gText, x + 30, y + 35, F.b14, '#ffd25a');
      bar(ctx, x + 8, y + 47, w - 16, 7, prog.xp / need, '#9b6bff');
      return;
    }
    const xpText = memo(T.xp, prog.xp, need, mkXp);
    const pre = prestige > 0 ? memo(T.prestige, prestige, -1, mkPrestige) : '';
    const wPre = pre ? textW(ctx, F.b15, pre) + 34 : 0;
    const wLvl = textW(ctx, F.b15, level) + 22;
    const wXp = 170;
    const wG = textW(ctx, F.b15, gText) + 40;
    const h = 36;
    const w1 = wPre + wLvl + wXp + 16;
    const two = tier === 1;
    const w = two ? Math.max(w1, wG + 16) : w1 + wG;
    panel(ctx, x, y, w, two ? h * 2 - 4 : h, 10);
    let cx = x + 10;
    if (pre) {
      icon(ctx, 'bd-elite', cx + 9, y + h / 2, 22, '#e8b23e');
      txt(ctx, pre, cx + 22, y + h / 2, F.b15, '#ffd25a');
      cx += wPre;
      sep(ctx, cx - 8, y + 8, h - 16);
    }
    txt(ctx, level, cx, y + h / 2, F.b15, '#f3efff');
    cx += wLvl;
    sep(ctx, cx - 10, y + 8, h - 16);
    txt(ctx, xpText, cx + wXp / 2 - 6, y + 12, F.b12, '#e4d4ff', 'center');
    bar(ctx, cx - 4, y + 21, wXp - 4, 9, prog.xp / need, '#9b6bff');
    cx += wXp;
    const gy = two ? y + h + h / 2 - 6 : y + h / 2;
    if (two) cx = x + 10;
    else sep(ctx, cx - 6, y + 8, h - 16);
    icon(ctx, 'bd-glueglue', cx + 10, gy, 22, '#ffd25a');
    txt(ctx, gText, cx + 24, gy, F.b15, '#ffd25a');
  }

  // ---------- unten links: Klasse, Leben, Mana, Angriffsbereitschaft, Zustände ----------
  function renderHud(ctx, player, viewW, viewH, progression, prestigeLevel) {
    const def = player.classDef;
    if (!def) return;
    if (progression) renderProgress(ctx, progression, prestigeLevel || 0);
    const px = L.left.x;
    const py = L.left.py;
    const ph = L.left.ph;
    const pw = PANEL_W;
    const low = player.hp / player.maxHp <= 0.3;
    const pulse = low ? 0.5 + 0.5 * Math.sin(performance.now() / 160) : 0;
    panel(ctx, px, py, pw, ph, 12, low ? step(LOW_EDGE, pulse) : null);
    if (low) { // wenig Leben: rotes Leuchten um das Feld (Strich statt Schatten – billig)
      rr(ctx, px - 3, py - 3, pw + 6, ph + 6, 14);
      ctx.lineWidth = 4;
      ctx.strokeStyle = step(LOW_GLOW, pulse);
      ctx.stroke();
    }
    const cid = classIds(def.id);
    icon(ctx, cid.basic, px + 36, py + ph / 2 - 9, 40, def.colors.accent, cid.frame);
    txt(ctx, def.name, px + 36, py + ph - 12, F.b12, def.colors.trim, 'center');
    sep(ctx, px + 72, py + 10, ph - 20);
    const bx = px + 84;
    const bw = pw - 96;
    let y = py + 10;
    icon(ctx, 'bd-hp', bx + 8, y + 8, 18, '#ff5a5a');
    txt(ctx, G.t('hud.life'), bx + 22, y + 8, F.b13, '#f3efff');
    txt(ctx, memo(T.hp, Math.ceil(player.hp), player.maxHp, mkValue), bx + bw, y + 8, F.b13, low ? '#ff8a7a' : '#f3efff', 'right');
    const bh = L.left.bh;
    bar(ctx, bx, y + 18, bw, bh, player.hp / player.maxHp, low ? '#ff2e2e' : '#e0443e');
    y += bh + 24;
    if (player.maxMana > 0 && def.faith) { // Paladin: Glaube (eigener Name, Farbe, Symbol); im Zorn läuft die Leiste als Zorn-Zeit
      const wrath = player.faith && player.faith.wrath > 0;
      icon(ctx, 'bd-faith', bx + 8, y + 8, 18, def.faith.color);
      txt(ctx, wrath ? G.t('paladin.wrath') : G.t('paladin.faith'), bx + 22, y + 8, F.b13, wrath ? '#fff6dc' : '#f3efff');
      txt(ctx, memo(T.mana, Math.floor(player.mana), player.maxMana, mkValue), bx + bw, y + 8, F.b13, '#f3efff', 'right');
      bar(ctx, bx, y + 18, bw, bh, player.mana / player.maxMana, wrath ? '#fff6dc' : player.mana >= player.maxMana ? '#cfe6ff' : def.faith.color);
    } else if (player.maxMana > 0) {
      icon(ctx, 'bd-mana', bx + 8, y + 8, 18, '#3f8cff');
      txt(ctx, G.t('hud.manaName'), bx + 22, y + 8, F.b13, '#f3efff');
      txt(ctx, memo(T.mana, Math.floor(player.mana), player.maxMana, mkValue), bx + bw, y + 8, F.b13, '#f3efff', 'right');
      bar(ctx, bx, y + 18, bw, bh, player.mana / player.maxMana, '#3d7be0');
    }
    // Angriffsbereitschaft: dünne Linie am unteren Rand des Feldes
    const ready = 1 - Math.max(0, player.attackCooldown) / def.attack.cooldown;
    ctx.fillStyle = ready >= 1 ? 'rgba(243, 239, 255, 0.85)' : 'rgba(143, 138, 176, 0.85)';
    ctx.fillRect(px + 14, py + ph - 4, (pw - 28) * Math.min(1, ready), 2);
    // Zustände über der Ausrüstung
    let sx = px;
    const sy = L.left.sy;
    if (player.poisonTime > 0) sx = chip(ctx, sx, sy, 'bd-poison', '#8fe04a', memo(T.poison, Math.ceil(player.poisonTime), 0, mkPoison), 'rgba(125, 220, 58, 0.7)');
    if (player.slowTime > 0) chip(ctx, sx, sy, 'bd-frost', '#8fd0ff', memo(T.slow, Math.ceil(player.slowTime), 0, mkSlow), 'rgba(111, 195, 255, 0.7)');
  }
  function chip(ctx, x, y, id, color, label, edge) {
    const w = textW(ctx, F.b13, label) + 36;
    panel(ctx, x, y, w, 26, 13, edge);
    icon(ctx, id, x + 14, y + 13, 18, color);
    txt(ctx, label, x + 26, y + 13, F.b13, color);
    return x + w + 6;
  }

  // ---------- Ausrüstung (7 Plätze) und Inventar über dem Feld unten links ----------
  function renderEquipmentBar(ctx, viewW, viewH, player, inventory) {
    if (!player.classDef) return;
    const d = G.itemData;
    const ey = L.left.ey;
    const px = L.left.x;
    for (let i = 0; i < d.slotOrder.length; i++) {
      const slot = d.slotOrder[i];
      const item = inventory.equippedItem(slot);
      const x = px + i * (EQ + EQ_GAP);
      if (item) G.icons.drawItem(ctx, item, x + EQ / 2, ey + EQ / 2, EQ, true);
      else { // leerer Platz: dunkle Fläche + Silhouette
        rr(ctx, x, ey, EQ, EQ, 6);
        ctx.fillStyle = PANEL;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(87, 80, 138, 0.8)';
        ctx.stroke();
        G.icons.draw(ctx, d.slots[slot].symbol, x + EQ / 2, ey + EQ / 2, EQ, null, null, 'slot');
      }
    }
    const full = inventory.isFull();
    const label = memo(T.inv, inventory.count, full ? 1 : 0, mkInv);
    const iw = chipWidth(inventory);
    const ix = px + d.slotOrder.length * (EQ + EQ_GAP) + 4;
    panel(ctx, ix, ey + 2, iw, EQ - 4, 8, full ? 'rgba(255, 123, 114, 0.8)' : null);
    drawBag(ctx, ix + 14, ey + EQ / 2);
    txt(ctx, label, ix + 26, ey + EQ / 2, onPad() ? F.b15 : F.b13, full ? '#ff7b72' : '#f3efff');
  }

  // ---------- Fähigkeitenleiste ----------
  // „5/9“ und „−4“ für die Schweife der Geistfüchsin, Vorrats- und Sekundenzahlen: einmal erzeugt
  const TAIL_LABELS = [];
  for (let i = 0; i <= 9; i++) TAIL_LABELS.push(i + '/9');
  const SPEND_LABELS = [];
  for (let i = 0; i <= 9; i++) SPEND_LABELS.push('−' + i);
  const COUNT_LABELS = [];
  for (let i = 0; i <= 99; i++) COUNT_LABELS.push('×' + i);
  const DIGITS = [];
  for (let i = 0; i <= 99; i++) DIGITS.push(String(i));
  const SECONDS = [];
  for (let i = 0; i <= 120; i++) SECONDS.push(i + ' s');

  // zu wenig Mana: durchgestrichener Tropfen
  function noManaMark(ctx, x, y, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -s);
    ctx.bezierCurveTo(s * 0.5, -s * 0.4, s * 0.75, 0, s * 0.75, s * 0.3);
    ctx.bezierCurveTo(s * 0.75, s * 0.8, s * 0.4, s, 0, s);
    ctx.bezierCurveTo(-s * 0.4, s, -s * 0.75, s * 0.8, -s * 0.75, s * 0.3);
    ctx.bezierCurveTo(-s * 0.75, 0, -s * 0.5, -s * 0.4, 0, -s);
    ctx.closePath();
    ctx.fillStyle = '#2f6fe0';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#08102a';
    ctx.stroke();
    strikeMark(ctx, s);
    ctx.restore();
  }
  // roter Strich über einem Zeichen (Mittelpunkt im Ursprung)
  function strikeMark(ctx, s) {
    ctx.lineCap = 'round';
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#08102a';
    ctx.beginPath();
    ctx.moveTo(-s, s);
    ctx.lineTo(s, -s);
    ctx.stroke();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#ff4d4d';
    ctx.stroke();
  }
  // zu wenig Glaube (Paladin, 0.9 P4): durchgestrichenes Glaubenszeichen statt des Tropfens
  function noFaithMark(ctx, x, y, s, color) {
    icon(ctx, 'bd-faith', x, y, s * 2.1, color);
    ctx.save();
    ctx.translate(x, y);
    strikeMark(ctx, s);
    ctx.restore();
  }

  function renderAbilityBar(ctx, viewW, viewH, player, skillTree, abilities, pulseTime) {
    if (!player.classDef || !skillTree.classId) return;
    const normal = skillTree.slots.length;
    const ultimate = skillTree.ultimate(); // eigener Platz rechts, nur wenn gewählt
    const count = ultimate ? normal + 1 : normal;
    const x0 = L.bar.x0;
    const y0 = L.bar.y0;
    const data = G.abilityData.byId;
    const pad = onPad();
    for (let i = 0; i < count; i++) {
      const isU = i === normal;
      const id = isU ? ultimate : skillTree.slots[i];
      const s = isU ? ULT : SLOT;
      const x = x0 + i * (SLOT + GAP) + (isU ? 6 : 0);
      const y = isU ? y0 - (ULT - SLOT) / 2 - 4 : y0;
      const def = id && data[id];
      // Taste als Reiter oben (Touch: leer, dort liegen eigene Knöpfe)
      const keys = G.controlText.slotLabel(i);
      if (keys) {
        const font = keyFont();
        const kw = Math.max(40, textW(ctx, font, keys) + 14);
        panel(ctx, x + s / 2 - kw / 2, y - 18, kw, 20, 6, isU ? 'rgba(255, 210, 63, 0.75)' : null);
        txt(ctx, keys, x + s / 2, y - 8, font, isU ? '#ffe680' : '#f3efff', 'center');
      }
      rr(ctx, x, y, s, s, 10);
      ctx.fillStyle = 'rgba(12, 10, 32, 0.78)';
      ctx.fill();
      if (!def) {
        rr(ctx, x + 1, y + 1, s - 2, s - 2, 9);
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#3b3466';
        ctx.stroke();
        txt(ctx, '–', x + s / 2, y + s / 2, F.b18, '#57508a', 'center');
        continue;
      }
      const st = skillTree.getAbilityStats(id);
      const cd = abilities.cooldownFor(id);
      const cost = st.manaCost * player.getManaCostMultiplier();
      const noMana = cost > player.mana;
      const tailLock = st.tailMin > 0 && (!abilities.tails || abilities.tails.count < st.tailMin);
      if (isU) { // goldener Rahmen; bereit: hell mit Lichtsaum
        const ready = cd <= 0 && !tailLock && !noMana;
        if (ready) {
          rr(ctx, x - 5, y - 5, s + 10, s + 10, 14);
          ctx.lineWidth = 4;
          ctx.strokeStyle = 'rgba(255, 210, 63, 0.3)';
          ctx.stroke();
        }
        rr(ctx, x - 2, y - 2, s + 4, s + 4, 12);
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = ready ? '#ffd23f' : 'rgba(255, 210, 63, 0.45)';
        ctx.stroke();
      }
      rr(ctx, x + 1, y + 1, s - 2, s - 2, 9);
      ctx.lineWidth = 2;
      ctx.strokeStyle = def.color;
      ctx.stroke();
      // Gezeichnetes Symbol (gecacht, js/ui/icons.js); Emoji nur, falls keins da ist
      const art = G.icons && G.icons.ability(id);
      if (cd > 0 || noMana || tailLock) ctx.globalAlpha = 0.42;
      if (!art || !G.icons.draw(ctx, art, x + s / 2, y + s / 2, s - 10, def.color)) {
        ctx.font = F.emoji;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffffff';
        ctx.fillText(def.icon, x + s / 2, y + s / 2);
      }
      ctx.globalAlpha = 1;
      if (cd > 0) { // Abklingzeit: dunkler Sektor, Ring, Sekunden
        const frac = Math.min(1, cd / abilities.maxCooldownFor(id));
        ctx.save();
        rr(ctx, x + 2, y + 2, s - 4, s - 4, 8);
        ctx.clip();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.beginPath();
        ctx.moveTo(x + s / 2, y + s / 2);
        ctx.arc(x + s / 2, y + s / 2, s, -Math.PI / 2, -Math.PI / 2 + frac * TAU);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(143, 200, 255, 0.9)';
        ctx.beginPath();
        ctx.arc(x + s / 2, y + s / 2, s * 0.36, -Math.PI / 2 + frac * TAU, Math.PI * 1.5);
        ctx.stroke();
        txt(ctx, memo(T.cd[i], Math.ceil(cd * 10), 0, mkSeconds), x + s / 2, y + s / 2 + 1, F.b16, '#ffffff', 'center', 'middle', 4);
      } else if (noMana) {
        if (player.classDef.faith) noFaithMark(ctx, x + s / 2, y + s / 2, s * 0.24, player.classDef.faith.color);
        else noManaMark(ctx, x + s / 2, y + s / 2, s * 0.24);
      }
      else if (tailLock) { // Pflicht-Schweife fehlen (Erwachen): türkis abgedunkelt
        rr(ctx, x + 2, y + 2, s - 4, s - 4, 8);
        ctx.fillStyle = 'rgba(8, 40, 48, 0.6)';
        ctx.fill();
      }
      // Manakosten unter dem Feld
      if (st.manaCost > 0) {
        const c = memo(T.cost[i], Math.round(cost), 0, mkCost);
        const cw = textW(ctx, F.b13, c);
        const cx = x + s / 2 + 7;
        if (player.classDef && player.classDef.faith) icon(ctx, 'bd-faith', cx - cw / 2 - 9, y + s + 11, 14, player.classDef.faith.color);
        else icon(ctx, 'bd-mana', cx - cw / 2 - 9, y + s + 11, 14, '#3f8cff');
        txt(ctx, c, cx, y + s + 11, F.b13, noMana ? '#ff6b6b' : '#8fc8ff', 'center');
      } else if (st.hpCost > 0) { // Lebenspreis (dunkler Weg): Herz + Anteil des aktuellen Lebens
        const c = memo(T.life[i], Math.round(Math.min(0.9, st.hpCost) * 100), 0, mkLife);
        const cw = textW(ctx, F.b13, c);
        const cx = x + s / 2 + 7;
        icon(ctx, 'bd-hp', cx - cw / 2 - 9, y + s + 11, 14, '#ff5a5a');
        txt(ctx, c, cx, y + s + 11, F.b13, '#ffb8ae', 'center');
      }
      // Schweife (Geistfüchsin): „−n“ bzw. fehlende „n/9“ links oben
      if (st.tailMax > 0 && abilities.tails && abilities.tails.data()) {
        const have = abilities.tails.count;
        const locked = st.tailMin > have;
        txt(ctx, locked ? TAIL_LABELS[Math.min(9, have)] : SPEND_LABELS[Math.min(9, abilities.tailSpendFor(st))], x + 5, y + 5, F.b12, locked ? '#8fb8c0' : '#5fe3f0', 'left', 'top');
      }
      // Aufladungen (Talente): Anzahl links oben
      if (st.charges > 1) txt(ctx, DIGITS[Math.min(99, abilities.chargesFor(id))], x + 5, y + 5, F.b13, '#ffd23f', 'left', 'top');
      // Umschalt-Fähigkeit eingeschaltet: weißer Rahmen mit Lichtsaum
      if (abilities.isToggled && abilities.isToggled(id)) {
        rr(ctx, x - 4, y - 4, s + 8, s + 8, 13);
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.stroke();
        rr(ctx, x - 2, y - 2, s + 4, s + 4, 12);
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();
      }
    }
    // Geistfüchsin: Geistenergie bis zum nächsten Schweif über den Reitern
    const tails = abilities.tails && abilities.tails.count > 0 ? abilities.tails : null;
    const total = L.bar.total;
    let top = L.bar.top - 4;
    if (tails) {
      const d = tails.data();
      const full = tails.count >= d.max;
      bar(ctx, x0, top - 10, total - 40, 7, tails.fraction(), full ? '#e2b84a' : '#5fe3f0');
      txt(ctx, TAIL_LABELS[tails.count] || '', x0 + total, top - 6, F.b12, full ? '#e2b84a' : '#dffbff', 'right');
      top -= 14;
    }
    // freie Talentpunkte (nur wenn die Klasse Talentbäume hat): Schild, nur der Rand pulst (0,8 Hz)
    const points = player.talents && player.talents.trees().length ? player.talents.availablePoints() : 0;
    L.bar.plaque = 0;
    if (points > 0) {
      const t = memo(T.talent, points, pad ? 1 : 0, mkTalent);
      const font = pad ? F.b18 : F.b14;
      const w = textW(ctx, font, t) + 28;
      const h = pad ? 28 : 24;
      const tx = Math.min(x0 + total / 2, L.W - L.m - w / 2);
      panel(ctx, tx - w / 2, top - h - 6, w, h, h / 2, step(TALENT_EDGE, 0.5 + 0.5 * Math.sin(pulseTime * 5)));
      txt(ctx, t, tx, top - 6 - h / 2, font, '#ffe680', 'center');
      L.bar.plaque = h + 6;
    }
    L.bar.stackTop = top - L.bar.plaque; // darüber liegen die Talent-Stapel
  }

  // ---------- Turm-Vorräte (T6 Teil 2): Heiltrank und Kampf-Buffs rechts neben der Fähigkeitsleiste, nur in einer Turm-Ebene ----------
  // info: TowerConsumables.hudInfo() (wiederverwendetes Objekt)
  // Symbol eines Vorrats: gezeichnet (G.icons, gebacken), ohne Symbol-Daten das alte Emoji (0.7 M4)
  function supplyIcon(ctx, art, glyph, cx, cy, size, color) {
    if (art && G.icons && G.icons.has(art) && G.icons.draw(ctx, art, cx, cy, size, color)) return;
    ctx.font = Math.round(size * 0.8) + 'px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(glyph, cx, cy);
  }
  const BUFF_ART = 'sup-buff';
  const badgeColor = (art) => (G.symbolData && art && art.startsWith('bd-') && G.symbolData.badgeColors[art.slice(3)]) || '#ffffff'; // nur Talent-Abzeichen bd-<Wirkung>

  function supplySlot(ctx, x, y, size, glyph, color, count, dim, keyLabel, art) {
    rr(ctx, x, y, size, size, 9);
    ctx.fillStyle = 'rgba(12, 10, 32, 0.78)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = dim ? '#3b3466' : color;
    ctx.stroke();
    ctx.globalAlpha = dim ? 0.4 : 1;
    supplyIcon(ctx, art, glyph, x + size / 2, y + size / 2, Math.round(size * 0.68), color);
    ctx.globalAlpha = 1;
    txt(ctx, COUNT_LABELS[Math.min(99, count)], x + size - 3, y + size - 2, F.b13, count > 0 ? '#f3efff' : '#ff7b72', 'right', 'bottom');
    if (keyLabel) { // Taste als Reiter oben wie bei der Fähigkeitsleiste
      const font = keyFont();
      const kw = Math.max(34, textW(ctx, font, keyLabel) + 12);
      panel(ctx, x + size / 2 - kw / 2, y - 18, kw, 20, 6);
      txt(ctx, keyLabel, x + size / 2, y - 8, font, '#f3efff', 'center');
    }
  }

  function renderTowerSupplies(ctx, viewW, viewH, info) {
    const size = SUPPLY;
    const gap = 6;
    const x = L.sup.x;
    const y = L.sup.y;
    const left = info.potionMax - info.potionUsed;
    supplySlot(ctx, x, y, size, '🧪', '#ff6b8a', info.potionStock, info.potionStock <= 0 || left <= 0, G.controlText.label('towerPotion'), G.towerData && G.towerData.shop.potion.art);
    if (info.potionCd > 0) { // Abklingzeit als Kreissektor
      const frac = Math.min(1, info.potionCd / info.potionCdMax);
      ctx.save();
      rr(ctx, x + 2, y + 2, size - 4, size - 4, 7);
      ctx.clip();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.beginPath();
      ctx.moveTo(x + size / 2, y + size / 2);
      ctx.arc(x + size / 2, y + size / 2, size * 0.72, -Math.PI / 2, -Math.PI / 2 + frac * TAU);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      txt(ctx, SECONDS[Math.min(120, Math.ceil(info.potionCd))], x + size / 2, y + size / 2 - 4, F.b16, '#ffffff', 'center');
      txt(ctx, COUNT_LABELS[Math.min(99, info.potionStock)], x + size - 3, y + size - 2, F.b13, '#f3efff', 'right', 'bottom');
    }
    // Lauf-Grenze als kleine Punkte unter dem Trank
    for (let i = 0; i < info.potionMax; i++) {
      ctx.fillStyle = i < left ? '#ff6b8a' : '#3b3466';
      ctx.fillRect(x + 6 + i * 12, y + size + 4, 8, 4);
    }
    // Kampf-Buffs: ein Knopf wirkt alle vorrätigen; laufende Buffs als Symbole mit Restbalken darüber
    supplySlot(ctx, x + size + gap, y, size, '✨', '#a874ff', info.buffStock, info.buffStock <= 0, G.controlText.label('towerBuff'), BUFF_ART);
    const act = info.active;
    for (let i = 0; i < act.length; i++) {
      const b = act[i];
      const ax = Math.min(x, L.W - L.m - act.length * 30) + i * 30;
      const ay = y - 22 - 32;
      rr(ctx, ax, ay, 28, 28, 6);
      ctx.fillStyle = 'rgba(12, 10, 32, 0.8)';
      ctx.fill();
      supplyIcon(ctx, b.art, b.icon, ax + 14, ay + 13, 24, badgeColor(b.art));
      ctx.fillStyle = '#a874ff';
      ctx.fillRect(ax, ay + 26, 28 * Math.max(0, b.remaining / b.duration), 2);
    }
  }

  // ---------- Name, Titel und Klassen-Abzeichen über der Spielfigur (Weltkoordinaten) ----------
  // frame: Farbe des Namensrahmens aus Quillons Kammer (T6 Teil 2) oder null. classDef: Abzeichen links vom Namen.
  // allies/companion: steht ein Verbündeter unter dem Schild, wird es halb durchsichtig – beide bleiben erkennbar.
  function under(a, x0, y0, x1, y1) {
    return a.x + a.radius > x0 && a.x - a.radius < x1 && a.y + a.radius > y0 && a.y - a.radius < y1;
  }
  function covered(x0, y0, x1, y1, allies, companion) {
    if (companion && under(companion, x0, y0, x1, y1)) return true;
    if (allies) for (let i = 0; i < allies.length; i++) if (under(allies[i], x0, y0, x1, y1)) return true;
    return false;
  }
  function renderPlayerName(ctx, x, y, radius, name, title, frame, classDef, allies, companion) {
    const top = y - radius - (title ? 22 : 10);
    const w = textW(ctx, F.b12, name);
    const half = w / 2 + (classDef ? 26 : 8);
    const dim = covered(x - half, top - 18, x + half, top + (title ? 16 : 2), allies, companion);
    if (dim) ctx.globalAlpha = 0.72; // 0.5 war über grünem Boden zu schwach (art-director M4); Begleiter scheint durch
    if (frame) {
      const fw = w + 14;
      ctx.fillStyle = 'rgba(13, 17, 23, 0.6)';
      ctx.fillRect(x - fw / 2, top - 15, fw, 17);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = frame;
      ctx.strokeRect(x - fw / 2, top - 15, fw, 17);
      ctx.fillStyle = frame;
      ctx.fillRect(x - fw / 2 - 3, top - 9, 3, 5); // kleine Zierecken links/rechts
      ctx.fillRect(x + fw / 2, top - 9, 3, 5);
    }
    if (classDef) icon(ctx, classIds(classDef.id).basic, x - w / 2 - 15, top - 7, 20, classDef.colors.accent, classIds(classDef.id).frame);
    txt(ctx, name, x, top, F.b12, '#ffffff', 'center', 'bottom');
    if (title) txt(ctx, title, x, top + (frame ? 19 : 13), F.i11, '#ffd23f', 'center', 'bottom');
    if (dim) ctx.globalAlpha = 1;
  }

  // ---------- Quests rechts unter den Knöpfen ----------
  const activeQuests = [];
  function questCount(quests) {
    activeQuests.length = 0;
    for (const q of quests.daily.quests) if (!q.done) activeQuests.push(q);
    for (const q of quests.weekly.quests) if (!q.done) activeQuests.push(q);
    return activeQuests.length;
  }
  // Kopfzeile „QUESTS [J]“: nur neu, wenn sich die Taste ändert (controlText.tag liefert gemerkte Texte)
  const qHead = { tag: null, s: '' };
  function questHead() {
    const tag = G.controlText.tag('menuJournal');
    if (tag !== qHead.tag) {
      qHead.tag = tag;
      qHead.s = G.t('hud.quests', { key: tag });
    }
    return qHead.s;
  }
  // Symbol-Ids einmal zusammensetzen (keine Strings je Bild)
  const qIcons = {};
  const questIcon = (metric) => qIcons[metric] || (qIcons[metric] = 'q-' + metric);
  // kleiner Pfeil: nach oben = einklappen, nach unten = aufklappen
  function chevron(ctx, x, y, down, color) {
    const d = down ? 1 : -1;
    ctx.beginPath();
    ctx.moveTo(x - 5, y - 2.5 * d);
    ctx.lineTo(x, y + 2.5 * d);
    ctx.lineTo(x + 5, y - 2.5 * d);
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = OUTLINE;
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  // Klick auf Pfeil oder Schild (Maus/Touch, CSS-Pixel des Spielfelds): true = getroffen, kein Angriff (main.js schaltet questHud um)
  function questToggleAt(x, y) {
    const Q = L.quest;
    if (!Q.on || !Q.tw) return false;
    const hx = x / L.s;
    const hy = y / L.s;
    return hx >= Q.tx && hx <= Q.tx + Q.tw && hy >= Q.ty && hy <= Q.ty + Q.th;
  }
  function renderQuestTracker(ctx, viewW, quests) {
    if (!L.quest.on || !questCount(quests)) return;
    const w = L.quest.w;
    const x = L.quest.x;
    let y = L.quest.y;
    const pad = onPad();
    if (L.quest.small) { // nur Schild „Quests · n“ mit Pfeil nach unten; ein Klick klappt auf
      const h = QUEST_SMALL.h;
      panel(ctx, x, y, w, h, h / 2);
      diamond(ctx, x + 16, y + h / 2, 5, '#a874ff');
      txt(ctx, memo(T.questSmall, activeQuests.length, 0, mkQuestSmall), x + 28, y + h / 2, pad ? F.b15 : F.b13, '#f3efff');
      chevron(ctx, x + w - 17, y + h / 2, true, '#d9c2ff');
      return;
    }
    const n = Math.min(4, activeQuests.length);
    const rowH = 36;
    panel(ctx, x, y, w, 24 + n * rowH, 12);
    txt(ctx, questHead(), x + 12, y + 13, pad ? F.b15 : F.b12, pad ? '#f3efff' : '#a9a2cc');
    rr(ctx, x + w - 34, y + 4, 24, 17, 6); // kleines Feld: als Schaltfläche erkennbar (art-director)
    ctx.fillStyle = '#1f1a40';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(217, 194, 255, 0.55)';
    ctx.stroke();
    chevron(ctx, x + w - 22, y + 12.5, false, '#d9c2ff');
    y += 24;
    for (let i = 0; i < n; i++) {
      const q = activeQuests[i];
      const info = quests.periodProgress(q);
      const weekly = quests.weekly.quests.includes(q);
      if (!icon(ctx, questIcon(info.def.metric), x + 18, y + 12, 22, weekly ? '#b072ff' : '#5ee08a')) diamond(ctx, x + 18, y + 12, 6, '#a874ff');
      txt(ctx, info.def.name, x + 34, y + 11, F.r13, '#f3efff');
      const label = info.def.metric === 'playTime'
        ? memo(T.quest[i], Math.floor(info.progress / 60), -Math.floor(info.target / 60), mkQuest)
        : memo(T.quest[i], Math.floor(info.progress), info.target, mkQuest);
      txt(ctx, label, x + w - 12, y + 11, F.b13, '#d9c2ff', 'right');
      bar(ctx, x + 34, y + 23, w - 46, 6, Math.min(1, info.progress / info.target), weekly ? '#b072ff' : '#5ee08a');
      y += rowH;
    }
  }

  // ---------- Talent-Stapel und Ladeanzeigen über der Fähigkeitenleiste (nur aktive; reines Zeichnen) ----------
  // Beschriftung „Talent ×n“ je Stapel nur neu, wenn sich Talent oder Anzahl ändern
  const stackCache = [];
  function stackLabel(i, s) {
    const c = stackCache[i] || (stackCache[i] = { id: null, n: -1, s: '' });
    if (c.id !== s.talentId || c.n !== s.count) {
      c.id = s.talentId;
      c.n = s.count;
      c.s = `${s.def.label || talentName(s.talentId)} ×${s.count}`;
    }
    return c.s;
  }
  function renderTalentHud(ctx, viewW, viewH, player) {
    const fx = player.talentFx;
    if (!fx || !player.classDef) return;
    const items = fx.hudItems();
    let x = L.bar.x0;
    const y = (L.bar.stackTop || L.bar.top) - 14;
    for (let i = 0; i < items.stacks.length; i++) {
      const s = items.stacks[i];
      if (s.count <= 0 || s.def.hidden) continue;
      const label = stackLabel(i, s);
      const w = textW(ctx, F.b12, label) + 14;
      panel(ctx, x, y - 10, w, 20, 8, s.def.color || '#ffd23f');
      txt(ctx, label, x + 7, y, F.b12, '#ffffff');
      x += w + 6;
    }
    for (let i = 0; i < items.meters.length; i++) {
      const m = items.meters[i];
      if (m.def.hidden) continue;
      const w = 96;
      panel(ctx, x, y - 10, w, 20, 8);
      bar(ctx, x + 2, y - 8, w - 4, 16, Math.min(1, m.value / m.def.max), m.def.color || '#7fe3ff', 'rgba(0, 0, 0, 0)');
      txt(ctx, m.def.label || talentName(m.talentId), x + 8, y, F.b12, '#ffffff');
      x += w + 6;
    }
  }

  function talentName(id) {
    const e = G.talentData && G.talentData.byId[id];
    return e ? e.talent.name : '';
  }

  G.hudKit = Object.freeze({ OUTLINE, PANEL, EDGE, SANS, HEAD, rr, panel, txt, diamond, bar, memo, cache, de });
  G.hudLayout = L;
  G.hudFit = hudFit;
  G.hudChipWidth = chipWidth;
  G.hudQuestCount = questCount;
  G.renderHud = renderHud;
  G.renderAbilityBar = renderAbilityBar;
  G.renderTowerSupplies = renderTowerSupplies;
  G.renderTalentHud = renderTalentHud;
  G.renderEquipmentBar = renderEquipmentBar;
  G.renderPlayerName = renderPlayerName;
  G.renderQuestTracker = renderQuestTracker;
  G.hudQuestToggleAt = questToggleAt;
})();
