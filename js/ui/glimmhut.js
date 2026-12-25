// Glimmhut, der Pilz-Händler im Glüglü-Shop (0.7 M2, Entwurf freigegeben 25.12.2026, docs/menue-optik-0.7.md „Pilz-Händler“).
// Per Code als SVG gezeichnet, in Teilen: Hut, Gesicht, Augen, Mund, Arme – je Gesicht wechseln nur Augen, Mund und Arme.
//   G.glimmhut.svg(face, width) → SVG-Text; Gesichter: calm (Shop offen), happy (Normal), wow (Episch), cheer (Legendär), mimo (MIMO)
//   G.glimmhut.faceFor(rarity)  → Gesicht nach einer geöffneten Kiste
// Rund und freundlich, violetter Hut mit hellen Flecken, blaues Gesicht, nie giftgrün (≠ Pilzgegner). Nur im Shop, nie im Kampf.
(function () {
  'use strict';
  const G = (window.G = window.G || {});

  const FACES = {
    calm: { eyes: 'dot', mouth: 'smile', arms: 'rest' },
    happy: { eyes: 'arc', mouth: 'open', arms: 'rest' },
    wow: { eyes: 'big', mouth: 'o', arms: 'cheeks' },
    cheer: { eyes: 'arc', mouth: 'grin', arms: 'up' },
    mimo: { eyes: 'star', mouth: 'grin', arms: 'up', shine: true }, // Sternaugen, türkis-weißer Schimmer
  };
  const BY_RARITY = { normal: 'happy', epic: 'wow', legendary: 'cheer', mimo: 'mimo' };
  const INK = '#0b0a1c';
  let uid = 0; // eigene Verlauf-IDs je Zeichnung (gleiche IDs in mehreren SVGs zeigen sonst keinen Verlauf)

  function eye(kind, x) {
    if (kind === 'dot') return `<ellipse cx="${x}" cy="148" rx="6" ry="8" fill="${INK}"/><circle cx="${x + 2}" cy="145" r="2" fill="#fff"/>`;
    if (kind === 'arc') return `<path d="M${x - 8} 150q8 -11 16 0" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`;
    if (kind === 'big') return `<ellipse cx="${x}" cy="146" rx="10" ry="12" fill="#fff" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="148" r="5.5" fill="${INK}"/><circle cx="${x + 2.5}" cy="144" r="2" fill="#fff"/>`;
    return `<path d="M${x} 132l4 9 10 1-7.5 6.5 2.5 10-9-5.5-9 5.5 2.5-10-7.5-6.5 10-1z" fill="#c8fff8" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
  }
  const MOUTH = {
    smile: `<path d="M88 168q12 10 24 0" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`,
    open: `<path d="M86 164q14 20 28 0z" fill="#5a1f4a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
    o: `<ellipse cx="100" cy="172" rx="8" ry="10" fill="#5a1f4a" stroke="${INK}" stroke-width="4"/>`,
    grin: `<path d="M80 162q20 32 40 0z" fill="#5a1f4a" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M89 177q11 7 22 0" fill="#ff9bb8"/>`,
  };
  function arm(pose, side) {
    const x0 = 100 - side * 46;
    const d = pose === 'rest' ? `M${x0} 186q${-side * 22} 14 ${-side * 18} 34`
      : pose === 'cheeks' ? `M${x0} 186q${-side * 18} -6 ${-side * 4} -26`
        : `M${x0} 182q${-side * 24} -24 ${-side * 18} -56`;
    return `<path d="${d}" fill="none" stroke="${INK}" stroke-width="16" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#5fb6ff" stroke-width="10" stroke-linecap="round"/>`;
  }
  function shine() {
    const spark = ([x, y, r]) => `<path d="M${x} ${y - r}l${r * 0.3} ${r * 0.7} ${r * 0.7} ${r * 0.3}-${r * 0.7} ${r * 0.3}-${r * 0.3} ${r * 0.7}-${r * 0.3}-${r * 0.7}-${r * 0.7}-${r * 0.3} ${r * 0.7}-${r * 0.3}z"/>`;
    return `<g fill="#c8fff8" stroke="${INK}" stroke-width="2">${[[30, 60, 7], [168, 52, 9], [22, 130, 5], [178, 120, 6], [100, 18, 6]].map(spark).join('')}</g>`;
  }

  function svg(face, width) {
    const f = FACES[face] || FACES.calm;
    const id = 'glimm' + (++uid);
    return `<svg viewBox="0 0 200 300" width="${width || 200}" aria-hidden="true" focusable="false">` +
      `<defs><radialGradient id="${id}f" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#9fe4ff"/><stop offset="0.6" stop-color="#4aa6ff"/><stop offset="1" stop-color="#2f6fd6"/></radialGradient>` +
      `<radialGradient id="${id}g" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="${f.shine ? '#7ff5ec' : '#6fc3ff'}" stop-opacity="0.55"/><stop offset="1" stop-color="#6fc3ff" stop-opacity="0"/></radialGradient></defs>` +
      `<circle cx="100" cy="160" r="88" fill="url(#${id}g)"/>${f.shine ? shine() : ''}${arm(f.arms, -1)}${arm(f.arms, 1)}` +
      `<ellipse cx="100" cy="160" rx="50" ry="44" fill="url(#${id}f)" stroke="${INK}" stroke-width="4"/>` +
      // Hut heller als die Nische, mit hellen Flecken
      `<path d="M28 118c0-52 32-84 72-84s72 32 72 84c-18 10-44 14-72 14s-54-4-72-14z" fill="#8a5cf0" stroke="${INK}" stroke-width="4.5" stroke-linejoin="round"/>` +
      `<path d="M40 112c4-40 28-66 60-66" fill="none" stroke="#b48cff" stroke-width="6" stroke-linecap="round" opacity="0.8"/>` +
      `<g fill="#d9c2ff" stroke="${INK}" stroke-width="2.5"><ellipse cx="66" cy="78" rx="11" ry="8"/><ellipse cx="118" cy="62" rx="9" ry="7"/><ellipse cx="146" cy="96" rx="10" ry="7"/><ellipse cx="94" cy="104" rx="7" ry="5"/></g>` +
      eye(f.eyes, 82) + eye(f.eyes, 118) +
      `<ellipse cx="70" cy="166" rx="7" ry="4" fill="#ff9bd8" opacity="0.55"/><ellipse cx="130" cy="166" rx="7" ry="4" fill="#ff9bd8" opacity="0.55"/>${MOUTH[f.mouth]}` +
      // Theke mit Kiste (statt Trank) und Glüglü-Münzen
      `<path d="M14 214h172v16H14z" fill="#3a3264" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="M24 230h152v64H24z" fill="#231d44" stroke="${INK}" stroke-width="4"/>` +
      `<path d="M70 230h60v46l-30 14-30-14z" fill="#4d21a8" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M100 244l10 14-10 14-10-14z" fill="none" stroke="#d9c2ff" stroke-width="3"/>` +
      `<g stroke="${INK}" stroke-width="3" stroke-linejoin="round"><path d="M30 196h34v18H30z" fill="#8a5a2b"/><path d="M28 188q19-10 38 0v8H28z" fill="#a8703a"/><path d="M44 194h6v8h-6z" fill="#ffd27a"/></g>` +
      `<g stroke="${INK}" stroke-width="2.5"><ellipse cx="150" cy="208" rx="11" ry="5" fill="#f5c542"/><ellipse cx="164" cy="202" rx="11" ry="5" fill="#ffd96b"/><ellipse cx="156" cy="196" rx="11" ry="5" fill="#f5c542"/></g>` +
      '</svg>';
  }

  G.glimmhut = Object.freeze({ svg, faceFor: (rarity) => BY_RARITY[rarity] || 'calm', faces: Object.freeze(Object.keys(FACES)) });
})();
