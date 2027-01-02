// Besondere Räume des Dungeons (0.10 D3, N4): Heiligtum, Händler, Schatz, Geheimkammer, Fallen – nur Daten.
// Logik js/systems/dungeonSpecial.js, Zeichnung js/world/dungeonPainter.js. Verbrauchtes steht im Lauf (lauf.verbraucht).
(() => {
  'use strict';
  const G = (window.G = window.G || {});
  G.dungeonSpecialData = {
    // Heiligtum: füllt Leben und Mana einmal je Lauf und Heiligtum (Anteile); wirkt erst unter below des Lebens
    // bzw. belowMana des Manas (sonst wäre es beim Darüberlaufen verschwendet)
    shrine: { radius: 84, use: 62, heal: 1, mana: 1, below: 0.9, belowMana: 0.5 },
    // Händler Glimmhut: Auf dem Teppich öffnet sich der vorhandene Glüglü-Shop (kein Gegner näher als calm px). Beim ersten Besuch
    // je Lauf schenkt er einen Heiltrank (gift = Anteil des Lebens)
    trader: { stall: { w: 184, h: 58, dy: -70 }, rug: { w: 164, h: 84, dy: 48 }, calm: 420, gift: 0.5 },
    // Sonnenstein in der Mitte jeder Wächter-Arena: nach dem Siegel Rückweg zum Eingang; grate = Länge der Wandgitter bei Varkalon
    stone: { radius: 46, use: 34 }, grate: 210,
    bellStone: { at: 380, r: 50 }, // Steine in Mortheos' Arena (Abstand zur Mitte)
    // Truhen: einmal je Lauf. chest = Kistenart für die Chancen (js/data/chests.js, ohne Preis und ohne Glücksbonus), glueglue dazu
    // rooms: erst nach so vielen geräumten Räumen offen (sonst lohnte sich Aufgeben und Neustarten mehr als ein ganzer Lauf)
    chest: { w: 78, h: 54, reach: 14, rooms: 3 },
    loot: { schatz: { chest: 'magic', glueglue: 400 }, geheim: { chest: 'magic', glueglue: 250 }, falle: { chest: 'wood', glueglue: 300 } },
    // Rissige Wand: so viele Treffer, höchstens einer je gap s
    crack: { hits: 3, gap: 0.18 },
    // Fallenraum: Stachelplatten in zwei Gruppen im Wechsel und zwei Lichtstrahlen. step = Abstand der Platten in Kacheln;
    // chance Anteil gesetzter Plätze; period s je Umlauf (Gruppe 2 um die Hälfte versetzt); damage × Schaden der Dungeon-Stufe;
    // enemy = Anteil des größten Lebens, den Gegner verlieren. Es bleibt immer ein Weg frei, den keine Falle je trifft (sure px Abstand).
    trap: {
      step: 3, chance: 0.75, max: 14, plate: 96, period: 3.8, damage: 55, enemy: 0.35, start: 0.8, sure: 20,
      spike: { shape: 'circle', radius: 46, warn: 1.1, active: 0.4, fade: 0.35, hit: 1, look: 'spikes', cap: 'trap' },
      beam: { shape: 'line', radius: 20, warn: 1.3, active: 1.2, fade: 0.3, dps: 1.2, hitEvery: 0.4, look: 'lightbeam', cap: 'trap' },
      beamPeriod: 5.2, beamGap: 3.4, // Strahl endet beamGap Kacheln vor der Gegenwand (dort kommt man immer vorbei)
    },
  };
})();
