// Versionsnummer des Speicherformats und Migrationsschritte.
//
// So wird das Speicherformat geändert:
//   1. CURRENT_VERSION um 1 erhöhen (z. B. auf 2).
//   2. In "steps" eine Funktion unter der ALTEN Versionsnummer eintragen,
//      die einen Spielstand von Version n auf n + 1 umbaut und ihn zurückgibt.
//
//   Beispiel (Version 1 → 2, Spieler bekommt Lebenspunkte):
//     1: function (save) {
//       save.data.player.hp = 100;
//       return save;
//     },
//
// Alte Spielstände durchlaufen beim Laden automatisch alle Schritte bis zur aktuellen Version.
// Einen Migrationsschritt nie nachträglich ändern oder löschen, wenn er schon veröffentlicht wurde.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  G.saveMigrations = Object.freeze({
    CURRENT_VERSION: 25,
    steps: Object.freeze({
      // 1 → 2: Klassenauswahl eingeführt. Alte Spielstände haben noch keine Klasse;
      // null bedeutet "Klasse muss gewählt werden" (Position und Spielzeit bleiben erhalten).
      1: function (save) {
        if (save.data.player && typeof save.data.player === 'object') {
          save.data.player.classId = null;
        }
        return save;
      },
      // 2 → 3: Wellen, XP/Stufe, Glüglü und Boss-Trophäen eingeführt. Alte Spielstände
      // starten bei Welle 1, Stufe 1 und 0 Glüglü (vorher gab es nichts davon).
      2: function (save) {
        if (!save.data.progression) {
          save.data.progression = { level: 1, xp: 0, glueglue: 0, trophies: 0, bossKills: {} };
        }
        if (!save.data.waves) {
          save.data.waves = { wave: 1, bestWave: 0 };
        }
        return save;
      },
      // 3 → 4: Verbesserungen beim Stufenaufstieg und Fähigkeitenbaum eingeführt.
      // Fähigkeitspunkte ergeben sich aus der Stufe (sind also sofort da). Für bereits
      // erreichte Stufen werden die verpassten Verbesserungs-Auswahlen nachgereicht.
      3: function (save) {
        const level = save.data.progression && Number.isInteger(save.data.progression.level) ? save.data.progression.level : 1;
        if (!save.data.upgrades) {
          save.data.upgrades = { stacks: {}, pending: Math.floor(level / 3) };
        }
        if (!save.data.skills) {
          const classId = save.data.player && save.data.player.classId ? save.data.player.classId : null;
          save.data.skills = { classId, ranks: {}, basicRank: 0, slots: [null, null, null, null] };
        }
        return save;
      },
      // 4 → 5: Item-System. Alte Spielstände starten mit leerem Inventar und ohne Ausrüstung.
      4: function (save) {
        if (!save.data.inventory) {
          save.data.inventory = {
            nextId: 1,
            items: [],
            equipped: { weapon: null, helmet: null, armor: null, boots: null, amulet: null, ring1: null, ring2: null },
          };
        }
        return save;
      },
      // 5 → 6: Glüglü-Shop mit Glücksbonus. Startet ohne Bonus und ohne geöffnete Kisten.
      5: function (save) {
        if (!save.data.shop) save.data.shop = { luck: 0, opened: {}, totalOpened: 0 };
        return save;
      },
      // 6 → 7: Statistik, Quests, Erfolge, Titel, Rangliste. Was sich aus dem alten Stand
      // ablesen lässt (Stufe, Welle, geöffnete Kisten), wird übernommen, der Rest beginnt bei 0.
      6: function (save) {
        const d = save.data;
        if (!d.stats) {
          d.stats = {
            highestLevel: d.progression && Number.isInteger(d.progression.level) ? d.progression.level : 1,
            highestWave: d.waves && Number.isInteger(d.waves.wave) ? d.waves.wave : 0,
            chestsOpened: d.shop && Number.isInteger(d.shop.totalOpened) ? d.shop.totalOpened : 0,
            playerName: 'Held',
            selectedTitle: 'adventurer',
          };
        }
        if (!d.quests) d.quests = { daily: null, weekly: null, challengesDone: {}, secretsDone: {}, titles: ['adventurer'] };
        if (!d.leaderboard) d.leaderboard = { runs: [], nextId: 1, currentRunId: null };
        return save;
      },
      // 7 → 8: Arenen und Begleiter. Bisheriger Wellenfortschritt gehört zum Verzauberten Wald;
      // wer dort schon Welle 10 geschafft hat, hat damit die Vulkanische Hölle freigeschaltet.
      // Begleiter, die durch bereits besiegte Bosse/Erfolge zustehen, schaltet das Spiel beim Laden frei.
      7: function (save) {
        const d = save.data;
        if (!d.worlds) {
          const w = d.waves || {};
          d.worlds = {
            current: 'forest',
            progress: { forest: { wave: Number.isInteger(w.wave) ? w.wave : 1, bestWave: Number.isInteger(w.bestWave) ? w.bestWave : 0 } },
            firstBossKills: {},
            knownUnlocked: ['forest'],
          };
        }
        if (!d.companions) d.companions = { owned: [], active: null };
        return save;
      },
      // 8 → 9: Crafting (Materialien, Rezepte, Item-Verbesserungen) und Prestige.
      // Vorhandene Items sind unverbessert (+0); bekannte Grundrezepte ergänzt das Spiel beim Laden.
      8: function (save) {
        const d = save.data;
        if (!d.crafting) d.crafting = { materials: {}, discovered: [] };
        if (!d.prestige) d.prestige = { level: 0, points: 0, ranks: {} };
        if (d.inventory && Array.isArray(d.inventory.items)) {
          for (const item of d.inventory.items) if (item && item.upgrade === undefined) item.upgrade = 0;
        }
        return save;
      },
      // 9 → 10: Politur – Einstellungen (Lautstärke, Effektqualität, Schadenszahlen, Bildschirmwackeln),
      // Transmog pro Platz und Herkunftswelt der Items. Alte Items haben keine Welt (schlichtes Aussehen).
      9: function (save) {
        const d = save.data;
        if (!d.settings) d.settings = { masterVolume: 0.7, sfxVolume: 0.8, uiVolume: 0.6, quality: 'high', damageNumbers: true, screenShake: true };
        if (d.inventory && typeof d.inventory === 'object') {
          if (!d.inventory.transmog || typeof d.inventory.transmog !== 'object') d.inventory.transmog = {};
          if (Array.isArray(d.inventory.items)) {
            for (const item of d.inventory.items) if (item && item.world === undefined) item.world = null;
          }
        }
        return save;
      },
      // 10 → 11 (Spielversion 0.1): Patchnotes. Wer schon gespielt hat, kennt Version 0.0 –
      // nach dem Update öffnen sich die Neuerungen deshalb einmal automatisch.
      10: function (save) {
        if (!save.data.patchnotes) save.data.patchnotes = { lastSeen: '0.0' };
        return save;
      },
      // 11 → 12 (Spielversion 0.2): Fähigkeiten-Ränge steigen automatisch mit der Stufe, Punkte fließen
      // in Talente. Bisher verteilte Ränge bleiben als Bestandsschutz erhalten (gelten, bis die Stufe sie
      // einholt; verfallen beim Prestige). Talente starten leer – alle Talentpunkte sind sofort frei.
      11: function (save) {
        const s = save.data.skills;
        if (s && typeof s === 'object') {
          const ranks = s.ranks && typeof s.ranks === 'object' ? s.ranks : {};
          s.legacyRanks = Object.assign({}, ranks);
          s.legacyBasicRank = Number.isInteger(s.basicRank) ? s.basicRank : 0;
          s.autoSlotted = Object.keys(ranks).filter((id) => ranks[id] > 0);
          delete s.ranks;
          delete s.basicRank;
        }
        if (!save.data.talents) save.data.talents = { byClass: {} };
        return save;
      },
      // 12 → 13 (Spielversion 0.3): Klassen-Meisterschaft. Leerer Stand (Saison, Marken und Stufen bei 0,
      // kein laufender Lauf); die aktuelle Saison wird beim Laden aus der Uhr bestimmt.
      12: function (save) {
        if (!save.data.mastery) save.data.mastery = { season: 0, maxTime: 0, thirdPage: false, classes: {}, run: null };
        return save;
      },
      // 13 → 14 (Spielversion 0.4): drei Spielstand-Plätze. Der laufende Ranglisten-Eintrag merkt sich seinen Platz
      // (alte Stände gehören immer zu Platz 1). Den Gerätestand legt der Startablauf an (js/save/slots.js).
      13: function (save) {
        const lb = save.data.leaderboard;
        if (lb && Array.isArray(lb.runs)) {
          for (const r of lb.runs) if (r && typeof r === 'object') r.slot = r.id === lb.currentRunId ? 1 : null;
        }
        return save;
      },
      // 14 → 15 (Spielversion 0.4): Ultimative Fähigkeiten kommen aus Ebene 6 der Talentbäume und haben einen eigenen Platz.
      //  - Ultimative aus den Plätzen 1–4 nehmen; wurde ein Platz frei, nicht ausgerüstete Fähigkeiten aus autoSlotted
      //    streichen, damit skillTree.sync() ihn mit einer vorhandenen füllt. legacyRanks bleiben.
      //  - Seelenklinge (neue Wirkung): Auf jeder Seite, die sie gewählt hat, Ebene 4–6 des Baums „Schattenkrieger“
      //    zurückgeben (nur der eine Punkt würde die Ebenen darüber ungültig machen und die ganze Seite leeren).
      //  - Merker für den einmaligen Hinweis (js/ui/ultimateNotice.js), bleibt bis zur Bestätigung.
      14: function (save) {
        const d = save.data;
        const s = d.skills && typeof d.skills === 'object' ? d.skills : null;
        const moved = { mage: 'blackHole', necromancer: 'shadowMonarch', beastmaster: 'wildBond' };
        const ultimate = s ? moved[s.classId] : null;
        if (ultimate) {
          const i = Array.isArray(s.slots) ? s.slots.indexOf(ultimate) : -1;
          if (i >= 0) s.slots[i] = null;
          if (Array.isArray(s.autoSlotted)) s.autoSlotted = s.autoSlotted.filter((id) => id !== ultimate && (i < 0 || s.slots.includes(id)));
        }
        const upper = ['nw_double', 'nw_ambush', 'nw_soulBlade', 'nw_nightBlade', 'nw_armor', 'nw_dance', 'nw_nightBlades', 'nw_lone'];
        const necro = d.talents && d.talents.byClass && d.talents.byClass.necromancer;
        const freed = (necro && Array.isArray(necro.pages) ? necro.pages : []).map((p) => {
          const pts = p && p.points;
          if (!pts || typeof pts !== 'object' || !(pts.nw_soulBlade > 0)) return 0;
          let n = 0;
          for (const id of upper) {
            if (Number.isInteger(pts[id]) && pts[id] > 0) n += pts[id];
            delete pts[id];
          }
          return n;
        });
        const lost = !!ultimate && !!d.progression && d.progression.level >= 18; // vorher ab Stufe 18 nutzbar
        if (s && (lost || freed.some((n) => n > 0))) s.notice = { ultimate: lost, soulBlade: freed };
        return save;
      },
      // 15 → 16 (Spielversion 0.4): Steuerung in den Einstellungen – eigene Belegung (nur Abweichungen vom Standard, siehe
      // js/core/controls.js) und Controller-Werte. Der Gerätestand (gilt für alle Plätze) ergänzt fehlende Werte beim Laden.
      15: function (save) {
        const d = save.data;
        if (!d.settings || typeof d.settings !== 'object') d.settings = {}; // fehlende Werte → Standard
        const s = d.settings;
        if (!s.bindings || typeof s.bindings !== 'object' || Array.isArray(s.bindings)) s.bindings = {};
        if (typeof s.aimAssist !== 'boolean') s.aimAssist = true;
        if (typeof s.deadzone !== 'number') s.deadzone = 0.2;
        if (typeof s.vibration !== 'boolean') s.vibration = true;
        return save;
      },
      // 16 → 17 (Spielversion 0.4): Der Sturmgipfel liegt jetzt vor der MIMO-Dimension. Wer MIMO schon hatte, behält den Zugang
      // (worlds.keepUnlocked, verfällt beim Prestige) und bekommt den Sturmgipfel gleich dazu. Wellen und Bestwerte bleiben.
      16: function (save) {
        const d = save.data;
        const w = d.worlds;
        if (!w || typeof w !== 'object') return save;
        const best = (x) => (x && Number.isInteger(x.bestWave) ? x.bestWave : 0);
        const stored = best(w.progress && w.progress.crystal);
        const crystal = Math.max(stored, w.current === 'crystal' ? best(d.waves) : 0);
        const known = Array.isArray(w.knownUnlocked) && w.knownUnlocked.includes('mimo');
        const had = crystal >= 10 || known || w.current === 'mimo';
        w.keepUnlocked = !had ? [] : stored >= 10 ? ['mimo'] : ['storm', 'mimo'];
        w.notice = had;
        return save;
      },
      // 17 → 18 (Spielversion 0.5): Statistik „Entfesselte besiegt“ (stats.unleashedKilled). Ältere Stände kannten keine
      // Entfesselten → 0. Elite-Kills und Quest-Fortschritt bleiben unverändert.
      17: function (save) {
        const s = save.data.stats;
        if (s && typeof s === 'object' && !(Number.isFinite(s.unleashedKilled) && s.unleashedKilled >= 0)) s.unleashedKilled = 0;
        return save;
      },
      // 18 → 19 (Spielversion 0.5): MIMO braucht jetzt Sturmgipfel Welle 30 statt nur den Sturmgipfel-Boss (Welle 10).
      // Wer MIMO schon hatte (nach alter Regel freigeschaltet, schon gesehen, Fortschritt dort oder gerade in MIMO), behält
      // den Zugang über worlds.keepUnlocked (verfällt wie seit 0.4 beim Prestige). Andere Einträge, Wellen und Bestwerte bleiben.
      18: function (save) {
        const d = save.data;
        const w = d.worlds;
        if (!w || typeof w !== 'object') return save;
        const best = (x) => (x && Number.isInteger(x.bestWave) ? x.bestWave : 0);
        const progress = w.progress && typeof w.progress === 'object' ? w.progress : {};
        const storm = Math.max(best(progress.storm), w.current === 'storm' ? best(d.waves) : 0);
        const keep = Array.isArray(w.keepUnlocked) ? w.keepUnlocked.filter((id) => typeof id === 'string') : [];
        const known = Array.isArray(w.knownUnlocked) && w.knownUnlocked.includes('mimo');
        const had = storm >= 10 || known || keep.includes('mimo') || w.current === 'mimo' || best(progress.mimo) > 0;
        if (had && !keep.includes('mimo')) keep.push('mimo');
        w.keepUnlocked = keep;
        return save;
      },
      // 19 → 20 (Spielversion 0.6): einmalige Wellen-Prämien (worlds.prizeWaves, z. B. MIMO Welle 20, 30, 40 …). Ältere Stände
      // haben noch keine abgeholt → leer; wer schon weiter ist, bekommt die offenen beim nächsten Wellenabschluss dort nachgezahlt.
      19: function (save) {
        const w = save.data.worlds;
        if (w && typeof w === 'object' && (!w.prizeWaves || typeof w.prizeWaves !== 'object' || Array.isArray(w.prizeWaves))) w.prizeWaves = {};
        return save;
      },
      // 20 → 21 (Spielversion 0.6): Turm der 100 Prüfungen (Slice „tower“). Nur Grundstand anlegen (alle übrigen Felder füllt
      // tower.deserialize mit Standardwerten) und den dauerhaften Merker „unlocked“ einmalig setzen für alle, die schon so weit sind:
      // Aeryx besiegt (progression.bossKills.aeryx), MIMO-Dimension erreicht oder Sturmgipfel-Bestwelle ≥ 1. knownUnlocked.storm zählt
      // nicht (16 → 17 hat den Sturmgipfel für Altstände geöffnet). Ein schon vorhandener Turm-Stand bleibt, er wird höchstens freigeschaltet.
      20: function (save) {
        const d = save.data;
        const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
        const best = (x) => (obj(x) && Number.isInteger(x.bestWave) ? x.bestWave : 0);
        const kills = obj(d.progression) && obj(d.progression.bossKills) ? d.progression.bossKills : {};
        const w = obj(d.worlds) ? d.worlds : {};
        const progress = obj(w.progress) ? w.progress : {};
        const has = (list, id) => Array.isArray(list) && list.includes(id);
        const mimo = best(progress.mimo) > 0 || w.current === 'mimo' || has(w.knownUnlocked, 'mimo') || has(w.keepUnlocked, 'mimo');
        const storm = best(progress.storm) >= 1 || (w.current === 'storm' && best(d.waves) >= 1);
        const unlocked = (Number.isFinite(kills.aeryx) && kills.aeryx >= 1) || mimo || storm;
        if (!obj(d.tower)) d.tower = { v: 1, unlocked };
        else if (unlocked) d.tower.unlocked = true;
        return save;
      },
      // 21 → 22 (Spielversion 0.6, T6 Teil 2): angelegtes Abzeichen/Namensrahmen aus Quillons Kammer (tower.cosmetics.badge/frame).
      // Ältere Stände haben nichts angelegt → null; gekaufte Kosmetik (badges/frames-Merker) bleibt unverändert.
      21: function (save) {
        const d = save.data;
        const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
        if (obj(d.tower) && obj(d.tower.cosmetics)) {
          if (typeof d.tower.cosmetics.badge !== 'string') d.tower.cosmetics.badge = null;
          if (typeof d.tower.cosmetics.frame !== 'string') d.tower.cosmetics.frame = null;
        }
        return save;
      },
      // 22 → 23 (Spielversion 0.8, W2): Waffenboni. Jede Waffe im Inventar (auch Legendär/MIMO vom Boden, die dort mitgespeichert sind)
      // bekommt einmalig sechs Boni, fest aus id + baseId (G.weaponBonus.deterministic: gleicher Stand → immer dieselben Boni).
      // Alte legendäre Waffen bekommen mindestens 15 % Waffenkraft, MIMO-Waffen ihre festen Startboni (der MIMO-Bonus bleibt unberührt).
      // Alle alten Werte (stats, upgrade, uniqueId, locked, world, tower, Ausrüstung) bleiben unverändert. Schon gültige Boni bleiben.
      // Vorher legt slots.ensurePre08Backup() den unveränderten Stand je Platz unter pre08Key ab (main.js playSlot).
      22: function (save) {
        const inv = save.data.inventory;
        if (!inv || typeof inv !== 'object' || !Array.isArray(inv.items) || !G.weaponBonus || !G.itemData) return save;
        for (const it of inv.items) {
          if (!it || typeof it !== 'object' || typeof it.id !== 'string') continue;
          const base = Object.prototype.hasOwnProperty.call(G.itemData.bases, it.baseId) ? G.itemData.bases[it.baseId] : null;
          if (!base || base.type !== 'weapon' || G.weaponBonus.sanitize(it.bonuses)) continue;
          it.bonuses = G.weaponBonus.deterministic({ id: it.id, baseId: base.id, type: 'weapon', rarity: it.rarity, uniqueId: it.uniqueId });
        }
        return save;
      },
      // 23 → 24 (Spielversion 0.9 „Paladin“): neue Klasse paladin samt Waffen-Grundtypen. Inhalt bleibt unverändert – die höhere Nummer
      // sorgt dafür, dass 0.8 einen 0.9-Stand sperrt statt ihn auszudünnen (unbekannte Klasse/Waffen würden sonst verworfen und überschrieben).
      // Vorher legt slots.ensurePre09Backup() den unveränderten Stand je Platz unter pre09Key ab (main.js playSlot).
      23: function (save) {
        return save;
      },
      // 24 → 25 (Spielversion 0.10 Dungeon „Versunkene Sonnenzitadelle“): zwei neue Slices mit Standardwerten. dungeon = Stufe, Bestwerte,
      // offener Lauf (keiner) und Zugang (offen, wenn Aeryx schon einmal besiegt ist: Boss-Zähler oder Erstsieg der Sturmwelt);
      // runen = Vorrat der Runensteine (leer). Items bleiben unverändert (ein rune-Feld am Item ist optional, fehlt = kein Stein).
      // Vorher legt slots.ensurePre010Backup() den unveränderten Stand je Platz unter pre010Key ab (main.js playSlot).
      24: function (save) {
        const d = save.data;
        const obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
        const kills = obj(d.progression) && obj(d.progression.bossKills) ? d.progression.bossKills : {};
        const first = obj(d.worlds) && obj(d.worlds.firstBossKills) ? d.worlds.firstBossKills : {};
        const offen = (Number.isFinite(kills.aeryx) && kills.aeryx >= 1) || first.storm === true;
        if (!obj(d.dungeon)) d.dungeon = { stufe: 1, hoechste: 0, bestwerte: {}, lauf: null, offen };
        if (!obj(d.runen)) d.runen = { vorrat: [] };
        return save;
      },
    }),
  });
})();
