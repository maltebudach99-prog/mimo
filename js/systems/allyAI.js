// Gemeinsames Verhalten aller Verbündeten (Begleiter, Klassenbestie, Schattendiener, Rudelwölfe):
// folgen, Beute in der Nähe des Spielers jagen, angreifen. Angriffe immer mit noProc (keine MIMO-Effekte).
//
// e   Entität: { x, y, prevX, prevY, radius, facing, anim, cooldown, lunge }
// def Werte:   { speed, attack: { kind, damage, cooldown, range, arc?, aggro?, projectile?, effects? }, visual: { glow } }
// env Umfeld (wird wiederverwendet, keine Allokation pro Tick):
//     { player, enemies, combat, opts, homeX, homeY, damageMult, speedMult, attackSpeedMult?, critMultAdd?, focus, snap }
//     focus: festes Ziel (z. B. Befehl „Fass!“), snap(e): zu weit weg → zum Spieler setzen
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  function nearestEnemy(list, x, y, range) {
    let best = null;
    let bestD = range * range;
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      if (!t.alive) continue;
      const dx = t.x - x;
      const dy = t.y - y;
      const d = dx * dx + dy * dy;
      if (d < bestD) {
        bestD = d;
        best = t;
      }
    }
    return best;
  }

  const steerOut = { x: 0, y: 0 };
  const flowOut = { x: 0, y: 0 }; // Dungeon-Wegeraster (0.10 D2c)
  const dangerOut = { x: 0, y: 0 }; // Fluchtrichtung aus Boss-Warnflächen (env.danger, 0.6 T4)

  function update(e, def, dt, env) {
    const p = env.player;
    const a = def.attack;
    e.anim += dt;
    if (G.obstacles.active) G.obstacles.decaySide(e, dt); // Turm-Raum: gemerkte Umgehungsseite nach 1 s ohne Kontakt vergessen
    if (!a) return; // ohne Angriff (Köder, z. B. Trugbild): bleibt stehen, Gegner kommen über die Bedrohung (threat)
    if (e.lunge > 0) e.lunge -= dt;

    // Nahkämpfer jagen Gegner in der Nähe des Spielers (oder ihr Befehlsziel), sonst folgen alle
    const focus = env.focus && env.focus.alive ? env.focus : null;
    let prey = focus || (a.kind === 'melee' ? nearestEnemy(env.enemies, p.x, p.y, a.aggro || 280) : null);
    if (prey && !focus && G.obstacles.walls && G.obstacles.walls.segment(e.x, e.y, prey.x, prey.y, 0) < 1) prey = null; // Dungeon: Beute hinter der Wand nicht jagen
    let tx;
    let ty;
    if (prey) {
      const ang = Math.atan2(e.y - prey.y, e.x - prey.x);
      const stop = prey.radius + e.radius + (a.kind === 'melee' ? a.range * 0.5 : Math.min(a.range * 0.6, 200));
      tx = prey.x + Math.cos(ang) * stop;
      ty = prey.y + Math.sin(ang) * stop;
    } else {
      tx = env.homeX;
      ty = env.homeY;
    }
    // Eigene Turm-Bosse (0.6 T4): Warnflächen und Bodenzonen des Bosses meiden – aus der Fläche heraus, nie hinein
    if (env.danger) {
      if (env.danger(e.x, e.y, e.radius, dangerOut)) {
        tx = e.x + dangerOut.x * 160;
        ty = e.y + dangerOut.y * 160;
      } else if (env.danger(tx, ty, e.radius, dangerOut)) {
        tx = e.x;
        ty = e.y;
      }
    }
    const dx = tx - e.x;
    const dy = ty - e.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist > 700) {
      if (env.snap) env.snap(e); // zu weit weg (z. B. Sprung/Teleport)
    } else if (dist > 4) {
      const speed = def.speed * (env.speedMult || 1) * (dist > 200 ? 1.8 : 1);
      const step = Math.min(dist, speed * dt);
      let ux = dx / dist;
      let uy = dy / dist;
      const O = G.obstacles;
      // Dungeon (0.10 D2c): beim Folgen mit einer Wand dazwischen dem Wegeraster zum Spieler nach (um Ecken, durch Gänge)
      if (O.walls && !prey && O.walls.segment(e.x, e.y, tx, ty, 0) < 1 && O.walls.flowDir(e.x, e.y, flowOut)) {
        ux = flowOut.x;
        uy = flowOut.y;
      }
      if (O.active) { // Turm-Raum: um Säulen herum, an Kanten entlang
        O.steer(e, ux, uy, Math.min(dist, e.radius + 60), steerOut, tx, ty);
        ux = steerOut.x;
        uy = steerOut.y;
      }
      e.x += ux * step;
      e.y += uy * step;
      if (O.active) O.resolve(e);
      if (e.lunge <= 0) e.facing = Math.atan2(dy, dx);
    }

    // Angreifen
    e.cooldown -= dt;
    if (e.cooldown > 0) return;
    const target = a.kind === 'melee' ? prey : focus || nearestEnemy(env.enemies, e.x, e.y, a.range);
    if (!target) return;
    const gap = Math.sqrt((target.x - e.x) ** 2 + (target.y - e.y) ** 2) - target.radius - e.radius;
    if (a.kind === 'melee' ? gap > a.range : gap > a.range + target.radius) return; // noch nicht nah genug
    // Angriffstempo getrennt vom Lauftempo (Talente), sonst wie bisher über speedMult
    e.cooldown = a.cooldown / (env.attackSpeedMult || env.speedMult || 1);
    const angle = Math.atan2(target.y - e.y, target.x - e.x);
    e.facing = angle;
    e.lunge = 0.2;
    e.lastTarget = target; // für Talente („Ziel der Bestie“)
    const o = env.opts;
    o.noProc = true;
    o.critChance = p.getCritChance();
    o.critMultiplier = p.getCritMultiplier() + (env.critMultAdd || 0);
    o.effects = a.effects || null;
    const damage = a.damage * p.getDamageMultiplier() * (env.damageMult || 1);
    if (a.kind === 'projectile') {
      env.combat.fireProjectiles(a.projectile, e, angle, 1, 0, damage, 'companion', o);
    } else {
      // Nahkampf: zubeißen/zuschlagen (alle Gegner im kleinen Bogen vor dem Verbündeten)
      env.combat.hitArc(e.x, e.y, angle, a.range + target.radius + e.radius, (a.arc * Math.PI) / 360, damage, o);
      env.combat.spawnEffect('spark', target.x, target.y, 14, 0.2, def.visual.glow);
    }
  }

  // Heller Rand knapp außerhalb des Körpers, auch beim Zuschlagen
  function strokeRim(ctx, e, v, x, y, r, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(x, y, r * (e.lunge > 0 ? 1.12 : 1) * (v.shape === 'dragon' ? 1.2 : 1) + 3, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Zeichnet einen Verbündeten mit den Gestalten der Gegner (enemyVisuals.SHAPES)
  function render(ctx, e, v, alpha, opts) {
    const x = e.prevX + (e.x - e.prevX) * alpha;
    let y = e.prevY + (e.y - e.prevY) * alpha;
    const floating = v.shape === 'crystal' || v.shape === 'dragon';
    if (floating) y -= 8 + Math.sin(e.anim * 3) * 3;
    const ha = G.enemyVisuals.hexAlpha;
    const scale = opts && opts.scale ? opts.scale : 1;
    const r = e.radius * scale;
    if (opts && opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.beginPath();
    ctx.ellipse(x, e.y + (opts && opts.detail ? r * 1.3 : 8), r, r * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    if (!(opts && opts.noGlow)) { // Titelbildschirm leuchtet selbst (weich)
      const soft = opts && opts.softGlow; // große Diener: kleiner, schwacher Lichthof
      ctx.fillStyle = ha(v.glow, (0.18 + 0.08 * Math.sin(e.anim * 4)) * (soft ? 0.4 : 1));
      ctx.beginPath();
      ctx.arc(x, y, r * (soft ? 1.3 : 1.8), 0, Math.PI * 2);
      ctx.fill();
    }
    const hurt = opts && opts.hurt;
    if (opts && opts.rim && !hurt) strokeRim(ctx, e, v, x, y, r, opts.rim, 2.5);
    ctx.save();
    ctx.translate(x, y);
    if (v.ghost) ctx.globalAlpha *= v.look ? 0.82 : 0.65; // gezeichnete Begleiter: Teile überlappen sich, sonst Flecken
    if (e.lunge > 0) ctx.scale(1.12, 1.12);
    ctx.rotate(e.facing);
    if (opts && opts.detail) G.enemyVisuals.drawDetail(ctx, v.shape, r, e.anim, v); // große Ansicht (Titelbildschirm)
    else if (v.look && G.companionLook) G.companionLook.draw(ctx, v.look, r, e.anim); // Begleiter (0.7 F8)
    else G.enemyVisuals.SHAPES[v.shape](ctx, r, e.anim, v);
    // Rüstungsteile (Talent „Kriegsbestie“): Stahlplatte auf dem Rücken mit Nieten
    if (opts && opts.armor) {
      ctx.fillStyle = '#9aa4b2';
      ctx.strokeStyle = '#4a525e';
      ctx.lineWidth = Math.max(1, r * 0.08);
      ctx.beginPath();
      ctx.ellipse(-r * 0.15, 0, r * 0.55, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#e6edf3';
      ctx.beginPath();
      ctx.arc(-r * 0.45, 0, r * 0.07, 0, Math.PI * 2);
      ctx.moveTo(r * 0.22, 0);
      ctx.arc(r * 0.15, 0, r * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
    // Treffer: kurz hell aufblitzen (nie rot – Rot gehört den Gegnern), Schattenwesen hellviolett, sonst weiß
    if (hurt) {
      ctx.globalAlpha *= 0.5;
      ctx.fillStyle = opts.rim || '#ffffff';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    if (hurt && opts.rim) strokeRim(ctx, e, v, x, y, r, opts.rim, 3.5); // Rand beim Aufblitzen über dem Körper: bleibt sichtbar
    ctx.globalAlpha = 1;
  }

  G.allyAI = Object.freeze({ update, render, nearestEnemy });
})();
