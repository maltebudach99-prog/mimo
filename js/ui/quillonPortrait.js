// Quillon, der Siegelkrämer (Händler im Turm, T6): Halbfigur hinter dem Tresen, per Code gezeichnet (keine Bilddatei).
// Bauanleitung art-director 23.12.2026: Rahmen 170 × 220, Licht von links oben, Kapuze + Monokel + Federkiel + Siegelkette,
// Violett/Gold der Menü-Palette, kein Orange. Einmal in doppelter Auflösung gebacken (G.quillonPortrait.url), danach nur noch als Bild gezeigt.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const INK = '#0b0a1c', FIELD = '#13112b', LINE = '#3b3466', VL = '#d9c2ff', SUB = '#a9a2cc', TXT = '#f3efff', GOLD = '#f0d9a0';

  function draw(x) {
    const ellipse = (cx, cy, rx, ry) => { x.beginPath(); x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); };
    const stroke = (col, w) => { x.strokeStyle = col; x.lineWidth = w; x.stroke(); };
    // 1 Grund
    x.fillStyle = FIELD; x.fillRect(0, 0, 170, 220);
    let g = x.createRadialGradient(85, 95, 0, 85, 95, 90); g.addColorStop(0, 'rgba(42, 35, 88, 0.6)'); g.addColorStop(1, 'rgba(42, 35, 88, 0)');
    x.fillStyle = g; x.fillRect(0, 0, 170, 220);
    // 11 Federkiel (hinter der Kapuze)
    x.save(); x.translate(130, 69); x.rotate(Math.atan2(34 - 104, 142 - 118) + Math.PI / 2);
    x.beginPath(); x.moveTo(0, -36); x.quadraticCurveTo(7, -10, 0, 22); x.quadraticCurveTo(-7, -10, 0, -36); x.closePath();
    x.fillStyle = TXT; x.fill(); stroke(VL, 1);
    x.restore();
    x.beginPath(); x.moveTo(118, 104); x.lineTo(142, 34); stroke(SUB, 1.5);
    // 3 Robe
    x.beginPath(); x.moveTo(45, 122); x.quadraticCurveTo(85, 108, 125, 122); x.lineTo(146, 190); x.lineTo(24, 190); x.closePath();
    g = x.createLinearGradient(45, 122, 125, 190); g.addColorStop(0, '#5a3bb0'); g.addColorStop(1, '#2c2060');
    x.fillStyle = g; x.fill();
    x.save(); x.clip(); x.fillStyle = 'rgba(11, 10, 28, 0.3)'; x.fillRect(85, 100, 90, 100); x.restore();
    x.beginPath(); x.moveTo(45, 122); x.quadraticCurveTo(85, 108, 125, 122); x.lineTo(146, 190); x.lineTo(24, 190); x.closePath(); stroke(INK, 2);
    x.beginPath(); x.moveTo(74, 160); x.quadraticCurveTo(64, 174, 50, 186); stroke('rgba(11, 10, 28, 0.45)', 1); // eine Falte
    // 4 Kapuze
    x.beginPath(); x.moveTo(48, 124); x.bezierCurveTo(40, 70, 70, 34, 95, 24); x.bezierCurveTo(108, 40, 130, 70, 122, 124); x.quadraticCurveTo(85, 112, 48, 124); x.closePath();
    g = x.createLinearGradient(48, 0, 122, 0); g.addColorStop(0, '#4a2f99'); g.addColorStop(1, '#2c2060');
    x.fillStyle = g; x.fill(); stroke(INK, 2);
    // 5 Gesichtsöffnung, 6 Gesicht
    ellipse(85, 90, 26, 30); x.fillStyle = INK; x.fill();
    ellipse(85, 95, 19, 23); g = x.createLinearGradient(0, 72, 0, 118); g.addColorStop(0, SUB); g.addColorStop(1, VL); x.fillStyle = g; x.fill();
    // 7 Augen und Brauen
    for (const ex of [77, 93]) { ellipse(ex, 90, 3.5, 2.5); x.fillStyle = INK; x.fill(); x.fillStyle = TXT; x.fillRect(ex - 2, 88.5, 1, 1); }
    x.lineCap = 'round';
    x.beginPath(); x.moveTo(71, 83); x.lineTo(82, 81); stroke(SUB, 3);
    x.beginPath(); x.moveTo(88, 81); x.lineTo(99, 83); stroke(SUB, 3);
    // 8 Nase
    x.beginPath(); x.moveTo(85, 92); x.lineTo(83, 99); x.lineTo(87, 100); stroke('#8a7fb8', 1.5);
    // 9 Bart, Schnurrbart, Mund
    x.beginPath(); x.moveTo(70, 102); x.lineTo(85, 134); x.lineTo(100, 102); x.closePath(); x.fillStyle = SUB; x.fill();
    x.beginPath(); x.moveTo(70, 102); x.lineTo(85, 134); stroke(VL, 1.5);
    x.beginPath(); x.moveTo(78, 102); x.quadraticCurveTo(81, 99, 85, 100); x.quadraticCurveTo(89, 99, 92, 102); stroke(VL, 2);
    x.beginPath(); x.moveTo(82, 106); x.lineTo(88, 106); stroke(INK, 1);
    // 10 Monokel mit Kette
    x.beginPath(); x.arc(93, 90, 8, 0, Math.PI * 2); stroke(GOLD, 2);
    x.beginPath(); x.arc(93, 90, 5.5, Math.PI * 1.1, Math.PI * 1.5); stroke('rgba(243, 239, 255, 0.3)', 1);
    x.setLineDash([2, 2]); x.beginPath(); x.moveTo(99, 96); x.quadraticCurveTo(112, 108, 118, 126); stroke(GOLD, 1);
    // 12 Siegelkette mit Anhänger
    x.setLineDash([3, 2]); x.beginPath(); x.moveTo(62, 124); x.quadraticCurveTo(85, 156, 108, 124); stroke(GOLD, 2); x.setLineDash([]);
    g = x.createRadialGradient(85, 152, 0, 85, 152, 22); g.addColorStop(0, 'rgba(240, 217, 160, 0.35)'); g.addColorStop(1, 'rgba(240, 217, 160, 0)');
    x.fillStyle = g; x.fillRect(60, 128, 50, 50);
    x.beginPath(); x.arc(85, 152, 9, 0, Math.PI * 2); g = x.createLinearGradient(0, 143, 0, 161); g.addColorStop(0, GOLD); g.addColorStop(1, '#c9ac6a'); x.fillStyle = g; x.fill(); stroke(INK, 1);
    x.beginPath(); x.moveTo(85, 147); x.lineTo(90, 152); x.lineTo(85, 157); x.lineTo(80, 152); x.closePath(); x.fillStyle = INK; x.fill();
    // 2 Tresen mit Münzen
    x.fillStyle = '#1d1940'; x.fillRect(0, 188, 170, 32);
    x.beginPath(); x.moveTo(0, 188); x.lineTo(170, 188); stroke(LINE, 2);
    for (let k = 0; k < 3; k++) { ellipse(28, 184 - k * 3, 9, 3); x.fillStyle = GOLD; x.fill(); x.beginPath(); x.ellipse(28, 184 - k * 3, 9, 3, 0, 0, Math.PI); stroke('#c9ac6a', 1); }
    // 13 Hände, Ärmel, Stempel
    x.fillStyle = GOLD; x.fillRect(118, 176, 10, 12); x.strokeStyle = INK; x.lineWidth = 1; x.strokeRect(118, 176, 10, 12);
    for (const hx of [58, 112]) {
      ellipse(hx, 187, 11, 6); x.fillStyle = VL; x.fill(); stroke(INK, 1);
      x.beginPath(); x.arc(hx, 184, 12, Math.PI * 1.05, Math.PI * 1.95); stroke('#4a2f99', 4);
    }
    // 14 Randlicht oben links (Kapuze, linke Schulter)
    x.beginPath(); x.moveTo(48, 124); x.bezierCurveTo(40, 70, 70, 34, 95, 24); stroke('rgba(168, 116, 255, 0.6)', 1);
    x.beginPath(); x.moveTo(45, 122); x.lineTo(30, 170); stroke('rgba(168, 116, 255, 0.6)', 1);
  }

  // Bild-URL, einmal gebacken (340 × 440 für scharfe Darstellung bei Windows-Skalierung); '' ohne Canvas
  G.quillonPortrait = {
    url() {
      if (this._url !== undefined) return this._url;
      this._url = '';
      const c = document.createElement('canvas');
      c.width = 340; c.height = 440;
      const x = c.getContext('2d');
      if (x) { x.scale(2, 2); draw(x); this._url = c.toDataURL(); }
      return this._url;
    },
  };
})();
