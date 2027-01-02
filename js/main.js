// Einstiegspunkt: verbindet alle Systeme und startet das Spiel.
(function () {
  'use strict';
  const G = window.G;
  const cfg = G.config;
  G.i18n.apply(document); // feste Texte aus index.html über G.t (data-i18n)
  // Umzug 0.3.3: Spielstand aus dem Adress-Fragment (#umzug=…) holen und das Fragment SOFORT aus der Adresse entfernen
  const transferPayload = G.saveTransfer.takeFromLocation(window.location, window.history);

  // Fokus-Navigation (Titelbildschirm: Tastatur und Controller, Spielmenüs: Controller); zuerst angelegt, damit auf dem
  // Titelbildschirm keine Spieltaste und kein Menükürzel dazwischenkommt
  G.controls.watchInput();
  G.controlText.refresh();
  G.controlText.watchLayout();
  let title = null;
  // War das Spiel beim Drücken pausiert (Menü, Rückfrage)? Vor allen anderen Tasten-Empfängern angemeldet (Fenster,
  // Erfassungsphase): Schließt die Leertaste ein Menü, löst derselbe Tastendruck danach keinen Heiligen Zorn aus (0.9 P2)
  let pausedAtKey = true;
  window.addEventListener('keydown', () => { pausedAtKey = !G.game || G.game.loop.paused || G.confirmDialog.isOpen(); }, true);
  const focusNav = new G.FocusNav({
    isActive: () => !!title && title.isOpen,
    root: () => (G.padKeyboard.isOpen() ? G.padKeyboard.root : title.isOpen ? title.focusRoot() : topMenu()),
    onBack: () => menuBack(),
    onText: (field) => G.padKeyboard.open(field),
  });

  // ----- Canvas -----
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d', { alpha: false });
  let pixelRatio = 1;
  let spriteQuality = null, spriteRatio = null; // Effektqualität/Pixeldichte, mit der die Gegnerformen-Bilder entstanden sind
  let viewWidth = 0;
  let viewHeight = 0;

  // ----- Systeme -----
  const input = new G.Input(canvas);
  // Klick/Tippen auf Pfeil bzw. Schild der Quests (Kampfanzeige): klappt um, löst keinen Angriff aus (Einstellung questHud)
  input.uiHit = (x, y) => {
    if (!loop.paused && dungeonScene && dungeonMini.hit(x / hudScaleNow, y / hudScaleNow)) { dungeonMapMenu.open(); return true; } // kleine Karte → große Karte (Maus, Touch)
    if (loop.paused || !hudOpts.quests || !G.hudQuestToggleAt(x, y)) return false;
    settings.set('questHud', hudOpts.questSmall ? 'on' : 'small');
    saveManager.save('settings');
    return true;
  };
  const world = new G.World(cfg.world);
  const player = new G.Player(cfg.player, world.width, world.height);
  const camera = new G.Camera(cfg.camera);
  const playStats = new G.PlayStats();
  const progression = new G.Progression(G.progressionData);
  const upgrades = new G.UpgradeSystem(G.upgradeData);
  const skillTree = new G.SkillTree({ data: G.abilityData, progression });
  // Talente (Patch 0.2): Punkte aus Stufe + Welt-Endbossen, verändern Spielerwerte und Fähigkeiten
  const talents = new G.TalentSystem({ data: G.talentData, progression, classProvider: () => player.classId });
  skillTree.mods = talents;
  const combat = new G.CombatSystem(cfg.combat, world);
  const waveHud = new G.WaveHud();
  const levelUpFx = new G.LevelUpFx();
  camera.setBounds(world.width, world.height);
  camera.follow(player);

  // Einstellungen, Klang, Partikel (Effekte sind reine Anzeige – Spiel-Logik bleibt unverändert)
  const settings = new G.SettingsSystem({ data: G.effectData });
  const audio = new G.AudioSystem({ data: G.effectData, settings });
  const particles = new G.ParticleSystem({ data: G.effectData });
  G.sfx = (id, vol) => audio.play(id, vol); // für UI-Module (Menüs, Kisten, Quests)
  combat.particles = particles;
  combat.audio = audio;
  combat.camera = camera;
  player.particles = particles;
  player.bonusSource = progression;
  player.upgrades = upgrades;
  player.skillTree = skillTree;
  player.talents = talents;
  combat.setPlayer(player);

  // Ereignis-Bus, Statistik, Rangliste (Quests weiter unten, sie brauchen Inventar & Shop)
  const events = new G.EventBus();
  const stats = new G.StatsSystem({ data: G.questData, playTimeSource: () => playStats.playTime });
  stats.bind(events);
  // Klassen-Meisterschaft (Patch 0.3): Läufe werten, Saisons, Marken – nur über den EventBus angebunden
  const mastery = new G.MasterySystem({ data: G.masteryData, classProvider: () => player.classId });
  // Turm der 100 Prüfungen (0.6): Lauf-Regeln und Speicher; Start, Rast und Tod speichern sofort (saveManager steht weiter unten)
  let towerPlace = 'main'; // 'main' | 'floor' (in einer Ebene) | 'rest' (Rast) | 'done' (Ebene 100 geschafft, Beute aufsammeln) | 'result' (Ergebnis)
  let towerDone = null; // 'done' (0.7.1 T-P2): Angaben fürs Ergebnis nach „Turm verlassen“ (nur Laufzeit, nie gespeichert)
  let towerEdgeT = 0;      // > 0: Spieler war in der letzten Sekunde unter 5 % Leben (geheimer Erfolg „Auf Messers Schneide“, T7)
  let towerRestIn = 0;     // > 0: Sekunden bis zur Rast (Übergang nach dem Boss, Beute aufsammeln)
  let towerArena = null;   // Welt, deren Aussehen gerade die Turm-Arena stellt (geliehen, solange der Bereich keine Räume hat)
  let towerRoom = null;    // Turm-Raum der Ebene (G.RoomScene, 0.6 T2) oder null
  const dungeonRun = new G.DungeonRun();        // Lauf: Siegel, Wiederbelebungen, Ende (0.10 D2g; Slice 'dungeon' ab D2h)
  const runes = new G.RuneStore();              // Runensteine: nur der Vorrat (Slice 'runen', 0.10 D2h; Oberfläche erst D7)
  let dungeonHead = '';                         // Schild unter dem Namen (nur bei Ereignissen neu gebaut)
  const dungeonRoster = new G.DungeonRoster(); // Gegner der Dungeon-Räume: Schlafen/Aufwachen (0.10 D2e)
  const dungeonFog = new G.DungeonFog();       // Aufdecken beim Laufen (0.10 D2f)
  const dungeonImage = new G.DungeonMapImage(); // Bild der Karte, 1 Pixel je Kachel (kleine und große Karte)
  const dungeonMini = new G.DungeonMiniMap(dungeonImage);
  let hudScaleNow = 1; // letzte Größe der Kampfanzeige (Tippen auf die kleine Karte)
  let dungeonIntro = 0; // Einblendung beim Betreten (Kartenaufbau dahinter), s
  let dungeonScene = null; // Dungeon (G.DungeonScene, 0.10 D2) oder null – Zugang über das Fenster „Dungeon“ (D2g, js/ui/dungeonMenu.js)
  const tower = new G.TowerSystem({ rules: G.towerData.rules, data: G.towerData, classes: G.classes, save: (reason) => saveManager.saveBoth(reason).ok });
  // Turm-Herausforderungen (T7): Werte direkt aus dem Turm-Stand (Bestwerte im Gerätestand, Boss-Zähler im Platz)
  const towerBestFloor = (min) => { let top = 0, n = 0; for (const c of Object.keys(tower.best)) { let m = 0; for (const t of Object.keys(tower.best[c])) m = Math.max(m, tower.best[c][t].floor); top = Math.max(top, m); if (m >= min) n++; } return min ? n : top; };
  stats.extraMetrics = { towerFloor: () => towerBestFloor(0), towerBosses: () => tower.stats.bossesBeaten, towerClasses: () => towerBestFloor(10) };
  mastery.bind(events);
  player.mastery = mastery;
  talents.pageLock = (i) => mastery.pageUnlocked(i); // 3. Talentseite aus dem Marken-Laden
  const leaderboard = new G.Leaderboard({ size: G.questData.leaderboardSize });
  const updateRun = () => leaderboard.update(waves.wave, progression.level, stats.selectedTitle, worlds.currentId);

  // Arenen: aktuelle Welt, Aussehen, Wetter
  const worlds = new G.WorldSystem({ data: G.worldData });
  const weather = new G.WeatherSystem();
  function applyWorldTheme() {
    const scene = dungeonScene || towerRoom; // Dungeon bzw. Turm-Raum (T2) hat Vorrang, sonst geliehene Arena des Bereichs, sonst Welt des Hauptspiels
    const theme = scene ? scene.theme : (towerArena || worlds.current()).theme;
    applyBounds(scene, theme);
    world.setTheme(theme);
    weather.setTheme(theme, viewWidth, viewHeight);
    G.drawKit.setWarnEdge(theme && theme.warnEdge); // kräftigere Kontur der Warnkreise auf hellem Eis (0.7 Abschluss A4)
    G.enemyVisuals.setGroundLight(theme && theme.enemyLight); // heller Schein unter Gegnern auf sehr dunklem Boden (Schattenreich, 0.7 Nachbesserung)
    G.enemyVisuals.setSkin(dungeonScene ? G.dungeonEnemies : null); // Gegner im Dungeon-Aussehen (0.10 D3)
    if (dungeonScene) G.dungeonEnemies.prewarm(pixelRatio);
    if (groundLight) groundLight.setWorld(scene ? scene.lightWorld : towerArena || worlds.current()); // Abdunklung/Zauberlichter je Welt (0.5 C Teil 3)
  }

  // Spielfeldgrenze an einer Stelle (keine zweite Grenze): Raum = Raummaße + Hindernisse, sonst cfg.world ohne Hindernisse.
  // Kamera: im Raum bis zur Wandkante, in Welten mit gemaltem Rand (theme.rim, 0.7 WO) bis rim.margin über die Spielfeldkante – nur Sicht
  function applyBounds(scene, theme) {
    const w = scene ? scene.w : cfg.world.width;
    const h = scene ? scene.h : cfg.world.height;
    world.setSize(w, h);
    world.setRoom(scene);
    G.obstacles.setRoom(scene ? scene.obstacles : null, w, h, scene ? scene.startX : undefined, scene ? scene.startY : undefined, scene ? scene.walls : null); // walls: nur Dungeon
    player.setBounds(w, h);
    camera.setBounds(w, h, scene ? scene.margin : theme && theme.rim ? theme.rim.margin : 0);
  }

  // Raum-Szenen einmal je Raum bauen (Bodenkacheln, Bilder der Hindernisse) und wiederverwenden – nur die des aktuellen
  // Bereichs (höchstens 4 Szenen; der gebackene Boden ist ein geteiltes Bild, ~16 MB); beim Bereichswechsel werden die alten verworfen
  const roomScenes = new Map();
  let roomScenesZone = '';
  function sceneFor(r) {
    if (r.zoneId !== roomScenesZone) {
      roomScenes.clear();
      roomScenesZone = r.zoneId;
    }
    const key = r.zoneId + ':' + r.room.id;
    let sc = roomScenes.get(key);
    if (!sc) {
      sc = new G.RoomScene(r.zone, r.room, r.zoneId);
      sc.lightWorld = { id: 'tower_' + r.zoneId, theme: sc.theme }; // groundLight: Abdunklung nur, wenn artStyle.feel.darkness['tower_<Bereich>'] gesetzt ist (derzeit nacht)
      roomScenes.set(key, sc);
    }
    return sc;
  }
  // Spielgefühl (0.5 C Teil 3): Treffer-Stopp, Bodenspuren, Licht am Boden – reine Anzeige, Werte in G.artStyle.feel
  const hitStop = new G.HitStop();
  const groundMarks = new G.GroundMarks();
  let groundLight = null; // braucht Fähigkeiten-System, wird unten angelegt
  combat.hitStop = hitStop;
  combat.groundMarks = groundMarks;
  progression.onGain = (amount) => events.emit('glueglueGained', { amount });

  // Items
  const itemGen = new G.ItemGenerator(G.itemData);
  const inventory = new G.Inventory({ data: G.itemData });
  inventory.classIdProvider = () => player.classId;
  // Herkunftswelt der Items (bestimmt ihr Aussehen am Charakter)
  itemGen.worldProvider = () => worlds.currentId;
  inventory.worldProvider = () => worlds.currentId;
  player.equipment = inventory;
  player.onPassive = (text, id) => {
    combat.showText(player.x, player.textY(18), text, 'item-mimo');
    events.emit('passiveTriggered', { id });
  };
  player.onDamaged = (amount) => {
    if (amount >= 0.5) combat.showText(player.x, player.textY(8), String(Math.round(amount)), 'player');
    if (amount >= 0.5) {
      audio.play('playerHurt');
    gamepad.rumble(0.3 + Math.min(0.7, (amount / Math.max(1, player.maxHp)) * 3), 140);
      // starke Treffer (z. B. Bossangriffe) lassen den Bildschirm wackeln
      if (player.maxHp > 0 && amount >= player.maxHp * 0.08) camera.shake(Math.min(0.5, (amount / player.maxHp) * 2));
    }
    events.emit('playerDamaged', { amount, maxHp: player.maxHp, tower: towerPlace !== 'main' });
  };
  inventory.onItemAdded = (item) => events.emit('itemFound', { item });
  inventory.onBulkSold = (count) => events.emit('itemsSold', { count });

  const pickups = new G.PickupSystem({
    data: G.pickupData,
    player,
    progression,
    showText: (x, y, text, style) => combat.showText(x, y, text, style),
    inventory,
    itemData: G.itemData,
    onItemSpawn(item) {
      // Waffen (0.8 W2): Waffenkraft gleich im Fundbanner (die sechs Boni zeigt der Tooltip im Inventar)
      const wp = G.weaponBonus ? G.weaponBonus.weaponPower(item) : 0;
      const extra = wp > 0 ? G.weaponBonus.text({ type: 'weaponPower', value: wp }) : ''; // schmal: zweite Zeile (W3)
      if (item.rarity === 'mimo') waveHud.showBanner(G.t('banner.mimoFound'), item.name, '#ff7ad9', extra);
      else if (item.rarity === 'legendary') waveHud.showBanner(G.t('banner.legendaryFound'), item.name, '#ffb020', extra);
      // Wertvolle Funde sofort sichern
      if (G.itemData.rarities[item.rarity].protected) saveManager.save('loot');
    },
  });
  // Legendär/MIMO, die noch am Boden liegen, werden mitgespeichert (gehen nie verloren)
  inventory.extraItemsProvider = () => pickups.protectedGroundItems();
  pickups.particles = particles;
  pickups.audio = audio;

  // Crafting & Prestige
  const prestige = new G.PrestigeSystem({ data: G.prestigeData });
  player.prestige = prestige;
  progression.xpMultProvider = () => prestige.xpMult();
  const crafting = new G.CraftingSystem({
    data: G.craftingData,
    itemData: G.itemData,
    generator: itemGen,
    inventory,
    progression,
    player,
    levelSource: () => Math.max(progression.level, waves.wave),
  });
  crafting.materialMultProvider = () => prestige.materialMult();
  crafting.extraMaterialsProvider = () => pickups.protectedGroundMaterials();
  pickups.onMaterial = (id, n, picked) => {
    crafting.addMaterial(id, n);
    // Hammer aufgehoben (0.8 W3): deutlich zeigen, sofort sichern. Beim Aufräumen nicht: dort zählt ein Bodenstück noch mit (protectedGroundMaterials)
    if (picked && G.craftingData.materials[id] && G.craftingData.materials[id].keep) {
      announceHammers([{ id, count: n }]);
      // erst nach dem Freigeben des Bodenstücks speichern (sonst zählte es im Stand doppelt: Beutel + Boden)
      queueMicrotask(() => saveManager.save('loot'));
    }
  };
  crafting.onMaterial = (id, n) => events.emit('materialFound', { id, count: n });
  crafting.onDiscover = (r) => {
    waveHud.showBanner(G.t('banner.recipe'), G.t('banner.recipeSub', { icon: r.icon, name: r.name, key: G.controlText.hint('menuCrafting') }), '#ffb36b');
    saveManager.save('recipe');
  };
  crafting.onCrafted = (r, res) => {
    events.emit('itemCrafted', { recipe: r.id });
    if (res.item && res.item.rarity === 'mimo') waveHud.showBanner(G.t('banner.mimoCrafted'), res.item.name, '#ff7ad9');
  };
  crafting.onUpgraded = (item) => events.emit('itemUpgraded', { level: item.upgrade });
  crafting.seals = { have: () => tower.seals, pay: (n) => tower.spendSeals(n), refund: (n) => tower.refundSeals(n) }; // Turm-Ausrüstung aufwerten kostet Turmsiegel (6l V1); refund: Verbessern zurückgenommen (0.8 W4)

  const enemySystem = new G.EnemySystem({
    world,
    player,
    progression,
    pickups,
    showText: (x, y, text, style) => combat.showText(x, y, text, style),
    itemDropper: itemGen,
    callbacks: {
      onKilled(e) {
        // geheimer Erfolg (T7): Turm-Boss besiegt, Spieler war in der letzten Sekunde unter 5 % Leben (Lebensraub des letzten Treffers zählt nicht dagegen)
        if (towerPlace === 'floor' && e.def.category === 'boss' && !e.summoned && !player.dead && towerEdgeT > 0) quests.unlockSecret('towerEdge');
        // Selbst gesprengte Gegner und mit dem Boss verschwundene Diener zählen nicht
        // affixed: Entfesselte zählen für Elite-Quests/-Statistik, Loot und Talente laufen weiter über def.category
        // Turm (0.6): geliehene Bosse/Mini-Bosse zählen als normaler Kill (category 'tower'), nicht als Boss
        if (!e.noReward) events.emit('enemyKilled', { id: e.def.id, category: e.borrowed ? 'tower' : e.def.category, summoned: e.summoned, affixed: e.affixCount > e.affixInnate, tower: towerPlace !== 'main' });
        if (!e.fodder) { // Fußvolk im Turm (0.6.1): keine Seelen, keine Kill-Talente
          summons.onEnemyKilled(e); // Schattenseele (nur Nekromant)
          talentFx.onEnemyDeath(e); // Talente: z. B. brennende Gegner explodieren
        }
        if (towerPlace === 'floor' && !e.noReward && !e.summoned && !e.def.prop) tower.killSeals(e.def.category); // Turmsiegel (T5)
      },
      onBossEnrage(e) {
        waveHud.showBanner(G.t('banner.bossEnraged', { name: e.def.name }), G.t('banner.bossEnragedSub'), '#ff5a3a');
        camera.shake(0.5);
        audio.play('bossAppear', 0.7);
      },
      onBossPhase(e, phase) {
        waveHud.showBanner(G.t('banner.bossPhase', { name: e.def.name, phase: phase + 1 }), G.t('banner.bossPhaseSub'), '#ff8a3a');
        camera.shake(0.5);
        hitStop.request(G.artStyle.feel.hitStop.boss);
        audio.play('bossAppear', 0.7);
      },
      // Eigene Turm-Bosse (0.6 T4, js/systems/bossKit.js): Phasenauftritt (phase ≥ 1) bzw. Muster-Ruf (phase −1) – Ruftext, Wackeln
      onBossCall(e, phase, text, dur, shake) {
        if (phase >= 0) {
          waveHud.showBanner(G.t('banner.bossPhase', { name: e.def.name, phase: phase + 1 }), text || G.t('banner.bossPhaseSub'), '#e0a0c8');
          hitStop.request(G.artStyle.feel.hitStop.boss);
          audio.play('bossAppear', 0.7);
        } else if (text) waveHud.showBanner(text, '', '#ff823c');
        if (shake) camera.shake(shake);
      },
      // Phasenauftritt: Kamera kurz zum Boss, danach wieder zum Spieler
      onBossCamera(e, on) {
        camera.follow(on ? e : player);
        if (!on) camera.shake(G.bossData.rules.intro.shake);
      },
      onBossSpawn(e) {
        const world = { world: dungeonScene ? G.t('dungeon.name') : towerPlace !== 'main' ? towerZoneName(waves.floor) : worlds.current().name }; // Turm: Bereichsname
        waveHud.showBossIntro(e.def.name, e.def.category === 'boss' ? G.t('banner.bossIntro', world) : G.t('banner.minibossIntro', world));
      },
      onBossDefeated(e) {
        if (dungeonScene) { audio.play('victory'); dungeonBossDefeated(e); return; } // Wächter des Dungeons (0.10 D4): Siegel statt Trophäe und Erstsieg
        audio.play('victory'); // Boss besiegt (0.7 U1): Musik kurz abgesenkt, danach wieder das Stück der Welt/des Turms
        // Turm (0.6): geliehener Boss – keine Trophäe, kein Erstsieg, kein MIMO-Zusatzwurf, kein Talentpunkt, keine Freischaltungen
        if (e.borrowed) {
          player.heal(player.maxHp);
          waveHud.showBanner(G.t('banner.bossDefeated', { name: e.def.name }), G.t('tower.bossDefeatedSub'), '#ffd23f');
          return;
        }
        player.refreshBonuses(true); // Trophäe erhöht Leben → voll heilen
        const t = G.progressionData.bossTrophy;
        waveHud.showBanner(
          G.t('banner.bossDefeated', { name: e.def.name }),
          G.t('banner.bossDefeatedSub', { hp: Math.round(t.hpBonus * 100), damage: Math.round(t.damageBonus * 100) }),
          '#ffd23f'
        );
        // Erstsieg über den Boss dieser Welt: Sonderbelohnung der Welt
        const world = worlds.current();
        const firstWin = worlds.registerBossKill(e.def.id);
        // Zusatzwurf MIMO-Waffe (rewards.bossBonus): nur gegen den Weltboss selbst, nie gegen beschworene Gegner
        if (e.def.id === world.boss && !e.summoned && player.classId) {
          const bonus = itemGen.rollBossBonus(world, firstWin, waves.scaling.itemLevel, player.classId);
          if (bonus) {
            pickups.spawnItem(bonus, e.x, e.y, 80);
            waveHud.showBanner(G.t('banner.mimoBonus'), G.t('banner.mimoBonusSub', { name: bonus.name }), '#ff7ad9');
          }
        }
        if (firstWin) {
          const fb = worlds.current().rewards.firstBoss;
          progression.addGlueglue(fb.glueglue);
          if (player.classId) {
            const item = itemGen.generate({ rarity: fb.item, ilvl: waves.scaling.itemLevel, classId: player.classId });
            pickups.spawnItem(item, e.x, e.y, 60);
          }
          waveHud.showBanner(
            G.t('banner.firstWin', { world: worlds.current().name }),
            G.t('banner.firstWinSub', { glueglue: fb.glueglue.toLocaleString('de-DE') }),
            '#5ee08a'
          );
        }
        // Erster Sieg über einen Welt-Endboss: +1 Talentpunkt (bleibt auch nach Prestige)
        if (G.talentData.points.bossIds.includes(e.def.id) && progression.bossKills[e.def.id] === 1) {
          waveHud.showBanner(G.t('banner.bossTalent'), G.t('banner.bossTalentSub', { name: e.def.name, key: G.controlText.hint('menuSkills') }), '#ffd23f');
          saveManager.save('talents');
        }
        companions.checkUnlocks(companionUnlockContext());
        crafting.checkDiscoveries({ bossKills: progression.bossKills, worldId: worlds.currentId });
        if (tower.checkUnlock(progression.bossKills)) towerUnlocked(); // einmalige Meldung: der Turm öffnet sich
        dungeonAeryxCheck(); // Dungeon-Zugang sofort merken (übersteht Prestige)
      },
    },
  });
  combat.addTargetGroup(enemySystem.enemies);
  enemySystem.particles = particles;
  enemySystem.audio = audio;
  enemySystem.camera = camera;
  // Hämmer und Schmiedesteine (0.8 W4 Punkt A): Bosse, Mini-Bosse und Eliten werden beim Sieg nur vorgemerkt und erst beim Abschluss der
  // Welle bzw. Ebene gewürfelt (grantWaveFinds) – Weltwechsel, Tod, Neuladen oder Abbruch vorher geben nichts. Beschworene und Objekte nie.
  enemySystem.materialDropper = (def, e) => {
    if (!(e && (e.summoned || e.def.prop))) crafting.notePending(def, { tower: towerPlace !== 'main', tier: tower.run ? tower.run.tier : tower.tier });
    return crafting.rollMaterialDrops(def, worlds.currentId);
  };
  // Fund eines Hammers oder Schmiedesteins deutlich zeigen (Einblendung); gespeichert wird beim Aufrufer
  // 0.8 W5 B2: kleine Meldung oben unter der Wellenanzeige (mehrere Funde zusammen), statt großem Banner in der Bildmitte
  function announceHammers(list) {
    if (list && list.length) waveHud.showFind(list);
  }
  // Abschluss einer Welle (Hauptwelt) bzw. Ebene (Turm): vorgemerkte Funde würfeln, direkt gutschreiben, zeigen → [{ id, count }]
  function grantWaveFinds(wave) {
    const got = crafting.grantPending(wave);
    if (got.length) announceHammers(got);
    return got;
  }

  // Begleiter
  const companions = new G.CompanionSystem({ data: G.companionData, player, combat, enemySystem, pickups, progression, world });
  player.companion = companions;
  pickups.goldMultProvider = () => companions.glueglueMult() * prestige.glueglueMult();
  enemySystem.dropBonusProvider = () => companions.dropBonus();
  companions.onUnlock = (def) => {
    waveHud.showBanner(G.t('banner.companion'), G.t('banner.companionSub', { icon: def.icon, name: def.name, key: G.controlText.hint('menuCompanions') }), def.visual.glow);
    saveManager.save('companion');
  };
  // Beschworene Verbündete: Klassenbestie, Schattendiener, gerufene Wesen (js/systems/summons.js)
  const summons = new G.SummonSystem({ data: G.summonData, player, combat, enemySystem });
  summons.particles = particles;
  enemySystem.affixes = new G.AffixSystem(G.affixData); // Entfesselte Gegner (0.5), nur in der Welle – nichts gespeichert
  G.drawKit.prewarm(G.enemies); // Ring/Symbol-Bilder einmal beim Start statt im ersten Kampfbild
  G.enemyVisuals.prewarm(G.enemies); // Gegnerformen-Bilder (0.5 C Teil 3b) ebenso
  G.itemVisuals.prewarm(); // Lichtsäulen und Bodenschein der Beute (0.7)
  enemySystem.allies = summons; // Gegner greifen auch Bestie, Diener und gerufene Wesen an (Patch 0.3)
  player.allies = summons;      // Talente „Treuer Gefährte“/„Seelenbund“

  // Gefahren der Umgebung (Windböen, Blitze): Daten an der Welt, gestartet mit jeder Welle
  const hazards = new G.WorldHazards({ world, player, enemySystem });
  hazards.particles = particles;
  hazards.audio = audio;
  hazards.camera = camera;
  enemySystem.hazards = hazards; // Blitze der Gegner nutzen dieselben Einschläge
  enemySystem.remaining = () => (waves.mode === 'floor' ? waves.remainingEnemies() : Infinity); // Wege-Sicherung: Ende der Turm-Ebene (T3 Teil 3)
  enemySystem.roomScene = () => towerRoom; // eigene Turm-Bosse (0.6 T4): Markierungen/markDef für Gelände-Befehle, Arenarand
  hazards.onGust = () => combat.showText(player.x, player.textY(24), G.t('msg.gust'), 'info');

  const companionUnlockContext = () => ({
    bossKills: progression.bossKills,
    challengesDone: quests.challengesDone,
    secretsDone: quests.secretsDone,
  });

  const abilities = new G.AbilitySystem({ player, combat, enemySystem, world, skillTree, data: G.abilityData });
  // Turm-Vorräte (T6 Teil 2): Heiltrank und Kampf-Buffs aus Quillons Kammer, nur in einer Turm-Ebene
  const towerItems = new G.TowerConsumables({
    tower, player, data: G.towerData.shop,
    onUse(kind, result, list) {
      if (result === 'ok') {
        if (kind === 'potion') G.toast(G.t('tower.useHealed', { percent: Math.round(G.towerData.shop.potion.heal * 100) }), 'success', 1500);
        else G.toast(G.t('tower.useBuffs', { count: list.length }), 'success', 1500); // Symbole stehen schon über dem HUD-Platz
        audio.play && audio.play('pickup');
        return;
      }
      const text = result === 'cooldown' ? G.t('tower.useCooldown') : result === 'full' ? G.t('tower.useFull') : result === 'limit' ? G.t('tower.useLimit', { max: G.towerData.shop.potion.perRun })
        : kind === 'buff' ? G.t('tower.useNoBuff') : G.t('tower.useNoPotion');
      G.toast(text, 'info', 1500);
    },
  });
  // Name über der Figur: Meisterschafts- und Turm-Abzeichen; Text nur neu bauen, wenn sich etwas ändert (kein String je Bild)
  const towerLookCache = { badgeId: undefined, frameId: undefined, badge: null, frame: null };
  function towerLook() {
    const c = tower.cosmetics, L = towerLookCache;
    if (L.badgeId !== c.badge || L.frameId !== c.frame) {
      L.badgeId = c.badge;
      L.frameId = c.frame;
      const S = G.towerData.shop;
      L.badge = c.badge ? (S.badges.find((x) => x.id === c.badge) || {}).icon || null : null;
      L.frame = c.frame ? (S.frames.find((x) => x.id === c.frame) || {}).color || null : null;
    }
    return L;
  }
  const labelCache = { a: undefined, b: undefined, name: undefined, text: '' };
  // Kampfanzeige: Einstellungen (Größe, Randabstand; 0.7 M4) und Inhalt für G.hudFit, ein Objekt für alle Bilder
  const hudOpts = { scale: 1, margin: 12, mana: true, slots: 4, ult: false, tower: false, quests: 0, questMode: 'on', questSmall: false, boss: 0, guard: false, btnLeft: Infinity, btnBottom: 0, chipW: 0 };
  function playerLabel(badge, towerBadge) {
    const icon = badge ? badge.icon : null, L = labelCache;
    if (L.a !== icon || L.b !== towerBadge || L.name !== stats.playerName) {
      L.a = icon;
      L.b = towerBadge;
      L.name = stats.playerName;
      labelCache.text = (badge ? badge.icon + ' ' : '') + (towerBadge ? towerBadge + ' ' : '') + stats.playerName;
    }
    return labelCache.text;
  }
  abilities.externalBuffs = () => (towerPlace === 'floor' ? towerItems.activeStats() : null);
  enemySystem.abilities = abilities; // bröckelnde Kanten (T4 A4): Rolle/Sprung mit Ziel auf einem brechenden Stück landet daneben
  abilities.onMessage = (text) => combat.showText(player.x, player.textY(14), text, 'info');
  const ultimatePortrait = new G.UltimatePortrait({ settings, camera, enemySystem });
  abilities.onCast = (id) => {
    events.emit('abilityUsed', { id });
    if (G.abilityData.byId[id].ultimate) {
      hitStop.request(G.artStyle.feel.hitStop.heavy); // Ultimative = schwerer Treffer
      ultimatePortrait.show();
      gamepad.rumble(0.8, 260);
    }
  };
  abilities.particles = particles;
  abilities.audio = audio;
  groundLight = new G.GroundLight({ player, combat, abilities, enemies: enemySystem });
  groundLight.setWorld(worlds.current());
  abilities.camera = camera;
  abilities.summons = summons;

  // Kampfwirkung der Talente (Auslöser, Stapel, bedingter Schaden)
  const talentFx = new G.TalentEffectSystem({ talents, player, combat, abilities, enemySystem, summons });
  talentFx.onText = (text) => combat.showText(player.x, player.textY(18), text, 'info');
  combat.talentFx = talentFx;
  combat.onTrail = (trail, x, y) => talentFx.spawnZone(trail.zone, x, y);
  combat.onImpact = (imp) => talentFx.onImpact(imp);
  player.talentFx = talentFx;
  abilities.talentFx = talentFx;
  summons.talentFx = talentFx;

  // Geistfüchsin: Schweife (js/systems/spiritTails.js) – nicht gespeichert, jede Welle beginnt neu
  const tails = new G.SpiritTails({ player });
  player.tails = tails;
  combat.tails = tails;
  abilities.tails = tails;
  tails.onGrow = () => {
    particles.burst('foxfire', player.x, player.y, 12);
    audio.play('tailGrow', 0.5);
    talentFx.event('tailGained', null); // Talent-Auslöser (z. B. „Sturmschweife“)
  };

  // Paladin: Glaube und Heiliger Zorn (js/systems/faith.js) – nicht gespeichert, nach Laden/Welle/Rast Startwert
  const faith = new G.HolyFaith({ player });
  player.faith = faith;
  combat.faith = faith;
  faith.onWrath = (on) => {
    if (!on) { audio.play('wrathEnd', 0.6); return; } // Zorn endet: leiser, tieferer Klang (0.9 P4)
    particles.burst('holyLight', player.x, player.y, 26);
    particles.burst('holySpark', player.x, player.y, 12);
    audio.play('wrath', 0.7);
    combat.showText(player.x, player.textY(24), G.t('paladin.wrath'), 'crit');
    camera.shake(0.2);
  };
  faith.onReady = () => {
    combat.showText(player.x, player.textY(24), G.t('paladin.wrathReady', { how: G.controlText.classPowerHow() }), 'info');
    audio.play('faithReady', 0.5);
  };
  faith.reset();
  faith.paused = () => waves.state !== 'active'; // Zorn-Zeit steht zwischen den Wellen (0.9 P3), läuft mit der nächsten weiter
  // Klassenkraft (Aktion classPower): Paladin = Heiliger Zorn; andere Klassen: nichts
  function useClassPower() {
    const r = faith.activate();
    if (r === 'notReady') combat.showText(player.x, player.textY(14), G.t('paladin.noWrath'), 'info');
    return r;
  }

  const reducedMotion = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  // Einstellungen anwenden (beim Start, nach dem Laden und bei jeder Änderung)
  function applySettings() {
    const q = settings.qualityPreset();
    particles.setQuality(q);
    weather.setDensity(q.weather);
    hazards.density = q.weather;
    combat.damageNumbers.enabled = settings.get('damageNumbers');
    camera.shakeEnabled = settings.get('screenShake');
    if (!camera.shakeEnabled) camera.trauma = 0;
    hitStop.enabled = settings.get('hitStop');
    if (!hitStop.enabled) hitStop.clear();
    G.roomPainter.setFlashes(settings.get('flashes')); // Turm-Räume: Aufblitzen (B4) an/aus
    G.crosshair.apply(canvas, settings.get('crosshairColor'), settings.get('crosshairSize')); // Zielkreuz (CSS-Cursor, nur bei Ereignissen)
    // „Effekte reduzieren“ = Effektqualität Niedrig oder Systemwunsch „weniger Bewegung“: Räume ruhiger (kein Blubbern/Ereignis)
    G.roomPainter.setCalm(settings.get('quality') === 'low' || !!(reducedMotion && reducedMotion.matches));
    const qKey = settings.get('quality'); // Budget je Effektqualität (artStyle.feel)
    groundMarks.setQuality(qKey);
    groundLight.setQuality(qKey);
    enemySystem.deathSparks = G.artStyle.feel.deathSparks[qKey] || G.artStyle.feel.deathSparks.high;
    enemySystem.flashRings = G.artStyle.feel.flashRings[qKey] !== undefined ? G.artStyle.feel.flashRings[qKey] : G.artStyle.feel.flashRings.high;
    if (qKey !== spriteQuality) { // Gegnerformen-Bilder (enemyVisuals) frisch aufbauen, nur bei echtem Wechsel
      if (spriteQuality !== null) { G.enemyVisuals.clearSprites(); G.enemyVisuals.prewarm(G.enemies); } // gleich neu vorzeichnen (kein Aufbau im Kampfbild)
      spriteQuality = qKey;
    }
    G.controls.setBindings(settings.get('bindings'));
    audio.applyVolume();
    // Kampfanzeige (0.7): Größe + Randabstand für das Canvas-HUD (G.hudFit) und die Knöpfe oben rechts (CSS-Variablen, nur bei Ereignissen)
    const hs = Number(settings.get('hudScale')) / 100 || 1;
    const hm = Number(settings.get('hudMargin'));
    hudOpts.scale = hs;
    hudOpts.margin = Number.isFinite(hm) ? hm : 12;
    hudOpts.questMode = settings.get('questHud'); // Quests im Kampf: 'on' | 'small' | 'off'
    hudOpts.questSmall = hudOpts.questMode === 'small';
    document.body.style.setProperty('--hud-btn-scale', String(hs));
    document.body.style.setProperty('--hud-btn-scale-touch', String(Math.max(1, hs))); // Touch: nie kleiner als bisher
    document.body.style.setProperty('--hud-dm', hudOpts.margin - 12 + 'px'); // Abweichung vom Standard 12
    if (waveHud.measure) waveHud.measure();
  }
  settings.onChange(applySettings);

  // Fähigkeiten und Ultimative per Tastatur (nur während das Spiel läuft).
  // Alle Eingabegeräte wirken über abilities.queueCast(platz) – auch der Controller und der Touch-Knopf.
  window.addEventListener('keydown', (e) => {
    if (!e.repeat && !loop.paused && towerPlace === 'floor' && !(e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA'))) {
      if (G.controls.matches(e, 'towerPotion')) return towerItems.request('potion'); // Turm-Vorräte (T6 Teil 2)
      if (G.controls.matches(e, 'towerBuff')) return towerItems.request('buff');
    }
    if (faith.data() && G.controls.matches(e, 'classPower') && !(e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA'))) {
      if (e.repeat || loop.paused || pausedAtKey) return;
      e.preventDefault(); // Leertaste: kein Klick auf einen fokussierten Knopf
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') document.activeElement.blur();
      useClassPower();
      return;
    }
    const slot = G.controls.indexOf(e, G.controlData.abilityActions);
    if (slot < 0 || e.repeat || loop.paused) return;
    if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
    abilities.queueCast(slot);
  });

  // Übungspuppen neben dem Startpunkt
  for (const pos of G.trainingGround.positions) {
    combat.addTarget(new G.TrainingDummy(world.width / 2 + pos.dx, world.height / 2 + pos.dy, G.trainingGround.dummy));
  }

  // Mausposition in Weltkoordinaten (wiederverwendetes Objekt, keine Allokation pro Tick)
  const aim = { x: 0, y: 0 };

  function resize() {
    const ratio = Math.min(window.devicePixelRatio || 1, cfg.render.maxPixelRatio);
    if (spriteRatio !== null && ratio !== spriteRatio) { G.enemyVisuals.clearSprites(); G.enemyVisuals.prewarm(G.enemies); } // Pixeldichte gewechselt: Bilder neu
    spriteRatio = ratio;
    pixelRatio = ratio;
    viewWidth = window.innerWidth;
    viewHeight = window.innerHeight;
    canvas.width = Math.round(viewWidth * pixelRatio);
    canvas.height = Math.round(viewHeight * pixelRatio);
    canvas.style.width = viewWidth + 'px';
    canvas.style.height = viewHeight + 'px';
    camera.setViewport(viewWidth, viewHeight);
    weather.resize(viewWidth, viewHeight);
    player.renderScale = pixelRatio; // Ausrüstungs-Cache in Bildschirmauflösung
  }
  window.addEventListener('resize', resize);
  resize();

  // ----- Debug-Anzeige (F3) -----
  let showDebug = false;
  window.addEventListener('keydown', (e) => {
    if (G.controls.matches(e, 'debug')) {
      e.preventDefault();
      showDebug = !showDebug;
    }
  });

  function renderDebug() {
    const y = 64;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(8, y, 230, 134);
    ctx.fillStyle = '#e6edf3';
    ctx.font = '13px monospace';
    ctx.fillText(`FPS: ${loop.fps}`, 16, y + 6);
    ctx.fillText(`Spieler: ${Math.round(player.x)}, ${Math.round(player.y)}`, 16, y + 24);
    ctx.fillText(`Kamera: ${camera.renderX}, ${camera.renderY}`, 16, y + 42);
    ctx.fillText(`Maus (Welt): ${Math.round(aim.x)}, ${Math.round(aim.y)}`, 16, y + 60);
    ctx.fillText(`Projektile: ${combat.projectiles.active.length} / ${enemySystem.hostile.active.length}`, 16, y + 78);
    ctx.fillText(`Gegner: ${enemySystem.aliveCount()} (max ${enemySystem.maxAlive})`, 16, y + 96);
    ctx.fillText(`Partikel: ${particles.pool.active.length} / ${particles.limit}`, 16, y + 114);
  }

  // Einblendung beim Betreten des Dungeons (0.10 D2f): schwarz mit Namen, blendet aus – der Kartenaufbau liegt dahinter
  function renderDungeonIntro() {
    const a = Math.min(1, dungeonIntro / (G.dungeonData.render.intro * 0.6));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, viewWidth, viewHeight);
    ctx.fillStyle = '#f4ead2';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText(G.t('dungeon.name'), viewWidth / 2, viewHeight / 2);
    ctx.globalAlpha = 1;
  }

  // ----- Game Loop -----
  function update(dt) {
    // „Auf Messers Schneide“ (T7): Stand VOR diesem Schritt (Lebensraub im selben Schritt hebt das Leben sonst schon über 5 %)
    if (towerPlace === 'floor' && player.hp > 0 && player.hp < player.maxHp * 0.05) towerEdgeT = 1; else if (towerEdgeT > 0) towerEdgeT -= dt;
    // Maus → Welt: muss jeden Tick neu berechnet werden, weil sich die Kamera
    // auch bewegt, wenn die Maus stillsteht.
    if (input.aimSource === 'pad') {
      gamepad.aimPoint(player, combat.targetGroups, aim);
    } else if (input.mouse.hasPosition) {
      camera.screenToWorld(input.mouse.x, input.mouse.y, aim);
    } else {
      aim.x = player.x + Math.cos(player.aimAngle) * 100;
      aim.y = player.y + Math.sin(player.aimAngle) * 100;
    }
    // Dungeon (0.10 D2d): Zielpunkt endet an der ersten Wand (Richtung bleibt) – Flächen, Sprünge, Teleports und Beschwörungen
    // am Zielpunkt landen so nie hinter einer Wand
    const dw = G.obstacles.walls;
    if (dw) {
      const t = dw.segment(player.x, player.y, aim.x, aim.y, 0);
      if (t < 1) {
        const ax = aim.x - player.x, ay = aim.y - player.y;
        const len = Math.sqrt(ax * ax + ay * ay) || 1;
        const k = Math.max(1 / len, t - 4 / len); // mindestens 1 px: Blickrichtung bleibt erhalten
        aim.x = player.x + ax * k;
        aim.y = player.y + ay * k;
      }
    }
    // Treffer-Stopp: Spielwelt hält kurz an; Kamera (Wackeln) und HUD-Einblendungen laufen weiter, Eingaben bleiben gepuffert
    if (hitStop.tick(dt)) {
      camera.update(dt);
      waveHud.update(dt);
      return;
    }
    player.update(dt, input, aim, combat);
    // Platz für Name/Titel (hud.js renderPlayerName: Oberkante 27 px ohne, 39 px mit Titel über der Figur) + 2 px Luft
    player.labelLift = player.classDef ? (G.titleName(stats.selectedTitle) ? 41 : 29) : 0;
    companions.update(dt);
    summons.update(dt);
    abilities.update(dt, aim);
    towerItems.update(dt, towerPlace === 'floor');
    talentFx.update(dt);
    if (towerPlace === 'main') mastery.update(dt); // Meisterschafts-Lauf ruht im Turm
    if (towerRestIn > 0 && (towerRestIn -= dt) <= 0) enterRest(); // Boss besiegt → nach dem Übergang in die Rast
    enemySystem.update(dt);
    if (dungeonScene) {
      dungeonScene.density = weather.density; // Effektqualität (vor dem Aufdecken: der Sieg verlässt den Dungeon)
      dungeonRoster.update(dt, enemySystem, G.obstacles.walls, dungeonScene.map, player); // nach dem Wegeraster (D2e)
      dungeonFog.update(player.x, player.y); // nur beim Feldwechsel (D2f)
      if (dungeonScene) dungeonScene.special.update(dt, player, enemySystem, dungeonRoster.scaling ? dungeonRoster.scaling.damageMult : 1); // besondere Räume (N4)
      if (dungeonScene) dungeonArenaTick(dt); // Wächterkampf (D4)
      if (player.dead) dungeonDeath(); // die Welle ruht im Dungeon: Tod hier (D2g)
      if (dungeonIntro > 0) dungeonIntro -= dt;
    }
    hazards.update(dt); // schiebt nach der eigenen Bewegung von Spieler, Verbündeten und Gegnern
    ultimatePortrait.update();
    combat.update(dt);
    particles.update(dt);
    groundMarks.trackPlayer(player); // Pfotenspur der Fuchsgestalt
    groundMarks.update(dt);
    pickups.update(dt);
    waves.update(dt);
    waveHud.update(dt);
    levelUpFx.update(dt);
    camera.update(dt);
    playStats.update(dt);
    quests.update(dt);
    weather.setAvoid(player.x - camera.renderX, player.y - camera.renderY); // Asche/Funken weichen dem Spieler aus (Turm B1)
    weather.update(dt, camera.renderX, camera.renderY);
    audio.updateAmbience(dt); // Raumklang: Knistern, ferne Hammerschläge (nur im Turm-Raum mit ambience)
    musicTick();
  }

  function render(frameAlpha) {
    const alpha = hitStop.active ? 1 : frameAlpha; // im Treffer-Stopp ruht das Bild (kein Zittern der Zwischenstellung)
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    ctx.fillStyle = world.background || cfg.render.backgroundColor;
    ctx.fillRect(0, 0, viewWidth, viewHeight);

    camera.computeRenderPosition(alpha);
    ctx.save();
    // Bildschirmwackeln nur als Anzeige-Versatz (Zielen nutzt weiterhin renderX/renderY)
    ctx.translate(-camera.renderX + camera.shakeX, -camera.renderY + camera.shakeY);
    world.render(ctx, camera.renderX, camera.renderY, viewWidth, viewHeight, weather.time);
    weather.renderUnder(ctx, camera.renderX, camera.renderY); // Wolkenschatten (Sturmgipfel) unter Figuren und Warnungen (0.7 WB1)
    G.bossArena.render(ctx, camera.renderX, camera.renderY, viewWidth, viewHeight); // Boss-Arena der Hauptwelt (0.7 WB0): Gelände nur im Bosskampf
    weather.renderGroundTint(ctx, camera.renderX, camera.renderY); // Farbschleier nur über dem Boden (theme.tintGround, Schattenreich)
    groundLight.render(ctx, camera.renderX, camera.renderY, viewWidth, viewHeight, alpha); // Abdunklung + Licht, nur der Boden
    world.renderLit(ctx, camera.renderX, camera.renderY, viewWidth, viewHeight, weather.time); // Turm-Raum: Licht/Konturen nach der Abdunklung
    if (dungeonScene && !player.dead) dungeonScene.renderHero(ctx, player.prevX + (player.x - player.prevX) * alpha, player.prevY + (player.y - player.prevY) * alpha); // D3b: Schein unter dem Helden
    groundMarks.render(ctx, camera.renderX, camera.renderY, viewWidth, viewHeight); // Spuren aus Fuchsfeuer leuchten: nach der Abdunklung
    pickups.render(ctx);
    abilities.renderGround(ctx, camera.renderX, camera.renderY, viewWidth, viewHeight);
    talentFx.renderGround(ctx); // Talent-Auren und Fallen
    combat.renderGround(ctx, alpha);
    combat.renderTargets(ctx);
    player.renderGround(ctx, alpha); // Lichtschein/Zeichenkreis der Geistfüchsin unter Gegnern und Vorwarnungen
    summons.renderGround(ctx, alpha); // Schattendiener unter Gegnern und Vorwarnungen
    // Eigene Zauber (Stärkungs-Auren, Strahl, Ringe, Blitze, Geschosse, Explosionen) unter allen Gegnerwarnungen (0.7 F2, AD 13)
    abilities.renderTop(ctx);
    combat.renderShots(ctx, alpha);
    enemySystem.renderZones(ctx); // Bodenzonen N1 (0.6 T3): Flächen unter allen Warnungen
    hazards.renderGround(ctx);
    enemySystem.render(ctx, alpha, camera.renderX, camera.renderY, viewWidth, viewHeight);
    summons.render(ctx, alpha);
    companions.render(ctx, alpha);
    player.render(ctx, alpha);
    if (player.classDef) {
      const title = G.titleName(stats.selectedTitle);
      const badge = mastery.badge(player.classId); // Abzeichen der Klassen-Meisterschaft vor dem Namen
      const look = towerLook(); // Turm-Abzeichen und Namensrahmen aus Quillons Kammer (T6 Teil 2)
      G.renderPlayerName(ctx, player.prevX + (player.x - player.prevX) * alpha, player.prevY + (player.y - player.prevY) * alpha - player.renderLift, player.radius, playerLabel(badge, look.badge), title, look.frame, player.classDef, summons.pool.active, companions.active() ? companions.entity : null);
    }
    particles.render(ctx, camera.renderX, camera.renderY, viewWidth, viewHeight);
    combat.renderNumbers(ctx);
    hazards.renderTop(ctx, camera.renderX, camera.renderY, viewWidth, viewHeight);
    if (G.bossKit.live) G.bossKit.renderTop(ctx, enemySystem._renderTime); // 0.6.1: Boss-Warnungen und Todesangriff über Zaubern, Schadenszahlen und Partikeln
    levelUpFx.renderWorld(ctx, player.x, player.y);
    ctx.restore();
    weather.render(ctx); // Wetter, Farbschleier und Vignette der Arena (Bildschirmkoordinaten)
    levelUpFx.renderScreen(ctx, viewWidth, viewHeight);

    // Roter Bildschirmrand bei Treffer
    if (player.hurtFlash > 0) {
      ctx.strokeStyle = `rgba(255, 40, 40, ${player.hurtFlash * 3})`;
      ctx.lineWidth = 24;
      ctx.strokeRect(0, 0, viewWidth, viewHeight);
    }

    // Lage und Größe der Kampfanzeige (0.7 M4, js/ui/hud.js): nichts überdeckt sich, sonst kleiner; neu berechnet nur bei Änderungen
    const feat = enemySystem.featured;
    const boss = feat && feat.alive ? feat : null;
    hudOpts.mana = player.maxMana > 0;
    hudOpts.slots = skillTree.slots.length;
    hudOpts.ult = !!skillTree.ultimate();
    hudOpts.tower = towerPlace === 'floor';
    hudOpts.quests = hudOpts.questMode !== 'off' && player.classDef && !dungeonScene && viewWidth >= 700 && viewHeight >= 520 ? G.hudQuestCount(quests) : 0; // sonst über J / Knopf erreichbar
    hudOpts.boss = boss ? (boss.def.category === 'boss' ? 2 : 1) : 0;
    hudOpts.guard = !!(boss && boss.bk && boss.bk.guarded && boss.hpGuard > 0);
    hudOpts.btnLeft = waveHud.buttons.left;
    hudOpts.btnBottom = waveHud.buttons.bottom;
    hudOpts.chipW = G.hudChipWidth(inventory);
    const hudScale = G.hudFit(viewWidth, viewHeight, hudOpts);
    hudScaleNow = hudScale;
    const hudW = viewWidth / hudScale;
    const hudH = viewHeight / hudScale;
    if (hudScale !== 1) ctx.setTransform(pixelRatio * hudScale, 0, 0, pixelRatio * hudScale, 0, 0);
    G.renderHud(ctx, player, hudW, hudH, progression, prestige.level);
    G.renderAbilityBar(ctx, hudW, hudH, player, skillTree, abilities, playStats.playTime);
    if (towerPlace === 'floor') G.renderTowerSupplies(ctx, hudW, hudH, towerItems.hudInfo());
    G.renderTalentHud(ctx, hudW, hudH, player);
    G.renderEquipmentBar(ctx, hudW, hudH, player, inventory, playStats.playTime);
    if (hudOpts.quests) G.renderQuestTracker(ctx, hudW, quests);
    waveHud.render(ctx, hudW, hudH, waves, enemySystem, camera, dungeonScene ? G.t('dungeon.name') : waves.mode === 'floor' ? towerZoneName(waves.floor) : worlds.current().name, hudScale, dungeonScene ? dungeonHead : null);
    if (dungeonScene) dungeonMini.render(ctx, hudW, player); // kleine Karte oben rechts statt der Quests (0.10 D2f)
    if (hudScale !== 1) ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    if (dungeonIntro > 0) renderDungeonIntro();
    if (touchControls) touchControls.render(ctx);
    if (showDebug) renderDebug();
  }

  const loop = new G.GameLoop({
    update,
    render,
    tickRate: cfg.loop.tickRate,
    maxFrameTime: cfg.loop.maxFrameTime,
  });
  loop.onPauseChange = (paused) => audio.holdAmbience(paused); // Raumklang in der Pause leise, kein Knistern/Hämmern
  // Musik (0.7 U1, Daten G.musicData): Stück, Boss-Stufe und Lautstärke aus dem Zustand; im Spiel-Update und bei jedem Pausengrund.
  // Titel/Klassenwahl → Titel, Shop → Shop (danach weiter an der Stelle), lebender Boss (category boss) → Boss-Musik mit Stufe je Phase,
  // Turm → Turm, sonst das Stück der Welt. Boss-Musik wird eine Welle/Ebene vorher geladen.
  function musicBossStage(b) {
    const idx = b.bk ? b.bk.phase : b.phase || 0;
    const total = b.bk ? b.bk.phases.length : (b.def.phases ? b.def.phases.length : 0) + 1;
    const M = G.musicData.boss.map;
    const row = M[Math.min(Math.max(1, total), 4)];
    return row[Math.min(idx, row.length - 1)];
  }
  function musicTick() {
    const R = loop.pauseReasons;
    const b = enemySystem.featured;
    const boss = b && b.alive && b.def.category === 'boss' && !b.summoned ? b : null;
    let key;
    if (R.has('title') || R.has('classSelect')) key = 'title';
    else if (R.has('shop')) key = 'shop';
    else if (boss) key = 'boss';
    else if (towerPlace !== 'main') key = 'tower';
    else key = G.musicData.worlds[worlds.currentId] || null;
    audio.setMusic(key, boss ? musicBossStage(boss) : 0);
    audio.setMusicLevel(R.has('defeat') ? 0 : !R.size || key === 'title' || key === 'shop' ? 1 : G.musicData.level.pause);
    const near = key !== 'title' && (waves.mode === 'floor'
      ? waves.isBossNow() || !!(waves.floorIsBoss && waves.floorIsBoss(waves.floor + 1))
      : waves.isBossWave(waves.wave) || waves.isBossWave(waves.wave + 1));
    audio.preloadMusic(near || boss ? 'boss' : null);
  }

  // ----- Controller -----
  const gamepad = new G.Gamepad({
    controls: G.controls,
    input,
    settings,
    isPlaying: () => !loop.paused && !G.confirmDialog.isOpen(),
    onPress(action) {
      if (PAD_ACTIONS[action]) return PAD_ACTIONS[action]();
      const slot = loop.paused ? -1 : G.controlData.abilityActions.indexOf(action);
      if (slot >= 0) abilities.queueCast(slot);
    },
    onNav: (dir) => focusNav.move(dir),
    onScroll: (px) => focusNav.scroll(px),
    onConnect: () => G.toast(G.t('controller.connected', { key: G.controlText.label('pause', 'pad') || '–' }), 'info'),
    onUnsupported: () => G.toast(G.t('controller.unsupported'), 'error', 8000),
    onLost() {
      G.toast(G.t('controller.lost'), 'error', 5000);
      if (!loop.paused) saveMenu.open();
    },
  });
  loop.onFrame = () => gamepad.poll();

  // Controller-Knöpfe außerhalb der Fähigkeiten. Schnellmenüs wirken nur im Kampf (padContext), der Rest steht in focusNav.
  const openIfPlaying = (menu) => { if (!loop.paused) menu.open(); };
  const PAD_ACTIONS = {
    pause: () => togglePause(),
    towerPotion: () => { if (!loop.paused && towerPlace === 'floor') towerItems.request('potion'); },
    towerBuff: () => { if (!loop.paused && towerPlace === 'floor') towerItems.request('buff'); },
    classPower: () => { if (!loop.paused) useClassPower(); },
    menuOverview: () => { if (!title.isOpen) menuOverview.toggle(); },
    menuSkills: () => openIfPlaying(skillMenu),
    menuInventory: () => openIfPlaying(inventoryMenu),
    menuShop: () => openIfPlaying(shopMenu),
    menuJournal: () => openIfPlaying(journalMenu),
    menuWorlds: () => openIfPlaying(worldMenu),
    menuCompanions: () => openIfPlaying(companionMenu),
    menuCrafting: () => openIfPlaying(craftingMenu),
    menuPrestige: () => openIfPlaying(prestigeMenu),
    menuPatchnotes: () => openIfPlaying(patchNotesMenu),
    menuSettings: () => { if (!loop.paused) saveMenu.toggleSettings(); },
    confirm: () => { if (performance.now() >= guardUntil) focusNav.activate(); },
    back: () => focusNav.back(),
    tabNext: () => focusNav.tab(1),
    tabPrev: () => focusNav.tab(-1),
    itemAction: () => focusNav.context(),
  };

  // Oberstes sichtbares Fenster (höchste Ebene, bei Gleichstand das spätere im Dokument)
  let overlays = [];
  function topMenu() {
    let top = null;
    let z = -1;
    for (const el of overlays) {
      if (el.classList.contains('hidden')) continue;
      const n = Number(getComputedStyle(el).zIndex) || 0;
      if (n < z) continue;
      top = el;
      z = n;
    }
    return top && top === shopMenu.root && shopMenu.stageOpen() ? shopMenu.stage : top;
  }

  let guardUntil = 0; // bis dahin löst A nichts aus

  // B am Controller: schließt genau eine Ebene. Klassenwahl, Stufenaufstieg und Niederlage brauchen eine Entscheidung.
  function menuBack() {
    if (G.padKeyboard.isOpen()) return G.padKeyboard.close();
    if (title.isOpen) return title.back();
    if (G.confirmDialog.isOpen()) return G.confirmDialog.cancel();
    const open = menus.find((m) => m.isOpen);
    if (open) (open.back || open.close).call(open);
    else if (saveMenu.isOpen) saveMenu.back();
  }

  // Menü-Taste: Pause öffnen/schließen; offene Abfragen und Menüs schließt sie ebenfalls
  function togglePause() {
    if (title.isOpen) return;
    if (G.padKeyboard.isOpen()) return G.padKeyboard.close();
    if (G.confirmDialog.isOpen()) return G.confirmDialog.cancel();
    const open = menus.find((m) => m.isOpen);
    if (open) open.close();
    else if (saveMenu.isOpen) saveMenu.close();
    else if (!loop.paused || !player.classId) saveMenu.open(); // auch bei der Klassenwahl (Spielstand importieren)
  }

  // ----- Speichersystem -----
  const saveManager = new G.SaveManager({
    gameId: cfg.gameId,
    globalKey: cfg.save.globalKey, // Platz (Schlüssel) legt erst playSlot() fest, vorher wird nichts geschrieben
    keepDevice: () => !!player.classId || slots.list().some((s) => s.slot !== saveManager.slot && s.status !== 'empty'),
    autosaveIntervalMs: cfg.save.autosaveIntervalMs,
    exportFilePrefix: cfg.save.exportFilePrefix,
    migrations: G.saveMigrations,
    gameVersion: G.VERSION,
    hasProgress: () => !!player.classId || Object.keys(mastery.classes).length > 0, // sonst bleibt ein freier Platz frei
    summarize: G.summarizeSave, // Vorschau vor dem Import und Kopf der .mbsave-Datei (nur Anzeige)
  });
  const slots = new G.SaveSlots({
    gameId: cfg.gameId,
    config: cfg.save,
    migrations: G.saveMigrations,
    storage: saveManager.storage,
    summarize: G.summarizeSave,
    activeSlot: () => saveManager.slot,
    // Desktop: Sicherung von vor 0.6 zusätzlich als Datei Sicherungen/platz-N.vor-0.6.mbsave (im Browser G.desktop = null)
    // true = Datei liegt nachweislich mit genau diesem Text vor (dann darf auch bei vollem Speicher weitergespielt werden)
    onPre06: (slot, text) => (G.desktop ? G.desktop.backupOnce(slot, text) === true : false),
  });

  // ----- Wellen -----
  const defeatOverlay = document.getElementById('defeat');
  const waves = new G.WaveSystem({
    config: G.waveConfig,
    enemySystem,
    player,
    camera,
    world,
    callbacks: {
      onWaveStart(wave, info) {
        crafting.clearPending(); // nur Bosse/Eliten dieser Welle zählen (0.8 W4)
        const title = G.t('wave.title', { wave });
        if (info.boss) waveHud.showBanner(title, G.t('banner.waveBoss', { name: info.boss.name }), '#ff5a3a');
        else if (info.miniboss) waveHud.showBanner(title, G.t('banner.waveMiniboss', { name: info.miniboss.name }), '#ffb07a');
        else waveHud.showBanner(title, wave === 1 ? G.t('banner.waveFirst') : G.t('banner.waveCount', { count: info.count }), '#ffffff');
        events.emit('waveStarted', { wave, world: worlds.currentId, classId: player.classId });
        hazards.begin(worlds.current().hazards, { level: wave, damageMult: waves.scaling.damageMult, boss: !!(info.boss || info.miniboss) });
        talentFx.onWaveStart(); // „1× pro Welle“-Talente wieder bereit
        tails.reset(); // Geistfüchsin: jede Welle beginnt mit 1 Schweif
        faith.waveStart(); // Paladin: höchstens carry Glaube mitnehmen, ein laufender Zorn läuft weiter
        updateRun();
      },
      onEncircleWarning() {
        combat.showText(player.x, player.textY(24), G.t('msg.encircle'), 'crit');
        audio.play('bossAppear', 0.4);
      },
      onWaveComplete(wave) {
        waveHud.showBanner(
          G.t('banner.waveDone', { wave }),
          G.t('banner.waveDoneSub', { percent: Math.round(G.waveConfig.waveClearHeal * 100) }),
          '#5ee08a'
        );
        events.emit('waveCompleted', { wave });
        grantWavePrizes(wave);
        grantWaveFinds({ tower: false, world: worlds.currentId, wave }); // Hämmer/Steine dieser Welle, gesichert mit save('wave') unten
        talentFx.onWaveEnd();
        hazards.stop();
        summons.healAll(G.summonData.allies.waveClearHeal); // Verbündete erholen sich zwischen den Wellen
        worlds.checkUnlocks();
        saveManager.save('wave');
      },
      onDefeat(wave) {
        crafting.clearPending(); // Tod vor Wellenende: keine Hämmer/Steine dieser Welle
        events.emit('defeat', { wave });
        audio.play('defeat'); // Niederlage (0.7 U1), Musik blendet aus (musicTick)
        hazards.stop();
        updateRun();
        pickups.clear();
        combat.clearTransient();
        abilities.clear();
        talentFx.clear();
        tails.reset();
        faith.reset();
        summons.clear();
        levelUpFx.clear();
        waveHud.clearBanners();
        document.getElementById('defeat-wave').textContent = G.t('defeat.text', { wave, best: waves.bestWave });
        defeatOverlay.classList.remove('hidden');
        input.clear();
        loop.setPaused(true, 'defeat');
        saveManager.save('defeat');
      },
    },
  });

  // ----- Turm der 100 Prüfungen (0.6): Ebenen über das Wellensystem, Lauf-Regeln in tower.js -----
  enemySystem.lootTableProvider = (category) => (towerPlace === 'floor' && waves.floor ? tower.lootTable(category, waves.floor) : null); // eigene Boss-Beute (T5)
  enemySystem.towerGearProvider = (category) => (category === 'boss' && towerPlace === 'floor' && waves.floor ? tower.zoneOf(waves.floor).id : null); // Bereichs-Ausrüstung (T5 Teil 2)
  Object.assign(waves.callbacks, {
    onFloorStart(floor, plan) {
      crafting.clearPending(); // nur Bosse/Eliten dieser Ebene zählen (0.8 W4)
      const zoneName = plan.zone.name;
      const title = G.t('tower.floorTitle', { floor });
      if (plan.boss) waveHud.showBanner(title, G.t('banner.waveBoss', { name: G.enemies[plan.boss].name }), '#ff5a3a');
      else if (plan.miniboss) waveHud.showBanner(title, G.t('banner.waveMiniboss', { name: G.enemies[plan.miniboss].name }), '#ffb07a');
      else waveHud.showBanner(title, zoneName, '#b48cff');
      talentFx.onWaveStart(); // „1× pro Welle“-Talente gelten je Ebene
      tails.reset();
      faith.waveStart();
      G.bossKit.setTower(floor, tower.run ? tower.run.tier : 1); // Mindestanteil und Todesangriff der Turm-Bosse (0.6.1)
      if (plan.crumble) G.bossKit.crumbleStart(enemySystem, plan.crumble, plan.crumbleApart); // bröckelnde Kanten (T4 A4, Ebenen 91–99)
      else G.bossKit.crumbleReset(); // alte Raum-Szene nicht festhalten
    },
    onFloorOvertime() {
      combat.showText(player.x, player.textY(24), G.t('tower.overtime'), 'crit');
    },
    onFloorComplete(floor) {
      G.bossKit.crumbleStop(); // Ebene geschafft: Zerfall endet sofort
      talentFx.onWaveEnd();
      summons.healAll(G.summonData.allies.waveClearHeal);
      const oldBest = bestFloorOf(player.classId, tower.run ? tower.run.tier : 1); // vor clearFloor (Ebene 100 setzt den Bestwert)
      const sealsBefore = tower.seals;
      const zoneFirst = tower.run ? tower.firstClear(floor) : null; // Seltenheit des Erstsieg-Teils oder null
      if (zoneFirst) { // einmal je Bereich: Titel, garantiertes Teil und Siegel; vor clearFloor, damit Merker und Teil im selben gespeicherten Stand liegen
        syncTowerTitles();
        G.toast(G.t('tower.titleEarned', { title: G.titleName('tower_' + tower.zoneOf(floor).id) }), 'success', 6000);
        const gz = G.towerData.gear.zones[tower.zoneOf(floor).id]; // Bereichs-Unikat (T5 Teil 2); Seltenheit steht im Unikat (Legendär, Bereich 10 MIMO)
        const item = itemGen.generate({ rarity: zoneFirst, uniqueId: gz ? gz.unique : undefined, ilvl: waves.scaling ? waves.scaling.itemLevel || 1 : 1, classId: player.classId });
        pickups.spawnItem(item, player.x, player.y - 60, 0);
      }
      const finds = grantWaveFinds({ tower: true, tier: tower.run ? tower.run.tier : 1, floor }); // vor clearFloor: Ebene 100 speichert dort schon
      const r = tower.clearFloor(floor);
      if (finds.length && r !== 'done') saveManager.save('loot'); // 'next'/'rest' speichern sonst nicht sofort
      quests.checkChallenges(); // Turm-Herausforderungen (Bestwert steht spätestens beim Lauf-Ende fest, Boss-Zähler sofort)
      const gained = tower.seals - sealsBefore; // Ebene, Gegner, Erstsieg (Ebene 100 auch Bestleistung)
      if (gained > 0) combat.showText(player.x, player.textY(28), zoneFirst ? G.t('tower.sealsFirst', { count: gained.toLocaleString('de-DE') }) : G.t('tower.sealsGain', { count: gained.toLocaleString('de-DE') }), 'crit');
      if (r === 'next') {
        waveHud.showBanner(G.t('tower.floorDone', { floor }), G.t('banner.waveDoneSub', { percent: Math.round(G.waveConfig.waveClearHeal * 100) }), '#5ee08a');
        if (applyTowerArena(floor + 1)) fitIntoRoom(); // eigener Raum je Ebene (T2) bzw. neuer Bereich
        waves.nextFloor(floor + 1, G.towerData.rules.floor.transitionSec);
      } else if (r === 'rest') {
        waveHud.showBanner(G.t('tower.floorDone', { floor }), G.t('tower.restSoon'), '#ffd23f');
        towerRestIn = G.towerData.rules.floor.transitionSec;
      } else if (r === 'done') {
        // Ebene 100 (0.7.1 T-P2): Sieg, Bestwert, Stufe und Siegel hat clearFloor schon gespeichert (tower.run ist jetzt null).
        // Die Beute bleibt ohne Zeitgrenze liegen; erst „Turm verlassen“ sammelt den Rest ein und zeigt das Ergebnis.
        towerDone = { floor, reason: 'done', classId: player.classId, oldBest, tier: tower.tier, loot: [] };
        towerPlace = 'done';
        pickups.keepAll();
        waveHud.showBanner(G.t('tower.doneTitle'), G.t('tower.doneSub', { key: G.controlText.hint('menuWorlds') }), '#ffd23f');
        announceHammers(crafting.grantFloor100()); // 1 sicherer Wandelhammer + Chancen (0.8 W3), gespeichert mit save('tower') unten
        syncRestButton();
        if (tower.newTier) { // erster Sieg über Ebene 100 in dieser Stufe: nächste Stufe frei (turm.md 6b)
          G.toast(G.t('tower.tierUnlocked', { tier: tower.difficulty(tower.newTier).name }), 'success', 8000);
          tower.newTier = 0;
        }
        saveManager.save('tower');
      }
    },
    onFloorDefeat() {
      G.bossKit.crumbleStop();
      towerEnd('death');
    },
  });

  document.getElementById('defeat-retry').addEventListener('click', () => {
    defeatOverlay.classList.add('hidden');
    player.revive();
    waves.restartWave();
    input.clear();
    loop.setPaused(false, 'defeat');
    upgradeChoice.openIfPending(); // Stufenaufstieg kurz vor dem Tod nachholen
  });

  waves.worlds = worlds;
  worlds.waves = waves;
  worlds.onUnlock = (w) => {
    waveHud.showBanner(G.t('banner.worldUnlocked'), G.t('banner.worldUnlockedSub', { icon: w.icon, name: w.name, key: G.controlText.hint('menuWorlds') }), '#7fe3ff');
  };

  // ----- Stufenaufstieg, Verbesserungen, Fähigkeitenbaum -----
  const isBlocked = () => loop.pauseReasons.has('classSelect') || loop.pauseReasons.has('defeat') || !player.classDef;
  // Nur ein Menü gleichzeitig (jedes Menü prüft seinen eigenen Zustand selbst)
  const menus = [];
  const canOpenMenu = () => !isBlocked() && !upgradeChoice.isOpen && !menus.some((m) => m.isOpen);
  // Turm (0.6): in einer Ebene ist (fast) alles gesperrt, in der Rast nur Ausrüstung, Talente, Begleiter, Crafting und Shop erlaubt;
  // Prestige zusätzlich, solange ein Lauf (auch in der Rast) besteht. Text oder null.
  const TOWER_REST_OK = { inventory: true, skills: true, companions: true, crafting: true, shop: true };
  // Dungeon (0.10 D2g): Weltwechsel, Turm und Prestige sind im Dungeon gesperrt
  const DUNGEON_LOCK = { world: true, tower: true, prestige: true };
  function towerLock(kind) {
    if (dungeonScene && DUNGEON_LOCK[kind]) return G.t('dungeon.locked');
    if (towerPlace === 'floor') return G.t('tower.lockedFloor');
    if ((towerPlace === 'rest' || towerPlace === 'done' || towerPlace === 'result') && !TOWER_REST_OK[kind]) return G.t('tower.lockedRest');
    if (kind === 'prestige' && tower.run) return G.t('tower.lockedPrestige');
    return null;
  }
  let lockToastAt = 0;
  const canOpenAs = (kind) => () => {
    if (!canOpenMenu()) return false;
    const why = towerLock(kind);
    if (!why) return true;
    const now = performance.now();
    if (now - lockToastAt > 1200) { lockToastAt = now; G.toast(why, 'info', 3000); } // open() fragt ein zweites Mal
    return false;
  };
  // Rast (0.6.1): Weltkarte (M, Knopf, Controller) öffnet dort das Rast-Fenster statt der Sperrmeldung – sonst Sackgasse nach „In der Rast bleiben“
  const canOpenWorld = () => {
    if (dungeonScene) { if (canOpenMenu()) dungeonMapMenu.open(); return false; } // Dungeon (0.10 D2f/D2g): M = große Karte, kein Weltwechsel
    if (towerPlace === 'rest' && tower.run && tower.run.resting && canOpenMenu()) { towerMenu.open('rest'); return false; }
    if (towerPlace === 'done' && canOpenMenu()) { leaveTowerDone(); return false; } // Ebene 100 (0.7.1): M / Controller = „Turm verlassen“
    return canOpenAs('world')();
  };

  const upgradeChoice = new G.UpgradeChoice({
    upgrades,
    player,
    loop,
    input,
    canOpen: () => !isBlocked(),
    onChosen(u) {
      player.refreshBonuses(false);
      waveHud.showBanner(u.name, u.text, '#ffd23f');
      saveManager.save('upgrade');
      setTimeout(() => ultimateNotice.showIfPending(), 0); // wartet, bis keine Auswahl mehr offen ist
    },
  });

  // Talente umverteilen (Punkte entfernen, Seite wechseln, zurücksetzen) nur zwischen den Wellen
  talents.canRespec = () => waves.state !== 'active' && towerPlace !== 'floor'; // im Turm nur in der Rast
  // Dunkler Weg (Paladin, 0.9 P3): kurzer Hinweis, wenn sich die Stufe durch Talente ändert (nicht nach Laden/Klassenwechsel)
  const darkSeen = { state: null, stage: 0 };
  const primeDark = () => { // nach Laden/Klassenwahl: aktuelle Stufe merken, ohne Hinweis
    darkSeen.state = player.classDef && player.classDef.darkPath ? talents._state(player.classId, false) : null;
    darkSeen.stage = darkSeen.state ? talents.darkStage() : 0;
  };
  talents.onChanged = () => {
    player.refreshBonuses(false); // Leben/Mana aus Talenten
    skillTree.sync();             // durch Talente freigeschaltete Fähigkeiten auf Plätze / wieder entfernen
    const dp = player.classDef && player.classDef.darkPath;
    const state = dp ? talents._state(player.classId, false) : null;
    const stage = dp ? talents.darkStage() : 0;
    if (dp && state && state === darkSeen.state && stage !== darkSeen.stage) {
      const id = dp.stages[stage].id;
      G.toast(id === 'eclipse' ? G.t('paladin.stage.eclipse') : id === 'twilight' ? G.t('paladin.stage.twilight') : G.t('paladin.stage.guardian'), 'info', 4000);
      audio.play(stage > darkSeen.stage ? 'darkPath' : 'faithReady', 0.45);
    }
    darkSeen.state = state;
    darkSeen.stage = stage;
    if (dp) ultimatePortrait.load(player.classId, player.darkPath()); // Porträt hell/dunkel (nur bei Wechsel neu geladen)
    saveManager.save('talents'); // speichert den ganzen Stand (inkl. Plätze)
  };

  const skillMenu = new G.SkillTreeMenu({
    skillTree,
    talents,
    mastery,
    loop,
    input,
    canOpen: canOpenAs('skills'),
    onChanged: () => saveManager.save('skills'),
  });

  // Einmaliger Hinweis für Spielstände von vor 0.4 (Merker aus der Migration)
  const ultimateNotice = new G.UltimateNotice({
    skillTree,
    talents,
    skillMenu,
    loop,
    input,
    canShow: () => canOpenMenu() && !saveManager.hold,
    onConfirmed: () => saveManager.save('notice'),
  });

  const inventoryMenu = new G.InventoryMenu({
    inventory,
    player,
    progression,
    loop,
    input,
    canOpen: canOpenAs('inventory'),
    onChanged: () => saveManager.save('inventory'),
  });

  // ----- Glüglü-Shop -----
  const shop = new G.ShopSystem({
    data: G.chestData,
    itemData: G.itemData,
    generator: itemGen,
    inventory,
    progression,
    player,
    levelSource: () => Math.max(progression.level, waves.wave),
  });
  const shopMenu = new G.ShopMenu({
    shop,
    inventory,
    player,
    progression,
    loop,
    input,
    canOpen: canOpenAs('shop'),
    onChanged: () => saveManager.save('shop'),
  });
  shop.onOpened = (r) => {
    const hammers = crafting.grantChest(r.chest.id); // hohe Truhen (0.8 W3), gespeichert mit dem Kauf
    for (const h of hammers) G.toast(G.t('hammer.foundChest', { name: G.craftingData.materials[h.id].name }), 'success', 6000);
    events.emit('chestOpened', { chestId: r.chest.id, rarity: r.item.rarity, luckAfter: r.luckAfter });
  };

  // ----- Quests & Erfolge -----
  // Belohnung gutschreiben, Text für die Benachrichtigung zurückgeben
  function grantReward(reward) {
    if (reward.glueglue) progression.addGlueglue(reward.glueglue);
    if (reward.xp) progression.addXp(reward.xp);
    if (reward.item && player.classId) {
      const item = itemGen.generate({ rarity: reward.item.rarity, ilvl: Math.max(progression.level, waves.wave), classId: player.classId });
      inventory.add(item, true); // Belohnungen gehen nie verloren, auch bei vollem Inventar
    }
    // Materialien (0.8 W4, z. B. Schmiedesteine) zuletzt: eine Rezept-Entdeckung speichert dann alles mit
    if (reward.materials) for (const id of Object.keys(reward.materials)) crafting.addMaterial(id, reward.materials[id]);
    return G.questText.rewardParts(reward).join(' · ');
  }

  // 0.6 Etappe S (M2): einmalige Wellen-Prämie der Welt (rewards.wavePrize, z. B. MIMO Welle 20, 30, 40 …).
  // Gegenstand direkt ins Inventar (geht nie verloren), Gegenstandsstufe der Prämien-Welle.
  function grantWavePrizes(wave) {
    if (!player.classId) return; // ohne Klasse nichts abholen, die Prämie bleibt offen
    const prize = worlds.rewards().wavePrize;
    for (const n of worlds.claimWavePrizes(wave)) {
      const glueglue = n * prize.gluegluePerWave;
      progression.addGlueglue(glueglue);
      const item = itemGen.generate({ rarity: prize.item, ilvl: waves.scalingFor(n).itemLevel, classId: player.classId });
      inventory.add(item, true);
      waveHud.showBanner(
        G.t('banner.wavePrize', { wave: n }),
        G.t('banner.wavePrizeSub', { glueglue: glueglue.toLocaleString('de-DE'), name: item.name }),
        '#ff7ad9'
      );
    }
  }

  const quests = new G.QuestSystem({
    data: G.questData,
    stats,
    grantReward,
    notify(kind, def, rewardText) {
      const sub = G.t('banner.questSub', { name: def.name, reward: rewardText });
      if (kind === 'secret') waveHud.showBanner(G.t('banner.secret'), sub, '#ffd23f');
      else if (kind === 'challenge') waveHud.showBanner(G.t('banner.challenge'), sub, '#5ee08a');
      const kindText = kind === 'daily' ? G.t('quest.kindDaily') : kind === 'weekly' ? G.t('quest.kindWeekly')
        : kind === 'challenge' ? G.t('quest.kindChallenge') : G.t('quest.kindSecret');
      G.toast(G.t('toast.questDone', { kind: kindText, name: def.name, reward: rewardText }), 'success', 4500);
      if (kind === 'challenge' || kind === 'secret') companions.checkUnlocks(companionUnlockContext());
      audio.play('quest');
      if (player.classDef) particles.burst('confetti', player.x, player.y - player.radius, 30);
      saveManager.save('quest');
    },
    context: {
      inventoryCount: () => inventory.count,
      glueglue: () => progression.glueglue,
      luckMax: G.chestData.luck.max,
    },
  });
  quests.bind(events);

  // ----- Klassen-Meisterschaft: Ergebnis eines Laufs, Belohnungen, Saison-Titel (über den EventBus) -----
  // Saison-Klassentitel gelten nur, solange die Meisterschaft sie meldet (Saisonende nimmt sie wieder weg)
  function syncMasteryTitles() {
    const active = mastery.activeTitles();
    for (const id of Object.keys(G.classes)) {
      const t = mastery.titleId(id);
      if (active.includes(t)) quests.titles[t] = true;
      else {
        delete quests.titles[t];
        if (stats.selectedTitle === t) stats.selectedTitle = null;
      }
    }
  }
  // Turm-Titel folgen den Erstsiegen (tower.firstClears ist maßgeblich, kein eigenes Speicherfeld)
  function syncTowerTitles() {
    for (const id of Object.keys(tower.firstClears)) if (G.titleName('tower_' + id)) quests.titles['tower_' + id] = true;
    for (const id of Object.keys(tower.cosmetics.titles)) if (G.titleName(id)) quests.titles[id] = true; // Kauf-Titel aus Quillons Kammer
  }
  // Ebene 100 (0.7.1, Turm-Plan 3b): aufgehobene Beute ab Episch fürs Ergebnisfenster merken (auch, was „Turm verlassen“ einsammelt)
  events.on('itemFound', ({ item }) => {
    if (towerPlace === 'done' && towerDone && item.rarity !== 'normal') towerDone.loot.push({ name: item.name, rarity: item.rarity });
  });
  events.on('masteryChanged', () => {
    syncMasteryTitles();
    if (player.classDef) player.refreshBonuses(false); // Boni aus dem Marken-Laden wirken sofort
  });
  events.on('masteryReward', ({ reward }) => {
    G.toast(G.t('mastery.rewardToast', { reward: grantReward(reward) }), 'success', 3500);
    saveManager.save('mastery');
  });
  events.on('runEnded', (r) => {
    if (r.graded) {
      const grade = G.masteryData.grades.find((g) => g.id === r.grade);
      const text = G.t('mastery.runResult', { grade: r.grade, points: Math.round(r.points), xp: r.xp });
      G.toast(text, 'success', 6000);
      // Bei einer Niederlage räumt die Niederlage-Anzeige die Banner ab – dort reicht der Hinweis oben
      if (r.reason !== 'defeat') waveHud.showBanner(G.t('mastery.runBanner', { grade: r.grade }), text, grade.color);
      if (r.levelUps > 0) {
        G.toast(G.t('mastery.levelUp', { name: G.classes[r.classId].name, level: mastery.cls(r.classId).level }), 'success', 5000);
      }
      if (r.milestone) {
        G.toast(G.t('mastery.milestoneDone', { count: r.milestone.marks }), 'success', 5000);
        if (r.milestone.title) G.toast(G.t('mastery.titleEarned', { title: G.masteryTitleText(r.classId) }), 'success', 6000);
      }
    } else if (r.reason === 'manual') {
      G.toast(G.t('mastery.runNotGraded', { min: G.masteryData.minWaves }), 'info', 4000);
    }
    saveManager.save('mastery');
  });

  const journalMenu = new G.JournalMenu({
    quests,
    stats,
    leaderboard,
    tower,
    progression,
    playStats,
    player,
    loop,
    input,
    canOpen: canOpenMenu,
    onChanged: () => {
      updateRun();
      saveManager.save('profile');
    },
  });

  // ----- Welten & Begleiter -----
  // Weltwechsel: Arena aufräumen, Fortschritt der Zielwelt laden, Welle neu starten
  function switchWorld(id) {
    if (towerLock('world') || !worlds.switchTo(id)) return false;
    crafting.clearPending(); // Weltwechsel vor Wellenende: nichts (0.8 W4)
    events.emit('worldSwitched', { world: id }); // Meisterschaft: Weltwechsel beendet den Lauf
    hazards.stop();
    enemySystem.clear();
    pickups.clear(); // Legendär/MIMO vom Boden ins Inventar
    combat.clearTransient();
    abilities.clear();
    talentFx.clear();
    summons.clear();
    waveHud.clearBanners();
    applyWorldTheme();
    player.setPosition(world.width / 2, world.height / 2);
    player.revive();
    camera.snapToTarget();
    companions.snapToPlayer();
    const w = worlds.current();
    waveHud.showBanner(`${w.icon} ${w.name}`, G.t('banner.worldSwitchSub', { wave: waves.wave, boss: G.enemies[w.boss].name }), '#ffffff');
    updateRun();
    saveManager.save('world');
    return true;
  }

  const worldMenu = new G.WorldMenu({ worlds, waves, loop, input, itemGen, canOpen: canOpenWorld, onSwitch: switchWorld });
  const companionMenu = new G.CompanionMenu({
    companions,
    progression,
    loop,
    input,
    canOpen: canOpenAs('companions'),
    onChanged: () => saveManager.save('companion'),
  });
  // ----- Turm: Ablauf (Betreten, Ebenen, Rast, Tod, Rückkehr) -----
  // Arena aufräumen wie beim Weltwechsel; pickups.clear() bringt Legendär/MIMO vom Boden ins Inventar (geht nie verloren)
  function clearTowerArena() {
    crafting.clearPending();
    hazards.stop();
    enemySystem.clear();
    pickups.clear();
    combat.clearTransient();
    abilities.clear();
    talentFx.clear();
    tails.reset();
    faith.reset();
    summons.clear();
    levelUpFx.clear();
    waveHud.clearBanners();
    towerRestIn = 0;
  }

  // Aussehen der Arena: geliehene Welt des Bereichs (eigene Räume baut T2); null = Welt des Hauptspiels
  // Ebenen mit eigenem Raum (towerRooms): Raumvariante bzw. Bossarena aus den Daten; sonst geliehene Welt wie bisher.
  // Gibt true zurück, wenn sich der Raum geändert hat.
  function applyTowerArena(floor) {
    const r = floor ? tower.roomOf(floor) : null;
    const room = r ? sceneFor(r) : null;
    const arena = floor && !r ? G.worldData.byId[tower.zoneOf(floor).borrowed.arena] : null;
    const changed = room !== towerRoom || arena !== towerArena;
    towerRoom = room;
    towerArena = arena;
    if (changed) {
      if (room) room.prepare(); // Boden jetzt backen (beim Laden), nicht im ersten Spielbild
      applyWorldTheme();
      audio.setAmbience(room ? room.zone.ambience || null : null); // Klangkulisse des Bereichs (T2 Teil 3b), außerhalb aus
      if (room) audio.ambienceEnter();
    }
    return changed;
  }

  // Gelände zur Laufzeit (0.6 T2 Teil 2, Anfügepunkt für T4-Bosse): add/move → alle herausschieben (eingeklemmt → freier
  // Punkt), remove → gemerkte Umgehungsseiten auf diesen Platz vergessen (er wird wiederverwendet). Nur bei Ereignissen.
  const evictOut = { x: 0, y: 0 };
  function evictBody(b, ghost) {
    const O = G.obstacles;
    O.resolve(b, ghost);
    if (O.overlaps(b.x, b.y, b.radius, ghost)) {
      O.freeSpot(b.x, b.y, b.radius, evictOut);
      b.x = evictOut.x;
      b.y = evictOut.y;
    }
    b.prevX = b.x;
    b.prevY = b.y;
  }
  G.obstacles.onChange = (type, k) => {
    const foes = enemySystem.enemies;
    const allies = summons.active;
    if (type === 'remove') {
      for (let i = 0; i < foes.length; i++) if (foes[i].obsLast === k) { foes[i].obsLast = -1; foes[i].obsSide = 0; }
      for (let i = 0; i < allies.length; i++) if (allies[i].obsLast === k) { allies[i].obsLast = -1; allies[i].obsSide = 0; }
      return;
    }
    if (type === 'move' && G.obstacles.sliding) { // gleitendes Hindernis (Schildwall, 0.10 D4): je Takt nur sanft mitschieben, nichts versetzen
      G.obstacles.resolve(player);
      for (let i = 0; i < allies.length; i++) G.obstacles.resolve(allies[i]);
      if (companions.active()) G.obstacles.resolve(companions.entity);
      return;
    }
    evictBody(player, false);
    player.pushX = player.pushY = 0;
    for (let i = 0; i < foes.length; i++) if (foes[i].alive) evictBody(foes[i], foes[i].obsGhost > 0);
    for (let i = 0; i < allies.length; i++) evictBody(allies[i], false);
    companions.snapToPlayer();
    pickups.fitInto(world.width, world.height);
  };

  // Raumwechsel mitten im Lauf (nächste Ebene): Spieler, Verbündete und Beute in den neuen Raum einpassen
  function fitIntoRoom() {
    player.setPosition(player.x, player.y); // Grenze + nie in einem Hindernis
    camera.snapToTarget();
    companions.snapToPlayer();
    const list = summons.active;
    for (let i = 0; i < list.length; i++) {
      const s = list[i];
      s.x = Math.max(s.radius, Math.min(world.width - s.radius, s.x));
      s.y = Math.max(s.radius, Math.min(world.height - s.radius, s.y));
      G.obstacles.place(s);
      s.prevX = s.x;
      s.prevY = s.y;
    }
    pickups.fitInto(world.width, world.height);
  }

  function centerPlayer() {
    // Dungeon/Turm-Raum: Startpunkt aus den Raumdaten (start, Standard Mitte), sonst Mitte der Welt
    const sc = dungeonScene || towerRoom;
    player.setPosition(sc ? sc.startX : world.width / 2, sc ? sc.startY : world.height / 2);
    player.revive();
    camera.snapToTarget();
    companions.snapToPlayer();
  }

  // In die Ebenen (Start oder nach der Rast weiter): ab hier Schließen = Tod
  function enterFloors(floor) {
    for (const m of menus) if (m.isOpen) m.close();
    clearTowerArena();
    towerPlace = 'floor';
    applyTowerArena(floor);
    centerPlayer();
    waves.enterFloors((n) => tower.planFloor(n, waves), floor, G.waveConfig.firstCountdown, (n) => tower.isBossFloor(n));
    input.clear();
  }

  // Offener Lauf eines anderen Platzes, der beim Start enden würde (0d): Rast mit der offenen ID des Geräts
  function foreignRestRun() {
    if (!tower.runId) return null;
    for (const info of slots.list()) {
      if (info.slot === saveManager.slot) continue;
      const r = slots.towerRunOf(info.slot);
      if (r && r.resting && r.id === tower.runId && r.seq >= tower.runSeq) return { slot: info.slot, floor: r.floor };
    }
    return null;
  }

  async function startTowerRun(start = 1, tier) {
    if (!player.classId || towerPlace !== 'main' || dungeonScene) return false; // im Dungeon kein Turm (0.10 D2g)
    const stored = saveManager.readGlobal();
    tower.mergeGlobal(stored && stored.data ? stored.data.tower : null); // zweiter Tab: Versuche und offene Lauf-ID aus dem Speicher
    const other = foreignRestRun();
    if (other) {
      const ok = await G.confirmDialog({ title: G.t('tower.otherRunTitle'), text: G.t('tower.otherRunText', { slot: other.slot, floor: other.floor }), confirmLabel: G.t('tower.otherRunOk') });
      if (!ok) return false;
    }
    const run = tower.startRun({ classId: player.classId, level: progression.level, tier: tier || tower.tier, start }); // Stufe aus dem Turm-Menü, sonst die zuletzt gewählte
    if (!run) {
      if (tower.lastError) {
        // Zurückschreiben misslungen: verbraucht ist der Versuch nur, wenn der Gerätestand den neuen Lauf wirklich enthält
        const dev = saveManager.readGlobal();
        const consumed = tower.lastError === 'rollback' && !!(dev && dev.data && dev.data.tower && dev.data.tower.runId === tower.failedRunId);
        G.toast(consumed ? G.t('tower.startFailedMaybe') : G.t('tower.startFailed'), 'error', 8000);
      }
      towerMenu.render();
      return false;
    }
    towerMenu.close();
    enterFloors(start);
    return true;
  }

  // Lauf in der Rast fortsetzen (aus der Rast-Ansicht oder aus dem Hauptspiel); nur mit der Klasse des Laufs
  function resumeTowerRun() {
    const run = tower.run;
    if (!run || !run.resting || run.classId !== player.classId) return false;
    if (!tower.leaveRest()) {
      G.toast(G.t('tower.leaveRestFailed'), 'error', 8000);
      towerMenu.render();
      return false;
    }
    towerMenu.close();
    if (towerPlace === 'rest') {
      towerPlace = 'floor';
      if (applyTowerArena(run.floor + 1)) fitIntoRoom();
      player.revive();
      waves.nextFloor(run.floor + 1, G.waveConfig.firstCountdown);
    } else enterFloors(run.floor + 1);
    syncRestButton();
    return true;
  }

  // Nach dem Boss: Rast (sauber gespeichert, Schließen ist kein Tod). Rast heilt voll.
  function enterRest() {
    towerRestIn = 0;
    if (towerPlace !== 'floor' || !tower.run) return;
    pickups.clear(true, true); // Beute vom Boden ins Inventar: Legendär/MIMO immer, Episch solange Platz ist
    hazards.stop();
    player.revive();
    waves.idle();
    towerPlace = 'rest';
    tower.rest();
    towerMenu.show('rest');
  }

  // Tödlicher Treffer als Text für das Ergebnisfenster (0.6.1): Todesangriff/Angriff eines Turm-Bosses, Gegnername, Bodenfläche, Geschoss, Gift
  function deathCause() {
    const h = player.lastHit;
    const att = h.att && h.att.def ? h.att.def : null;
    const boss = att && att.name ? att.name : '';
    const N = G.bossData.moveNames;
    if (h.move && Object.prototype.hasOwnProperty.call(N, h.move)) {
      const move = N[h.move];
      return h.kill ? G.t('tower.causeKill', { move, boss }) : G.t('tower.causeMove', { move, boss });
    }
    if (boss) return boss;
    if (h.kind === 1) return G.t('tower.causeZone');
    if (h.kind === 2) return G.t('tower.causeShot');
    if (h.kind === 3) return G.t('tower.causePoison');
    return '';
  }

  // Tod, Aufgeben, Turm geschafft: Ergebnis zeigen (Bestwert, Versuche), der Lauf ist zu Ende
  function towerEnd(reason) {
    const run = tower.run;
    if (!run) return;
    towerEdgeT = 0; // kein Restfenster in den nächsten Lauf
    if (reason === 'death') audio.play('defeat'); // Niederlage im Turm (0.7 U1)
    const info = { floor: run.floor, start: run.start || 1, reason, classId: run.classId, tier: run.tier, oldBest: bestFloorOf(run.classId, run.tier), cause: reason === 'death' ? deathCause() : '' };
    G.bossKit.setTower(0, 1);
    towerItems.clear(); // laufende Buffs enden mit dem Lauf
    tower.die();
    quests.checkChallenges(); // Bestwert jetzt fest (Turm-Herausforderungen, T7)
    showTowerResult(info);
  }

  function bestFloorOf(classId, tier = 1) {
    const b = tower.best[classId];
    return b && b[tier] ? b[tier].floor : 0;
  }

  function showTowerResult(info) {
    clearTowerArena();
    waves.idle(info.reason !== 'done'); // nach Tod/Aufgabe kein „Ebene geschafft“ hinter dem Ergebnis
    towerPlace = 'result';
    input.clear();
    const best = bestFloorOf(info.classId, info.tier || 1);
    syncRestButton();
    towerMenu.show('result', { floor: info.floor, start: info.start || 1, tier: info.tier || 1, best, newBest: info.floor > info.oldBest, reason: info.reason, classId: info.classId, seals: tower.earned.run, cause: info.cause || '', loot: info.loot || null });
  }

  // „Turm verlassen“ nach Ebene 100 (0.7.1 T-P2): restliche Beute einsammeln (Legendär/MIMO immer, Episch solange Platz), dann Ergebnis
  function leaveTowerDone() {
    if (towerPlace !== 'done') return;
    const info = towerDone;
    pickups.clear(true, true); // vor dem Leeren von towerDone: was hier ins Inventar wandert, steht noch in der Beute-Liste
    towerDone = null;
    showTowerResult(info);
  }
  // Schließen oder Titel während 'done': Beute vorher einsammeln, damit auch Episches nicht verloren geht
  function secureTowerDone() { if (towerPlace === 'done') pickups.clear(true, true); }

  // ----- Dungeon (0.10 D2): Karte betreten und verlassen (Lauf, Tod, Wiederbelebungen, Zugang: unten, D2g).
  // Nur aus dem Hauptspiel; die Welle des Hauptspiels ruht (waves.idle) und startet beim Verlassen mit Countdown neu.
  // resume: Lauf-Zustand (besucht, geraeumt, Platz) eines fortgesetzten Laufs, sonst null
  function dungeonEnter(seed, resume) {
    if (towerPlace !== 'main' || dungeonScene) return false;
    for (const m of menus) if (m.isOpen) m.close();
    clearTowerArena(); // Arena aufräumen wie beim Weltwechsel (Beute Legendär/MIMO kommt ins Inventar)
    waves.idle();
    dungeonScene = new G.DungeonScene(G.dungeonMap.generate((seed >>> 0) || 1));
    G.obstacles.reserve(dungeonScene.obstacles.length + 16); // die ganze Karte ist ein Raum (D3b)
    if (dungeonRun.lauf) dungeonScene.setSeals(dungeonRun.lauf.siegel);
    applyWorldTheme();
    centerPlayer();
    dungeonSpecialStart(); // vor Aufdecken und Belegen: zerschlagene Wände sind offen
    dungeonPrepare(resume ? resume.besucht : null);
    dungeonPopulate(resume ? resume.geraeumt : null);
    dungeonLockSync(false, true);
    if (resume) {
      const P = dungeonRespawnSpot(resume, false);
      player.setPosition(P.x, P.y);
      camera.snapToTarget();
      companions.snapToPlayer();
      dungeonFog.update(player.x, player.y);
    }
    input.clear();
    return true;
  }
  // Karte, Aufdecken und Bildkacheln vorbereiten (D2f): hinter der Einblendung; visited = besuchte Räume (fortgesetzter Lauf)
  function dungeonPrepare(visited) {
    dungeonFog.onVisit = dungeonRoomVisited;
    dungeonRoster.onCleared = dungeonRoomCleared;
    dungeonFog.load(dungeonScene.map, dungeonScene.walls, visited);
    dungeonScene.fog = dungeonFog;
    dungeonScene.special.fog = dungeonFog;
    dungeonFog.update(player.x, player.y);
    dungeonImage.load(dungeonScene.map, dungeonFog);
    dungeonScene.prepare(viewWidth, viewHeight);
    dungeonIntro = G.dungeonData.render.intro;
  }
  // Besondere Räume (0.10 N4, js/systems/dungeonSpecial.js): hier nur die Wirkungen. Verbrauchtes steht in lauf.verbraucht;
  // Reihenfolge (speicher-waechter): erst markieren, dann gutschreiben, dann EINMAL speichern (save schreibt alle Bereiche zusammen).
  function dungeonSpecialStart() {
    const sp = new G.DungeonSpecial(dungeonScene.map, dungeonRun.lauf ? dungeonRun.lauf.verbraucht : null, {
      needs: () => { const D = G.dungeonSpecialData.shrine; return player.hp < player.maxHp * D.below || (player.usesMana() && player.mana < player.maxMana * D.belowMana); },
      cleared: () => (dungeonRun.lauf ? dungeonRun.lauf.geraeumt.length : 99),
      locked: (left) => G.toast(left === 1 ? G.t('dungeon.chestLocked.one', { n: left }) : G.t('dungeon.chestLocked.many', { n: left }), 'info', 4000),
      heal: (hp, mana, x, y) => {
        player.heal(player.maxHp * hp, 'orb');
        player.restoreMana(player.maxMana * mana);
        audio.play('levelUp', 0.5);
        particles.burst('spark', x, y, 26, '#fff0d8');
        waveHud.showBanner(G.t('dungeon.shrine'), G.t('dungeon.shrineSub'), '#f4ead2');
      },
      gift: (part, x, y) => {
        player.heal(player.maxHp * part, 'orb');
        particles.burst('spark', x, y, 14, '#9fe8c8');
        G.toast(G.t('dungeon.trader.gift'), 'success', 5000);
      },
      shop: () => { shopMenu.open(); return shopMenu.isOpen; },
      loot: dungeonLoot,
      hitCrack: (c, x, y) => {
        audio.play('hit', 0.8);
        particles.burst('dissolve', x, y, 10, '#8c8f9d');
      },
      cracked: dungeonCrackOpen,
      changed: (x, y, r) => dungeonScene.invalidateArea(x, y, r),
      // Sonnenstein: zurück zum Eingang (nicht, solange ein Gegner nah ist)
      travel: (x, y) => {
        particles.burst('spark', x, y, 24, '#fff0d8');
        player.setPosition(dungeonScene.startX, dungeonScene.startY);
        camera.snapToTarget();
        companions.snapToPlayer();
        audio.play('levelUp', 0.4);
        particles.burst('spark', player.x, player.y, 24, '#fff0d8');
        dungeonFog.update(player.x, player.y);
        G.toast(G.t('dungeon.stone'), 'info', 3500);
      },
      save: () => saveManager.save('dungeon'),
    });
    dungeonScene.special = sp;
    sp.restore();
    if (dungeonRun.lauf) for (const R of dungeonScene.map.rooms) if (R.type === 'boss' && dungeonRun.lauf.siegel.indexOf(R.boss) >= 0) sp.stone(R.id);
    dungeonCrackSync();
  }
  function dungeonCrackSync() { // Treffer nur melden, solange es eine heile rissige Wand gibt
    const sp = dungeonScene.special;
    dungeonScene.walls.onStrike = sp.S.cracks.some((c) => !c.broken) ? (x, y, r, a, h) => sp.strike(x, y, r, a, h) : null;
  }
  function dungeonCrackOpen(c, silent) { // rissige Wand → Boden (Wände, Wegeraster, Bildkacheln, Karte)
    const m = dungeonScene.map, tk = G.dungeonData.tiles;
    for (const i of c.edge.gate) {
      if (m.grid[i] !== tk.crack) continue;
      m.grid[i] = tk.floor;
      dungeonScene.walls.setSolid(i, false);
      if (!silent) dungeonImage.refresh(i);
    }
    dungeonScene.invalidateGate(c.edge.gate);
    if (silent) return;
    dungeonCrackSync();
    const x = (c.x0 + c.x1) / 2, y = (c.y0 + c.y1) / 2;
    audio.play('chestOpen');
    particles.burst('dissolve', x, y, 40, '#a5a8b6');
    camera.shake(6);
    G.toast(G.t('dungeon.secret') + ' ' + G.t('dungeon.secretSub'), 'success', 6000); // kein großes Banner: es verdeckte die Truhe
  }
  // Truhe: Glüglü und ein Gegenstand direkt ins Inventar (geht nie verloren, auch bei vollem Inventar). Chancen wie die Kiste im Shop.
  function dungeonLoot(kind, x, y) {
    const D = G.dungeonSpecialData.loot[kind], rarity = itemGen.rollRarity(G.chestData.byId[D.chest].chances);
    const item = itemGen.generate({ rarity, ilvl: Math.max(progression.level, G.dungeonData.strength.wave), classId: player.classId });
    progression.addGlueglue(D.glueglue);
    inventory.add(item, true);
    audio.play('chestOpen');
    audio.play('drop_' + rarity);
    particles.burst('spark', x, y, 24, G.itemData.rarities[rarity].color);
    G.toast(G.t('dungeon.chest', { item: item.name, rarity: G.itemData.rarities[rarity].name, amount: D.glueglue }), 'success', 7000);
  }
  // Räume belegen (D2e): feste Stärke (D3a, js/data/dungeon.js strength) – in jeder Welt gleich, ohne Entfesselte; cleared = geräumte Räume
  function dungeonScaling(stufe) {
    const S = G.dungeonData.strength, L = S.levels[Math.max(0, Math.min(S.levels.length - 1, (stufe || 1) - 1))];
    const sc = Object.assign({}, waves.scalingFor(S.wave, G.worldData.byId[S.world]));
    sc.hpMult = L.hp * (G.balance ? G.balance.enemyHp : 1);
    sc.damageMult = L.damage * (G.balance ? G.balance.enemyDamage : 1);
    sc.affixWave = 0;
    return sc;
  }
  function dungeonPopulate(cleared) {
    const sc = dungeonScaling(dungeonRun.lauf ? dungeonRun.lauf.stufe : dungeonRun.stufe);
    enemySystem.clear(); // keine wachen Gegner der vorigen Belegung doppelt
    dungeonRoster.populate(dungeonScene.map, sc, cleared);
    enemySystem.roster = dungeonRoster;
  }
  // ----- Dungeon-Lauf (0.10 D2g, Plan Abschnitt 1) -----
  // Zugang: freigegeben (G.dungeonRelease, sonst nur Vorschau) und Aeryx einmal besiegt (dungeonRun.offen, bleibt nach Prestige).
  // VORLÄUFIG bis D4/D6: Die Wächter-Arenen und die Aurelith-Arena sind leer. Wer eine Arena betritt, bekommt ihr Siegel sofort;
  // wer nach vier Siegeln Aurelith betritt, hat den Lauf geschafft.
  function dungeonAeryxCheck() { // Aeryx besiegt → Zugang bleibt, auch nach Prestige (Boss-Zähler wie beim Turm; Erstsieg der Sturmwelt für Altstände)
    if (!dungeonRun.offen && (progression.bossKills.aeryx > 0 || (worlds.firstBossKills && worlds.firstBossKills.storm))) dungeonRun.offen = true;
    return dungeonRun.offen;
  }
  function dungeonStatus(L) {
    return G.t('dungeon.status', { seals: L.siegel.length, max: G.dungeonData.run.seals, lives: L.wiederbelebungen });
  }
  function dungeonHeadSync() {
    const L = dungeonRun.lauf;
    dungeonHead = L ? dungeonStatus(L) : '';
  }
  // Warum gerade kein Lauf? → Text oder null
  function dungeonBlocked() {
    if (!G.dungeonVisible()) return G.t('dungeon.notReleased');
    if (!dungeonAeryxCheck()) return G.t('dungeon.lockedAeryx');
    if (!player.classId) return G.t('dungeon.noClass');
    if (towerPlace !== 'main') return G.t('dungeon.lockedTower');
    return null;
  }
  function dungeonStart() {
    if (dungeonScene || dungeonBlocked() || dungeonRun.lauf) return false;
    const seed = (Math.floor(Math.random() * 0x7fffffff) >>> 0) || 1; // Startwert des Laufs (die Karte selbst nutzt nie Math.random)
    dungeonRun.start(seed);
    if (!dungeonOpenRun(false)) { dungeonRun.end(false); return false; }
    waveHud.showBanner(G.t('dungeon.name'), G.t('dungeon.startSub', { lives: dungeonRun.lauf.wiederbelebungen }), '#f4ead2');
    return true;
  }
  // Offenen Lauf betreten (neu oder fortgesetzt): geräumte Räume bleiben leer, besuchte aufgedeckt, Siegeltor offen bei vier Siegeln
  function dungeonOpenRun(resume) {
    const L = dungeonRun.lauf;
    if (!L || !dungeonEnter(L.seed, resume ? L : null)) return false;
    if (dungeonRun.gateOpen()) dungeonOpenGate(true);
    dungeonHeadSync();
    return true;
  }
  function dungeonContinue() {
    if (dungeonScene || !dungeonRun.lauf || dungeonBlocked()) return false;
    if (!dungeonOpenRun(true)) return false;
    waveHud.showBanner(G.t('dungeon.name'), dungeonStatus(dungeonRun.lauf), '#f4ead2');
    return true;
  }
  // Platz zum Weitermachen: letzte Siegel-Arena (Tod), sonst letzter geräumter Raum (Fortsetzen), sonst Start
  function dungeonRespawnSpot(L, afterDeath) {
    const m = dungeonScene.map, T = m.tile;
    const id = afterDeath ? L.letzterBoss : (L.letzterRaum || L.letzterBoss);
    if (id === null || id === undefined || !m.rooms[id] || id === 0) return { x: m.start.x, y: m.start.y };
    const R = m.rooms[id];
    return { x: (R.x + R.w / 2) * T, y: (R.y + R.h / 2) * T };
  }
  function dungeonRoomVisited(id) { // Aufdecken meldet jeden neu betretenen Raum
    const L = dungeonRun.lauf;
    if (!dungeonScene || !L) return;
    dungeonRun.visit(id);
    const R = dungeonScene.map.rooms[id];
    if (R.type === 'boss') {
      if (!G.dungeonData.arenaBoss.on[R.boss]) dungeonSealTaken(id, G.t('dungeon.sealSub')); // VORLÄUFIG: Wächter noch nicht fertig → Siegel beim Betreten
    } else if (R.type === 'aurelith' && dungeonRun.gateOpen()) {
      dungeonFinish(true);
      return;
    }
    dungeonHeadSync();
    saveManager.save('dungeon');
  }
  // Siegel eines Wächters: Banner, Siegeltor, Sonnenstein der Arena leuchtet
  function dungeonSealTaken(id, sub) {
    const n = dungeonRun.seal(dungeonScene.map.rooms[id].boss, id);
    if (n <= 0) return;
    dungeonScene.setSeals(dungeonRun.lauf.siegel);
    dungeonScene.special.stone(id);
    audio.play('levelUp', 0.5);
    waveHud.showBanner(G.t('dungeon.seal', { n, max: G.dungeonData.run.seals }), sub, '#8fc8f0');
    if (dungeonRun.gateOpen()) dungeonOpenGate(false);
  }
  // ----- Wächterkampf (0.10 D4): Arenatür schließt, sobald der Spieler inside px in der Arena steht; Sieg → Siegel, Speicherpunkt, Tür auf,
  // Sonnenstein. Tod oder Verlassen: Arena im Ausgangszustand, der Wächter hat wieder volles Leben (nichts davon wird gespeichert).
  const dungeonArena = { room: -1, t: 0, boss: null, gateRoom: -1, gate: null }; // room = Raum des laufenden Kampfs, boss erst nach der Ankündigung
  const dungeonArea = { x: 0, y: 0, r: 0 };
  function dungeonArenaTick(dt) {
    const A = dungeonArena, D = G.dungeonData.arenaBoss, m = dungeonScene.map, T = m.tile;
    if (player.dead) return;
    if (A.boss) { // verschwunden ohne Sieg (z. B. aufgeräumt)? → Arena wieder offen
      if (!A.boss.alive && enemySystem.pool.active.indexOf(A.boss) < 0) dungeonArenaEnd();
      return;
    }
    const id = m.roomOf[Math.floor(player.y / T) * m.size + Math.floor(player.x / T)], R = id >= 0 ? m.rooms[id] : null;
    if (A.room < 0) {
      if (!R || R.type !== 'boss' || !D.on[R.boss] || !dungeonRun.lauf || dungeonRun.lauf.siegel.indexOf(R.boss) >= 0) return;
      if (A.gateRoom !== id) { A.gateRoom = id; A.gate = m.edges.find((e) => e.kind === 'arena' && e.target === id).gate; }
      for (let k = 0; k < A.gate.length; k++) { const i = A.gate[k]; if (Math.hypot((i % m.size + 0.5) * T - player.x, (Math.floor(i / m.size) + 0.5) * T - player.y) < D.inside) return; }
      A.room = id;
      A.t = D.close;
      dungeonRoster.dismiss(id, m, enemySystem);
      audio.play('bossAppear', 0.5);
      waveHud.showBanner(G.t('dungeon.arenaClose'), G.t('dungeon.arenaCloseSub'), '#8fc8f0');
      return;
    }
    if (id !== A.room) { A.room = -1; return; } // noch rechtzeitig hinausgelaufen
    A.t -= dt;
    if (A.t > 0) return;
    const B = m.rooms[A.room];
    dungeonArea.x = (B.x + B.w / 2) * T; dungeonArea.y = (B.y + B.h / 2) * T; dungeonArea.r = B.w * T / 2 - D.margin;
    // Platz: Mitte, bei Nähe auf die andere Seite des Spielers
    let x = dungeonArea.x, y = dungeonArea.y;
    const d = Math.hypot(player.x - x, player.y - y);
    if (d < D.gap) { const k = (D.gap - d) / (d || 1); x -= (d ? player.x - x : 1) * k; y -= (d ? player.y - y : 0) * k; }
    const L = D.levels[Math.max(0, Math.min(D.levels.length - 1, dungeonRun.lauf.stufe - 1))], n = dungeonRun.lauf.siegel.length, b = G.balance;
    const sc = Object.assign({}, dungeonRoster.scaling, { bossHpMult: L.hp * (1 + D.sealHp * n) * (b ? b.enemyHp : 1), bossDamageMult: L.damage * (1 + D.sealDamage * n) * (b ? b.enemyDamage : 1) });
    enemySystem.bossArea = dungeonArea;
    A.boss = enemySystem.spawnEnemy(B.boss, x, y, sc, { encounter: n >= 2 ? 2 : 1 });
    if (!A.boss) { enemySystem.bossArea = null; A.room = -1; return; }
    dungeonLockSync(false, false); // Tür zu
  }
  function dungeonArenaEnd() { // Kampf vorbei (Sieg, Tod, Aufräumen): Tür auf, Kampffläche weg
    dungeonArena.room = -1;
    dungeonArena.boss = null;
    enemySystem.bossArea = null;
    if (dungeonScene) dungeonLockSync(false, false);
  }
  function dungeonBossDefeated(e) {
    const id = dungeonArena.room;
    if (e !== dungeonArena.boss || id < 0) return;
    player.heal(player.maxHp);
    dungeonSealTaken(id, G.t('dungeon.sealWon', { name: e.def.name }));
    dungeonArenaEnd();
    dungeonHeadSync();
    saveManager.save('dungeon');
  }
  function dungeonRoomCleared(id) {
    if (dungeonScene) { dungeonImage.refreshRoom(id); dungeonLockSync(true, false); }
    if (!dungeonRun.clearRoom(id)) return;
    saveManager.save('dungeon');
  }
  // ----- Wächtertür (0.10 D3a): Die Arenatür eines Flügels bleibt zu, bis seine Kampfräume geräumt sind (G.dungeonData.arenaLock).
  // Gezählt werden Räume mit lebenden Gegnern (auch leer erzeugte Räume zählen als geräumt – die Tür hängt nie fest).
  // Vorhof, Geheim- und besondere Räume zählen nicht. Kacheln: arenaLocked (fest) ↔ arenaDoor (offen); nichts davon wird gespeichert.
  const dungeonLocks = []; // Schilder über verschlossenen Türen (dungeonScene.locks)
  function dungeonRoomOpen(id) {
    const R = dungeonScene && dungeonScene.map.rooms[id];
    return !!R && G.dungeonData.arenaLock.rooms.indexOf(R.type) >= 0 && dungeonRoster.roomLeft(id) > 0;
  }
  dungeonImage.roomOpen = dungeonRoomOpen;
  function dungeonLockLeft(wing) {
    const rooms = dungeonScene.map.rooms;
    let n = 0;
    for (let k = 0; k < rooms.length; k++) if (rooms[k].wing === wing && dungeonRoomOpen(k)) n++;
    return n;
  }
  // announce: geöffnete Tür melden; paint: Kampfräume auf der Karte neu färben (nach dem Belegen)
  function dungeonLockSync(announce, paint) {
    const m = dungeonScene.map, tk = G.dungeonData.tiles, W = dungeonScene.walls, A = G.dungeonData.arenaLock, T = m.tile, S = m.size;
    if (paint) for (let k = 0; k < m.rooms.length; k++) if (A.rooms.indexOf(m.rooms[k].type) >= 0) dungeonImage.refreshRoom(k);
    dungeonLocks.length = 0;
    for (const E of m.edges) {
      if (E.kind !== 'arena' || !E.gate || !E.gate.length) continue;
      const T0 = m.rooms[E.target], L = dungeonRun.lauf; // Siegel schon geholt (z. B. Lauf von vor D3a): Tür bleibt offen, nie eingesperrt
      const left = A.on && !(L && T0.boss && L.siegel.indexOf(T0.boss) >= 0) ? dungeonLockLeft(T0.wing) : 0;
      const shut = left > 0 || (dungeonArena.boss !== null && dungeonArena.room === E.target); // zu: Räume offen oder Kampf läuft (D4)
      const want = shut ? tk.arenaLocked : tk.arenaDoor;
      let opened = false, changed = false, x = 0, y = 0;
      for (const i of E.gate) {
        x += (i % S + 0.5) * T;
        y += (Math.floor(i / S) + 0.5) * T;
        if (m.grid[i] === want) continue;
        if (m.grid[i] === tk.arenaLocked) opened = true;
        m.grid[i] = want;
        W.setSolid(i, shut);
        changed = true;
        dungeonImage.refresh(i);
      }
      if (changed) dungeonScene.invalidateGate(E.gate);
      if (left > 0) dungeonLocks.push({ x: x / E.gate.length, y: y / E.gate.length, text: left === 1 ? G.t('dungeon.lock.one', { n: left }) : G.t('dungeon.lock.many', { n: left }), w: 0 });
      else if (opened && announce && !shut) waveHud.showBanner(G.t('dungeon.lock.open'), G.t('dungeon.lock.openSub'), '#8fc8f0');
    }
    dungeonScene.locks = dungeonLocks;
  }
  // Siegeltor öffnen: Kacheln werden Boden (Wände, Wegeraster, Bildkacheln, Karte)
  function dungeonOpenGate(silent) {
    const m = dungeonScene.map, tk = G.dungeonData.tiles, W = dungeonScene.walls;
    for (const E of m.edges) {
      if (E.kind !== 'siegel' || !E.gate) continue;
      for (const i of E.gate) {
        if (m.grid[i] !== tk.sealGate) continue;
        m.grid[i] = tk.floor;
        W.setSolid(i, false);
        dungeonImage.refresh(i);
      }
      dungeonScene.invalidateGate(E.gate);
    }
    if (!silent) waveHud.showBanner(G.t('dungeon.gateOpen'), G.t('dungeon.gateOpenSub'), '#f4ead2');
  }
  // Tod im Dungeon: Wiederbelebung an der letzten Siegel-Arena (sonst Start); der vierte Tod beendet den Lauf
  function dungeonDeath() {
    const left = dungeonRun.die();
    audio.play('defeat');
    combat.clearTransient();
    abilities.clear();
    talentFx.clear();
    summons.clear();
    hazards.stop();
    enemySystem.clear(); // wache Gegner schlafen wieder an ihrem Platz (Leben bleibt, G.DungeonRoster)
    dungeonArenaEnd(); // Wächter weg, Arena wieder offen (D4)
    if (left < 0) { dungeonFinish(false); return; }
    player.revive();
    const P = dungeonRespawnSpot(dungeonRun.lauf, true);
    player.setPosition(P.x, P.y);
    camera.snapToTarget();
    companions.snapToPlayer();
    input.clear();
    dungeonHeadSync();
    waveHud.showBanner(G.t('dungeon.revived'), G.t('dungeon.revivedSub', { lives: left }), '#f4ead2');
    saveManager.save('dungeon');
  }
  // Ende des Laufs (Sieg, vierter Tod, Aufgeben): zurück ins Hauptspiel
  function dungeonFinish(win) {
    const L = dungeonRun.end(win);
    if (player.dead) player.revive();
    dungeonLeave();
    if (L) waveHud.showBanner(win ? G.t('dungeon.win') : G.t('dungeon.over'), win ? G.t('dungeon.winSub') : G.t('dungeon.overSub', { seals: L.siegel.length }), win ? '#f4ead2' : '#c9c2b0');
    dungeonHeadSync();
    saveManager.save('dungeon');
  }
  function dungeonGiveUp() {
    if (!dungeonRun.lauf) return false;
    dungeonFinish(false);
    return true;
  }
  // Beim Speichern: im Dungeon mitten im Kampf (wache Gegner, nicht tot – der Tod hat schon eine Wiederbelebung gekostet)? null = draußen
  dungeonRun.fight = () => (dungeonScene ? !player.dead && (dungeonRoster.awake > 0 || dungeonArena.boss !== null) : null);
  // Nach jedem Laden (Start, Import, Wiederherstellen): Zugang nachtragen; Lauf mitten im Kampf geschlossen → eine Wiederbelebung weniger,
  // keine übrig → Lauf vorbei. Fortgesetzt wird im Fenster „Dungeon“ am letzten geräumten Raum.
  function dungeonAfterLoad() {
    dungeonAeryxCheck();
    const L = dungeonRun.lauf;
    if (!L) { dungeonHeadSync(); return; }
    if (L.kampf) {
      L.kampf = false;
      const left = dungeonRun.die();
      if (left < 0) {
        const old = dungeonRun.end(false);
        G.toast(G.t('dungeon.closedOver', { seals: old ? old.siegel.length : 0 }), 'info', 8000);
      } else G.toast(G.t('dungeon.closedFight', { lives: left }), 'info', 8000);
      saveManager.save('dungeon');
    } else if (G.dungeonVisible()) G.toast(G.t('dungeon.runWaiting'), 'info', 6000);
    dungeonHeadSync();
  }
  let dungeonToastAt = 0;
  function dungeonLockToast(kind) { // Turm-Fenster im Dungeon: kurzer Hinweis statt Öffnen → true = gesperrt
    if (!dungeonScene || !DUNGEON_LOCK[kind]) return false;
    const now = performance.now();
    if (now - dungeonToastAt > 1200) { dungeonToastAt = now; G.toast(G.t('dungeon.locked'), 'info', 3000); }
    return true;
  }
  // Zeile unter der großen Karte
  function dungeonInfo() {
    if (!dungeonScene) return '';
    const L = dungeonRun.lauf;
    const share = G.t('dungeon.map.share', { n: Math.round(dungeonFog.share() * 100) });
    return L ? share + ' · ' + dungeonStatus(L) : share;
  }
  function dungeonLeave() {
    if (!dungeonScene) return false;
    if (dungeonRun.lauf) dungeonRun.lauf.kampf = false;
    dungeonMapMenu.close();
    dungeonIntro = 0;
    clearTowerArena();
    dungeonArena.room = -1;
    dungeonArena.boss = null;
    enemySystem.bossArea = null;
    dungeonArena.gateRoom = -1;
    enemySystem.roster = null;
    dungeonRoster.clear();
    dungeonScene = null;
    applyWorldTheme();
    centerPlayer();
    waves.leaveFloors();
    input.clear();
    return true;
  }

  // Zurück ins Hauptspiel (aus Rast oder Ergebnis): Welle des Hauptspiels startet mit Countdown neu
  function leaveTower() {
    if (towerPlace === 'main') return;
    clearTowerArena();
    towerItems.clear();
    towerPlace = 'main';
    applyTowerArena(null);
    G.roomPainter.release();
    centerPlayer();
    waves.leaveFloors();
    syncRestButton();
    G.bossKit.setTower(0, 1);
    const w = worlds.current();
    waveHud.showBanner(`${w.icon} ${w.name}`, G.t('banner.worldSwitchSub', { wave: waves.wave, boss: G.enemies[w.boss].name }), '#ffffff');
    input.clear();
    saveManager.save('tower');
  }

  // Bereichsname für die Anzeige oben (nur bei Wechsel neu übersetzt, render ruft es jedes Bild)
  let zoneNameId = '', zoneNameText = ''; // Zwischenspeicher je Bereich (bei Mehrsprachigkeit beim Sprachwechsel leeren)
  function towerZoneName(floor) {
    const z = tower.zoneOf(Math.max(1, floor));
    if (zoneNameId !== z.id) { zoneNameId = z.id; zoneNameText = z.name; }
    return zoneNameText;
  }

  // Erster Sieg über Aeryx: einmalige Meldung (der Merker unlocked ist dauerhaft)
  function towerUnlocked() {
    waveHud.showBanner(G.t('tower.unlockedTitle'), G.t('tower.unlockedSub'), '#b48cff');
    G.toast(G.t('tower.unlockedToast'), 'success', 8000);
    saveManager.save('tower');
  }

  const towerMenu = new G.TowerMenu({
    tower,
    player,
    loop,
    input,
    canOpen: () => !isBlocked() && !upgradeChoice.isOpen && !menus.some((m) => m.isOpen && m !== towerMenu) && !dungeonLockToast('tower'),
    actions: {
      start: startTowerRun,
      resume: resumeTowerRun,
      next: resumeTowerRun,
      toMain: leaveTower,
      retrySave: () => {
        if (!tower.resave()) G.toast(G.t('tower.restUnsaved'), 'error', 5000);
      },
      atRest: () => towerPlace === 'rest',
      // Vorschau einer Ware: mögliche Werte (itemGen.towerGearPreview) und das Teil, das sie ersetzen würde
      shopPreview: (o) => {
        if (!o || o.kind !== 'gear' || !player.classId) return null;
        const gear = itemGen.towerGearPreview({ zone: o.zone, kind: o.part, rarity: o.rarity, ilvl: o.ilvl, classId: player.classId });
        return gear ? { gear, equipped: inventory.equippedItem(inventory.targetSlotFor({ id: null, type: gear.type })) } : null;
      },
      // Abzeichen/Namensrahmen anlegen (id) oder ablegen (null), danach speichern (T6 Teil 2)
      wear: (kind, id) => {
        if (!tower.wearCosmetic(kind, id)) return { ok: false };
        return { ok: true, saved: saveManager.save('towerWear') !== false };
      },
      // Quillons Kammer (T6 Teil 1): Ware ablegen, dann Siegel abziehen (tower.buy), sofort speichern. Legendär geschützt (nie automatisch verkauft).
      shopBuy: (id) => {
        if (towerPlace === 'floor') return { ok: false, error: 'floor' };
        if (!player.classId) return { ok: false, error: 'class' };
        const res = tower.buy(id, (o) => {
          if (o.kind === 'title' || o.kind === 'badge' || o.kind === 'frame' || o.kind === 'potion' || o.kind === 'buff') return true;
          if (o.kind === 'material') { crafting.addMaterial(o.material, o.n); return true; }
          if (inventory.isFull()) return false;
          const item = itemGen.generateTowerGear({ zone: o.zone, kind: o.part, rarity: o.rarity, ilvl: o.ilvl, classId: player.classId });
          if (!item || !inventory.add(item, G.itemData.rarities[o.rarity].protected)) return false;
          return item;
        });
        if (!res.ok && res.error === 'grant') res.error = inventory.isFull() ? 'full' : 'grant';
        if (res.ok) {
          if (res.offer.kind === 'title') syncTowerTitles();
          res.saved = saveManager.save('towerShop') !== false; // misslingt es, warnt das Menü
        }
        return res;
      },
      // Warum Starten/Fortsetzen gerade nicht geht (null = geht)
      lockText: () => (towerPlace === 'floor' ? G.t('tower.lockedFloor') : !player.classId ? G.t('tower.noClass') : null),
    },
  });
  document.getElementById('tower-button').addEventListener('click', () => towerMenu.open());
  // Rast-Knopf (0.6.1): sichtbar in der Rast, solange das Rast-Fenster zu ist; DOM nur bei Ereignissen (Fenster auf/zu, Ortswechsel)
  const restNextBtn = document.getElementById('tower-rest-next');
  const leaveBtn = document.getElementById('tower-leave'); // Ebene 100 (0.7.1 T-P2): „Turm verlassen“ (Maus, Finger; Taste/Controller über die Weltkarte)
  function syncRestButton() {
    const run = tower.run;
    const show = towerPlace === 'rest' && !!run && run.resting && !towerMenu.isOpen;
    restNextBtn.classList.toggle('hidden', !show);
    if (show) restNextBtn.textContent = '▶ ' + G.t('tower.next', { floor: run.floor + 1 });
    const done = towerPlace === 'done' && !towerMenu.isOpen;
    leaveBtn.classList.toggle('hidden', !done);
    if (done) leaveBtn.textContent = G.t('tower.leave') + ' ' + G.controlText.hint('menuWorlds');
  }
  towerMenu.onToggle = syncRestButton;
  restNextBtn.addEventListener('click', () => { restNextBtn.blur(); towerMenu.open('rest'); });
  leaveBtn.addEventListener('click', () => { leaveBtn.blur(); leaveTowerDone(); });
  document.getElementById('worlds-tower').addEventListener('click', () => {
    worldMenu.close();
    towerMenu.open();
  });

  // ----- Crafting & Prestige -----
  const craftingMenu = new G.CraftingMenu({
    crafting,
    inventory,
    player,
    progression,
    loop,
    input,
    canOpen: canOpenAs('crafting'),
    onChanged: () => saveManager.save('crafting'), // false = nicht gesichert (das Menü warnt)
    onHammer: () => saveManager.save('hammer'), // W3: Verbrauch + Wurf sofort; false = misslungen → Menü setzt alles zurück
    onForge: () => saveManager.save('forge'), // W4: Verbessern (Kosten + Wurf) sofort; false = misslungen → Menü nimmt den Versuch zurück
    audio,
    calm: () => settings.get('quality') === 'low' || !!(reducedMotion && reducedMotion.matches),
  });
  // Aus dem Inventar direkt zu den Waffenboni (W3)
  inventoryMenu.onOpenBonuses = (id) => {
    inventoryMenu.close();
    craftingMenu.open('bonuses', id);
  };

  // Prestige: Stufe zurück auf 1, ausgewählte Dinge bleiben (siehe js/data/prestige.js keeps/resets)
  function performPrestige() {
    if (!prestige.canPrestige(progression.level) || towerLock('prestige')) return false;
    crafting.clearPending();
    const points = prestige.pointsFor(progression.level, stats.highestWave);
    const newTitles = prestige.advance(points);
    // Arena aufräumen (Legendär/MIMO vom Boden kommen ins Inventar, seltene Materialien in den Beutel)
    hazards.stop();
    enemySystem.clear();
    pickups.clear();
    combat.clearTransient();
    abilities.clear();
    talentFx.clear();
    summons.clear();
    levelUpFx.clear();
    waveHud.clearBanners();
    // Zurücksetzen
    progression.level = 1;
    progression.xp = 0;
    progression.trophies = prestige.keptTrophies(progression.trophies); // P1: Hälfte bleibt (abgerundet); Boss-Siege (bossKills) bleiben für Begleiter/Rezepte
    progression.glueglue = prestige.startGold();
    upgrades.reset();
    skillTree.resetForPrestige(); // Ränge folgen der Stufe, Bestandsschutz verfällt
    talents.resetForPrestige();   // Verteilung zurück; Bonuspunkte aus Endbossen bleiben (bossKills)
    inventory.removeUnprotectedForPrestige(); // Legendär und MIMO bleiben IMMER
    tower.onPrestige(); // Quillons Kammer: gekaufte epische Turm-Teile wieder kaufbar (Legendäres/Titel einmalig)
    crafting.resetForPrestige();
    worlds.reset({ keepPrizes: true }); // Wellen-Prämien sind einmalig je Spielstand
    waves.reset();
    // Belohnungen
    for (const t of newTitles) quests.titles[t] = true;
    events.emit('prestige', { level: prestige.level });
    // Neustart im Verzauberten Wald
    applyWorldTheme();
    player.setPosition(world.width / 2, world.height / 2);
    player.refreshBonuses(true);
    player.revive();
    camera.snapToTarget();
    companions.snapToPlayer();
    leaderboard.startRun(player.classId, undefined, prestige.level);
    updateRun();
    levelUpFx.trigger(player.x, player.y);
    waveHud.showBanner(G.t('banner.prestige', { level: prestige.level }), G.t('banner.prestigeSub', { points, key: G.controlText.hint('menuPrestige') }), '#ffd23f');
    for (const t of newTitles) {
      waveHud.showBanner(G.t('banner.prestigeTitle'), G.t('banner.prestigeTitleSub', { title: G.titleName(t) }), '#ffd23f');
    }
    saveManager.save('prestige');
    return true;
  }

  const prestigeMenu = new G.PrestigeMenu({
    prestige,
    progression,
    highestWave: () => stats.highestWave,
    // Vorschau vorher → nachher (P4): Werte aus den Systemen, die das Prestige zurücksetzt
    previewSource: () => {
      const v = prestige.preview({ level: progression.level, wave: stats.highestWave, trophies: progression.trophies, glueglue: progression.glueglue });
      const t = v.trophies[1];
      v.damage = [progression.damageMultiplier(), progression.damageMultAt(1, t)];
      v.hp = [progression.hpMultiplier(), progression.hpMultAt(1, t)];
      v.items = inventory.prestigeLoss();
      v.materials = crafting.prestigeLoss();
      return v;
    },
    loop,
    input,
    canOpen: canOpenAs('prestige'),
    onPrestige: performPrestige,
    onChanged: () => {
      player.refreshBonuses(false);
      saveManager.save('prestige');
    },
  });
  // ----- Patchnotes -----
  const patchNotes = new G.PatchNotesSystem({ data: G.patchNotes, currentVersion: G.VERSION });
  const patchNotesMenu = new G.PatchNotesMenu({
    patchNotes,
    loop,
    input,
    canOpen: canOpenMenu,
    onSeen: () => {
      if (title.isOpen) {
        slots.updateGlobal({ patchnotes: patchNotes.serializeGlobal() });
        title.refresh();
      } else saveManager.save('patchnotes');
    },
  });
  const menuOverview = new G.MenuOverview({ loop, input, canOpen: () => !loop.paused && canOpenMenu() });
  const dungeonMapMenu = new G.DungeonMapMenu({ image: dungeonImage, loop, input, gamepad, canOpen: canOpenMenu, player, info: () => dungeonInfo() });
  // Dungeon-Fenster (D2g): Lauf beginnen, fortsetzen, aufgeben. Öffnet auch im Dungeon (dort nur „Aufgeben“).
  const dungeonMenu = new G.DungeonMenu({
    loop, input, canOpen: canOpenMenu,
    actions: { blocked: dungeonBlocked, run: () => dungeonRun.lauf, inside: () => !!dungeonScene, start: dungeonStart, resume: dungeonContinue, giveUp: dungeonGiveUp },
  });
  const dungeonButton = document.getElementById('dungeon-button');
  if (!G.dungeonVisible()) dungeonButton.remove(); // gesperrt: weder Knopf noch Eintrag in der Menü-Übersicht
  else dungeonButton.addEventListener('click', () => dungeonMenu.open());
  menus.push(dungeonMapMenu, dungeonMenu, skillMenu, inventoryMenu, shopMenu, journalMenu, worldMenu, companionMenu, craftingMenu, prestigeMenu, patchNotesMenu, menuOverview, towerMenu);
  overlays = [...document.querySelectorAll('.overlay')]; // alle Fenster sind jetzt angelegt
  focusNav.watch(overlays, (el) => {
    // Fenster, die mitten im Kampf aufgehen: A kurz sperren, sonst wählt ein laufender Tastendruck blind etwas aus
    if (el.id === 'upgrade-choice' || el.id === 'defeat') guardUntil = performance.now() + G.controlData.pad.guard;
  });

  progression.onLevelUp = (level, gained) => {
    events.emit('levelUp', { level, gained });
    updateRun();
    player.refreshBonuses(true); // Stufenaufstieg: bessere Grundwerte und volle Heilung
    levelUpFx.trigger(player.x, player.y);
    audio.play('levelUp');
    particles.burst('star', player.x, player.y, 24);
    const d = G.progressionData.perLevel;
    const newTalentPoints = talents.pointsFromLevel(level) - talents.pointsFromLevel(level - gained);
    waveHud.showBanner(
      G.t('banner.levelUp', { level }),
      G.t('banner.levelUpSub', { hp: Math.round(d.hpBonus * 100), damage: Math.round(d.damageBonus * 100) }) +
        (newTalentPoints > 0 ? G.t('banner.levelUpTalents', { count: newTalentPoints }) : ''),
      '#ffd23f'
    );
    // Ränge steigen automatisch: neue Fähigkeiten und Rangaufstiege melden (bei mehreren Stufen auf einmal alle)
    for (let l = level - gained + 1; l <= level; l++) {
      for (const { def, rank } of skillTree.rankUpsAt(l)) {
        if (rank === 1) waveHud.showBanner(G.t('banner.newAbility'), G.t('banner.newAbilitySub', { icon: def.icon, name: def.name, key: G.controlText.hint('menuSkills') }), def.color);
        else {
          waveHud.showBanner(
            G.t('banner.rankUp', { icon: def.icon, name: def.name, rank }),
            def.milestones[rank] ? def.milestones[rank].text : G.t('banner.rankUpDefault'),
            def.color
          );
        }
      }
    }
    skillTree.sync(); // neue Fähigkeiten auf freie Plätze legen
    saveManager.save('skills');
    if (upgrades.onLevelUp(level)) upgradeChoice.openIfPending();
  };

  // Reihenfolge wichtig: Fortschritt, Verbesserungen und Fähigkeiten vor dem Spieler laden
  // (max. Leben und Normalangriff hängen davon ab)
  saveManager.register('meta', playStats);
  saveManager.register('progression', progression);
  saveManager.register('prestige', prestige); // vor dem Spieler: Prestige-Boni beeinflussen max. Leben
  saveManager.register('mastery', mastery);   // vor dem Spieler (Boni); übersteht Prestige und „Zurücksetzen“
  saveManager.register('tower', tower);       // übersteht Prestige; „Zurücksetzen“ löscht nur den Platzteil (Gerätestand bleibt)
  saveManager.register('dungeon', dungeonRun); // 0.10: Zugang, Stufe, offener Lauf; übersteht Prestige
  saveManager.register('runen', runes);        // 0.10: Vorrat der Runensteine (noch ohne Oberfläche)
  saveManager.register('upgrades', upgrades);
  saveManager.register('skills', skillTree);
  saveManager.register('talents', talents); // vor dem Spieler: Talente beeinflussen max. Leben/Mana
  saveManager.register('inventory', inventory);
  saveManager.register('shop', shop);
  saveManager.register('player', player);
  saveManager.register('worlds', worlds); // vor "waves": Fortschritt pro Welt, Welle der aktuellen Welt kommt aus "waves"
  saveManager.register('waves', waves);
  saveManager.register('stats', stats);
  saveManager.register('quests', quests);
  saveManager.register('leaderboard', leaderboard); // übersteht "Zurücksetzen" (reset() behält Einträge)
  saveManager.register('companions', companions);
  saveManager.register('crafting', crafting);
  saveManager.register('settings', settings); // übersteht "Zurücksetzen" (reset() behält die Werte)
  saveManager.register('patchnotes', patchNotes); // zuletzt gesehene Version, übersteht "Zurücksetzen"

  // ----- Klassenauswahl -----
  const classSelect = new G.ClassSelect({
    onSelect(classId) {
      skillTree.setClass(classId);
      player.setClass(classId);
      ultimatePortrait.load(classId, player.darkPath());
      inventory.refresh();
      player.refreshBonuses(true);
      leaderboard.startRun(classId);
      updateRun();
      classSelect.close();
      input.clear();
      loop.setPaused(false, 'classSelect');
      saveManager.save('class');
      G.toast(G.t('toast.classChosen', { name: player.classDef.name }), 'success');
      primeDark();
    },
  });

  // Nach jedem Laden/Import/Zurücksetzen: Welt aufräumen, Welle neu starten, Kamera springen
  // Zurücksetzen/Import/Wiederherstellen (0.8 W4, speicher-waechter): Bodenbeute vor dem Speichern des neuen Stands verwerfen,
  // sonst stünde sie dort ein zweites Mal (die Sicherung davor enthält sie weiterhin)
  saveManager.on('replacing', () => {
    crafting.clearPending();
    pickups.clear(false);
    if (dungeonScene) dungeonLeave(); // Import/Zurücksetzen im Dungeon: alte Szene nicht in den neuen Stand mischen (0.10 D2h)
  });
  saveManager.on('loaded', () => {
    crafting.clearPending();
    hazards.stop();
    enemySystem.clear();
    pickups.clear(false); // geladener Stand ist maßgeblich (Legendär/MIMO vom Boden wurden mitgespeichert)
    combat.clearTransient();
    particles.clear();
    applySettings();
    abilities.clear();
    talentFx.clear();
    summons.clear();
    levelUpFx.clear();
    waveHud.clearBanners();
    upgradeChoice.close();
    skillMenu.close();
    inventoryMenu.close();
    shopMenu.close();
    journalMenu.close();
    worldMenu.close();
    companionMenu.close();
    craftingMenu.close();
    prestigeMenu.close();
    menuOverview.close();
    towerMenu.close();
    if (towerPlace !== 'main') { // Import/Zurücksetzen gibt es im Turm nicht; Sicherheitsnetz
      towerPlace = 'main';
      towerDone = null;
      syncRestButton();
      towerItems.clear();
      towerRestIn = 0;
      towerArena = null;
      towerRoom = null; // applyWorldTheme unten setzt Grenze und Hindernisse zurück
      waves.leaveFloors(G.waveConfig.firstCountdown);
    }
    patchNotesMenu.close(true); // ohne als gesehen zu markieren
    patchNotes.markNewPlayer(); // ganz neuer Spielstand: kein Popup für die aktuelle Version
    inventory.refresh();
    stats.prestige = prestige.level; // Prestige-System ist maßgeblich
    for (const t of prestige.earnedTitles()) quests.titles[t] = true;
    syncMasteryTitles(); // Saison-Klassentitel der Meisterschaft
    syncTowerTitles();
    applyWorldTheme();
    defeatOverlay.classList.add('hidden');
    loop.setPaused(false, 'defeat');
    // Fähigkeitenbaum gehört zur Klasse (alter Spielstand ohne Baum → leerer Baum für diese Klasse)
    if (player.classId && skillTree.classId !== player.classId) skillTree.setClass(player.classId);
    if (!player.classId) skillTree.reset();
    ultimatePortrait.hide();
    ultimatePortrait.load(player.classId, player.darkPath());
    skillTree.sync();    // Fähigkeiten, die mit der Stufe freigeschaltet sind, auf freie Plätze
    talents.validate();  // Verteilung passt nicht (mehr) zu den Punkten → Seite leeren
    if (player.classDef) {
      player.refreshBonuses(true);
      player.revive(); // angefangene Welle startet neu → volle Lebenspunkte
    }
    camera.snapToTarget();
    if (player.classId) {
      classSelect.close();
      loop.setPaused(false, 'classSelect');
      // Spielstand von vor der Rangliste: laufenden Durchlauf jetzt beginnen
      if (!leaderboard.current()) leaderboard.startRun(player.classId, undefined, prestige.level);
      stats.highestLevel = Math.max(stats.highestLevel, progression.level);
      stats.highestWave = Math.max(stats.highestWave, waves.wave);
      updateRun();
      upgradeChoice.openIfPending();
    } else {
      classSelect.open();
      loop.setPaused(true, 'classSelect');
    }
    quests.checkReset();
    quests.checkChallenges(); // bereits erfüllte Herausforderungen (z. B. nach Migration) gutschreiben
    // Begleiter, die durch bereits besiegte Bosse/Erfolge zustehen; neu erreichte Welten melden
    companions.checkUnlocks(companionUnlockContext());
    companions.snapToPlayer();
    worlds.checkUnlocks();
    crafting.checkDiscoveries({ bossKills: progression.bossKills, worldId: worlds.currentId });
    ultimateNotice.showIfPending();
    if (worlds.notice) G.toast(G.t('worlds.stormNotice'), 'info', 12000); // steht danach noch in der Weltkarte
    // Turm: Merker nach Aeryx (auch für Stände von vor 0.6); ein aktiver/fremder Lauf gilt jetzt als Tod und wird sofort gespeichert
    const towerNew = tower.checkUnlock(progression.bossKills);
    if (tower.afterLoad() || towerNew) saveManager.save('tower');
    if (towerNew) G.toast(G.t('tower.unlockedToast'), 'success', 8000);
    dungeonAfterLoad(); // offener Lauf: mitten im Kampf geschlossen kostet eine Wiederbelebung (0.10 D2h; Szene verlässt schon 'replacing')
  });
  saveManager.on('saved', ({ reason }) => {
    if (reason === 'autosave') G.toast(G.t('toast.autosaved'), 'info', 1500);
    if (saveManager.lastGlobalOk) tower.markSaved(); // Rast steht damit auch im Gerätestand
    // Desktop-Version: zusätzlich .mbsave-Sicherungsdatei im Benutzerordner (gleicher Export, im Browser G.desktop = null)
    if (G.desktop) G.desktop.backup(saveManager.slot, () => saveManager.exportString(), reason);
    // Desktop (Update der Spieldateien): höchstes Format nur melden, wenn es steigt (Rückfall nie in eine zu alte Fassung)
    if (G.desktop) G.desktop.reportFormat(saveManager.version, G.SaveFormat.GLOBAL_FORMAT);
  });
  saveManager.on('error', ({ message }) => G.toast(message, 'error', 6000));

  // Platz öffnen und spielen (einmal pro Sitzung; Platzwechsel = Seite neu laden). Reihenfolge wichtig:
  // einmalige Sicherungen (vor 0.4, vor 0.6) → Gerätestand → Laden (kann migrieren und schreiben) → Autosave.
  function playSlot(slot) {
    const { storageKey, backupKey } = slots.keys(slot);
    saveManager.openSlot(slot, storageKey, backupKey);
    const pre04 = slots.ensurePreBackup();
    const pre06 = slots.ensurePre06Backup(slot); // Schutz zwei Linien: Stand von 0.5.1 (Format ≤ 19) vor dem ersten Schreiben sichern
    // 0.8 (Format 23, Waffenboni): Stand von 0.6 bis 0.7.1 (Format 20 … 22) vor der ersten Migration unverändert sichern
    const pre08 = pre06 === 'failed' ? 'none' : slots.ensurePre08Backup(slot);
    // 0.9 (Format 24, Paladin): Stand von 0.8 (Format 23) vor dem ersten Schreiben unverändert sichern
    const pre09 = pre06 === 'failed' || pre08 === 'failed' ? 'none' : slots.ensurePre09Backup(slot);
    // 0.10 (Format 25, Dungeon): Stand von 0.9 (Format 24) vor dem ersten Schreiben unverändert sichern
    const pre010 = pre06 === 'failed' || pre08 === 'failed' || pre09 === 'failed' ? 'none' : slots.ensurePre010Backup(slot);
    // Speicher voll: nichts schreiben, bis der Spieler geantwortet hat. Angeboten wird der Rohtext des betroffenen Platzes
    // (Platz 1 mit beiden Sicherungen: derselbe Text, eine Rückfrage)
    const slotFailed = pre06 === 'failed' || pre08 === 'failed' || pre09 === 'failed' || pre010 === 'failed';
    const pre = pre04 === 'failed' || slotFailed ? 'failed' : 'ok';
    if (pre === 'failed') saveManager.hold = true;
    else {
      slots.select(slot);
      slots.ensureGlobal();
    }
    const result = saveManager.load();
    primeDark(); // dunkler Weg: Stufen-Hinweis erst bei der nächsten Talentänderung
    if (result.status === 'loaded') G.toast(G.t('toast.loaded'), 'success');
    else if (result.status === 'migrated' && !skillTree.notice) G.toast(G.t('toast.migrated'), 'success'); // sonst steht es im Hinweis
    else if (result.status === 'new') {
      G.toast(G.t('toast.newGame'), 'info');
      saveManager.save('new');
    }
    if (pre === 'failed') offerPreBackup(slots.rawText(slotFailed ? slot : 1)).then((ok) => { if (ok !== false) slots.select(slot); });
    saveManager.startAutosave();
    return result;
  }

  // Speicher voll: Rohtext als Datei anbieten (lässt sich wie jeder Export importieren), danach normal weiterspeichern.
  // „Abbrechen“/Esc: nichts schreiben (hold bleibt, auch Schließen speichert nicht), zurück zum Titelbildschirm.
  async function offerPreBackup(raw) {
    loop.setPaused(true, 'preBackup');
    const ok = await G.confirmDialog({ title: G.t('slots.preFailTitle'), text: G.t('slots.preFailText'), confirmLabel: G.t('slots.preFailOk'), danger: false });
    if (!ok) {
      saveManager.stopAutosave();
      window.location.reload(); // Titelbildschirm; Schließen der Seite speichert nicht (hold)
      return false;
    }
    saveManager.downloadText(raw);
    saveManager.hold = false;
    loop.setPaused(false, 'preBackup');
    saveManager.save('migration');
    ultimateNotice.showIfPending();
  }

  // Zurück zum Titelbildschirm: speichern und Seite neu laden (einzige sichere Trennung der Plätze)
  async function backToTitle() {
    if (towerPlace === 'floor') {
      const ok = await G.confirmDialog({ title: G.t('title.leaveTitle'), text: G.t('tower.leaveFloorText'), confirmLabel: G.t('title.leaveOk') });
      if (!ok) return;
    }
    secureTowerDone();
    const saved = saveManager.save('title');
    if (!saved && player.classId) {
      const ok = await G.confirmDialog({ title: G.t('title.leaveTitle'), text: G.t('title.leaveText'), confirmLabel: G.t('title.leaveOk') });
      if (!ok) return;
    }
    window.location.reload();
  }

  // Derselbe Platz in einem zweiten Tab: einmal warnen, sonst überschreiben sich die Stände gegenseitig
  let warnedTab = false;
  window.addEventListener('storage', (e) => {
    if (warnedTab || !saveManager.storageKey || e.key !== saveManager.storageKey) return;
    warnedTab = true;
    G.toast(G.t('slots.otherTab'), 'error', 12000);
  });

  const saveMenu = new G.SaveMenu({
    saveManager,
    loop,
    input,
    playStats,
    settings,
    canOpenSettings: () => !upgradeChoice.isOpen && !menus.some((m) => m.isOpen) && !loop.pauseReasons.has('classSelect'),
    onSettingsChanged: () => {
      if (title.isOpen) slots.updateGlobal({ settings: settings.serializeGlobal() });
      else saveManager.save('settings');
    },
    onToTitle: backToTitle,
    mastery,
    tower: {
      lock: (kind) => towerLock(kind),
      inFloor: () => towerPlace === 'floor',
      onGiveUp: () => towerEnd('giveUp'),
      quitNote: () => (towerPlace === 'floor' ? G.t('tower.quitNote') : ''),
    },
    onEndRun: () => events.emit('runEndRequested'),
  });

  // Knöpfe nur für eine Plattform (Beenden/Vollbild nur in der Desktop-Version, js/core/platform.js)
  G.applyPlatform();

  // Impressum/Datenschutz (Titelbildschirm, Pausenmenü, Klassenauswahl): Links erscheinen erst, wenn in config.js (G.legal) eine Adresse
  // steht – keine Platzhalter
  for (const a of document.querySelectorAll('[data-legal]')) {
    const url = G.legal && G.legal[a.dataset.legal];
    if (!url) continue;
    a.href = url;
    a.classList.remove('hidden');
    a.closest('.legal-links').classList.remove('hidden');
  }

  // Touch-Steuerung (aktiv ab der ersten Berührung)
  const touchControls = new G.TouchControls({
    canvas,
    input,
    loop,
    skillTree,
    abilityData: G.abilityData,
    abilities,
    onCast: (slot) => abilities.queueCast(slot),
    classPower: { get color() { const d = faith.data(); return d ? d.color : null; }, available: () => !!faith.data(), ready: () => faith.full() && faith.wrath <= 0, activate: () => useClassPower() },
  });

  // Menü-Klänge und Klick-Feedback für alle Buttons (nur bei Ereignissen, nicht im Game Loop)
  document.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('button, .chip, label.button')) audio.play('menuClick');
  }, true);
  // Desktop-Version: Hinweis auf neue Version nur in ruhigen Momenten (Titelbildschirm oder Pausenmenü), nie mitten im Kampf
  // Seit 0.6 auch Update der Spieldateien (Stufen Aus / Nur Hinweis / Updates laden, Neustart nur durch den Spieler)
  const persistSettings = () => {
    if (title !== null && title.isOpen) slots.updateGlobal({ settings: settings.serializeGlobal() });
    else saveManager.save('settings');
  };
  const updateNotice = new G.UpdateNotice({
    canAsk: () => ((title !== null && title.isOpen) || saveMenu.isOpen) && !patchNotesMenu.isOpen,
    settings,
    persist: persistSettings,
    patchNotesMenu,
    beforeRestart: () => { if (!(title !== null && title.isOpen)) { secureTowerDone(); saveManager.save('close'); } },
    restartNote: () => (towerPlace === 'floor' && !(title !== null && title.isOpen) ? G.t('tower.quitNote') : ''),
  });
  saveMenu.updates = updateNotice; // Einstellungen: Stufe, Zustand, „Vorige Version starten“
  updateNotice.onStatus(() => saveMenu.refreshUpdates());
  if (G.desktop) G.desktop.onUpdateState((st) => updateNotice.onState(st));
  const overlayObserver = new MutationObserver((records) => {
    for (const r of records) {
      const el = r.target;
      if (el.classList.contains('overlay') && !el.classList.contains('hidden') && r.oldValue && r.oldValue.includes('hidden')) {
        audio.play('menuOpen');
        if (G.desktop && el === saveMenu.root) updateNotice.offer();
        break;
      }
      // Patchnotes geschlossen → wartende Update-Frage im nächsten ruhigen Moment
      if (G.desktop && el === patchNotesMenu.root && el.classList.contains('hidden') && r.oldValue && !r.oldValue.includes('hidden')) updateNotice.offer();
    }
  });
  for (const el of document.querySelectorAll('.overlay')) overlayObserver.observe(el, { attributes: true, attributeFilter: ['class'], attributeOldValue: true });

  // ----- Menü-Fundament (0.7 M1) -----
  // Knöpfe oben rechts: gezeichnete Symbole aus dem gemeinsamen Satz (js/data/menuIcons.js); das Schriftzeichen bleibt in data-glyph
  // für Texte (G.controlText.hint auf Touch). Einmal beim Start, kein Game Loop.
  for (const b of document.querySelectorAll('.hud-buttons .hud-button')) {
    const name = G.menuIconData.buttons[b.id];
    const text = b.firstChild;
    if (!name || !text || text.nodeType !== 3) continue;
    b.dataset.glyph = text.textContent.trim();
    text.replaceWith(G.menuIcons.svg(name));
  }
  // M2/M3: feste Symbole in den Menüköpfen (Titel, Reiter, Aufräumen, Turm), einmal beim Start
  for (const id of ['inventory', 'crafting', 'shop', 'worlds', 'journal', 'prestige', 'companions']) G.menuIcons.decorate(document.getElementById(id));
  // M3: zerbrochener Kristall über „Du bist gefallen!“ (Zeichnung js/data/menuArt.js), einmal beim Start
  const defeatPanel = document.querySelector('.defeat-panel');
  if (defeatPanel && G.menuArt) defeatPanel.insertAdjacentHTML('afterbegin', `<svg class="defeat-crystal" viewBox="0 0 120 120" aria-hidden="true">${G.menuArt.brokenCrystal}</svg>`);
  // Menüleiste links: zeigt das offene Menü (Pause breit, sonst schmal) und wechselt direkt in ein anderes. Gleiche Regeln wie Knöpfe und
  // Tasten: Turm-Sperren über towerLock (Weltkarte öffnet in der Rast das Rast-Fenster), sonst die canOpen-Prüfung des Menüs.
  const railMenus = { inventory: inventoryMenu, skills: skillMenu, companions: companionMenu, crafting: craftingMenu, shop: shopMenu,
    worlds: worldMenu, tower: towerMenu, dungeon: dungeonMenu, journal: journalMenu, prestige: prestigeMenu, patchnotes: patchNotesMenu };
  function railState() {
    if ((title && title.isOpen) || saveMenu.settingsOnly || isBlocked()) return null;
    if (towerMenu.isOpen || menuOverview.isOpen || upgradeChoice.isOpen || (shopMenu.isOpen && shopMenu.stageOpen())) return null;
    if (saveMenu.isOpen) return { id: 'pause', wide: saveMenu.currentView === 'main' };
    if (skillMenu.isOpen) return { id: skillMenu.tab, wide: false }; // Reiter = Eintrag (Fähigkeiten, Talente, Meisterschaft)
    for (const id in railMenus) if (railMenus[id].isOpen) return { id, wide: false };
    return null;
  }
  // Turm-Eintrag im Dungeon gesperrt (D2g, DUNGEON_LOCK); sonst die Turm-Sperren je Eintrag
  const railLockText = (e) => (e.id === 'tower' && dungeonScene ? G.t('dungeon.locked') : e.lock && !(e.lock === 'world' && towerPlace === 'rest' && tower.run && tower.run.resting) ? towerLock(e.lock) : null);
  const railLocked = (e) => !!railLockText(e);
  function railOpen(e) {
    const st = railState();
    if (!st || st.id === e.id) return;
    if (railLocked(e)) return G.toast(railLockText(e), 'info', 3000);
    if (e.menu === 'skills' && skillMenu.isOpen) return skillMenu.setTab(e.tab);
    const open = menus.find((m) => m.isOpen);
    if (open) open.close();
    if (saveMenu.isOpen) saveMenu.close();
    if (e.menu === 'pause') saveMenu.open();
    else if (e.menu === 'skills') skillMenu.open(e.tab);
    else railMenus[e.menu].open();
    if (menus.some((m) => m.isOpen) || saveMenu.isOpen) return;
    if (open) open.open(); // Ziel ging nicht auf: zurück ins vorige Menü, sonst in die Pause (nie ins laufende Spiel)
    if (!menus.some((m) => m.isOpen)) saveMenu.open();
  }
  const menuRail = new G.MenuRail({
    entries: G.menuIconData.rail.filter((e) => e.id !== 'dungeon' || G.dungeonVisible()), // Dungeon nur, wenn freigegeben (D2g)
    state: railState,
    open: railOpen,
    locked: railLocked,
    isNew: (name) => (name === 'patchnotes' ? patchNotes.shouldShow() : name === 'talentPoints' ? talents.trees().length > 0 && talents.availablePoints() > 0 : false),
  });
  menuRail.watch([
    ...[...document.querySelectorAll('.overlay')].map((el) => ({ el, opts: { attributes: true, attributeFilter: ['class'] } })),
    { el: document.getElementById('title'), opts: { attributes: true, attributeFilter: ['class'] } },
    { el: saveMenu.root, opts: { attributes: true, attributeFilter: ['class'], subtree: true } }, // Ansichten der Pause
    { el: skillMenu.root, opts: { childList: true, subtree: true } }, // Reiterwechsel baut den Inhalt neu
    { el: shopMenu.stage, opts: { attributes: true, attributeFilter: ['class'] } }, // Kisten-Bühne: Leiste aus
  ]);
  focusNav.extra = { items: () => menuRail.elementsIfShown(), contains: (el) => menuRail.contains(el) }; // Steuerkreuz erreicht die Leiste

  // ----- Titelbildschirm -----
  // Einstellungen und gesehene Patchnotes des Geräts nur lesen; geladen und geschrieben wird erst mit „Spielen“
  const device = slots.globalData();
  if (device && device.settings) settings.deserialize(device.settings);
  if (device && device.patchnotes) patchNotes.deserialize(device.patchnotes);
  patchNotes.markNewPlayer();
  applySettings();
  if (G.desktop) {
    // Erst jetzt melden: der Gerätestand ist gelesen (deserialize ruft applySettings je Schlüssel). Geprüft wird nur, wenn an.
    G.desktop.setUpdateLevel(settings.updateLevel());
    settings.onChange((key) => {
      if (key === 'autoUpdate' || key === 'updateMode') G.desktop.setUpdateLevel(settings.updateLevel());
    });
  }
  title = new G.TitleScreen({
    slots,
    settings,
    patchNotes,
    patchNotesMenu,
    saveMenu,
    saveManager,
    onPlay(slot) {
      loop.setPaused(false, 'title');
      playSlot(slot);
      loop.start();
    },
  });
  // erst hier: musicTick braucht waves (weiter unten angelegt als die Schleife). Mehrere Wechsel in einem Schritt (Titel → Klassenwahl)
  // zählen als einer, sonst würde kurz das Weltstück geladen.
  let musicPending = false;
  loop.onReasonsChange = () => {
    if (musicPending) return;
    musicPending = true;
    Promise.resolve().then(() => { musicPending = false; musicTick(); });
  };
  if (G.platform === 'desktop') audio.unlock(); // Desktop: Titelmusik sofort, auch für Controller (Browser warten auf eine Nutzeraktion)
  loop.setPaused(true, 'title');
  title.open();
  if (transferPayload) title.receiveTransfer(transferPayload);
  // Desktop (entpackt): beim ersten Start Verknüpfungen anbieten; ein inzwischen gemeldeter Versionshinweis kommt danach
  // Desktop: „bereit“ an den Hauptprozess (Titel sichtbar, vor jeder Platzwahl/Migration) mit dem höchsten vorhandenen Format.
  // Danach die Meldung vom Start (Patchnotes nach Update, Rückfall, Format), dann Verknüpfungen (erster Start), dann Update-Fragen.
  if (G.desktop) {
    const updateInfo = G.desktop.updateInfo();
    G.desktop.reportReady(slots.maxFormats());
    updateNotice.startup(updateInfo).then(() => G.desktop.offerShortcuts()).then(() => updateNotice.offer());
  }
  // Browser: Hinweis auf die Desktop-Version einmal als Fenster (nicht während eines Umzugs), danach nur der Knopf im Titel.
  // „Gesehen“ im Gerätestand (Patchnotes-Slice) – „Zum Titelbildschirm“ lädt die Seite neu, dort greift wieder autoOffer().
  const desktopHint = new G.DesktopHint({
    patchNotes,
    onSeen: () => {
      if (title.isOpen) slots.updateGlobal({ patchnotes: patchNotes.serializeGlobal() });
      else saveManager.save('patchnotes');
    },
  });
  if (!transferPayload) desktopHint.autoOffer();

  // Für Tests in der Browser-Konsole
  G.game = { towerMenu, towerItems, towerState: () => ({ place: towerPlace, restIn: towerRestIn }), towerRoom: () => towerRoom, dungeonScene: () => dungeonScene, dungeonRoster, dungeonFog, dungeonImage, dungeonMapMenu, dungeonMenu, dungeonRun, runes, dungeonStart, dungeonContinue, dungeonGiveUp, dungeonEnter, dungeonLeave, dungeonScaling, startTowerRun, resumeTowerRun, leaveTower, leaveTowerDone, towerEnd, enterRest, title, focusNav, loop, saveManager, slots, player, camera, world, playStats, combat, input, enemySystem, waves, progression, pickups, abilities, skillTree, upgrades, upgradeChoice, skillMenu, levelUpFx, inventory, itemGen, inventoryMenu, hazards, shop, shopMenu, events, stats, quests, leaderboard, journalMenu, worlds, weather, companions, worldMenu, companionMenu, switchWorld, crafting, prestige, craftingMenu, prestigeMenu, performPrestige, settings, audio, particles, saveMenu, touchControls, waveHud, patchNotes, patchNotesMenu, summons, talents, talentFx, mastery, tower, ultimatePortrait, gamepad, menuOverview, menuRail, aim, hitStop, groundMarks, groundLight, updateNotice, desktopHint };
})();
