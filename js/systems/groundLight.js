// Licht am Boden (seit 0.5 C Teil 3, Stilblatt Abschnitte 6, 15, 16). Reine Anzeige, gezeichnet direkt nach dem Boden
// (vor Bodeneffekten, Gegnern und Warnungen – abgedunkelt wird nur der Boden, nie Gegner, Spieler oder Warnungen).
// - Dunkle Welten (artStyle.feel.darkness je Welt-ID): Boden außerhalb des Lichtkreises um den Spieler abdunkeln –
//   erst ab Effektqualität Mittel (feel.darkFrom). Spieler und Zauber sind dort die Lichtquellen (alle Klassen).
// - Zauberlichter: Geschosse und Flächen des Spielers hellen den Boden additiv auf – in dunklen Welten für alle Klassen,
//   sonst nur für Klassen mit `spellLights` (js/data/classes.js, 0.5: Geistfüchsin) und nur auf Böden unter feel.lightGround.
// - Budget: höchstens feel.lights[qualität] Lichter je Bild (der Spieler zählt mit). Keine Allokation je Bild.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  // Helligkeit einer Bodenfarbe wie Stilblatt Abschnitt 15: (0,299 R + 0,587 G + 0,114 B) / 255
  function brightness(hex) {
    if (typeof hex !== 'string' || hex.length !== 7 || hex[0] !== '#') return 1;
    const n = parseInt(hex.slice(1), 16);
    return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
  }

  // Lichtfarbe: Farbton 0–35° (Rot/Orange) gehört den Gegnern → warmes Weiß; unbrauchbare Farben → kühles Weiß
  const safeCache = new Map();
  function safeColor(hex) {
    let c = safeCache.get(hex);
    if (c) return c;
    if (typeof hex !== 'string' || hex.length !== 7 || hex[0] !== '#') c = '#e8f0ff';
    else {
      const n = parseInt(hex.slice(1), 16);
      const r = ((n >> 16) & 255) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
      let h = 0;
      if (d > 0) h = max === r ? (((g - b) / d) % 6) * 60 : max === g ? ((b - r) / d + 2) * 60 : ((r - g) / d + 4) * 60;
      if (h < 0) h += 360;
      c = d > 0.15 && (h <= 35 || h >= 345) ? '#fff1d6' : hex;
    }
    safeCache.set(hex, c);
    return c;
  }

  class GroundLight {
    constructor({ player, combat, abilities, enemies }) {
      this.player = player;
      this.enemies = enemies || null; // EnemySystem: sightScale (Flüsterschatten, 0.6 T3 Teil 2)
      this.combat = combat;
      this.abilities = abilities;
      this.dark = 0;           // Abdunklung der aktuellen Welt (0 = keine)
      this.groundBright = 1;   // Helligkeit der Bodengrundfarbe
      this.quality = 'high';
      this.budget = G.artStyle.feel.lights.high;
      this.darkOn = true;
    }

    setWorld(world) {
      const feel = G.artStyle.feel;
      this.dark = (world && feel.darkness[world.id]) || 0;
      this.groundBright = world && world.theme ? brightness(world.theme.ground.base) : 1;
    }

    setQuality(quality) {
      const feel = G.artStyle.feel;
      this.quality = feel.lights[quality] !== undefined ? quality : 'high';
      this.budget = feel.lights[this.quality];
      this.darkOn = !!feel.darkFrom[this.quality];
    }

    // Radius des Lichtkreises: verkleinert durch einen Flüsterschatten (enemySystem.sightScale), nie unter sight.min (nur Boden –
    // Gegner, Geschosse und Warnungen liegen darüber und bleiben immer sichtbar)
    lightRadius() {
      const R = G.artStyle.feel.lightRadius;
      const k = this.enemies ? this.enemies.sightScale : 1;
      return k >= 1 ? R : Math.max(G.groundZoneData.sight.min, R * k);
    }

    // Abdunklung mit Boss-Zuschlag (Umbrakhal löscht Laternen: enemySystem.bossDark, höchstens defs.umbrakhal.dark.max)
    darkNow() {
      const add = this.enemies ? this.enemies.bossDark || 0 : 0;
      return add > 0 ? Math.max(this.dark, Math.min(G.bossData.defs.umbrakhal.dark.max, this.dark + add)) : this.dark;
    }

    // Gilt die Abdunklung gerade? (Tests, Leistungsmessung)
    darkActive() {
      return this.dark > 0 && this.darkOn;
    }

    render(ctx, vx, vy, vw, vh, alpha) {
      const p = this.player;
      if (!p.classDef) return;
      const feel = G.artStyle.feel, kit = G.drawKit;
      const px = p.prevX + (p.x - p.prevX) * alpha;
      const py = p.prevY + (p.y - p.prevY) * alpha;
      const darkWorld = this.dark > 0;
      if (darkWorld && this.darkOn) kit.darkness(ctx, vx, vy, vw, vh, px, py, this.lightRadius(), this.darkNow(), feel.darkColor);
      const spells = darkWorld || (p.classDef.spellLights && this.groundBright < feel.lightGround);
      if (!darkWorld && !spells) return;
      let left = this.budget;
      if (darkWorld) left--; // der Lichtkreis um den Spieler zählt als erste Lichtquelle (kein extra Schein: Messung C Teil 3)
      if (!spells || left <= 0) return;
      const sl = feel.spellLight;
      const x0 = vx - sl.radius, y0 = vy - sl.radius, x1 = vx + vw + sl.radius, y1 = vy + vh + sl.radius;
      // 1. Geschosse des Spielers (Verbündete nicht – ihr Licht käme in 0.6)
      const shots = this.combat.projectiles.active;
      for (let i = 0; i < shots.length && left > 0; i++) {
        const s = shots[i];
        if (s.allyKind || s.x < x0 || s.x > x1 || s.y < y0 || s.y > y1) continue;
        const el = s.element && G.drawKit.elementLook(s.element); // Optik je Klasse (0.7 F2)
        kit.light(ctx, s.x, s.y, sl.radius, safeColor(el ? el.color : ''), sl.alpha);
        left--;
      }
      // 2. Flächen der Fähigkeiten (Zonen, Felder)
      const zones = this.abilities.zones.active;
      for (let i = 0; i < zones.length && left > 0; i++) {
        const z = zones[i];
        if (z.delay > 0 || z.x < x0 || z.x > x1 || z.y < y0 || z.y > y1) continue;
        kit.light(ctx, z.x, z.y, Math.max(sl.radius, (z.stats && z.stats.radius) || 0), safeColor(z.color), sl.alpha * 0.8);
        left--;
      }
      const fields = this.abilities.fields;
      for (let i = 0; i < fields.length && left > 0; i++) {
        const f = fields[i];
        if (f.x < x0 || f.x > x1 || f.y < y0 || f.y > y1) continue;
        kit.light(ctx, f.x, f.y, Math.max(sl.radius, (f.stats && f.stats.radius) || 0), safeColor(f.color), sl.alpha * 0.8);
        left--;
      }
      // 3. Pinselstrich-Ringe (Irrlichterkreis, Sturmschweife, Irrlichtsturm; 0.5 C Teil 4b): Licht wächst mit dem Ring
      const fx = this.abilities.fx ? this.abilities.fx.active : null;
      for (let i = 0; fx && i < fx.length && left > 0; i++) {
        const f = fx[i];
        if (f.kind !== 'brushRing' || f.x < x0 || f.x > x1 || f.y < y0 || f.y > y1) continue;
        const k = f.time / f.duration;
        kit.light(ctx, f.x, f.y, Math.max(sl.radius, f.radius * (0.3 + 0.7 * k)), safeColor(f.color), sl.alpha * (1 - k));
        left--;
      }
      // 4. Spiegelbilder (Trugbild) leuchten wie Zauber
      const allies = this.abilities.summons ? this.abilities.summons.active : null;
      for (let i = 0; allies && i < allies.length && left > 0; i++) {
        const s = allies[i];
        if (!s.visual || !s.visual.mirror || s.x < x0 || s.x > x1 || s.y < y0 || s.y > y1) continue;
        kit.light(ctx, s.x, s.y, sl.radius, safeColor(s.visual.color), sl.alpha * 0.7);
        left--;
      }
    }
  }

  GroundLight.brightness = brightness;
  GroundLight.safeColor = safeColor;
  G.GroundLight = GroundLight;
})();
