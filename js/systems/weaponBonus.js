// Waffenboni (0.8 W2): Würfel, deterministische Vergabe (Migration 22 → 23 und Ersatz beim Laden), Prüfung, Summen, Stärke, Text.
// Daten: js/data/weaponBonuses.js. Eine Waffe trägt item.bonuses = [{ type, value }] × 6, nie in item.stats (sonst kappt sie
// inventory.deserialize mit stats.max und das Verbessern würde sie mitskalieren).
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const D = () => G.weaponBonusData;

  // FNV-1a (32 Bit) – eigener Hash, nie Math.random (Speicher-Muss 2: gleiche Waffe → immer dieselben Boni)
  function hash32(str) {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    return h >>> 0;
  }

  // mulberry32: kleiner, fester Zufallsgenerator aus einem 32-Bit-Startwert
  function seeded(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function roundStep(v, step) {
    return step >= 1 ? Math.round(v) : Math.round(v * 10) / 10;
  }

  // Punkt auf der Waffenkraft-Skala (1 … 70) aus den Bändern
  function rollPoint(rnd) {
    const bands = D().bands;
    let total = 0;
    for (let i = 0; i < bands.length; i++) total += bands[i].share;
    let r = rnd() * total;
    let band = bands[bands.length - 1];
    for (let i = 0; i < bands.length; i++) {
      r -= bands[i].share;
      if (r < 0) { band = bands[i]; break; }
    }
    return band.lo + Math.floor(rnd() * (band.hi - band.lo + 1));
  }

  // Wert einer Bonusart aus einem Punkt der Skala (gleiche Bandform auf das eigene Maximum)
  function valueAt(type, point) {
    const d = D();
    const v = roundStep((point * type.max) / d.scale, type.step);
    return Math.max(type.step, Math.min(type.max, v));
  }

  // Sechs verschiedene Boni ziehen (Gewicht je Art, ohne Doppelte). minWeaponPower: Waffenkraft muss dabei sein und mindestens
  // diesen Wert haben (nur Migration alter legendärer Waffen) – fehlt sie, ersetzt sie den letzten gezogenen Bonus.
  function roll(rnd, minWeaponPower) {
    const d = D();
    const pool = d.order.slice();
    const out = [];
    while (out.length < d.count && pool.length > 0) {
      let total = 0;
      for (let i = 0; i < pool.length; i++) total += d.types[pool[i]].weight;
      let r = rnd() * total;
      let at = pool.length - 1;
      for (let i = 0; i < pool.length; i++) {
        r -= d.types[pool[i]].weight;
        if (r < 0) { at = i; break; }
      }
      const type = d.types[pool.splice(at, 1)[0]];
      out.push({ type: type.id, value: valueAt(type, rollPoint(rnd)) });
    }
    if (minWeaponPower > 0) {
      let wp = out.find((b) => b.type === 'weaponPower');
      if (!wp) {
        wp = { type: 'weaponPower', value: valueAt(d.types.weaponPower, rollPoint(rnd)) };
        out[out.length - 1] = wp;
      }
      wp.value = Math.max(minWeaponPower, wp.value);
    }
    return out;
  }

  // ---------- Hämmer (0.8 W3) – derselbe Würfel wie bei neuen Funden, roll() und deterministic() bleiben unverändert ----------

  // Eine Bonusart ziehen (Gewicht je Art), ohne die Arten in exclude; danach Band und Punkt wie in roll()
  function drawOne(rnd, exclude) {
    const d = D();
    const pool = d.order.filter((id) => exclude.indexOf(id) < 0);
    let total = 0;
    for (let i = 0; i < pool.length; i++) total += d.types[pool[i]].weight;
    let r = rnd() * total;
    let at = pool.length - 1;
    for (let i = 0; i < pool.length; i++) {
      r -= d.types[pool[i]].weight;
      if (r < 0) { at = i; break; }
    }
    const type = d.types[pool[at]];
    return { type: type.id, value: valueAt(type, rollPoint(rnd)) };
  }

  // Wandelhammer: alle Plätze neu (Art und Wert). keepIndex (Goldener Hammer): dieser Platz bleibt genau, die anderen ohne seine Art.
  // Gibt eine neue Liste zurück (die alte bleibt unverändert, für Zurücksetzen und Anzeige).
  function rerollAll(bonuses, rnd, keepIndex) {
    const d = D();
    const keep = keepIndex >= 0 && bonuses && bonuses[keepIndex] ? bonuses[keepIndex] : null;
    const used = keep ? [keep.type] : [];
    const out = [];
    for (let i = 0; i < d.count; i++) {
      if (keep && i === keepIndex) { out.push({ type: keep.type, value: keep.value }); continue; }
      const b = drawOne(rnd, used);
      used.push(b.type);
      out.push(b);
    }
    return out;
  }

  // Feinhammer: ein Platz neu (Art und Wert), die anderen fünf bleiben. Gezogen wird ohne deren Arten (keine Doppelten);
  // die bisherige Art des Platzes darf wiederkommen.
  function rerollOne(bonuses, index, rnd) {
    const others = [];
    for (let i = 0; i < bonuses.length; i++) if (i !== index) others.push(bonuses[i].type);
    const out = bonuses.map((b) => ({ type: b.type, value: b.value }));
    out[index] = drawOne(rnd, others);
    return out;
  }

  // Wahrscheinlichkeit, dass eine Art unter k gewichteten Zügen ohne Zurücklegen aus pool fehlt (genau, mit Merker je Restmenge)
  function missProb(pool, target, k) {
    const types = D().types;
    const memo = new Map();
    function rec(left, mask) {
      if (left === 0) return 1;
      const key = mask * 8 + left;
      if (memo.has(key)) return memo.get(key);
      let total = 0;
      for (let i = 0; i < pool.length; i++) if (!(mask & (1 << i))) total += types[pool[i]].weight;
      let p = 0;
      for (let i = 0; i < pool.length; i++) {
        if (mask & (1 << i) || pool[i] === target) continue;
        p += (types[pool[i]].weight / total) * rec(left - 1, mask | (1 << i));
      }
      memo.set(key, p);
      return p;
    }
    return rec(k, 0);
  }

  // Verteilung der Werte einer Art (Bänder gleichverteilt) → Wahrscheinlichkeit, dass ein neuer Wert unter cur liegt
  function belowProb(typeId, cur) {
    const d = D();
    const type = d.types[typeId];
    let total = 0;
    for (const band of d.bands) total += band.share;
    let p = 0;
    for (const band of d.bands) {
      const n = band.hi - band.lo + 1;
      for (let pt = band.lo; pt <= band.hi; pt++) if (valueAt(type, pt) < cur) p += band.share / total / n;
    }
    return p;
  }

  // Rückfrage beim Wandelhammer: Chance, dass die Waffenkraft danach kleiner ist als jetzt (auch: sie fällt ganz weg).
  // keepIndex = geschützter Platz (Goldener Hammer); ist es die Waffenkraft selbst, gibt es kein Risiko (null = Satz entfällt).
  function worseWeaponPowerChance(bonuses, keepIndex) {
    const d = D();
    const keep = keepIndex >= 0 && bonuses[keepIndex] ? bonuses[keepIndex] : null;
    if (keep && keep.type === 'weaponPower') return null;
    const cur = weaponPower({ bonuses });
    if (!(cur > 0)) return 0;
    const pool = d.order.filter((id) => !keep || id !== keep.type);
    const miss = missProb(pool, 'weaponPower', keep ? d.count - 1 : d.count);
    return miss + (1 - miss) * belowProb('weaponPower', cur);
  }

  // Feste Startboni einer MIMO-Waffe (Kopie) oder null
  function uniqueStart(uniqueId) {
    const list = uniqueId && Object.prototype.hasOwnProperty.call(D().uniqueStart, uniqueId) ? D().uniqueStart[uniqueId] : null;
    return list ? list.map((e) => ({ type: e[0], value: e[1] })) : null;
  }

  // Neuer Fund (Drop, Kiste, Schmiede, Turm): Zufall, MIMO-Waffen feste Startboni. Nur Waffen, sonst null.
  function forNewItem(item) {
    if (!item || item.type !== 'weapon') return null;
    return uniqueStart(item.uniqueId) || roll(Math.random, 0);
  }

  // Deterministische Vergabe aus id + baseId (Migration 22 → 23 und Ersatz für fehlende/kaputte Boni beim Laden).
  // Alte legendäre Waffen bekommen dabei mindestens migration.legendaryMinWeaponPower Waffenkraft (nicht bei neuen Funden).
  // Nie ändern: Derselbe Stand muss bei jedem Laden dieselben Boni ergeben (Bänder, Reihenfolge und Maxima in den Daten genauso).
  // Zum Vertrag gehört auch die Wurfreihenfolge je Bonus: erst die Art (Gewichte), dann Band und Punkt. tests/items.test.html prüft
  // Festwerte („feste Vergabe mit Festwerten“) – wird er rot, braucht es einen neuen Migrationsschritt statt einer Änderung.
  function deterministic(item) {
    if (!item || item.type !== 'weapon') return null;
    const fixed = uniqueStart(item.uniqueId);
    if (fixed) return fixed;
    const rnd = seeded(hash32(`${item.id}|${item.baseId}`));
    return roll(rnd, item.rarity === 'legendary' ? D().migration.legendaryMinWeaponPower : 0);
  }

  // Gespeicherte Boni prüfen: genau count Einträge, bekannte und verschiedene Arten, Wert > 0 (auf Schritt gerundet, höchstens max).
  // Gibt eine saubere Kopie zurück oder null (dann greift deterministic()).
  function sanitize(raw) {
    const d = D();
    if (!Array.isArray(raw) || raw.length !== d.count) return null;
    const seen = new Set();
    const out = [];
    for (const b of raw) {
      if (!b || typeof b !== 'object' || typeof b.type !== 'string' || !Object.prototype.hasOwnProperty.call(d.types, b.type)) return null;
      if (seen.has(b.type) || !Number.isFinite(b.value)) return null;
      const type = d.types[b.type];
      const v = Math.min(type.max, roundStep(b.value, type.step));
      if (!(v > 0)) return null;
      seen.add(b.type);
      out.push({ type: b.type, value: v });
    }
    return out;
  }

  // Leere Bonus-Summen (Teil von inventory.totals)
  function emptyTotals(t) {
    t.weaponPower = 0;
    t.bossDamage = 0;
    t.lifesteal = 0;
    const g = {};
    if (G.enemyGroupData) for (const id of G.enemyGroupData.order) g[id] = 0;
    t.groupDamage = g;
    return t;
  }

  // Boni einer getragenen Waffe in die Summen: Waffenkraft, Gruppe, Boss und Lebensraub eigen; Krit, Krit-Schaden und Angriffstempo
  // in die vorhandenen Werte (eine Rechnung, Plan Abschnitt 3)
  function addTotals(t, bonuses) {
    if (!bonuses) return;
    const types = D().types;
    for (const b of bonuses) {
      const type = types[b.type];
      if (!type) continue;
      if (type.group) t.groupDamage[type.group] = (t.groupDamage[type.group] || 0) + b.value;
      else t[b.type] += b.value;
    }
  }

  // Stärke der Boni (für Vergleich, Sortierung, Aufräumen; wird zu computeScore addiert)
  function score(bonuses) {
    if (!bonuses) return 0;
    const types = D().types;
    let s = 0;
    for (const b of bonuses) if (types[b.type]) s += types[b.type].score * b.value;
    return s;
  }

  function weaponPower(item) {
    if (!item || !item.bonuses) return 0;
    for (const b of item.bonuses) if (b.type === 'weaponPower') return b.value;
    return 0;
  }

  function num(n) {
    return String(Math.round(n * 10) / 10).replace('.', ',');
  }

  // Anzeigename einer Bonusart, z. B. „Stark gegen Humanoide“, „Waffenkraft“
  // Namen als feste Schlüssel (i18n-Prüfung: nur Text-Schlüssel); dieselben Schlüssel stehen als nameKey in weaponBonuses.js
  const NAMES = { weaponPower: () => G.t('bonus.weaponPower'), bossDamage: () => G.t('bonus.bossDamage'),
    critChance: () => G.t('bonus.critChance'), critDamage: () => G.t('bonus.critDamage'),
    attackSpeed: () => G.t('bonus.attackSpeed'), lifesteal: () => G.t('bonus.lifesteal') };
  function name(typeId) {
    const type = D().types[typeId];
    if (!type) return typeId;
    if (type.group) return G.t('bonus.vsGroup', { group: G.groupInfo ? G.groupInfo.name(type.group) : type.group });
    return NAMES[typeId] ? NAMES[typeId]() : typeId;
  }

  // Ganze Zeile, z. B. „Stark gegen Humanoide +18 %“
  function text(b) {
    return `${name(b.type)} +${num(b.value)}\u00a0%`; // geschütztes Leerzeichen: „+9 %“ bricht nie zwischen Zahl und Zeichen um
  }

  // Symbol-ID: Gruppensymbol oder das Symbol der Bonusart
  function icon(typeId) {
    const type = D().types[typeId];
    return !type ? null : type.group ? G.enemyGroupData.groups[type.group].icon : type.icon;
  }

  // Gezeichnetes Symbol als HTML (Inventar und Schmiede): Gruppenfarbe bzw. neutraler Akzent der Bonusart
  function iconHtml(typeId, size, cls) {
    const id = icon(typeId);
    const t = D().types[typeId];
    const accent = t && t.group ? G.enemyGroupData.groups[t.group].color : (t && t.accent) || null;
    return G.icons && id ? G.icons.html(id, size, accent, null, cls) : '';
  }

  G.weaponBonus = Object.freeze({ hash32, seeded, roll, rerollAll, rerollOne, worseWeaponPowerChance, forNewItem, deterministic, sanitize, emptyTotals, addTotals, score, weaponPower, name, text, icon, iconHtml, num });
})();
