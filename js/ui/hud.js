// HUD auf dem Canvas (kein DOM im Game Loop): Klasse, Leben, Mana, Angriffsbereitschaft.
(function () {
  'use strict';
  const G = (window.G = window.G || {});
  // Textkontur aller HUD-Texte (0.7: einheitlich kräftig, damit Texte auch über dem gemalten Weltrand – Lava, All – lesbar bleiben)
  const OUTLINE = 'rgba(0, 0, 0, 0.9)';

  function bar(ctx, x, y, w, h, ratio, color, label) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = color;
    ctx.fillRect(x + 2, y + 2, Math.max(0, (w - 4) * ratio), h - 4);
    if (label) {
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, x + w / 2, y + h / 2 + 1);
    }
  }

  // Glüglü mit Tausenderpunkten, ab 1 Billion gekürzt. Text nur neu bauen, wenn sich der Betrag ändert.
  const gold = { amount: -1, text: '' };
  function goldText(amount) {
    if (gold.amount !== amount) {
      gold.amount = amount;
      const value = amount < 1e12
        ? amount.toLocaleString('de-DE')
        : amount.toLocaleString('de-DE', { notation: 'compact', maximumFractionDigits: 2 });
      gold.text = G.t('hud.glueglue', { amount: value });
    }
    return gold.text;
  }

  function renderProgress(ctx, progression, prestigeLevel) {
    const x = 16;
    const y = 16;
    const w = 220;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.lineWidth = 3;
    ctx.strokeStyle = OUTLINE;
    const levelText = prestigeLevel > 0
      ? G.t('hud.levelPrestige', { prestige: prestigeLevel, level: progression.level })
      : G.t('hud.level', { level: progression.level });
    ctx.strokeText(levelText, x, y + 12);
    ctx.fillStyle = '#e6edf3';
    ctx.fillText(levelText, x, y + 12);

    // Glüglü mit Münzsymbol: eigene Zeile unter der XP-Leiste, damit auch große Beträge nie in die Wellenanzeige laufen
    const coinX = x + 7;
    const coinY = y + 40;
    ctx.beginPath();
    ctx.arc(coinX, coinY + 7, 7, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd23f';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#a57a00';
    ctx.stroke();
    const gText = goldText(progression.glueglue);
    ctx.lineWidth = 3;
    ctx.strokeStyle = OUTLINE;
    ctx.strokeText(gText, coinX + 12, coinY + 12);
    ctx.fillStyle = '#ffd23f';
    ctx.fillText(gText, coinX + 12, coinY + 12);

    ctx.font = '11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const need = progression.xpToNext();
    bar(ctx, x, y + 20, w, 14, progression.xp / need, '#9b59ff', G.t('hud.xp', { xp: progression.xp, need }));
  }

  function renderHud(ctx, player, viewWidth, viewHeight, progression, prestigeLevel) {
    const def = player.classDef;
    if (!def) return;
    if (progression) renderProgress(ctx, progression, prestigeLevel || 0);

    const w = 220;
    const x = 16;
    let y = viewHeight - 16 - (player.maxMana > 0 ? 70 : 48);
    if (player.poisonTime > 0 || player.slowTime > 0) {
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.font = 'bold 12px system-ui, sans-serif';
      let sx = x + 90;
      if (player.poisonTime > 0) {
        ctx.fillStyle = '#7ddc3a';
        ctx.fillText(G.t('hud.poisoned', { seconds: Math.ceil(player.poisonTime) }), sx, y);
        sx += 110;
      }
      if (player.slowTime > 0) {
        ctx.fillStyle = '#6fc3ff';
        ctx.fillText(G.t('hud.slowed', { seconds: Math.ceil(player.slowTime) }), sx, y);
      }
    }

    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.lineWidth = 3;
    ctx.strokeStyle = OUTLINE;
    ctx.strokeText(def.name, x, y);
    ctx.fillStyle = def.colors.trim;
    ctx.fillText(def.name, x, y);
    y += 6;

    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    bar(ctx, x, y, w, 18, player.hp / player.maxHp, '#d64545', G.t('hud.hp', { hp: Math.ceil(player.hp), max: player.maxHp }));
    y += 22;
    if (player.maxMana > 0) {
      bar(ctx, x, y, w, 18, player.mana / player.maxMana, '#3d7be0', G.t('hud.mana', { mana: Math.floor(player.mana), max: player.maxMana }));
      y += 22;
    }
    // Angriffsbereitschaft (füllt sich während der Abklingzeit)
    const ready = 1 - Math.max(0, player.attackCooldown) / def.attack.cooldown;
    bar(ctx, x, y, w, 6, ready, ready >= 1 ? '#e6edf3' : '#8b949e', null);
  }

  // ---------- Fähigkeitenleiste (unten Mitte) ----------


  const EQUIP_RIGHT = 358; // so weit reicht die Ausrüstungsleiste samt Inventar-Füllstand
  const EQUIP_RIGHT_PAD = 430; // am Controller ist die Schrift dort größer
  // Texte mit Tastenhinweis: am Controller größer, damit man die Richtung des Steuerkreuzes erkennt
  const onPad = () => G.controls.device === 'pad';
  const ICON_FONT = '24px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

  // „5/9“ für die Schweif-Leiste, einmal erzeugt (keine Strings je Bild)
  const TAIL_LABELS = [];
  for (let i = 0; i <= 9; i++) TAIL_LABELS.push(i + '/9');
  // „−4“: so viele Schweife verbraucht die Fähigkeit beim nächsten Wirken (Geistkugel, Erwachen)
  const SPEND_LABELS = [];
  for (let i = 0; i <= 9; i++) SPEND_LABELS.push('−' + i);

  let abilityBarRight = 0;
  // „×3“ / „2/3“ für die Turm-Vorräte, einmal erzeugt
  const COUNT_LABELS = [];
  for (let i = 0; i <= 99; i++) COUNT_LABELS.push('×' + i);
  const SECONDS = [];
  for (let i = 0; i <= 120; i++) SECONDS.push(i + ' s');

  function renderAbilityBar(ctx, viewW, viewH, player, skillTree, abilities, pulseTime) {
    if (!player.classDef || !skillTree.classId) return;
    const size = 52;
    const gap = 8;
    const normal = skillTree.slots.length;
    const ultimate = skillTree.ultimate(); // eigener Platz rechts, nur wenn gewählt
    const count = ultimate ? normal + 1 : normal;
    const total = count * size + (count - 1) * gap + (ultimate ? gap : 0);
    // Schmaler Bildschirm: nicht über den Lebensbalken (links bis x = 236) legen
    const x0 = Math.max((viewW - total) / 2, Math.min(252, viewW - total - 8));
    const y0 = viewH - size - 22;
    const data = G.abilityData.byId;
    abilityBarRight = x0 + total; // für die Turm-Vorräte rechts daneben

    for (let i = 0; i < count; i++) {
      const isUltimate = i === normal;
      const id = isUltimate ? ultimate : skillTree.slots[i];
      const x = x0 + i * (size + gap) + (isUltimate ? gap : 0);
      ctx.fillStyle = 'rgba(13, 17, 23, 0.8)';
      ctx.fillRect(x, y0, size, size);
      if (isUltimate) {
        // goldener Rahmen außen; leuchtet heller, sobald sie bereit ist
        ctx.lineWidth = 3;
        // Pflicht-Schweife fehlen (Erwachen): wie Abklingzeit gedämpft
        const st = skillTree.getAbilityStats(id);
        const waiting = abilities.cooldownFor(id) > 0 || (st.tailMin > 0 && (!abilities.tails || abilities.tails.count < st.tailMin));
        ctx.strokeStyle = waiting ? 'rgba(255, 210, 63, 0.35)' : '#ffd23f';
        ctx.strokeRect(x - 2, y0 - 2, size + 4, size + 4);
      }
      ctx.lineWidth = 2;
      ctx.strokeStyle = id ? data[id].color : '#30363d';
      ctx.strokeRect(x + 1, y0 + 1, size - 2, size - 2);

      if (id) {
        const def = data[id];
        const stats = skillTree.getAbilityStats(id);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // Gezeichnetes Symbol (einmal je Größe zwischengespeichert, js/ui/icons.js); Emoji nur, falls keins da ist
        const art = G.icons && G.icons.ability(id);
        if (!art || !G.icons.draw(ctx, art, x + size / 2, y0 + size / 2, size - 8, def.color)) {
          ctx.font = ICON_FONT;
          ctx.fillStyle = '#ffffff';
          ctx.fillText(def.icon, x + size / 2, y0 + size / 2);
        }

        const manaCost = stats.manaCost * player.getManaCostMultiplier();
        const noMana = manaCost > player.mana;
        const cd = abilities.cooldownFor(id);
        if (cd > 0) {
          // Abklingzeit als dunkler Kreissektor + Sekunden
          const frac = Math.min(1, cd / abilities.maxCooldownFor(id));
          ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
          ctx.beginPath();
          ctx.moveTo(x + size / 2, y0 + size / 2);
          ctx.arc(x + size / 2, y0 + size / 2, size * 0.72, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
          ctx.closePath();
          ctx.save();
          ctx.beginPath();
          ctx.rect(x + 2, y0 + 2, size - 4, size - 4);
          ctx.clip();
          ctx.beginPath();
          ctx.moveTo(x + size / 2, y0 + size / 2);
          ctx.arc(x + size / 2, y0 + size / 2, size * 0.72, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
          ctx.font = 'bold 16px system-ui, sans-serif';
          ctx.lineWidth = 3;
          ctx.strokeStyle = OUTLINE;
          const txt = cd >= 1 ? String(Math.ceil(cd)) : cd.toFixed(1).replace('.', ',');
          ctx.strokeText(txt, x + size / 2, y0 + size / 2);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(txt, x + size / 2, y0 + size / 2);
        } else if (noMana) {
          ctx.fillStyle = 'rgba(30, 60, 140, 0.55)';
          ctx.fillRect(x + 2, y0 + 2, size - 4, size - 4);
        }
        if (stats.manaCost > 0) {
          ctx.font = 'bold 10px system-ui, sans-serif';
          ctx.textAlign = 'right';
          ctx.textBaseline = 'bottom';
          ctx.fillStyle = noMana ? '#ff7b72' : '#8fc8ff';
          ctx.fillText(String(Math.round(manaCost)), x + size - 4, y0 + size - 2);
        }
        // Schweife verbrauchen (Geistfüchsin): „−n“ links oben in Fuchsfeuer; fehlen Pflicht-Schweife (Erwachen nur bei 9),
        // ist der Platz türkis abgedunkelt und zeigt „n/9“
        if (stats.tailMax > 0 && abilities.tails && abilities.tails.data()) {
          const have = abilities.tails.count;
          const locked = stats.tailMin > have;
          if (locked && cd <= 0) {
            ctx.fillStyle = 'rgba(8, 40, 48, 0.6)';
            ctx.fillRect(x + 2, y0 + 2, size - 4, size - 4);
          }
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          ctx.lineWidth = 3;
          ctx.strokeStyle = OUTLINE;
          const lbl = locked ? TAIL_LABELS[Math.min(9, have)] : SPEND_LABELS[Math.min(9, abilities.tailSpendFor(stats))];
          ctx.strokeText(lbl, x + 4, y0 + 3);
          ctx.fillStyle = locked ? '#8fb8c0' : '#5fe3f0';
          ctx.fillText(lbl, x + 4, y0 + 3);
        }
        // Aufladungen (Talente): Anzahl links oben
        if (stats.charges > 1) {
          ctx.font = 'bold 12px system-ui, sans-serif';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'top';
          ctx.fillStyle = '#ffd23f';
          ctx.fillText(String(abilities.chargesFor(id)), x + 4, y0 + 3);
        }
        // Umschalt-Fähigkeit eingeschaltet: leuchtender Rahmen
        if (abilities.isToggled && abilities.isToggled(id)) {
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#ffffff';
          ctx.strokeRect(x - 1, y0 - 1, size + 2, size + 2);
        }
      } else {
        ctx.font = '18px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#484f58';
        ctx.fillText('–', x + size / 2, y0 + size / 2);
      }

      ctx.font = onPad() ? 'bold 14px system-ui, sans-serif' : 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.lineWidth = 3;
      ctx.strokeStyle = OUTLINE;
      const keys = G.controlText.slotLabel(i); // zwischengespeichert, am Handy leer
      ctx.strokeText(keys, x + size / 2, y0 + size + 3);
      ctx.fillStyle = '#c9d1d9';
      ctx.fillText(keys, x + size / 2, y0 + size + 3);
    }

    // Geistfüchsin: Geistenergie bis zum nächsten Schweif als schmale Leiste über den Plätzen (Anzahl sieht man an der Figur)
    const tails = abilities.tails && abilities.tails.count > 0 ? abilities.tails : null;
    let lift = 0;
    if (tails) {
      const d = tails.data();
      const full = tails.count >= d.max;
      const by = y0 - 7;
      const bw = total - 34;
      ctx.fillStyle = 'rgba(13, 17, 23, 0.8)';
      ctx.fillRect(x0 - 1, by - 1, bw + 2, 6);
      ctx.fillStyle = full ? '#e2b84a' : '#5fe3f0';
      ctx.fillRect(x0, by, bw * tails.fraction(), 4);
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = OUTLINE;
      const label = TAIL_LABELS[tails.count] || '';
      ctx.strokeText(label, x0 + total, by + 2);
      ctx.fillStyle = full ? '#e2b84a' : '#dffbff';
      ctx.fillText(label, x0 + total, by + 2);
      lift = 10;
    }

    // Hinweis auf freie Talentpunkte (nur wenn die Klasse Talentbäume hat)
    const points = player.talents && player.talents.trees().length ? player.talents.availablePoints() : 0;
    if (points > 0) {
      const pulse = 0.6 + 0.4 * Math.sin(pulseTime * 5);
      ctx.font = onPad() ? 'bold 18px system-ui, sans-serif' : 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      const txt = G.t('hud.talentPoints', { count: points, key: G.controlText.hint('menuSkills') });
      // Über der Fähigkeitenleiste; ohne Mana liegt die Ausrüstungsleiste tiefer → Text rechts daneben halten
      const half = ctx.measureText(txt).width / 2 + 2;
      let tx = x0 + total / 2;
      if (player.maxMana <= 0) tx = Math.max(tx, (onPad() ? EQUIP_RIGHT_PAD : EQUIP_RIGHT) + half);
      tx = Math.min(tx, viewW - 6 - half);
      // 0.7 M4: auf dunklem, halbdurchsichtigem Schild, Schrift immer voll deckend (vorher pulste die Schrift bis 20 % → dunkelgelb auf dunkel);
      // nur der Rand pulst (0,8 Hz)
      const ty = y0 - 8 - lift, fs = onPad() ? 18 : 14, ph = fs + 10, pw = half * 2 + 16;
      ctx.fillStyle = 'rgba(14, 10, 30, 0.72)';
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(tx - pw / 2, ty - ph + 3, pw, ph, ph / 2); else ctx.rect(tx - pw / 2, ty - ph + 3, pw, ph);
      ctx.fill();
      ctx.globalAlpha = pulse;
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#ffd23f';
      ctx.stroke();
      ctx.globalAlpha = 1;
      ctx.lineWidth = 4;
      ctx.strokeStyle = OUTLINE;
      ctx.strokeText(txt, tx, ty);
      ctx.fillStyle = '#ffe680';
      ctx.fillText(txt, tx, ty);
    }
  }

  // ---------- Ausrüstung (unten links, über den Lebensbalken) ----------

  function renderEquipmentBar(ctx, viewW, viewH, player, inventory, time) {
    if (!player.classDef) return;
    const d = G.itemData;
    const size = 28;
    const gap = 4;
    const x0 = 16;
    const y0 = viewH - 16 - (player.maxMana > 0 ? 70 : 48) - 24 - size;
    for (let i = 0; i < d.slotOrder.length; i++) {
      const slot = d.slotOrder[i];
      const item = inventory.equippedItem(slot);
      const x = x0 + i * (size + gap);
      // Gezeichnetes Symbol mit Seltenheitsrahmen (gecacht); leerer Platz: dunkle Fläche + Silhouette
      if (item) G.icons.drawItem(ctx, item, x + size / 2, y0 + size / 2, size, true);
      else {
        ctx.fillStyle = 'rgba(13, 17, 23, 0.75)';
        ctx.fillRect(x, y0, size, size);
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#30363d';
        ctx.strokeRect(x + 1, y0 + 1, size - 2, size - 2);
        G.icons.draw(ctx, d.slots[slot].symbol, x + size / 2, y0 + size / 2, size, null, null, 'slot');
      }
    }
    // Inventar-Füllstand
    const full = inventory.isFull();
    ctx.font = onPad() ? 'bold 15px system-ui, sans-serif' : 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = OUTLINE;
    const txt = full
      ? G.t('hud.inventoryFull', { count: inventory.count, capacity: d.capacity, key: G.controlText.tag('menuInventory') })
      : G.t('hud.inventory', { count: inventory.count, capacity: d.capacity, key: G.controlText.tag('menuInventory') });
    const tx = x0 + d.slotOrder.length * (size + gap) + 4;
    ctx.strokeText(txt, tx, y0 + size / 2);
    ctx.fillStyle = full ? '#ff7b72' : '#c9d1d9';
    ctx.fillText(txt, tx, y0 + size / 2);
  }

  // ---------- Turm-Vorräte (T6 Teil 2): Heiltrank und Kampf-Buffs rechts neben der Fähigkeitsleiste, nur in einer Turm-Ebene ----------
  // info: TowerConsumables.hudInfo() (wiederverwendetes Objekt)
  // Symbol eines Vorrats: gezeichnet (G.icons, gebacken), ohne Symbol-Daten das alte Emoji (0.7 M4)
  function supplyIcon(ctx, art, icon, cx, cy, size, color) {
    if (art && G.icons && G.icons.has(art) && G.icons.draw(ctx, art, cx, cy, size, color)) return;
    ctx.font = Math.round(size * 0.8) + 'px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(icon, cx, cy);
  }
  const BUFF_ART = 'sup-buff';
  const badgeColor = (art) => (G.symbolData && art && art.startsWith('bd-') && G.symbolData.badgeColors[art.slice(3)]) || '#ffffff'; // nur Talent-Abzeichen bd-<Wirkung>

  function supplySlot(ctx, x, y, size, icon, color, count, dim, keyLabel, art) {
    ctx.fillStyle = 'rgba(13, 17, 23, 0.8)';
    ctx.fillRect(x, y, size, size);
    ctx.lineWidth = 2;
    ctx.strokeStyle = dim ? '#30363d' : color;
    ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
    ctx.globalAlpha = dim ? 0.4 : 1;
    supplyIcon(ctx, art, icon, x + size / 2, y + size / 2, Math.round(size * 0.68), color);
    ctx.globalAlpha = 1;
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.lineWidth = 3;
    ctx.strokeStyle = OUTLINE;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    const n = COUNT_LABELS[Math.min(99, count)];
    ctx.strokeText(n, x + size - 3, y + size - 2);
    ctx.fillStyle = count > 0 ? '#e6edf3' : '#ff7b72';
    ctx.fillText(n, x + size - 3, y + size - 2);
    if (keyLabel) { // Taste unter dem Platz wie bei der Fähigkeitsleiste („1 / Q“)
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.strokeText(keyLabel, x + size / 2, y + size + 4);
      ctx.fillStyle = '#c9d1d9';
      ctx.fillText(keyLabel, x + size / 2, y + size + 4);
    }
  }

  function renderTowerSupplies(ctx, viewW, viewH, info) {
    const size = 44, gap = 6;
    let x = abilityBarRight + 18;
    let y = viewH - size - 22;
    if (x + size * 2 + gap > viewW - 8) { x = viewW - 8 - size * 2 - gap; y -= 60; } // schmal: über die Leiste
    // Heiltrank: Vorrat, Abklingzeit als Kreissektor, darunter „genutzt/je Lauf“
    const left = info.potionMax - info.potionUsed;
    supplySlot(ctx, x, y, size, '🧪', '#ff6b8a', info.potionStock, info.potionStock <= 0 || left <= 0, G.controlText.label('towerPotion'), G.towerData && G.towerData.shop.potion.art);
    if (info.potionCd > 0) {
      const frac = Math.min(1, info.potionCd / info.potionCdMax);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 2, y + 2, size - 4, size - 4);
      ctx.clip();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
      ctx.beginPath();
      ctx.moveTo(x + size / 2, y + size / 2);
      ctx.arc(x + size / 2, y + size / 2, size * 0.72, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      ctx.font = 'bold 18px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = OUTLINE;
      const t = SECONDS[Math.min(120, Math.ceil(info.potionCd))];
      ctx.strokeText(t, x + size / 2, y + size / 2 - 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(t, x + size / 2, y + size / 2 - 4);
      ctx.font = 'bold 13px system-ui, sans-serif';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      const n = COUNT_LABELS[Math.min(99, info.potionStock)];
      ctx.strokeText(n, x + size - 3, y + size - 2);
      ctx.fillStyle = '#e6edf3';
      ctx.fillText(n, x + size - 3, y + size - 2);
    }
    // Lauf-Grenze als kleine Punkte unter dem Trank
    for (let i = 0; i < info.potionMax; i++) {
      ctx.fillStyle = i < left ? '#ff6b8a' : '#30363d';
      ctx.fillRect(x + 6 + i * 12, y - 7, 8, 4);
    }
    // Kampf-Buffs: ein Knopf wirkt alle vorrätigen; laufende Buffs als Symbole mit Restbalken darüber
    const bx = x + size + gap;
    supplySlot(ctx, bx, y, size, '✨', '#a874ff', info.buffStock, info.buffStock <= 0, G.controlText.label('towerBuff'), BUFF_ART);
    const act = info.active;
    for (let i = 0; i < act.length; i++) {
      const b = act[i];
      const ax = Math.min(x, viewW - 8 - act.length * 30) + i * 30, ay = y - 42; // 0.7 M4: 28 px statt 24 (Symbol 24 px, art-director), nie über den Rand
      ctx.fillStyle = 'rgba(13, 17, 23, 0.8)';
      ctx.fillRect(ax, ay, 28, 28);
      supplyIcon(ctx, b.art, b.icon, ax + 14, ay + 13, 24, badgeColor(b.art));
      ctx.fillStyle = '#a874ff';
      ctx.fillRect(ax, ay + 26, 28 * Math.max(0, b.remaining / b.duration), 2);
    }
  }

  // ---------- Name und Titel über der Spielfigur (Weltkoordinaten) ----------

  // frame: Farbe des Namensrahmens aus Quillons Kammer (T6 Teil 2) oder null
  function renderPlayerName(ctx, x, y, radius, name, title, frame) {
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    const top = y - radius - (title ? 22 : 10);
    ctx.font = 'bold 12px system-ui, sans-serif';
    if (frame) {
      const w = ctx.measureText(name).width + 14;
      ctx.fillStyle = 'rgba(13, 17, 23, 0.6)';
      ctx.fillRect(x - w / 2, top - 15, w, 17);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = frame;
      ctx.strokeRect(x - w / 2, top - 15, w, 17);
      ctx.fillStyle = frame;
      ctx.fillRect(x - w / 2 - 3, top - 9, 3, 5); // kleine Zierecken links/rechts
      ctx.fillRect(x + w / 2, top - 9, 3, 5);
    }
    ctx.lineWidth = 3;
    ctx.strokeStyle = OUTLINE;
    ctx.strokeText(name, x, top);
    ctx.fillStyle = '#ffffff';
    ctx.fillText(name, x, top);
    if (title) {
      ctx.font = 'italic 11px system-ui, sans-serif';
      ctx.strokeText(title, x, top + (frame ? 19 : 13));
      ctx.fillStyle = '#ffd23f';
      ctx.fillText(title, x, top + (frame ? 19 : 13));
    }
  }

  // ---------- Quest-Übersicht (rechts oben) ----------

  function renderQuestTracker(ctx, viewW, quests) {
    const active = [];
    for (const q of quests.daily.quests) if (!q.done) active.push(q);
    for (const q of quests.weekly.quests) if (!q.done) active.push(q);
    if (active.length === 0) return;
    const w = 210;
    const x = viewW - w - 16;
    let y = 64;
    ctx.fillStyle = 'rgba(13, 17, 23, 0.6)';
    ctx.fillRect(x - 8, y - 4, w + 16, 18 + Math.min(4, active.length) * 30);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.font = onPad() ? 'bold 15px system-ui, sans-serif' : 'bold 11px system-ui, sans-serif';
    ctx.fillStyle = onPad() ? '#e6edf3' : '#8b949e';
    ctx.fillText(G.t('hud.quests', { key: G.controlText.tag('menuJournal') }), x, onPad() ? y - 4 : y);
    y += 16;
    for (let i = 0; i < active.length && i < 4; i++) {
      const info = quests.periodProgress(active[i]);
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillStyle = '#e6edf3';
      ctx.fillText(info.def.name, x, y);
      const label = info.def.metric === 'playTime'
        ? G.t('hud.questMinutes', { progress: Math.floor(info.progress / 60), target: Math.floor(info.target / 60) })
        : `${Math.floor(info.progress)}/${info.target}`;
      ctx.textAlign = 'right';
      ctx.fillStyle = '#8b949e';
      ctx.fillText(label, x + w, y);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#21262d';
      ctx.fillRect(x, y + 15, w, 5);
      ctx.fillStyle = quests.weekly.quests.includes(active[i]) ? '#b072ff' : '#3fb950';
      ctx.fillRect(x, y + 15, w * Math.min(1, info.progress / info.target), 5);
      y += 30;
    }
  }

  G.renderHud = renderHud;
  G.renderAbilityBar = renderAbilityBar;
  G.renderTowerSupplies = renderTowerSupplies;

  // Talent-Stapel und Ladeanzeigen über der Fähigkeitenleiste (nur aktive; reines Zeichnen, keine Allokation)
  function renderTalentHud(ctx, viewW, viewH, player) {
    const fx = player.talentFx;
    if (!fx || !player.classDef) return;
    const items = fx.hudItems();
    const size = 52;
    const total = 4 * size + 3 * 8;
    let x = Math.max((viewW - total) / 2, Math.min(252, viewW - total - 8));
    const y = viewH - size - 22 - 50;
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    for (let i = 0; i < items.stacks.length; i++) {
      const s = items.stacks[i];
      if (s.count <= 0 || s.def.hidden) continue;
      const label = `${s.def.label || talentName(s.talentId)} ×${s.count}`;
      const w = ctx.measureText(label).width + 12;
      ctx.fillStyle = 'rgba(13, 17, 23, 0.8)';
      ctx.fillRect(x, y - 9, w, 18);
      ctx.strokeStyle = s.def.color || '#ffd23f';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 0.5, y - 8.5, w - 1, 17);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, x + 6, y);
      x += w + 6;
    }
    for (let i = 0; i < items.meters.length; i++) {
      const m = items.meters[i];
      if (m.def.hidden) continue;
      const w = 90;
      const k = Math.min(1, m.value / m.def.max);
      ctx.fillStyle = 'rgba(13, 17, 23, 0.8)';
      ctx.fillRect(x, y - 9, w, 18);
      ctx.fillStyle = m.def.color || '#7fe3ff';
      ctx.fillRect(x + 1, y - 8, (w - 2) * k, 16);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(m.def.label || talentName(m.talentId), x + 5, y);
      x += w + 6;
    }
  }

  function talentName(id) {
    const e = G.talentData && G.talentData.byId[id];
    return e ? e.talent.name : '';
  }

  G.renderTalentHud = renderTalentHud;
  G.renderEquipmentBar = renderEquipmentBar;
  G.renderPlayerName = renderPlayerName;
  G.renderQuestTracker = renderQuestTracker;
})();
