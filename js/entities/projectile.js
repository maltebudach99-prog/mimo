// Projektil (Zauber, Pfeil). Instanzen werden nur über den Pool im CombatSystem erzeugt.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  const TAU = Math.PI * 2;

  class Projectile {
    constructor() {
      this.kind = '';
      this.ground = false;
      this.x = 0;
      this.y = 0;
      this.prevX = 0;
      this.prevY = 0;
      this.dirX = 1;
      this.dirY = 0;
      this.speed = 0;
      this.radius = 0;
      this.range = 0;
      this.travelled = 0;
      this.splashRadius = 0;
      this.damage = 0;
      this.damageType = '';
      this.critChance = 0;
      this.critMultiplier = 1;
      this.pierce = 0;          // 0 = verschwindet beim ersten Treffer, -1 = unbegrenzt
      this.hitList = [];        // bereits getroffene Ziele (für durchbohrende Geschosse)
      this.effects = null;
      this.source = null;
      this.abilityId = null;
      this.allyKind = '';
      this.homing = 0;
      this.trail = null;
      this.trailDist = 0;
      this.onImpact = null;
      this.splash = false;
      this.guaranteedCrit = false;
      this.extraCritMult = 0;
      this.executeThreshold = 0;
      this.executeMultiplier = 1;
      this.jumps = 0;           // springt nach einem Treffer so oft zum nächsten Ziel (0.9 P3, Schildwurf des Paladins)
      this.jumpRange = 0;
    }

    // Setzt alle Felder neu (Wiederverwendung aus dem Pool). dirX/dirY müssen normiert sein.
    // spec: { kind, speed, radius, range, splashRadius, pierce?, effects? }
    // stats: { critChance, critMultiplier, guaranteedCrit?, extraCritMult?, effects? }
    launch(spec, x, y, dirX, dirY, damage, damageType, stats) {
      this.noProc = !!stats.noProc; // z. B. Begleiter: lösen keine Item-Effekte aus
      this.source = stats.source || null; // basic | ability | talent (für Talente)
      this.abilityId = stats.abilityId || null;
      this.allyKind = stats.allyKind || '';
      // Talente: zielsuchend (Drehrate rad/s), Bodenspur, Wirkung beim Aufprall, Explosion zählt als „splash“
      this.homing = spec.homing || 0;
      this.trail = spec.trail || null;
      this.trailDist = 0;
      this.onImpact = spec.onImpact || null;
      this.splash = (spec.splashRadius || 0) > 0 || !!stats.splash;
      // Element (Farbe, Spur- und Einschlagpartikel): Fähigkeit oder angelegte Waffe
      this.element = stats.element || spec.element || null;
      this.trailTimer = 0;
      this.pierce = spec.pierce || 0;
      this.jumps = spec.jumps || 0;
      this.jumpRange = spec.jumpRange || 0;
      this.hitList.length = 0;
      this.effects = spec.effects || stats.effects || null;
      this.guaranteedCrit = !!(spec.guaranteedCrit || stats.guaranteedCrit);
      this.extraCritMult = spec.extraCritMult || 0;
      this.executeThreshold = spec.executeThreshold || 0;
      this.executeMultiplier = spec.executeMultiplier || 1;
      this.kind = spec.kind;
      this.style = null; // Aussehen durch eine Stärkung (ARROW_KINDS), setzt fireProjectiles
      this.ground = !!(ORB_KINDS[spec.kind] && ORB_KINDS[spec.kind].ground); // unter den Gegnern zeichnen
      this.x = this.prevX = x;
      this.y = this.prevY = y;
      this.dirX = dirX;
      this.dirY = dirY;
      this.speed = spec.speed;
      this.radius = spec.radius;
      this.range = spec.range;
      this.splashRadius = spec.splashRadius || 0;
      this.travelled = 0;
      this.damage = damage;
      this.damageType = damageType;
      this.critChance = stats.critChance;
      this.critMultiplier = stats.critMultiplier;
    }

    // Gibt false zurück, wenn die Reichweite erschöpft ist.
    update(dt) {
      this.prevX = this.x;
      this.prevY = this.y;
      const step = this.speed * dt;
      this.x += this.dirX * step;
      this.y += this.dirY * step;
      this.travelled += step;
      return this.travelled < this.range;
    }

    render(ctx, alpha) {
      const x = this.prevX + (this.x - this.prevX) * alpha;
      const y = this.prevY + (this.y - this.prevY) * alpha;
      if (this.kind === 'lightWave') return renderLightWave(ctx, this, x, y);
      if (this.kind === 'holyShield') return renderHolyShield(ctx, this, x, y);
      let orb = ORB_KINDS[this.kind];
      // Magier (0.7 F2): Feuerball gold-weiß mit dunklem Rand und Türkis-Funken
      const mageLook = !this.allyKind && G.drawKit && G.drawKit.elementLookId('fire') === 'mageFire';
      if (this.allyKind && this.kind === 'fireball') orb = ORB_KINDS.allyFireball; // Fuchs, Drache (0.7 F8)
      if (mageLook && this.kind === 'fireball' && G.effectData.mageFx) orb = G.effectData.mageFx.fireball;
      if (this.style && !orb && this.kind !== 'magicBolt') return renderArrow(ctx, this, x, y, ARROW_KINDS[this.style]);
      const tint = this.element && this.element !== 'physical' && (this.kind === 'magicBolt' || this.kind === 'arrow') ? elementStyle(this.allyKind || !G.drawKit ? this.element : G.drawKit.elementLookId(this.element)) : null;
      if (tint) {
        // Normalangriff übernimmt das Element der Waffe (z. B. Feuerstab → Feuerball-Spur)
        if (this.kind === 'magicBolt') renderOrb(ctx, this, x, y, tint.orb);
        else renderArrow(ctx, this, x, y, tint.arrow);
      } else if (this.kind === 'magicBolt') renderMagicBolt(ctx, this, x, y, mageLook);
      else if (orb) renderOrb(ctx, this, x, y, orb);
      else renderArrow(ctx, this, x, y, ARROW_KINDS[this.kind] || ARROW_KINDS.arrow);
    }
  }

  // Lichtwelle des Paladins (0.9): Sichel quer zur Flugrichtung, himmelblaue Kante und warmweißer Kern, verblasst zum Ende hin.
  // Farben G.artStyle.paladin.colors (blue/light), kein Rot/Orange/Violett.
  // 0.9 P2b: klar anders als die Lichtspur des Hiebs (die ist eine stehende, blasse Fläche): dicke fliegende Sichel aus warmweißem
  // Licht mit zwei Nachbildern dahinter und fünf kurzen Sonnenstrahlen nach vorn.
  // Schildwurf des Paladins (0.9 P3): kreisender Turmschild, silberweiß mit himmelblauem Rand und Lichtschweif; dunkler Weg = Schwarzstahl
  // mit silberweißem Rand. Kein Gold/Violett. Farben aus G.paladinLook.palette (Stufe über G.paladinLook.stage()).
  function renderHolyShield(ctx, p, x, y) {
    const C = G.paladinLook ? G.paladinLook.palette(G.paladinLook.path()) : null;
    const r = p.radius;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 0.35; // Schweif
    ctx.beginPath();
    ctx.arc(-p.dirX * r * 1.2, -p.dirY * r * 1.2, r * 0.9, 0, TAU);
    ctx.fillStyle = C ? C.blueHi : '#7dbcff';
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.rotate(p.travelled * 0.06); // Drehung aus der Flugstrecke (nichts im Zeichnen fortschreiben)
    ctx.beginPath();
    ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 1.05, -r * 0.7, r * 0.85, 0); ctx.quadraticCurveTo(r * 0.7, r * 0.8, 0, r * 1.1);
    ctx.quadraticCurveTo(-r * 0.7, r * 0.8, -r * 0.85, 0); ctx.quadraticCurveTo(-r * 1.05, -r * 0.7, 0, -r); ctx.closePath();
    if (C && C.rim) { ctx.lineWidth = 4.4; ctx.strokeStyle = C.rim; ctx.stroke(); }
    ctx.fillStyle = C ? C.armor : '#e8ecf3';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = C ? C.outline : '#141822';
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.42, 0, TAU);
    ctx.fillStyle = C ? C.blue : '#2f80d8';
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  function renderLightWave(ctx, p, x, y) {
    const C = G.artStyle.paladin.colors;
    const D = G.paladinLook ? G.paladinLook.fx() : null, dark = !!(D && D.dark), tw = !!(D && !dark && G.paladinLook.path() === 'twilight'); // dunkler Weg (0.9 P3)
    const q = p.range > 0 ? Math.min(1, p.travelled / p.range) : 0;
    const R = p.radius * 1.5;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(Math.atan2(p.dirY, p.dirX));
    ctx.lineCap = 'round';
    for (let k = 2; k >= 1; k--) { // Nachbilder
      ctx.beginPath(); ctx.arc(-R * 0.55 - k * 9, 0, R * (1 - k * 0.08), -0.9, 0.9);
      ctx.globalAlpha = (0.32 - k * 0.1) * (1 - q * 0.6); ctx.lineWidth = 5; ctx.strokeStyle = dark ? D.edge : tw ? D.edge : C.blueHi; ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(-R * 0.55, 0, R, -0.95, 0.95);
    ctx.globalAlpha = 0.85 * (1 - q * 0.6);
    ctx.lineWidth = 11; ctx.strokeStyle = dark ? D.edge : tw ? D.under : C.blue; ctx.stroke();
    ctx.globalAlpha = 1 - q * 0.5;
    ctx.lineWidth = dark ? 7 : 5.5; ctx.strokeStyle = dark ? '#0b0c10' : tw ? D.fill : C.sun; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = dark ? D.edge : '#ffffff'; ctx.stroke();
    ctx.beginPath(); // Sonnenstrahlen nach vorn
    for (let i = -2; i <= 2; i++) { const a = i * 0.36; ctx.moveTo(-R * 0.55 + Math.cos(a) * (R + 5), Math.sin(a) * (R + 5)); ctx.lineTo(-R * 0.55 + Math.cos(a) * (R + 12), Math.sin(a) * (R + 12)); }
    ctx.lineWidth = 2.4; ctx.strokeStyle = dark ? D.edge : C.light; ctx.stroke();
    ctx.restore();
  }

  // Farben je Element (zwischengespeichert; Regenbogen wechselt die Farbe über die Zeit)
  const _styleCache = {};
  const HUE_SOLID = [];
  const HUE_SOFT = [];
  for (let i = 0; i < 36; i++) {
    HUE_SOLID.push(`hsl(${i * 10}, 100%, 65%)`);
    HUE_SOFT.push(`hsla(${i * 10}, 100%, 65%, 0.45)`);
  }
  const _rainbow = { orb: { glow: '', core: '', center: '#ffffff', trail: '' }, arrow: { shaft: '#ffffff', head: '', glow: '', width: 3 } };
  function elementStyle(id) {
    if (id === 'rainbow') {
      const i = Math.floor(performance.now() / 40) % 36;
      _rainbow.orb.core = _rainbow.arrow.head = HUE_SOLID[i];
      _rainbow.orb.glow = _rainbow.arrow.glow = HUE_SOFT[i];
      _rainbow.orb.trail = HUE_SOFT[(i + 6) % 36];
      return _rainbow;
    }
    let s = _styleCache[id];
    if (!s) {
      const el = G.effectData && G.effectData.elements[id];
      if (!el) return null;
      const ha = G.enemyVisuals.hexAlpha;
      s = _styleCache[id] = {
        orb: { glow: ha(el.color, 0.35), core: el.color, center: el.glow, trail: ha(el.color, 0.4), edge: id === 'mageFire' && G.effectData.mageFx ? G.effectData.mageFx.edge : null },
        arrow: { shaft: '#d8c39a', head: el.color, glow: ha(el.color, 0.5), width: 2.5, edge: ARROW_EDGE },
      };
    }
    return s;
  }

  // Farben der Fähigkeits-Geschosse
  const ORB_KINDS = {
    fireball: { glow: 'rgba(255, 120, 30, 0.35)', core: '#ff7a1a', center: '#fff3a0', trail: 'rgba(255, 90, 20, 0.4)' },
    allyFireball: { glow: 'rgba(255, 229, 138, 0.32)', core: '#ffe58a', center: '#fffbe8', trail: 'rgba(242, 193, 78, 0.38)', edge: 'rgba(58, 38, 6, 0.75)' },
    // ground: liegt unter Gegnern und Vorwarnungen, fast durchsichtig mit klarem Rand (rim) und Ring
    shadowOrb: { ground: true, glow: 'rgba(42, 157, 154, 0.14)', core: 'rgba(5, 58, 64, 0.28)', center: 'rgba(255, 207, 106, 0.3)', trail: 'rgba(18, 116, 119, 0.16)', rim: '#4fd6cf', ring: '#ffcf6a' },
    shadowBolt: { glow: 'rgba(143, 107, 255, 0.3)', core: '#2a1450', center: '#6fd3ff', trail: 'rgba(91, 42, 158, 0.4)' },
    shadowBlade: { glow: 'rgba(143, 107, 255, 0.35)', core: '#5b2a9e', center: '#d8ccff', trail: 'rgba(20, 16, 31, 0.55)', form: 'crescent' }, // 0.7 F5: fliegende Sichel
    soulSpear: { glow: 'rgba(111, 211, 255, 0.35)', core: '#3a1f80', center: '#6fd3ff', trail: 'rgba(143, 107, 255, 0.45)', form: 'spear' }, // 0.7 F5: Speerspitze, Kern Eisblau
    // Geistfüchsin (0.5): Geistfunke und zielsuchendes Fuchsfeuer – türkis-weiß, nie rot/orange
    foxfire: { glow: 'rgba(95, 227, 240, 0.32)', core: '#5fe3f0', center: '#f4ffff', trail: 'rgba(223, 251, 255, 0.42)' },
    foxfireSmall: { glow: 'rgba(95, 227, 240, 0.28)', core: '#9fe9f5', center: '#ffffff', trail: 'rgba(95, 227, 240, 0.35)' },
    // Geistkugel: große helle Kugel mit weißem Kern und türkisem Rand (Abgrenzung: keine dunkle Kugel)
    spiritOrb: { glow: 'rgba(95, 227, 240, 0.3)', core: '#bff4fa', center: '#ffffff', trail: 'rgba(223, 251, 255, 0.4)', rim: '#5fe3f0' },
  };
  const ARROW_EDGE = 'rgba(14, 26, 16, 0.75)';
  const ARROW_KINDS = {
    // edge = dunkle Kontur (0.7 F4): auf Eis und im hellen Wald lesbar. Gift dunkler gelbgrün als der normale Pfeil, Explosion gold-weiß
    arrow: { shaft: '#d8c39a', head: '#dff2c8', glow: null, width: 2, trail: 'rgba(167, 217, 140, 0.3)', edge: ARROW_EDGE },
    explosiveArrow: { shaft: '#d8c39a', head: '#fff3b0', glow: 'rgba(255, 217, 104, 0.5)', width: 2.5, edge: ARROW_EDGE },
    poisonArrow: { shaft: '#7d8f35', head: '#a8c22a', glow: 'rgba(168, 194, 42, 0.4)', width: 2.5, edge: ARROW_EDGE },
    piercingArrow: { shaft: '#ffffff', head: '#ffffff', glow: 'rgba(255, 255, 255, 0.5)', width: 4, edge: ARROW_EDGE },
    preciseArrow: { shaft: '#ffe58a', head: '#ffd23f', glow: 'rgba(255, 210, 63, 0.55)', width: 3, edge: ARROW_EDGE },
    frostArrow: { shaft: '#bfe9ff', head: '#9fe0ff', glow: 'rgba(159, 224, 255, 0.55)', width: 2.5, edge: ARROW_EDGE },
    moonArrow: { shaft: '#dfe9ff', head: '#ffffff', glow: 'rgba(201, 220, 255, 0.35)', width: 2.5, trail: 'rgba(201, 220, 255, 0.35)', edge: ARROW_EDGE }, // Jagdmond
    spear: { shaft: '#8b6a48', head: '#f3e8cd', glow: null, width: 3.5, trail: 'rgba(234, 217, 180, 0.35)', edge: ARROW_EDGE },
    bladeWave: { shaft: '#dfe5ea', head: '#ffffff', glow: 'rgba(223, 229, 234, 0.6)', width: 7 }, // Talent „Klingenwelle“
  };

  // Nekromant (0.7 F5): dunkler Körper mit hellem Rand, damit das Violett nicht mit Episch oder Menüfarben verwechselt wird
  const SHADOW_EDGE = '#cdb4ff';
  function renderShadowForm(ctx, p, x, y, c) {
    const s = p.radius;
    const rot = Math.atan2(p.dirY, p.dirX);
    ctx.lineCap = 'round';
    ctx.lineWidth = s * 1.1;
    ctx.strokeStyle = c.trail;
    ctx.beginPath();
    ctx.moveTo(x - p.dirX * s * 4, y - p.dirY * s * 4);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = c.glow;
    ctx.beginPath();
    ctx.arc(x, y, s * 1.7, 0, TAU);
    ctx.fill();
    if (c.form === 'crescent') G.drawKit.crescentPath(ctx, x, y, s * 1.45, rot + Math.PI); // Bauch der Sichel zeigt in Flugrichtung
    else { // Speer: Raute, vorn lang
      const nx = -p.dirY, ny = p.dirX;
      ctx.beginPath();
      ctx.moveTo(x + p.dirX * s * 3.2, y + p.dirY * s * 3.2);
      ctx.lineTo(x - p.dirX * s * 0.3 + nx * s * 0.95, y - p.dirY * s * 0.3 + ny * s * 0.95);
      ctx.lineTo(x - p.dirX * s * 1.3, y - p.dirY * s * 1.3);
      ctx.lineTo(x - p.dirX * s * 0.3 - nx * s * 0.95, y - p.dirY * s * 0.3 - ny * s * 0.95);
      ctx.closePath();
    }
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(7, 4, 13, 0.75)';
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = SHADOW_EDGE;
    ctx.stroke();
    ctx.fillStyle = c.core;
    ctx.fill();
    if (c.form === 'spear') {
      ctx.lineWidth = Math.max(2, s * 0.4);
      ctx.strokeStyle = c.center;
      ctx.beginPath();
      ctx.moveTo(x - p.dirX * s * 0.6, y - p.dirY * s * 0.6);
      ctx.lineTo(x + p.dirX * s * 2.1, y + p.dirY * s * 2.1);
      ctx.stroke();
    }
  }

  function renderOrb(ctx, p, x, y, c) {
    if (c.form) return renderShadowForm(ctx, p, x, y, c);
    ctx.lineCap = 'round';
    ctx.lineWidth = p.radius * 1.3;
    ctx.strokeStyle = c.trail;
    ctx.beginPath();
    ctx.moveTo(x - p.dirX * p.radius * 2.5, y - p.dirY * p.radius * 2.5);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = c.glow;
    ctx.beginPath();
    ctx.arc(x, y, p.radius * 1.7, 0, TAU);
    ctx.fill();
    if (c.edge) { // dunkle Kontur: auf hellem Boden und vor Feuer-Gegnern erkennbar (0.7 F2)
      ctx.fillStyle = c.edge;
      ctx.beginPath();
      ctx.arc(x, y, p.radius + 1.4, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = c.core;
    ctx.beginPath();
    ctx.arc(x, y, p.radius, 0, TAU);
    ctx.fill();
    if (c.rim) {
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = c.rim;
      ctx.stroke();
    }
    ctx.fillStyle = c.center;
    ctx.beginPath();
    ctx.arc(x, y, p.radius * 0.45, 0, TAU);
    ctx.fill();
    if (c.ring) {
      ctx.strokeStyle = c.ring;
      ctx.stroke();
    }
    if (c.sparks) { // zwei Türkis-Funken kreisen um den Kern (Lage aus der Flugstrecke, keine Zufallszahlen)
      const a = p.travelled * 0.05;
      const rr = p.radius * 1.35;
      ctx.fillStyle = c.sparks;
      ctx.fillRect(x + Math.cos(a) * rr - 1, y + Math.sin(a) * rr - 1, 2, 2);
      ctx.fillRect(x - Math.cos(a) * rr - 1, y - Math.sin(a) * rr - 1, 2, 2);
    }
  }

  function renderMagicBolt(ctx, p, x, y, mageLook) {
    // Schweif
    ctx.lineCap = 'round';
    ctx.lineWidth = p.radius * 1.2;
    ctx.strokeStyle = 'rgba(47, 214, 196, 0.4)';
    ctx.beginPath();
    ctx.moveTo(x - p.dirX * 26, y - p.dirY * 26);
    ctx.lineTo(x, y);
    ctx.stroke();
    // Leuchten + Kern
    ctx.fillStyle = 'rgba(224, 176, 74, 0.35)';
    ctx.beginPath();
    ctx.arc(x, y, p.radius * 1.9, 0, TAU);
    ctx.fill();
    if (mageLook && G.effectData.mageFx) { // dunkle Kontur (0.7 F2), Spielfigur Magier
      ctx.fillStyle = G.effectData.mageFx.boltEdge;
      ctx.beginPath();
      ctx.arc(x, y, p.radius + 1.3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = '#2fd6c4';
    ctx.beginPath();
    ctx.arc(x, y, p.radius, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#fff0c0';
    ctx.beginPath();
    ctx.arc(x, y, p.radius * 0.45, 0, TAU);
    ctx.fill();
  }

  function renderArrow(ctx, p, x, y, style) {
    const tailX = x - p.dirX * 20;
    const tailY = y - p.dirY * 20;
    if (style.trail) { // Lichtschweif
      ctx.lineCap = 'round';
      ctx.lineWidth = 4;
      ctx.strokeStyle = style.trail;
      ctx.beginPath();
      ctx.moveTo(x - p.dirX * 52, y - p.dirY * 52);
      ctx.lineTo(x, y);
      ctx.stroke();
    }
    if (style.glow) {
      ctx.fillStyle = style.glow;
      ctx.beginPath();
      ctx.arc(x, y, 7 + p.radius * 0.5, 0, TAU);
      ctx.fill();
    }
    if (style.edge) { // dunkle Kontur um Schaft und Spitze
      ctx.lineCap = 'round';
      ctx.lineWidth = style.width + 2.4;
      ctx.strokeStyle = style.edge;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(x + p.dirX * 4, y + p.dirY * 4);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';
    ctx.lineWidth = style.width;
    ctx.strokeStyle = style.shaft;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(x, y);
    ctx.stroke();
    // Spitze
    const nx = -p.dirY;
    const ny = p.dirX;
    ctx.fillStyle = style.head;
    ctx.beginPath();
    ctx.moveTo(x + p.dirX * 6, y + p.dirY * 6);
    ctx.lineTo(x + nx * 3, y + ny * 3);
    ctx.lineTo(x - nx * 3, y - ny * 3);
    ctx.closePath();
    ctx.fill();
    // Befiederung
    ctx.strokeStyle = '#e8e8e8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(tailX - p.dirX * 4 + nx * 4, tailY - p.dirY * 4 + ny * 4);
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(tailX - p.dirX * 4 - nx * 4, tailY - p.dirY * 4 - ny * 4);
    ctx.stroke();
  }

  G.Projectile = Projectile;
})();
