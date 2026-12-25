// Liste der Klangdateien für den Musik-Packer (nur Werkzeug, nicht im Spiel). Quellen relativ zu Ausgaben/0.7-musik (bleiben lokal).
// kind 'loop': eigene Datei js/music/<id>.js, nahtlose Wiederholung (Packer legt 0,25 s vom Ende vor den Anfang und 0,25 s vom
//   Anfang hinter das Ende, misst den Versatz des Decoders und schreibt loopStart/loopDur in die Datei).
// kind 'sfx': alle zusammen in js/music/klaenge.js. lead: so viele ms vor der lautesten Stelle beginnen (Anlauf überspringen), fade: ms einblenden.
'use strict';
module.exports = {
  bitrate: 72000, // Bit/s je Stück (Stereo, Opus)
  sfxBitrate: 64000,
  pad: 0.25,      // s Vorlauf/Nachlauf für die Naht
  loops: [
    { id: 'title', src: 'MIMO - Ruf der Magie - Loop.wav' },
    { id: 'forest', src: 'MIMO - Verzauberter Wald - A.wav' },
    { id: 'volcano', src: 'MIMO - Vulkanische Hölle.wav' },
    { id: 'ice', src: 'MIMO - Eisreich Frost - V3.wav' },
    { id: 'shadow', src: 'MIMO - Schattenreich Gruft - A V2.wav' },
    { id: 'crystal', src: 'MIMO - Kristallhöhlen.wav' },
    { id: 'storm', src: 'MIMO - Sturmgipfel - A.wav' },
    { id: 'mimo', src: 'MIMO - MIMO-Dimension - A.wav' },
    { id: 'tower', src: 'MIMO - Turm der 100 Prüfungen - A.wav' },
    { id: 'shop', src: 'MIMO - Glimmhuts Shop.wav' },
    { id: 'boss1', src: 'MIMO - Bosskampf V2 - Stufe 1.wav' },
    { id: 'boss2', src: 'MIMO - Bosskampf V2 - Stufe 2.wav' },
    { id: 'boss3', src: 'MIMO - Bosskampf V2 - Stufe 3.wav' },
  ],
  sfx: [
    { id: 'victory', src: 'MIMO - Boss besiegt.wav' },
    { id: 'defeat', src: 'MIMO - Niederlage.wav' },
    { id: 'levelUp', src: 'MIMO - Stufenaufstieg.wav' },
    { id: 'attack_warrior', src: 'klaenge/MIMO - Krieger - Angriff.wav', lead: 25, fade: 4 },
    { id: 'attack_beastmaster', src: 'klaenge/MIMO - Bestienzähmer - Angriff.wav', lead: 25, fade: 4 },
    { id: 'attack_foxspirit', src: 'klaenge/MIMO - Geistfüchsin - Angriff V2.wav', lead: 25, fade: 4 },
    { id: 'attack_ranger', src: 'klaenge/MIMO - Waldläufer - Angriff.wav', lead: 25, fade: 4 },
    { id: 'attack_mage', src: 'klaenge/MIMO - Magier - Angriff.wav', lead: 25, fade: 4 },
    { id: 'attack_necromancer', src: 'klaenge/MIMO - Nekromant - Angriff.wav', lead: 25, fade: 4 },
    { id: 'drop_normal', src: 'klaenge/MIMO - Normale Beute.wav' },
    { id: 'drop_legendary', src: 'klaenge/MIMO - Legendäre Beute.wav' },
    { id: 'drop_mimo', src: 'klaenge/MIMO - MIMO-Beute.wav' },
    { id: 'chestOpen', src: 'klaenge/MIMO - Truhe öffnen.wav' },
  ],
};
