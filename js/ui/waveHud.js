// Wellen-HUD auf dem Canvas: Welt und Welle bzw. Bossblock oben (Look 0.7 M4, Lage aus G.hudLayout.wave), Einblendungen,
// Richtungspfeile zu den letzten Gegnern. Kein DOM im Game Loop.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const BANNER_DURATION = 2.8;
  const BOSS_INTRO_DURATION = 3;
  const BANNER_MARGIN = 10; // Abstand der großen Einblendung zum Rand und zu den Menüknöpfen
  // 0.8 W5 B2: kleine Fundmeldung (Hämmer, Schmiedesteine) oben unter der Wellenanzeige – verdeckt keine Warnflächen in der Bildmitte
  const FIND_DURATION = 4;
  const FIND_MAX = 6;       // verschiedene Funde je Meldung (gleiche werden zusammengezählt)
  const FIND_ICON = 22, FIND_GAP = 14, FIND_PAD = 10, FIND_ROW = 28;

  // Name über dem Boss-Lebensbalken: Beiname vorn (0.7 WB0, Beschluss 1 der Welt-Bosse; def.epithet als Getter mit G.t, der alte Name bleibt
  // in den Daten). Schild unter dem Balken: „Phase n · Welle n“ bzw. „Wütend · Welle n“. Texte nur neu bei anderem Boss, Phase, Wut oder Welle.
  const lbl = { def: null, text: '' };
  function bossLabel(f) {
    if (lbl.def === f.def) return lbl.text;
    lbl.def = f.def;
    lbl.text = f.def.epithet ? G.t('wave.bossEpithet', { epithet: f.def.epithet, name: f.def.name }) : f.def.name;
    return lbl.text;
  }
  const tagCache = { key: '', head: '', text: '' };
  function bossTag(f, phases, head) {
    const key = f.enraged ? -2 : phases && phases.length ? f.phase : -1;
    if (tagCache.key === key && tagCache.head === head) return tagCache.text;
    tagCache.key = key;
    tagCache.head = head;
    tagCache.text = key === -2 ? G.t('wave.enragedTag', { head }) : key >= 0 ? G.t('wave.phaseTag', { phase: key + 1, head }) : head;
    return tagCache.text;
  }
  const headCache = { floor: -1, wave: -1, text: '' };
  function heading(waves, floor) {
    const n = floor ? waves.floor : waves.wave;
    if (headCache.floor === (floor ? 1 : 0) && headCache.wave === n) return headCache.text;
    headCache.floor = floor ? 1 : 0;
    headCache.wave = n;
    headCache.text = floor ? G.t('tower.floorTitle', { floor: n }) : G.t('wave.title', { wave: n });
    return headCache.text;
  }
  const infoCache = { kind: '', n: -1, text: '' };
  function infoText(kind, n) {
    if (infoCache.kind === kind && infoCache.n === n) return infoCache.text;
    infoCache.kind = kind;
    infoCache.n = n;
    infoCache.text = kind === 'countdown' ? G.t('wave.countdown', { seconds: n }) : kind === 'active' ? G.t('wave.remaining', { count: n }) : kind === 'idle' ? G.t('tower.hudIdle') : '';
    return infoCache.text;
  }
  const hpCache = { a: NaN, b: NaN, s: '' };
  const pctCache = { a: NaN, b: NaN, s: '' };
  const mkHp = (hp, max) => `${hp.toLocaleString('de-DE')} / ${max.toLocaleString('de-DE')}`;
  const mkPct = (permille) => '(' + (permille / 10).toFixed(1).replace('.', ',') + ' %)';
  // Schriften einmal zusammensetzen (G.hudKit steht erst nach hud.js bereit), Breiten nur bei anderem Text/Schrift messen
  let F = null;
  const nameFonts = [];
  function fonts() {
    if (F) return F;
    const K = G.hudKit;
    F = { world: 'bold 22px ' + K.HEAD, head: 'bold 20px ' + K.HEAD, info: 'bold 14px ' + K.SANS, num: 'bold 12px ' + K.SANS,
      tag: 'bold 14px ' + K.HEAD, guard: 'bold 13px ' + K.SANS, gauge: 'bold 11px ' + K.SANS };
    return F;
  }
  function nameFont(size) {
    return nameFonts[size] || (nameFonts[size] = 'bold ' + size + 'px ' + G.hudKit.HEAD);
  }
  const wWorld = { t: '', f: '', w: 0 }, wHead = { t: '', f: '', w: 0 }, wInfo = { t: '', f: '', w: 0 };
  const wName = { t: '', f: '', w: 0 }, wTag = { t: '', f: '', w: 0 }, wNum = { t: '', f: '', w: 0 };
  function widthOf(c, ctx, text, font) {
    if (c.t !== text || c.f !== font) {
      ctx.font = font;
      c.t = text;
      c.f = font;
      c.w = ctx.measureText(text).width;
    }
    return c.w;
  }
  const lblCache = { hp: '', pct: '', s: '' };
  function hpLabel(hpText, pct) {
    if (lblCache.hp !== hpText || lblCache.pct !== pct) {
      lblCache.hp = hpText;
      lblCache.pct = pct;
      lblCache.s = hpText + '  ' + pct;
    }
    return lblCache.s;
  }

  // Zierlinien mit Rauten links und rechts eines Textes
  const ornGrad = new Map(); // Länge → Verlauf von 0 (kräftig) nach Länge (durchsichtig), gezeichnet per Verschieben/Spiegeln
  function ornament(ctx, cx, y, half, gapHalf) {
    const len = Math.round(half);
    let g = ornGrad.get(len);
    if (!g) {
      g = ctx.createLinearGradient(0, 0, len, 0);
      g.addColorStop(0, 'rgba(168, 116, 255, 0.9)');
      g.addColorStop(1, 'rgba(168, 116, 255, 0)');
      ornGrad.set(len, g);
    }
    for (let k = -1; k <= 1; k += 2) {
      ctx.save();
      ctx.translate(cx + k * gapHalf, y);
      ctx.scale(k, 1);
      ctx.fillStyle = g;
      ctx.fillRect(0, -1, len, 2);
      ctx.restore();
      G.hudKit.diamond(ctx, cx + k * (gapHalf + 8), y, 5, '#a874ff', '#e4d4ff');
    }
  }

  function outlinedText(ctx, text, x, y, fill, strokeWidth) {
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)'; // 0.7: kräftiger, wie die Textkontur im HUD (über dem gemalten Weltrand lesbar)
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fill;
    ctx.fillText(text, x, y);
  }

  class WaveHud {
    constructor() {
      this.queue = [];
      this.banner = null;
      this.reduced = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
      // Fundmeldung (B2): feste Plätze, Breiten nur bei neuem Fund gemessen (dirty)
      this.find = { on: false, time: 0, n: 0, ids: new Array(FIND_MAX).fill(null), counts: new Int32Array(FIND_MAX), texts: new Array(FIND_MAX).fill(''), icons: new Array(FIND_MAX).fill(''),
        widths: new Float32Array(FIND_MAX), dirty: false };
      this.bossIntro = null; // { name, title, time } – große Namenseinblendung beim Boss-Auftritt
      // Lage der Menüknöpfe nur bei Änderungen messen, nie im Game Loop
      this.buttons = { left: Infinity, bottom: 0 };
      const el = document.querySelector('.hud-buttons');
      if (el) {
        const measure = (this.measure = () => {
          const r = el.getBoundingClientRect();
          this.buttons.left = r.width > 0 ? r.left : Infinity;
          this.buttons.bottom = r.bottom;
        });
        window.addEventListener('resize', measure);
        if (window.ResizeObserver) new ResizeObserver(measure).observe(el);
        // Touch schaltet die Knopfgröße um (CSS-Skalierung, kein Resize-Ereignis): bei Klassenwechsel am body neu messen
        if (window.MutationObserver) new MutationObserver(measure).observe(document.body, { attributes: true, attributeFilter: ['class'] });
        measure();
      }
    }

    // Boss-Auftritt: Name fährt mit Balken von den Seiten ein (unabhängig von den Bannern)
    showBossIntro(name, title) {
      this.bossIntro = { name, title: title || '', time: 0 };
    }

    // extra (0.8 W3): zweiter Teil der Unterzeile (z. B. Waffenkraft) – passt beides nicht in eine Zeile (schmal), steht er darunter
    showBanner(title, subtitle, color, extra) {
      const b = { title, subtitle: subtitle || '', extra: extra || '', color: color || '#ffffff', time: 0 };
      if (this.banner) this.queue.push(b);
      else this.banner = b;
    }

    // Funde [{ id, count }] melden: läuft schon eine Meldung, werden sie dazugezählt (gleiche Id zusammen) und die Zeit beginnt neu
    showFind(list) {
      const f = this.find;
      if (!f.on) { f.n = 0; f.on = true; }
      for (const h of list) {
        if (!h || !(h.count > 0)) continue;
        let k = 0;
        while (k < f.n && f.ids[k] !== h.id) k++;
        if (k === f.n) { if (f.n >= FIND_MAX) continue; f.ids[k] = h.id; f.counts[k] = 0; f.n++; }
        f.counts[k] += h.count;
      }
      f.time = 0;
      f.dirty = true;
      if (!f.n) f.on = false;
    }

    clearBanners() {
      this.queue.length = 0;
      this.banner = null;
      this.find.on = false;
      this.bossIntro = null;
    }

    update(dt) {
      if (this.find.on) {
        this.find.time += dt;
        if (this.find.time >= FIND_DURATION) this.find.on = false;
      }
      if (this.bossIntro) {
        this.bossIntro.time += dt;
        if (this.bossIntro.time >= BOSS_INTRO_DURATION) this.bossIntro = null;
      }
      if (!this.banner) return;
      this.banner.time += dt;
      if (this.banner.time >= BANNER_DURATION) this.banner = this.queue.shift() || null;
    }

    // head: eigener Text für das Schild unter dem Namen statt der Welle (Dungeon 0.10 D2g: Siegel und Wiederbelebungen), sonst null
    render(ctx, viewW, viewH, waves, enemySystem, camera, worldName, scale, head) {
      this._scale = scale || 1;
      this._head = head || null;
      const floor = waves.mode === 'floor';
      const f = enemySystem.featured;
      if (f && f.alive) this._renderBoss(ctx, viewW, waves, f, floor);
      else this._renderTop(ctx, viewW, waves, worldName, floor);
      if (this.find.on) this._renderFind(ctx, viewW, !!(f && f.alive));
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';

      // Pfeile zu den letzten Gegnern außerhalb des Bildschirms
      if (waves.state === 'active' && waves.allSpawned() && enemySystem.aliveCount() <= waves.markAt()) {
        this._renderIndicators(ctx, viewW, viewH, enemySystem, camera, floor); // Turm: zusätzlich Ring um sichtbare Restgegner
      }

      // Boss-Auftritt: dunkle Balken oben/unten, Name groß in der unteren Bildhälfte
      const bi = this.bossIntro;
      if (bi) {
        const t = bi.time;
        const inK = Math.min(1, t / 0.4);
        const outK = Math.min(1, (BOSS_INTRO_DURATION - t) / 0.5);
        const k = Math.max(0, Math.min(inK, outK));
        const ease = 1 - (1 - k) * (1 - k);
        const barH = 46 * ease;
        ctx.fillStyle = `rgba(0, 0, 0, ${0.55 * k})`;
        ctx.fillRect(0, 0, viewW, barH);
        ctx.fillRect(0, viewH - barH, viewW, barH);
        ctx.save();
        ctx.globalAlpha = k;
        const slide = (1 - ease) * 120;
        ctx.font = 'bold 44px system-ui, sans-serif';
        outlinedText(ctx, bi.name, viewW / 2 - slide, viewH * 0.68, '#ff7a5a', 7);
        ctx.fillStyle = `rgba(255, 122, 90, ${0.8 * k})`;
        const lw = Math.min(360, viewW * 0.5) * ease;
        ctx.fillRect(viewW / 2 - lw / 2 + slide, viewH * 0.68 + 12, lw, 3);
        if (bi.title) {
          ctx.font = 'bold 18px system-ui, sans-serif';
          outlinedText(ctx, bi.title, viewW / 2 + slide, viewH * 0.68 + 38, '#ffffff', 4);
        }
        ctx.restore();
      }

      // Einblendung (Mitte)
      const b = this.banner;
      if (b) {
        const t = b.time;
        const alpha = Math.min(1, t / 0.3, (BANNER_DURATION - t) / 0.6);
        const scale = 1 + Math.max(0, 0.3 - t) * 1.2;
        const y = viewH * 0.36;
        // Reichen die Menüknöpfe bis zur Einblendung (Handy hochkant), bleibt sie links davon; zu lange Texte werden kleiner
        const s = this._scale;
        const right = this.buttons.bottom / s > y - 70 ? Math.min(viewW, this.buttons.left / s) : viewW;
        const room = right - 2 * BANNER_MARGIN;
        ctx.save();
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.translate(right / 2, y);
        ctx.font = 'bold 64px system-ui, sans-serif';
        if (b.titleW === undefined) b.titleW = ctx.measureText(b.title).width + 8;
        const ts = Math.min(scale, room / b.titleW);
        ctx.save();
        ctx.scale(ts, ts);
        outlinedText(ctx, b.title, 0, 0, b.color, 8);
        ctx.restore();
        if (b.subtitle) {
          ctx.font = 'bold 24px system-ui, sans-serif';
          if (b.subtitleW === undefined) {
            b.joined = b.extra ? `${b.subtitle} · ${b.extra}` : b.subtitle;
            b.subtitleW = ctx.measureText(b.joined).width + 5;
            b.lineW = b.extra ? Math.max(ctx.measureText(b.subtitle).width, ctx.measureText(b.extra).width) + 5 : b.subtitleW;
          }
          const two = b.extra && b.subtitleW > room; // schmal: Name und Zusatz in zwei Zeilen statt stark verkleinert
          const ss = Math.min(scale, room / (two ? b.lineW : b.subtitleW));
          ctx.translate(0, 40 * scale);
          ctx.scale(ss, ss);
          outlinedText(ctx, two ? b.subtitle : b.joined, 0, 0, '#ffffff', 5);
          if (two) outlinedText(ctx, b.extra, 0, 30, '#ffffff', 5);
        }
        ctx.restore();
      }
    }

    // Fundmeldung (B2): Symbol, Anzahl und Name je Fund in einem kleinen Feld unter der Wellen- bzw. Bossanzeige; passt es nicht in eine
    // Zeile (schmal), stehen die Funde untereinander. Ein- und Ausblenden kurz (Bewegung reduzieren: ohne Gleiten).
    _renderFind(ctx, viewW, boss) {
      const f = this.find, K = G.hudKit, Wv = G.hudLayout.wave, F = fonts();
      if (f.dirty) {
        ctx.font = F.info;
        for (let k = 0; k < f.n; k++) {
          const m = G.craftingData.materials[f.ids[k]];
          f.icons[k] = 'mat-' + f.ids[k];
          f.texts[k] = G.t('hud.find', { count: f.counts[k], name: m ? m.name : f.ids[k] });
          f.widths[k] = FIND_ICON + 6 + ctx.measureText(f.texts[k]).width;
        }
        f.dirty = false;
      }
      const maxW = Math.max(160, Math.min(viewW - 20, viewW >= 1100 ? 520 : (Wv.w || viewW))); // breit: eine Zeile bis 520 px
      let one = FIND_PAD * 2 - FIND_GAP, wide = 0;
      for (let k = 0; k < f.n; k++) { one += f.widths[k] + FIND_GAP; if (f.widths[k] > wide) wide = f.widths[k]; }
      const rows = one <= maxW ? 1 : f.n;
      const w = rows === 1 ? one : Math.min(maxW, wide + FIND_PAD * 2);
      const h = rows * FIND_ROW + 6;
      const t = f.time;
      const a = Math.max(0, Math.min(1, t / 0.25, (FIND_DURATION - t) / 0.5));
      const calm = this.reduced && this.reduced.matches; // Bewegung reduzieren (System): ohne Gleiten
      const y = Wv.y + (boss ? 128 : 104) - (calm ? 0 : (1 - Math.min(1, t / 0.25)) * 8);
      const x = Wv.cx - w / 2;
      ctx.save();
      ctx.globalAlpha = a;
      K.panel(ctx, x, y, w, h, 10, 'rgba(168, 116, 255, 0.7)');
      let cx = x + FIND_PAD;
      for (let k = 0; k < f.n; k++) {
        const ry = rows === 1 ? y + 3 : y + 3 + k * FIND_ROW;
        if (rows > 1) cx = x + FIND_PAD;
        G.icons.draw(ctx, f.icons[k], cx + FIND_ICON / 2, ry + FIND_ROW / 2, FIND_ICON); // draw erwartet die Mitte
        K.txt(ctx, f.texts[k], cx + FIND_ICON + 6, ry + FIND_ROW / 2, F.info, '#f3efff', 'left', 'middle', 3);
        cx += f.widths[k] + FIND_GAP;
      }
      ctx.restore();
    }

    // Oben Mitte ohne Boss: Welt mit Zierlinien, Welle (bzw. Turm-Ebene) als Schild, darunter Gegner übrig / Countdown
    _renderTop(ctx, viewW, waves, worldName, floor) {
      const K = G.hudKit;
      const W = G.hudLayout.wave;
      const cx = W.cx;
      const y = W.y;
      const narrow = viewW < 900;
      const F = fonts();
      if (worldName) {
        const ww = widthOf(wWorld, ctx, worldName, F.world);
        K.txt(ctx, worldName, cx, y + 14, F.world, '#f3efff', 'center', 'middle', 4);
        ornament(ctx, cx, y + 14, narrow ? 24 : 60, ww / 2 + 12);
      }
      const head = this._head || heading(waves, floor);
      const hw = widthOf(wHead, ctx, head, F.head) + 44;
      K.panel(ctx, cx - hw / 2, y + 32, hw, 32, 10, waves.isBossNow() ? 'rgba(255, 122, 90, 0.85)' : 'rgba(168, 116, 255, 0.75)');
      K.txt(ctx, head, cx, y + 49, F.head, waves.isBossNow() ? '#ffb09a' : floor ? '#d8c8ff' : '#ffffff', 'center', 'middle', 4);
      let info = '';
      if (this._head) info = '';
      else if (waves.state === 'countdown') info = infoText('countdown', Math.ceil(waves.countdown));
      else if (waves.state === 'active') info = infoText('active', waves.remainingEnemies());
      else if (floor && waves.state === 'idle' && !waves.idleLost) info = infoText('idle', 0);
      if (info) {
        const iw = widthOf(wInfo, ctx, info, F.info) + 24;
        K.panel(ctx, cx - iw / 2, y + 69, iw, 22, 8);
        K.txt(ctx, info, cx, y + 80, F.info, '#e4d4ff', 'center', 'middle', 3);
      }
    }

    // Bossblock (≤ 92 Einheiten, mit Schutz-Hinweis 118): Name mit Zierlinien, Balken mit Rauten an den echten Phasengrenzen,
    // Schild „Phase n · Welle n“. Mini-Bosse: schmaler und flacher. Breite aus G.hudLayout (nie über das Feld links oder die Knöpfe).
    _renderBoss(ctx, viewW, waves, f, floor) {
      const K = G.hudKit;
      const Wv = G.hudLayout.wave;
      const cx = Wv.cx;
      const top = Wv.y;
      const isBoss = f.def.category === 'boss';
      const phases = G.enemyAI.phases(f.def);
      const name = bossLabel(f);
      const bw = Math.max(160, Math.min(isBoss ? 640 : 440, Wv.w));
      const bh = isBoss ? 20 : 14;
      const bx = cx - bw / 2;
      // Langer Name: Schrift verkleinern; Zierrauten nur, wenn sie neben dem Namen Platz haben
      const F = fonts();
      let size = isBoss ? 20 : 16;
      let nf = nameFont(size);
      let nw = widthOf(wName, ctx, name, nf);
      if (nw > bw - 8) {
        size = Math.max(12, Math.floor((size * (bw - 8)) / nw));
        nf = nameFont(size);
        nw = widthOf(wName, ctx, name, nf);
      }
      K.txt(ctx, name, cx, top + 10, nf, isBoss ? '#ffd0b0' : '#ffe08a', 'center', 'middle', 4);
      const oHalf = Math.min(viewW < 900 ? 20 : 48, bw / 2 + 18 - (nw / 2 + 16)); // nie weiter als bisher über die Leiste hinaus
      if (oHalf >= 16) ornament(ctx, cx, top + 10, oHalf, nw / 2 + 16);
      const by = top + 26;
      K.rr(ctx, bx - 3, by - 3, bw + 6, bh + 6, (bh + 6) / 2);
      ctx.fillStyle = 'rgba(10, 8, 26, 0.78)';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = 'rgba(217, 194, 255, 0.55)';
      ctx.stroke();
      const ratio = Math.max(0, f.hp / f.maxHp);
      const stepped = f.phase > 0 && !f.enraged;
      const col = f.enraged || (stepped && f.phase >= 2) ? '#ff3b3b' : stepped ? '#ff5a3a' : isBoss ? '#e0443e' : '#e0a030';
      if (ratio > 0) {
        K.rr(ctx, bx, by, Math.max(bh, bw * ratio), bh, bh / 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)'; // Glanz oben
        ctx.fillRect(bx + bh / 2, by + 2, Math.max(0, bw * ratio - bh), Math.round(bh * 0.3));
        if (f.invulnTime > 0) { // Phasenwechsel: Balken schimmert, solange er unverwundbar ist
          K.rr(ctx, bx, by, Math.max(bh, bw * ratio), bh, bh / 2);
          ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
          ctx.fill();
        }
      }
      // Rauten an den echten Schwellen (Wut oder Phasen): kommende hell, erreichte gedämpft
      if (phases) {
        for (let k = 0; k < phases.length; k++) {
          const mx = Math.round(bx + bw * phases[k].threshold);
          const reached = k < f.phase;
          K.diamond(ctx, mx, by + bh, isBoss ? 6 : 5, reached ? 'rgba(90, 80, 140, 0.9)' : '#e4d4ff', '#2a1f55');
          if (f.bk && f.bk.markFlash > 0 && k === f.phase - 1) { // eigene Turm-Bosse (Phasenauftritt): erreichte Marke blitzt
            ctx.globalAlpha = Math.min(1, f.bk.markFlash) * (0.6 + 0.4 * Math.sin(f.bk.markFlash * 18));
            ctx.fillStyle = '#f4d0e4';
            ctx.fillRect(mx - 3, by - 6, 6, bh + 12);
            ctx.globalAlpha = 1;
          }
        }
      }
      // Phasenschutz hält (0.7 WB8, art-director): Streifen am Ende der Füllung, Siegel (Raute mit Loch) auf der gedeckelten Marke,
      // darunter „Geschützt“ – stahlgrau, klar anders als Auftritt-Schimmer (weiß) und Fenster (kühlweiß)
      const hpText = G.hudKit.memo(hpCache, Math.ceil(f.hp), f.maxHp, mkHp);
      const pct = G.hudKit.memo(pctCache, Math.round(ratio * 1000), 0, mkPct);
      const label = bw < 380 ? pct : hpLabel(hpText, pct);
      let numX = cx;
      let below = by + bh + 8;
      if (f.bk && f.bk.guarded && f.hpGuard > 0) {
        const gx = Math.round(bx + (bw * Math.min(f.hp, f.hpGuard)) / f.maxHp), s = Math.round(bh * 0.4) + 1, sy = by + bh / 2;
        ctx.fillStyle = 'rgba(200, 210, 222, 0.45)';
        for (let sx = gx - 18; sx < gx - 2; sx += 6) if (sx >= bx) ctx.fillRect(sx, by, 3, bh);
        ctx.beginPath();
        ctx.moveTo(gx, sy - s); ctx.lineTo(gx + s, sy); ctx.lineTo(gx, sy + s); ctx.lineTo(gx - s, sy); ctx.closePath();
        ctx.fillStyle = '#5b6878'; ctx.fill();
        ctx.lineWidth = 3; ctx.strokeStyle = '#0a0c18'; ctx.stroke();
        ctx.lineWidth = 1; ctx.strokeStyle = '#e8f0ff'; ctx.stroke(); // heller Rand: lesbar auch auf rotem Füllton
        ctx.fillStyle = '#0a0c18'; ctx.fillRect(gx - 2, sy - 2, 4, 4);
        const half = widthOf(wNum, ctx, label, F.num) / 2 + s + 6; // Lebenszahl weicht der Raute aus
        if (Math.abs(gx - numX) < half) numX = gx > numX ? gx - half : gx + half;
      }
      K.txt(ctx, label, numX, by + bh / 2 + 1, F.num, '#ffffff', 'center', 'middle', 3);
      // Schild unter dem Balken: Phase und Welle/Ebene (statt eigener Zeile – Block ≤ 92)
      const tag = bossTag(f, phases, heading(waves, floor));
      const tw = widthOf(wTag, ctx, tag, F.tag) + 30;
      K.panel(ctx, cx - tw / 2, below, tw, 22, 8, f.enraged ? 'rgba(255, 90, 90, 0.85)' : 'rgba(168, 116, 255, 0.8)');
      K.txt(ctx, tag, cx, below + 11, F.tag, f.enraged ? '#ff9a8a' : '#f3efff', 'center', 'middle', 3);
      below += 28;
      if (f.bk && f.bk.guarded && f.hpGuard > 0) {
        K.txt(ctx, viewW < 700 ? G.t('boss.guardedShort') : G.t('boss.guarded'), cx, below + 8, F.guard, '#b8c4d2', 'center', 'middle', 4); // schmal kurz (0.7 WB9)
        below += 20;
      }
      // Debuff-Pegel des Bosses (T4 B1, N9: Versteinerung/Kälte) – schmaler Balken unter dem Block, nur solange aktiv
      const g = G.bossKit && G.bossKit.boss === f ? G.bossKit.gauge : null;
      if (g && g.on && g.def) {
        const gw = Math.min(220, bw * 0.4), gx = cx - gw / 2 + 30, gy = below;
        const c = g.def.look === 'stone' ? '#9aa8b8' : '#cfe6f5';
        K.bar(ctx, gx, gy, gw, 8, g.v, c);
        K.txt(ctx, g.def.label, gx - 8, gy + 4, F.gauge, c, 'right', 'middle', 3);
      }
    }

    _renderIndicators(ctx, viewW, viewH, enemySystem, camera, ring) {
      const list = enemySystem.enemies;
      const cx = viewW / 2;
      const cy = viewH / 2;
      const margin = 28;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (!e.alive) continue;
        const sx = (e.x - camera.renderX) / this._scale; // HUD kann verkleinert sein
        const sy = (e.y - camera.renderY) / this._scale;
        if (sx >= 0 && sx <= viewW && sy >= 0 && sy <= viewH) {
          if (ring) {
            ctx.strokeStyle = '#b48cff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(sx, sy, e.radius / this._scale + 8, 0, Math.PI * 2);
            ctx.stroke();
          }
          continue;
        }
        const ang = Math.atan2(sy - cy, sx - cx);
        // Schnittpunkt mit dem Bildschirmrand
        const dx = Math.cos(ang);
        const dy = Math.sin(ang);
        const tx = dx !== 0 ? (cx - margin) / Math.abs(dx) : Infinity;
        const ty = dy !== 0 ? (cy - margin) / Math.abs(dy) : Infinity;
        const d = Math.min(tx, ty);
        ctx.save();
        ctx.translate(cx + dx * d, cy + dy * d);
        ctx.rotate(ang);
        ctx.fillStyle = e.def.category === 'boss' || e.def.category === 'miniboss' ? '#ff7a3a' : '#ff4a4a';
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(12, 0);
        ctx.lineTo(-8, -9);
        ctx.lineTo(-8, 9);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  WaveHud.bossLabel = bossLabel; // für Tests (Beiname vorn)
  WaveHud.bossTag = bossTag;
  G.WaveHud = WaveHud;
})();
