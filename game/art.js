// HIVEFALL — all art drawn in code. Bold flat SVG raiders and bees, one
// silhouette per creature, readable at contact-sheet size. No image files.
(function (root) {
  'use strict';

  function svg(inner, viewBox) {
    return '<svg viewBox="' + (viewBox || '0 0 200 160') + '" aria-hidden="true">' + inner + '</svg>';
  }

  // A bee in profile: striped abdomen, one wing, a stinger with intent.
  function beeArt(color, flip) {
    const dir = flip ? -1 : 1;
    return svg(
      '<g transform="translate(100,84) scale(' + dir + ',1)">' +
      '<ellipse cx="-38" cy="-34" rx="34" ry="15" fill="#ffffff" opacity="0.75" transform="rotate(-24 -38 -34)"/>' +
      '<ellipse cx="0" cy="0" rx="52" ry="38" fill="#f2b63c"/>' +
      '<path d="M-18,-36 Q-8,0 -18,36 L2,38 Q10,0 2,-38 Z" fill="#3a2a18"/>' +
      '<path d="M16,-34 Q24,0 16,34 L32,28 Q38,0 32,-28 Z" fill="#3a2a18"/>' +
      '<circle cx="52" cy="-8" r="20" fill="#3a2a18"/>' +
      '<circle cx="58" cy="-13" r="5" fill="#fff7e0"/>' +
      '<path d="M-52,0 L-78,7 L-52,14 Z" fill="' + color + '"/>' +
      '<path d="M40,-26 Q52,-44 66,-46" stroke="#3a2a18" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="68" cy="-46" r="6" fill="' + color + '"/>' +
      '</g>'
    );
  }

  function hornetArt(hue, crown) {
    return svg(
      '<g transform="translate(100,84)">' +
      '<ellipse cx="26" cy="-40" rx="40" ry="14" fill="#ffffff" opacity="0.7" transform="rotate(20 26 -40)"/>' +
      '<ellipse cx="-8" cy="2" rx="56" ry="34" fill="' + hue + '"/>' +
      '<path d="M-34,-28 Q-26,2 -34,32 L-16,34 Q-10,2 -16,-32 Z" fill="#2e1c10"/>' +
      '<path d="M-2,-34 Q6,2 -2,36 L14,32 Q20,2 14,-30 Z" fill="#2e1c10"/>' +
      '<circle cx="-62" cy="-6" r="21" fill="#2e1c10"/>' +
      '<circle cx="-70" cy="-12" r="6" fill="#ffdf6b"/>' +
      '<path d="M-80,6 L-96,14 L-78,18 Z" fill="#2e1c10"/>' +
      '<path d="M48,0 L84,10 L48,20 Z" fill="#2e1c10"/>' +
      (crown ? '<path d="M-82,-34 L-74,-56 L-62,-38 L-50,-58 L-44,-32 Z" fill="#f2b63c" stroke="#b97e10" stroke-width="3"/>' : '') +
      '</g>'
    );
  }

  function waspArt(hue) {
    return svg(
      '<g transform="translate(100,84)">' +
      '<ellipse cx="20" cy="-42" rx="38" ry="13" fill="#ffffff" opacity="0.7" transform="rotate(24 20 -42)"/>' +
      '<ellipse cx="16" cy="8" rx="40" ry="30" fill="' + hue + '"/>' +
      '<path d="M0,-20 Q8,8 0,36 L16,34 Q22,8 16,-22 Z" fill="#33241a"/>' +
      '<ellipse cx="-34" cy="-4" rx="22" ry="20" fill="' + hue + '"/>' +
      '<circle cx="-62" cy="-10" r="17" fill="#33241a"/>' +
      '<circle cx="-68" cy="-15" r="5" fill="#ffe9a8"/>' +
      '<path d="M52,10 L80,20 L50,26 Z" fill="#33241a"/>' +
      '<path d="M-20,18 L-34,44 M2,26 L-4,52 M26,28 L26,54" stroke="#33241a" stroke-width="6" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function flyArt(hue) {
    return svg(
      '<g transform="translate(100,84)">' +
      '<ellipse cx="6" cy="-38" rx="44" ry="15" fill="#ffffff" opacity="0.65" transform="rotate(-14 6 -38)"/>' +
      '<ellipse cx="8" cy="6" rx="46" ry="30" fill="' + hue + '"/>' +
      '<circle cx="-48" cy="-8" r="24" fill="#4a3a28"/>' +
      '<circle cx="-58" cy="-14" r="11" fill="#b03a2e"/>' +
      '<circle cx="-40" cy="-18" r="9" fill="#b03a2e"/>' +
      '<path d="M-24,26 L-40,52 M4,32 L-2,58 M30,28 L40,52" stroke="#4a3a28" stroke-width="6" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function antsArt(hue) {
    let ants = '';
    const spots = [[-58, 26, 1], [-18, 40, 1.15], [26, 30, 0.95], [62, 44, 1.1], [-34, -6, 0.9], [14, 2, 1.05], [54, -2, 0.85]];
    for (const s of spots) {
      ants += '<g transform="translate(' + s[0] + ',' + s[1] + ') scale(' + s[2] + ')">' +
        '<ellipse cx="14" cy="0" rx="15" ry="11" fill="' + hue + '"/>' +
        '<ellipse cx="-4" cy="0" rx="9" ry="8" fill="' + hue + '"/>' +
        '<circle cx="-18" cy="-2" r="8" fill="#5d3319"/>' +
        '<path d="M-6,6 L-14,18 M0,7 L0,20 M6,6 L14,18" stroke="#5d3319" stroke-width="3.5" stroke-linecap="round"/>' +
        '</g>';
    }
    return svg('<g transform="translate(100,66)">' + ants + '</g>');
  }

  function wolfArt(hue) {
    return svg(
      '<g transform="translate(100,86)">' +
      '<ellipse cx="20" cy="8" rx="58" ry="32" fill="' + hue + '"/>' +
      '<path d="M-28,-20 L-66,-30 L-92,-6 L-66,2 L-88,16 L-56,20 L-62,36 L-30,26 Z" fill="' + hue + '"/>' +
      '<path d="M-56,-28 L-52,-56 L-36,-32 Z" fill="' + hue + '"/>' +
      '<path d="M-34,-32 L-24,-56 L-14,-30 Z" fill="' + hue + '"/>' +
      '<circle cx="-58" cy="-14" r="5" fill="#ffd94d"/>' +
      '<path d="M-88,14 L-66,16 L-80,26 Z" fill="#e8e4da"/>' +
      '<ellipse cx="-90" cy="-4" rx="7" ry="5" fill="#2e2e2e"/>' +
      '<path d="M-22,34 L-28,60 M38,36 L44,60" stroke="' + hue + '" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M74,-4 Q98,-24 94,-52" stroke="' + hue + '" stroke-width="13" fill="none" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function mantisArt(hue) {
    return svg(
      '<g transform="translate(100,86)">' +
      '<path d="M30,44 L-6,-30 L22,-38 L52,30 Z" fill="' + hue + '"/>' +
      '<path d="M-6,-30 L-34,-58 L-12,-66 L14,-44 Z" fill="' + hue + '"/>' +
      '<circle cx="-24" cy="-56" r="7" fill="#2e4a24"/>' +
      '<circle cx="-4" cy="-62" r="7" fill="#2e4a24"/>' +
      '<path d="M-18,-34 L-58,-6 L-44,22 L-66,34" stroke="' + hue + '" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M6,-16 L-30,14 L-16,40" stroke="' + hue + '" stroke-width="10" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M44,36 L72,58 M24,44 L30,66" stroke="' + hue + '" stroke-width="8" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function spiderArt(hue) {
    let legs = '';
    for (let i = 0; i < 4; i++) {
      const y = -18 + i * 14;
      legs += '<path d="M-24,' + y + ' L-72,' + (y - 26) + ' L-88,' + (y + 22) + '" stroke="' + hue + '" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
      legs += '<path d="M24,' + y + ' L72,' + (y - 26) + ' L88,' + (y + 22) + '" stroke="' + hue + '" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    return svg(
      '<g transform="translate(100,82)">' + legs +
      '<ellipse cx="0" cy="16" rx="34" ry="40" fill="' + hue + '"/>' +
      '<circle cx="0" cy="-26" r="20" fill="' + hue + '"/>' +
      '<circle cx="-8" cy="-30" r="4.5" fill="#ff5a4d"/><circle cx="8" cy="-30" r="4.5" fill="#ff5a4d"/>' +
      '<circle cx="-16" cy="-22" r="3" fill="#ff5a4d"/><circle cx="16" cy="-22" r="3" fill="#ff5a4d"/>' +
      '<path d="M-10,-12 L-6,2 L-2,-12 M2,-12 L6,2 L10,-12" fill="#e8e4da"/>' +
      '<circle cx="0" cy="20" r="12" fill="#c63a2e" opacity="0.85"/>' +
      '</g>'
    );
  }

  function miteArt(hue) {
    let legs = '';
    for (let i = 0; i < 4; i++) {
      const y = -14 + i * 12;
      legs += '<path d="M-26,' + y + ' L-58,' + (y + 16) + '" stroke="#4a7a94" stroke-width="7" stroke-linecap="round"/>';
      legs += '<path d="M26,' + y + ' L58,' + (y + 16) + '" stroke="#4a7a94" stroke-width="7" stroke-linecap="round"/>';
    }
    return svg(
      '<g transform="translate(100,84)">' + legs +
      '<ellipse cx="0" cy="0" rx="40" ry="38" fill="' + hue + '"/>' +
      '<path d="M-40,-8 Q0,6 40,-8 M-38,12 Q0,24 38,12" stroke="#4a7a94" stroke-width="5" fill="none"/>' +
      '<circle cx="-14" cy="-16" r="5" fill="#1e3a4a"/><circle cx="14" cy="-16" r="5" fill="#1e3a4a"/>' +
      '<path d="M0,-52 L0,-30 M-14,-44 L14,-44" stroke="#dff2fb" stroke-width="5" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function birdArt(hue) {
    return svg(
      '<g transform="translate(100,84)">' +
      '<path d="M-6,10 Q-70,-34 -92,-8 Q-52,4 -34,30 Z" fill="' + hue + '"/>' +
      '<ellipse cx="14" cy="10" rx="48" ry="34" fill="' + hue + '" transform="rotate(-12 14 10)"/>' +
      '<circle cx="-38" cy="-22" r="22" fill="' + hue + '"/>' +
      '<path d="M-56,-26 L-96,-14 L-54,-6 Z" fill="#e8a33d"/>' +
      '<circle cx="-44" cy="-28" r="5" fill="#ffd94d"/>' +
      '<path d="M52,26 L92,52 L44,48 Z" fill="' + hue + '"/>' +
      '<path d="M0,42 L-4,64 M24,40 L28,62" stroke="#e8a33d" stroke-width="6" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function mothArt(hue) {
    return svg(
      '<g transform="translate(100,84)">' +
      '<ellipse cx="-46" cy="-16" rx="44" ry="26" fill="' + hue + '" transform="rotate(-28 -46 -16)"/>' +
      '<ellipse cx="46" cy="-16" rx="44" ry="26" fill="' + hue + '" transform="rotate(28 46 -16)"/>' +
      '<ellipse cx="-38" cy="26" rx="34" ry="20" fill="' + hue + '" opacity="0.8" transform="rotate(24 -38 26)"/>' +
      '<ellipse cx="38" cy="26" rx="34" ry="20" fill="' + hue + '" opacity="0.8" transform="rotate(-24 38 26)"/>' +
      '<circle cx="-52" cy="-22" r="9" fill="#5d4a2a"/><circle cx="52" cy="-22" r="9" fill="#5d4a2a"/>' +
      '<ellipse cx="0" cy="4" rx="15" ry="40" fill="#6b5836"/>' +
      '<circle cx="0" cy="-38" r="13" fill="#6b5836"/>' +
      '<path d="M-6,-48 Q-26,-70 -42,-70 M6,-48 Q26,-70 42,-70" stroke="#6b5836" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function badgerArt(hue) {
    return svg(
      '<g transform="translate(100,88)">' +
      '<ellipse cx="24" cy="2" rx="64" ry="40" fill="' + hue + '"/>' +
      '<path d="M-38,-34 Q30,-52 84,-18 Q40,-30 -30,-14 Z" fill="#e8e4da"/>' +
      '<path d="M-34,-24 Q-80,-20 -88,8 Q-84,36 -42,38 L-26,8 Z" fill="#e8e4da"/>' +
      '<path d="M-74,-16 Q-58,8 -68,32 L-50,34 Q-42,8 -54,-18 Z" fill="#2e2e2e"/>' +
      '<circle cx="-60" cy="-2" r="5.5" fill="#1a1a1a"/>' +
      '<ellipse cx="-86" cy="14" rx="9" ry="7" fill="#1a1a1a"/>' +
      '<path d="M-78,26 L-64,30 L-76,36 Z" fill="#ffffff"/>' +
      '<path d="M-32,36 L-42,62 M50,38 L60,62" stroke="' + hue + '" stroke-width="15" stroke-linecap="round"/>' +
      '<path d="M-52,60 L-64,70 M-40,63 L-48,74 M60,62 L54,74 M70,60 L68,72" stroke="#e8e4da" stroke-width="5.5" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function frostArt(hue) {
    let shards = '';
    const peaks = [[-70, 44, 30], [-38, 44, 58], [0, 44, 78], [38, 44, 58], [70, 44, 34]];
    for (const p of peaks) {
      shards += '<path d="M' + (p[0] - 24) + ',' + p[1] + ' L' + p[0] + ',' + (p[1] - p[2]) + ' L' + (p[0] + 24) + ',' + p[1] + ' Z" fill="' + hue + '" opacity="0.9"/>';
    }
    return svg(
      '<g transform="translate(100,86)">' + shards +
      '<circle cx="-16" cy="-6" r="6" fill="#1e4a66"/><circle cx="16" cy="-6" r="6" fill="#1e4a66"/>' +
      '<path d="M-18,16 L18,16" stroke="#1e4a66" stroke-width="6" stroke-linecap="round"/>' +
      '<path d="M0,-78 L0,-44 M-16,-62 L16,-62 M-12,-74 L12,-50 M12,-74 L-12,-50" stroke="#dff2fb" stroke-width="5" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  const ENEMY_ART = {
    'hornet': function (hue) { return hornetArt(hue, false); },
    'hornet-queen': function (hue) { return hornetArt(hue, true); },
    'wasp': waspArt, 'fly': flyArt, 'ants': antsArt, 'wolf': wolfArt,
    'mantis': mantisArt, 'spider': spiderArt, 'mite': miteArt,
    'bird': birdArt, 'moth': mothArt, 'badger': badgerArt, 'frost': frostArt
  };

  function enemyArt(art, hue) {
    const fn = ENEMY_ART[art] || hornetArt;
    return fn(hue);
  }

  // Card-face art: the bee, tinted by family, over a honeycomb wash.
  function cardArt(card, family) {
    return '<div class="card-art" style="background:' + family.soft + '">' +
      beeArt(family.color, card.family === 'sting') + '</div>';
  }

  // A strip of honeycomb cells for headers and the title screen.
  function combStrip(cols, rows, size, fill, stroke) {
    let cells = '';
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cx = c * size * 1.52 + (r % 2 ? size * 0.76 : 0) + size;
        const cy = r * size * 1.32 + size;
        let pts = '';
        for (let i = 0; i < 6; i++) {
          const a = Math.PI / 3 * i;
          pts += (cx + size * 0.92 * Math.cos(a)).toFixed(1) + ',' + (cy + size * 0.92 * Math.sin(a)).toFixed(1) + ' ';
        }
        cells += '<polygon points="' + pts + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="2"/>';
      }
    }
    const w = cols * size * 1.52 + size * 2;
    const h = rows * size * 1.32 + size * 2;
    return '<svg viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + cells + '</svg>';
  }

  root.HF = root.HF || {};
  root.HF.beeArt = beeArt;
  root.HF.enemyArt = enemyArt;
  root.HF.cardArt = cardArt;
  root.HF.combStrip = combStrip;
})(typeof window !== 'undefined' ? window : globalThis);
