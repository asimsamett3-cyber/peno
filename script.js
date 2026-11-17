/* =========================================================================
   A PEONY JUST FOR YOU 🌸
   A handcrafted blooming peony — vanilla JS, no dependencies.
   ========================================================================= */

/* =========================================================================
   1. CONFIG — EDIT EVERYTHING HERE 💌
   The message, the button texts, the flower colours and the bloom timing
   all live in this one object. Change it and the whole gift changes.
   ========================================================================= */
export const CONFIG = {
  // ---- Words -------------------------------------------------------------
  title: 'Sana Özel 🌸',                       // browser tab title
  eyebrow: 'SANA ÖZEL',                        // small ornament label on the first screen
  introText: 'Senin için küçük bir sürprizim var...',
  bloomButtonText: 'Çiçeği aç 🌸',
  messageLines: [
    'Senin kadar güzel olmasa da bu şakayık senin için,',
    'Eğer bana evet dersen, baştan aşağı mutluluk olurum.',
    'Bırakırım şairliği, şairlik zaten mutsuz adam işi.',
    'Senden âlâ şiir mi var? Senin yüzünden âlâ?'
  ],
  signature: 'İyi ki varsın.',
  replayButtonText: 'Tekrar izle',
  musicOffLabel: 'Müziği aç',                  // shown while music is off
  musicOnLabel: 'Müziği kapat',                // shown while music is on
  flowerAltText: 'Yavaşça açılan pembe bir şakayık çiçeği',

  // ---- Flower colours ------------------------------------------------------
  // Each ring is [base, middle, tip] — from the deep heart of the petal to its
  // light-kissed edge. Rings go from the outer petals to the inner ones.
  palette: {
    rings: [
      ['#8f2d55', '#c65c86', '#f0b3c8'],
      ['#9a3560', '#d06892', '#f4bfd2'],
      ['#a53e6a', '#d9759e', '#f7cbd9'],
      ['#b04874', '#e283a9', '#fad7e2'],
      ['#ba527e', '#ea91b4', '#fce2ea']
    ],
    petaloid: ['#cf6f9a', '#f2b9cd', '#ffefe4'], // ruffled inner petals
    petaloidEdge: '#ffd98f',                     // golden fleck on inner petals
    vein: '#7c2848',                             // delicate petal veins
    stamen: { filament: '#e2ae47', anther: '#ffd267', glow: '#ffdf8f' },
    sepal: ['#2b4f2f', '#48763a', '#6b9a4b'],
    leaf: ['#1e4027', '#386733', '#5a8c41'],
    leafVein: '#8fb964',
    stem: ['#22432a', '#4a783b'],
    bud: ['#9c3763', '#d2709a', '#f2bcd0']
  },

  // ---- Flower shape --------------------------------------------------------
  seed: 14,          // change for a slightly different, one-of-a-kind flower
  ringCounts: [9, 8, 7, 6, 5], // petals per layer, outer → inner

  // ---- Bloom timing (seconds) ----------------------------------------------
  timing: {
    firstPetalDelay: 0.35,
    layerGap: 0.62,      // pause between petal layers unfolding
    petalGap: 0.11,      // pause between petals inside one layer
    petalDuration: 2.75, // how long a single petal takes to unfold
    centerDelay: 3.55,   // when the golden heart appears
    messageAt: 5.45,     // when the romantic message fades in
    heartsAt: 3.6,       // when floating hearts begin
    burstsAt: [2.0, 4.4] // sparkle bursts during the bloom
  },

  // ---- Atmosphere ------------------------------------------------------------
  music: true,        // show the optional music-box toggle (never autoplays)
  particles: true,    // ambient glowing dust + sparkle bursts
  hearts: true        // floating hearts after the bloom
};

/* =========================================================================
   2. Small utilities
   ========================================================================= */
const TAU = Math.PI * 2;
const fmt = (n) => Math.round(n * 10) / 10;

/** Deterministic PRNG so the flower is identical on every visit. */
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hexToRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}
function mix(hexA, hexB, t) {
  const a = hexToRgb(hexA), b = hexToRgb(hexB);
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * t));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}
const lighten = (hex, t) => mix(hex, '#ffffff', t);

/* =========================================================================
   3. THE PEONY — an original SVG illustration, grown petal by petal.
   Local petal coordinates: base at (0,0), tip reaching up towards (0,-L).
   Every petal is wrapped in a static placement <g> and an animated <g>
   whose CSS transform pivots around the flower's heart (local 0,0).
   ========================================================================= */
const CX = 450, CY = 430; // flower heart inside the 900×1100 viewBox

/** A broad, ruffled peony petal with a softly scalloped tip. */
function petalPath(rng, L, W, o = {}) {
  const j = (a) => (rng() - 0.5) * 2 * a;
  const ruffle = o.ruffle ?? 0.8;
  const cup = o.cup ?? 1;
  const notch = o.notch ?? 0;
  const bend = o.bend ?? j(W * 0.12);
  const bx = (t) => bend * t * t;
  const shoulderX = W * (0.5 + j(0.05));
  const shoulderY = -L * (0.86 + j(0.03));
  const arcH = L * 0.15 * cup;
  const N = o.scallops ?? 4 + Math.floor(rng() * 3);

  let d = `M 0 0`;
  d += ` C ${fmt(-W * 0.16 + j(2))} ${fmt(-L * 0.05)}, ${fmt(-W * 0.5 + j(3))} ${fmt(-L * 0.16)}, ${fmt(-W * 0.6 + j(3))} ${fmt(-L * 0.4)}`;
  d += ` C ${fmt(-W * 0.68 + j(3))} ${fmt(-L * 0.6)}, ${fmt(-W * 0.64 + j(3))} ${fmt(-L * 0.74)}, ${fmt(-shoulderX + bx(0.86))} ${fmt(shoulderY)}`;

  // scalloped tip — irregular soft waves, sometimes a little notch
  const pts = [];
  for (let k = 0; k <= N; k++) {
    const a = Math.PI * (1 - k / N);
    const px = Math.cos(a) * shoulderX + bx(0.9 + 0.1 * Math.sin(a));
    let py = shoulderY - Math.sin(a) * arcH * (1 + j(0.2));
    if (notch && k === Math.round(N / 2)) py += L * 0.055 * notch;
    pts.push([px, py]);
  }
  for (let k = 1; k <= N; k++) {
    const [x0, y0] = pts[k - 1], [x1, y1] = pts[k];
    const depth = (L * 0.03 + rng() * L * 0.05) * ruffle * (k % 2 ? 1 : 0.55);
    d += ` Q ${fmt((x0 + x1) / 2 * 1.1 + j(2))} ${fmt((y0 + y1) / 2 - depth)}, ${fmt(x1)} ${fmt(y1)}`;
  }

  d += ` C ${fmt(W * 0.64 + j(3))} ${fmt(-L * 0.74)}, ${fmt(W * 0.68 + j(3))} ${fmt(-L * 0.6)}, ${fmt(W * 0.6 + j(3))} ${fmt(-L * 0.4)}`;
  d += ` C ${fmt(W * 0.5 + j(3))} ${fmt(-L * 0.16)}, ${fmt(W * 0.16 + j(2))} ${fmt(-L * 0.05)}, 0 0 Z`;
  return d;
}

/** Fine veins fanning out from the petal base. */
function veinPaths(rng, L, W) {
  const j = (a) => (rng() - 0.5) * 2 * a;
  const b = j(W * 0.1);
  return [
    `M 0 ${fmt(-L * 0.07)} Q ${fmt(b * 0.5)} ${fmt(-L * 0.42)}, ${fmt(b)} ${fmt(-L * 0.7)}`,
    `M 0 ${fmt(-L * 0.06)} C ${fmt(-W * 0.14)} ${fmt(-L * 0.24)}, ${fmt(-W * 0.22)} ${fmt(-L * 0.4)}, ${fmt(-W * 0.26 + b * 0.6 + j(3))} ${fmt(-L * 0.56)}`,
    `M 0 ${fmt(-L * 0.06)} C ${fmt(W * 0.14)} ${fmt(-L * 0.24)}, ${fmt(W * 0.22)} ${fmt(-L * 0.4)}, ${fmt(W * 0.26 + b * 0.6 + j(3))} ${fmt(-L * 0.56)}`
  ];
}

/** A pointed, gently waved leaflet. */
function leafletPath(rng, L, W) {
  const j = (a) => (rng() - 0.5) * 2 * a;
  return `M 0 0` +
    ` C ${fmt(-W * 0.52 + j(2))} ${fmt(-L * 0.2)}, ${fmt(-W * 0.55 + j(2))} ${fmt(-L * 0.45)}, ${fmt(-W * 0.3 + j(2))} ${fmt(-L * 0.68)}` +
    ` Q ${fmt(-W * 0.16)} ${fmt(-L * 0.86)}, 0 ${fmt(-L)}` +
    ` Q ${fmt(W * 0.16)} ${fmt(-L * 0.86)}, ${fmt(W * 0.3 + j(2))} ${fmt(-L * 0.68)}` +
    ` C ${fmt(W * 0.55 + j(2))} ${fmt(-L * 0.45)}, ${fmt(W * 0.52 + j(2))} ${fmt(-L * 0.2)}, 0 0 Z`;
}

/**
 * Build the whole SVG as a string.
 * bakeState: 'open' | 'bud' | null — when set, transforms are baked in as SVG
 * attributes (used for static previews); in the browser they are CSS variables.
 */
export function buildFlowerSVG(cfg = CONFIG, bakeState = null) {
  const rng = mulberry32(cfg.seed);
  const P = cfg.palette;
  const T = cfg.timing;
  const j = (a) => (rng() - 0.5) * 2 * a;

  const tf = (ty, rot, sx, sy) => `translate(0px, ${fmt(ty)}px) rotate(${fmt(rot)}deg) scale(${fmt(sx)}, ${fmt(sy)})`;
  const wrap = (cls, vars, inner, baked, bakedOpacity) => {
    if (bakeState) {
      // SVG attribute transforms are unit-less
      const attr = String(baked).replace(/px|deg/g, '');
      const op = bakedOpacity === undefined ? '' : ` opacity="${bakedOpacity}"`;
      return `<g class="${cls}" transform="${attr}"${op}>${inner}</g>`;
    }
    return `<g class="${cls}" style="${vars}">${inner}</g>`;
  };

  /* ---- defs: gradients -------------------------------------------------- */
  let defs = '';
  P.rings.forEach((ring, i) => {
    const [base, mid, tip] = ring;
    defs += `<linearGradient id="pg${i}" x1="0" y1="1" x2="0" y2="0">` +
      `<stop offset="0" stop-color="${base}"/>` +
      `<stop offset="0.42" stop-color="${mid}"/>` +
      `<stop offset="0.8" stop-color="${tip}"/>` +
      `<stop offset="1" stop-color="${lighten(tip, 0.35)}"/>` +
      `</linearGradient>`;
  });
  const po = P.petaloid;
  defs += `<linearGradient id="pgPo" x1="0" y1="1" x2="0" y2="0">` +
    `<stop offset="0" stop-color="${po[0]}"/><stop offset="0.5" stop-color="${po[1]}"/><stop offset="1" stop-color="${po[2]}"/>` +
    `</linearGradient>`;
  defs += `<radialGradient id="sheen" cx="0.5" cy="0.18" r="0.7">` +
    `<stop offset="0" stop-color="#ffffff" stop-opacity="0.34"/>` +
    `<stop offset="0.5" stop-color="#ffffff" stop-opacity="0.09"/>` +
    `<stop offset="0.78" stop-color="#ffffff" stop-opacity="0"/>` +
    `</radialGradient>`;
  defs += `<linearGradient id="sepalG" x1="0" y1="1" x2="0" y2="0">` +
    `<stop offset="0" stop-color="${P.sepal[0]}"/><stop offset="0.6" stop-color="${P.sepal[1]}"/><stop offset="1" stop-color="${P.sepal[2]}"/>` +
    `</linearGradient>`;
  defs += `<linearGradient id="leafG" x1="0" y1="1" x2="0" y2="0">` +
    `<stop offset="0" stop-color="${P.leaf[0]}"/><stop offset="0.55" stop-color="${P.leaf[1]}"/><stop offset="1" stop-color="${P.leaf[2]}"/>` +
    `</linearGradient>`;
  defs += `<linearGradient id="stemG" x1="0" y1="1" x2="0" y2="0">` +
    `<stop offset="0" stop-color="${P.stem[0]}"/><stop offset="1" stop-color="${P.stem[1]}"/>` +
    `</linearGradient>`;
  defs += `<linearGradient id="budG" x1="0" y1="1" x2="0" y2="0">` +
    `<stop offset="0" stop-color="${P.bud[0]}"/><stop offset="0.55" stop-color="${P.bud[1]}"/><stop offset="1" stop-color="${P.bud[2]}"/>` +
    `</linearGradient>`;
  defs += `<radialGradient id="antherG" cx="0.35" cy="0.3" r="1">` +
    `<stop offset="0" stop-color="${lighten(P.stamen.anther, 0.4)}"/><stop offset="1" stop-color="${mix(P.stamen.anther, '#a86a1c', 0.45)}"/>` +
    `</radialGradient>`;
  defs += `<radialGradient id="carpelG" cx="0.4" cy="0.35" r="1">` +
    `<stop offset="0" stop-color="#f4ecc8"/><stop offset="1" stop-color="#b9c489"/>` +
    `</radialGradient>`;
  defs += `<radialGradient id="heartShade"><stop offset="0" stop-color="#4a0f28" stop-opacity="0.75"/><stop offset="1" stop-color="#4a0f28" stop-opacity="0"/></radialGradient>`;
  defs += `<radialGradient id="haloG"><stop offset="0" stop-color="#ff9dc4" stop-opacity="0.22"/><stop offset="0.55" stop-color="#ff9dc4" stop-opacity="0.08"/><stop offset="1" stop-color="#ff9dc4" stop-opacity="0"/></radialGradient>`;
  defs += `<radialGradient id="groundG"><stop offset="0" stop-color="#0a0207" stop-opacity="0.55"/><stop offset="1" stop-color="#0a0207" stop-opacity="0"/></radialGradient>`;
  defs += `<radialGradient id="dewG" cx="0.35" cy="0.25" r="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.95"/><stop offset="0.5" stop-color="#ffd9e6" stop-opacity="0.45"/><stop offset="1" stop-color="#ffd9e6" stop-opacity="0.08"/></radialGradient>`;

  /* ---- stem, leaves, ground ---------------------------------------------- */
  const stem = `<path d="M 445 428 C 441 560 453 700 443 830 C 437 922 449 1002 445 1074 L 453 1074 C 457 1002 445 922 451 830 C 461 700 449 560 453 428 Z" fill="url(#stemG)"/>` +
    `<path d="M 447 440 C 443 560 455 700 445 830 C 439 922 451 1002 447 1068" fill="none" stroke="${P.leafVein}" stroke-opacity="0.3" stroke-width="1.6"/>`;

  const makeLeaf = (x, y, rot, scale, dur, delay, withDew) => {
    const petiole = `<path d="M 0 0 Q 6 -28 0 -54" fill="none" stroke="url(#stemG)" stroke-width="3.6" stroke-linecap="round"/>`;
    let leaflets = '';
    [-34, 0, 34].forEach((a, i) => {
      const L = 92 - Math.abs(a) * 0.35 + j(6), W = 33 + j(3);
      const d = leafletPath(rng, L, W);
      const vein = `<path d="M 0 -6 L 0 ${fmt(-L * 0.88)}" stroke="${P.leafVein}" stroke-opacity="0.45" stroke-width="1.3" fill="none"/>` +
        `<path d="M 0 ${fmt(-L * 0.3)} Q ${fmt(-W * 0.22)} ${fmt(-L * 0.45)} ${fmt(-W * 0.3)} ${fmt(-L * 0.58)} M 0 ${fmt(-L * 0.42)} Q ${fmt(W * 0.22)} ${fmt(-L * 0.57)} ${fmt(W * 0.3)} ${fmt(-L * 0.7)}" stroke="${P.leafVein}" stroke-opacity="0.3" stroke-width="1" fill="none"/>`;
      leaflets += `<g transform="translate(0 -52) rotate(${a + j(4)})">` +
        `<path d="${d}" fill="url(#leafG)" stroke="${lighten(P.leaf[2], 0.2)}" stroke-opacity="0.25" stroke-width="0.8"/>` +
        `<path d="${d}" fill="url(#sheen)" opacity="0.22"/>${vein}</g>`;
    });
    const dew = withDew
      ? `<g class="dew" transform="translate(14 -118)"><ellipse rx="4.2" ry="5.4" fill="url(#dewG)"/><circle cx="-1.3" cy="-2" r="1.1" fill="#ffffff" opacity="0.9"/></g>`
      : '';
    const inner = `${petiole}${leaflets}${dew}`;
    const sway = bakeState
      ? `<g>${inner}</g>`
      : `<g class="leaf-sway" style="--sway-dur:${dur}s;--sway-delay:${delay}s">${inner}</g>`;
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">${sway}</g>`;
  };

  const leaves =
    makeLeaf(447, 792, -52, 1.02, 7.5, 0.4, false) +
    makeLeaf(451, 902, 48, 1.14, 8.6, 1.2, true) +
    makeLeaf(448, 676, -27, 0.62, 6.8, 2.1, false);

  const ground = `<ellipse cx="450" cy="1078" rx="140" ry="17" fill="url(#groundG)"/>`;

  /* ---- flower head --------------------------------------------------------- */
  const halo = wrap('halo',
    `--d:1s;--dur:3s;--cd:0s;--c:scale(0.5);--o:scale(1);--co:0;--oo:1`,
    `<circle r="235" fill="url(#haloG)"/>`,
    bakeState === 'open' ? 'scale(1)' : 'scale(0.5)', bakeState === 'open' ? 1 : 0);

  // sepals — pointed green cradle that folds down as the flower opens
  const sepalAngles = [-30, -15, 0, 15, 30];
  const sepalOpenTargets = [-168, -138, 180, 138, 168];
  let sepals = '';
  sepalAngles.forEach((a, i) => {
    const d = leafletPath(rng, 106 + j(6), 30);
    const closed = tf(2, a * 0.25, 0.94, 1);
    const open = tf(5, sepalOpenTargets[i] - a, 0.82, 0.8);
    const inner = `<path d="${d}" fill="url(#sepalG)" stroke="${lighten(P.sepal[2], 0.15)}" stroke-opacity="0.3" stroke-width="0.9"/>` +
      `<path d="M 0 -8 L 0 -92" stroke="${P.leafVein}" stroke-opacity="0.4" stroke-width="1.2"/>`;
    sepals += `<g transform="rotate(${a})">` +
      wrap('sepal', `--d:${fmt(0.05 + i * 0.06)}s;--dur:2.4s;--cd:${fmt(0.3 + i * 0.04)}s;--c:${closed};--o:${open}`, inner,
        bakeState === 'open' ? open : closed) + `</g>`;
  });

  // petal rings, outer → inner
  const ringGeom = [
    { L: 288, W: 150, sx: 1.06, sy: 0.93, ty: -16, off: 0,  ruffle: 0.8,  cup: 0.78, notch: 0.85, shade: 0.2,  sheen: 0.3 },
    { L: 246, W: 132, sx: 1.01, sy: 0.97, ty: -11, off: 21, ruffle: 0.9,  cup: 0.9,  notch: 0.5,  shade: 0.24, sheen: 0.32 },
    { L: 201, W: 113, sx: 0.98, sy: 1.0,  ty: -7,  off: 9,  ruffle: 1.0,  cup: 1.0,  notch: 0.3,  shade: 0.26, sheen: 0.34 },
    { L: 153, W: 93,  sx: 0.95, sy: 1.03, ty: -4,  off: 31, ruffle: 1.1,  cup: 1.08, notch: 0.15, shade: 0.28, sheen: 0.36 },
    { L: 109, W: 73,  sx: 0.92, sy: 1.05, ty: -2,  off: 14, ruffle: 1.2,  cup: 1.15, notch: 0,    shade: 0.3,  sheen: 0.38 }
  ];
  let rings = '';
  ringGeom.forEach((g, r) => {
    const n = cfg.ringCounts[r] ?? 8;
    const edge = lighten(P.rings[r][2], 0.45);
    for (let i = 0; i < n; i++) {
      const angle = i * (360 / n) + g.off + j(5);
      const L = g.L * (1 + j(0.05)), W = g.W * (1 + j(0.06));
      const d = petalPath(rng, L, W, { ruffle: g.ruffle, cup: g.cup, notch: g.notch });
      const closed = tf(5, j(7), 0.1 + rng() * 0.05, 0.2 + rng() * 0.05);
      const open = tf(g.ty, j(6.5), g.sx * (1 + j(0.03)), g.sy * (1 + j(0.025)));
      const delay = T.firstPetalDelay + r * T.layerGap + i * T.petalGap + rng() * 0.07;
      const dur = T.petalDuration + rng() * 0.5;
      const closeDelay = (ringGeom.length - 1 - r) * 0.05 + i * 0.02;
      const veins = veinPaths(rng, L, W)
        .map((vd) => `<path d="${vd}" fill="none" stroke="${P.vein}" stroke-opacity="0.11" stroke-width="1.1"/>`).join('');
      const inner =
        `<path class="p-shade" d="${d}" transform="translate(0 11) scale(1.04)" fill="#2e081c" opacity="${g.shade}"/>` +
        `<path d="${d}" fill="url(#pg${r})" stroke="${edge}" stroke-opacity="0.4" stroke-width="1.1"/>` +
        `<path d="${d}" fill="url(#sheen)" opacity="${g.sheen}"/>` + veins;
      rings += `<g transform="rotate(${fmt(angle)})">` +
        wrap('petal', `--d:${fmt(delay)}s;--dur:${fmt(dur)}s;--cd:${fmt(closeDelay)}s;--c:${closed};--o:${open}`, inner,
          bakeState === 'open' ? open : closed, bakeState === 'open' ? 1 : 0) + `</g>`;
    }
  });

  // the golden heart: stamens, carpel and ruffled petaloids
  let stamens = '';
  for (let i = 0; i < 20; i++) {
    const a = i * 18 + j(8);
    const len = 42 + rng() * 22;
    const lean = j(10);
    stamens += `<g transform="rotate(${fmt(a)})">` +
      `<path d="M 0 -4 Q ${fmt(lean * 0.4)} ${fmt(-len * 0.6)} ${fmt(lean)} ${fmt(-len)}" fill="none" stroke="${P.stamen.filament}" stroke-width="1.8" stroke-linecap="round" opacity="0.92"/>` +
      `<circle cx="${fmt(lean)}" cy="${fmt(-len)}" r="7" fill="${P.stamen.glow}" opacity="0.25"/>` +
      `<ellipse cx="${fmt(lean)}" cy="${fmt(-len)}" rx="3" ry="4.6" fill="url(#antherG)" transform="rotate(${fmt(lean * 1.6)} ${fmt(lean)} ${fmt(-len)})"/>` +
      `</g>`;
  }
  let petaloids = '';
  for (let i = 0; i < 6; i++) {
    const a = i * 60 + 30 + j(12);
    const d = petalPath(rng, 50 + j(7), 40 + j(5), { ruffle: 1.6, cup: 1.1, notch: 0.8, scallops: 5 });
    const closed = tf(2, j(8), 0.3, 0.35);
    const open = tf(0, j(7), 0.95 + rng() * 0.1, 1);
    const inner = `<path d="${d}" fill="url(#pgPo)" stroke="${P.petaloidEdge}" stroke-opacity="0.6" stroke-width="1"/>` +
      `<path d="${d}" fill="url(#sheen)" opacity="0.4"/>`;
    petaloids += `<g transform="rotate(${fmt(a)})">` +
      wrap('petal petaloid', `--d:${fmt(T.centerDelay + 0.25 + i * 0.09)}s;--dur:1.9s;--cd:0s;--c:${closed};--o:${open}`, inner,
        bakeState === 'open' ? open : closed, bakeState === 'open' ? 1 : 0) + `</g>`;
  }
  const carpel = `<circle r="7.5" fill="url(#carpelG)"/>` +
    `<circle cx="-4" cy="-3" r="2" fill="#e9eec2" opacity="0.9"/><circle cx="4" cy="-2" r="1.8" fill="#e9eec2" opacity="0.8"/><circle cx="0" cy="4" r="1.9" fill="#dfe6b4" opacity="0.85"/>`;
  const pollen = `<circle cx="18" cy="-24" r="1.4" fill="${P.stamen.glow}" opacity="0.6"/><circle cx="-22" cy="-14" r="1.2" fill="${P.stamen.glow}" opacity="0.5"/><circle cx="8" cy="20" r="1.3" fill="${P.stamen.glow}" opacity="0.5"/>`;
  const heartInner = `<circle r="34" fill="url(#heartShade)"/>${stamens}${petaloids}${carpel}${pollen}`;
  const heart = wrap('flower-heart',
    `--d:${T.centerDelay}s;--dur:1.7s;--cd:0s;--c:scale(0.15);--o:scale(1);--co:0;--oo:1`,
    heartInner, bakeState === 'open' ? 'scale(1)' : 'scale(0.15)', bakeState === 'open' ? 1 : 0);

  // the closed bud core — sits on top, then melts away as petals unfold
  let budInner = '';
  [-16, 12, 0].forEach((a, i) => {
    const d = petalPath(rng, 80 - i * 6, 52 - i * 4, { ruffle: 0.25, cup: 1.15, scallops: 3 });
    budInner += `<g transform="rotate(${a})"><path d="${d}" fill="url(#budG)" stroke="${lighten(P.bud[2], 0.3)}" stroke-opacity="0.35" stroke-width="1"/></g>`;
  });
  budInner += `<path d="M -14 -18 Q -20 -44 -8 -66 M 12 -16 Q 20 -42 10 -64" fill="none" stroke="${P.bud[0]}" stroke-opacity="0.45" stroke-width="1.4"/>` +
    `<ellipse cx="-8" cy="-52" rx="14" ry="20" fill="url(#sheen)" opacity="0.55"/>`;
  const budCore = wrap('bud-core',
    `--d:0.12s;--dur:1.25s;--cd:0.5s;--c:scale(1);--o:scale(0.2);--co:1;--oo:0`,
    budInner, bakeState === 'open' ? 'scale(0.2)' : 'scale(1)', bakeState === 'open' ? 0 : 1);

  const head = `<g transform="translate(${CX} ${CY})">${halo}${sepals}<g class="rings">${rings}</g>${heart}${budCore}</g>`;

  const plantInner = `${ground}${stem}${leaves}${head}`;
  const plant = bakeState
    ? `<g>${plantInner}</g>`
    : `<g class="plant-sway">${plantInner}</g>`;

  return `<svg class="peony-svg" viewBox="0 0 900 1100" role="img" aria-label="${cfg.flowerAltText}" xmlns="http://www.w3.org/2000/svg">` +
    `<defs>${defs}</defs>${plant}</svg>`;
}

/* =========================================================================
   4. Everything below runs only in the browser.
   ========================================================================= */
if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  const $ = (id) => document.getElementById(id);
  const body = document.body;
  const reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerMQ = window.matchMedia('(hover: hover) and (pointer: fine)');
  let reduced = reduceMQ.matches;

  /* ---- fill in the words -------------------------------------------------- */
  document.title = CONFIG.title;
  $('eyebrowText').textContent = CONFIG.eyebrow;
  $('introTitle').textContent = CONFIG.introText;
  $('bloomBtnText').textContent = CONFIG.bloomButtonText;
  $('replayText').textContent = CONFIG.replayButtonText;
  const linesBox = $('messageLines');
  CONFIG.messageLines.forEach((line, i) => {
    const p = document.createElement('p');
    p.className = 'message-line' + (i === CONFIG.messageLines.length - 1 ? ' message-line--last' : '');
    p.textContent = line;
    linesBox.appendChild(p);
  });
  $('signature').textContent = CONFIG.signature;

  /* ---- grow the flower ------------------------------------------------------ */
  const stageTilt = $('stageTilt');
  stageTilt.innerHTML = buildFlowerSVG(CONFIG);
  const svg = stageTilt.querySelector('svg');

  /* ---- atmosphere: particles, hearts, sparkles ------------------------------ */
  const fx = createFX($('fx'));

  /* ---- pointer light + gentle tilt ------------------------------------------- */
  const light = $('cursorLight');
  const pointer = { x: innerWidth / 2, y: innerHeight * 0.4, tx: innerWidth / 2, ty: innerHeight * 0.4, rx: 0, ry: 0, trx: 0, try_: 0 };
  if (finePointerMQ.matches && !reduced) {
    window.addEventListener('pointermove', (e) => {
      pointer.tx = e.clientX; pointer.ty = e.clientY;
      const nx = (e.clientX / innerWidth) * 2 - 1;
      const ny = (e.clientY / innerHeight) * 2 - 1;
      pointer.trx = -ny * 2.4; pointer.try_ = nx * 3.1;
      light.classList.add('is-on');
    }, { passive: true });
    document.addEventListener('pointerleave', () => light.classList.remove('is-on'));
  }

  /* ---- bloom sequence --------------------------------------------------------- */
  let state = 'bud';
  let timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  const clearTimers = () => { timers.forEach(clearTimeout); timers = []; };

  const setState = (s) => { state = s; body.dataset.state = s; };

  function flowerCenterScreen() {
    const r = svg.getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * (CY / 1100), w: r.width, h: r.height };
  }

  function bloom() {
    if (state !== 'bud') return;
    clearTimers();
    $('bloomBtn').disabled = true;
    $('replayBtn').disabled = true;
    setState('blooming');
    const T = CONFIG.timing;
    const k = reduced ? 0.12 : 1; // reduced motion: a quick, gentle fade instead

    if (!reduced && CONFIG.particles) {
      T.burstsAt.forEach((t) => later(() => {
        const c = flowerCenterScreen();
        fx.burst(c.x, c.y, 54, c.w * 0.3);
      }, t * 1000));
    }
    if (!reduced && CONFIG.hearts) later(() => fx.setBloomed(true), T.heartsAt * 1000);
    later(() => {
      setState('bloomed');
      body.classList.add('has-bloomed');
      $('replayBtn').disabled = false;
    }, T.messageAt * 1000 * k);
  }

  function replay() {
    if (state !== 'bloomed') return;
    clearTimers();
    $('replayBtn').disabled = true;
    fx.setBloomed(false);
    setState('closing');
    later(() => {
      setState('bud');
      void stageTilt.offsetWidth; // flush styles so transitions restart cleanly
      bloom();
    }, reduced ? 500 : 1250);
  }

  $('bloomBtn').addEventListener('click', bloom);
  $('replayBtn').addEventListener('click', replay);

  // a little delight: tap the bloomed flower for sparkles (touch friendly)
  $('stage').addEventListener('pointerdown', (e) => {
    if (state !== 'bloomed' || reduced) return;
    if (CONFIG.particles) fx.burst(e.clientX, e.clientY, 26, 60);
    if (CONFIG.hearts) fx.heart(e.clientX, e.clientY + 10);
    const el = stageTilt;
    el.classList.remove('pulse');
    void el.offsetWidth;
    el.classList.add('pulse');
  });

  /* ---- optional music box (never autoplays) ------------------------------------ */
  const musicBtn = $('musicToggle');
  if (CONFIG.music && (window.AudioContext || window.webkitAudioContext)) {
    const music = createMusicBox();
    const syncMusicUI = () => {
      const on = music.enabled;
      musicBtn.setAttribute('aria-pressed', String(on));
      const label = on ? CONFIG.musicOnLabel : CONFIG.musicOffLabel;
      musicBtn.setAttribute('aria-label', label);
      musicBtn.title = label;
      musicBtn.classList.toggle('is-on', on);
    };
    musicBtn.addEventListener('click', async () => {
      if (music.enabled) music.disable(); else await music.enable();
      syncMusicUI();
    });
    document.addEventListener('visibilitychange', () => music.pageHidden(document.hidden));
    syncMusicUI();
  } else {
    musicBtn.hidden = true;
  }

  /* ---- reduced motion, live ------------------------------------------------------ */
  const applyReduced = () => {
    reduced = reduceMQ.matches;
    body.classList.toggle('reduced', reduced);
    fx.setEnabled(!reduced && (CONFIG.particles || CONFIG.hearts));
  };
  applyReduced();
  if (reduceMQ.addEventListener) reduceMQ.addEventListener('change', applyReduced);

  /* ---- main animation loop (light + tilt + particles) ------------------------------ */
  let last = performance.now();
  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!document.hidden) {
      if (!reduced && finePointerMQ.matches) {
        pointer.x += (pointer.tx - pointer.x) * 0.085;
        pointer.y += (pointer.ty - pointer.y) * 0.085;
        light.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`;
        pointer.rx += (pointer.trx - pointer.rx) * 0.06;
        pointer.ry += (pointer.try_ - pointer.ry) * 0.06;
        stageTilt.style.transform = `rotateX(${pointer.rx.toFixed(3)}deg) rotateY(${pointer.ry.toFixed(3)}deg)`;
      }
      fx.tick(dt, now / 1000);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  setState('bud');

  /* =====================================================================
     FX — one tiny canvas for ambient dust, sparkle bursts and hearts.
     ===================================================================== */
  function createFX(canvas) {
    const ctx = canvas.getContext('2d');
    let W = 0, H = 0, DPR = 1, enabled = false;
    let dust = [], sparks = [], hearts = [];
    let bloomed = false, heartTimer = 0, nextHeart = 1.2;

    const sprite = (size, painter) => {
      const c = document.createElement('canvas');
      c.width = c.height = size;
      painter(c.getContext('2d'), size);
      return c;
    };
    const glowSprite = (color) => sprite(64, (g, s) => {
      const r = s / 2;
      const grad = g.createRadialGradient(r, r, 0, r, r, r);
      grad.addColorStop(0, '#fff8f0');
      grad.addColorStop(0.25, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = grad;
      g.fillRect(0, 0, s, s);
    });
    const heartSprite = (color) => sprite(72, (g, s) => {
      const k = s / 72;
      g.scale(k, k);
      g.shadowColor = color; g.shadowBlur = 14;
      g.fillStyle = color;
      g.beginPath();
      g.moveTo(36, 56);
      g.bezierCurveTo(12, 39, 7, 21, 20, 14);
      g.bezierCurveTo(29, 9.5, 36, 16, 36, 23);
      g.bezierCurveTo(36, 16, 43, 9.5, 52, 14);
      g.bezierCurveTo(65, 21, 60, 39, 36, 56);
      g.fill();
    });
    const glowGold = glowSprite('rgba(255,214,140,0.85)');
    const glowPink = glowSprite('rgba(255,158,196,0.85)');
    const glowIvory = glowSprite('rgba(255,240,238,0.8)');
    const heartPink = heartSprite('rgba(244,150,185,0.9)');
    const heartGold = heartSprite('rgba(255,205,150,0.85)');
    const dustSprites = [glowGold, glowPink, glowIvory];

    function resize() {
      DPR = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * DPR);
      canvas.height = Math.round(H * DPR);
      canvas.style.width = W + 'px';
      canvas.style.height = H + 'px';
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      seedDust();
    }
    function seedDust() {
      const target = Math.max(16, Math.min(44, Math.round((W * H) / 30000)));
      dust = Array.from({ length: target }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 4, vy: -3 - Math.random() * 6,
        s: 1.2 + Math.random() * 2.6,
        a: 0.08 + Math.random() * 0.3,
        ph: Math.random() * TAU, tw: 0.4 + Math.random() * 1.1,
        sp: dustSprites[(Math.random() * 3) | 0]
      }));
    }
    let resizeT;
    window.addEventListener('resize', () => { clearTimeout(resizeT); resizeT = setTimeout(resize, 150); }, { passive: true });
    resize();

    function burst(x, y, n = 40, spread = 90) {
      if (!enabled) return;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * TAU;
        const sp = 30 + Math.random() * 160;
        sparks.push({
          x: x + Math.cos(a) * spread * Math.random() * 0.4,
          y: y + Math.sin(a) * spread * Math.random() * 0.4,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 18,
          life: 0, max: 1.3 + Math.random() * 1.5,
          s: 1.6 + Math.random() * 3.4,
          sp: Math.random() < 0.5 ? glowGold : glowPink
        });
      }
      if (sparks.length > 260) sparks.splice(0, sparks.length - 260);
    }
    function heart(x, y) {
      if (!enabled || hearts.length > 14) return;
      hearts.push({
        x0: x ?? W * (0.18 + Math.random() * 0.64),
        y: y ?? H * (0.6 + Math.random() * 0.3),
        vy: 14 + Math.random() * 14,
        amp: 12 + Math.random() * 22, fr: 0.4 + Math.random() * 0.5,
        ph: Math.random() * TAU,
        s: 11 + Math.random() * 13,
        a: 0.1 + Math.random() * 0.17,
        life: 0, max: 9 + Math.random() * 6,
        sp: Math.random() < 0.72 ? heartPink : heartGold
      });
    }
    function tick(dt, t) {
      if (!enabled) { if (W) ctx.clearRect(0, 0, W, H); return; }
      ctx.clearRect(0, 0, W, H);

      // ambient dust
      ctx.globalCompositeOperation = 'lighter';
      for (const p of dust) {
        p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.y < -14) { p.y = H + 12; p.x = Math.random() * W; }
        if (p.x < -14) p.x = W + 12; else if (p.x > W + 14) p.x = -12;
        const tw = 0.55 + 0.45 * Math.sin(t * p.tw + p.ph);
        ctx.globalAlpha = p.a * tw;
        const s = p.s * 6;
        ctx.drawImage(p.sp, p.x - s / 2, p.y - s / 2, s, s);
      }

      // sparkle bursts
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += dt;
        if (p.life >= p.max) { sparks.splice(i, 1); continue; }
        const drag = Math.pow(0.86, dt * 60);
        p.vx *= drag; p.vy = p.vy * drag - 14 * dt;
        p.x += p.vx * dt; p.y += p.vy * dt;
        const k = p.life / p.max;
        ctx.globalAlpha = Math.min(1, p.life * 5) * (1 - k) * 0.9;
        const s = p.s * 6 * (1 - k * 0.4);
        ctx.drawImage(p.sp, p.x - s / 2, p.y - s / 2, s, s);
      }

      // floating hearts
      ctx.globalCompositeOperation = 'source-over';
      if (bloomed) {
        heartTimer += dt;
        if (heartTimer >= nextHeart) {
          heartTimer = 0; nextHeart = 1.5 + Math.random() * 1.6;
          const c = flowerCenterScreenSafe();
          heart(c.x + (Math.random() - 0.5) * c.w * 0.9, c.y + c.h * 0.18);
        }
      }
      for (let i = hearts.length - 1; i >= 0; i--) {
        const p = hearts[i];
        p.life += dt;
        if (p.life >= p.max || p.y < -30) { hearts.splice(i, 1); continue; }
        p.y -= p.vy * dt;
        const x = p.x0 + Math.sin(p.life * p.fr + p.ph) * p.amp;
        const env = Math.sin(Math.PI * Math.min(1, p.life / p.max));
        ctx.globalAlpha = p.a * env;
        ctx.save();
        ctx.translate(x, p.y);
        ctx.rotate(Math.sin(p.life * 0.6 + p.ph) * 0.22);
        ctx.drawImage(p.sp, -p.s, -p.s, p.s * 2, p.s * 2);
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    function flowerCenterScreenSafe() {
      const r = svg.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height * (CY / 1100), w: r.width, h: r.height };
    }
    return {
      tick, burst, heart,
      setBloomed(v) { bloomed = v; },
      setEnabled(v) { enabled = v; if (!v) { sparks = []; hearts = []; bloomed = false; } }
    };
  }

  /* =====================================================================
     MUSIC BOX — a gentle generative lullaby, synthesised with WebAudio.
     No audio files, no network, and it only ever starts on a click.
     ===================================================================== */
  function createMusicBox() {
    const AC = window.AudioContext || window.webkitAudioContext;
    let ctx = null, master = null, send = null, timer = null;
    let nextTime = 0, step = 0, enabled = false;
    const BEAT = 0.62, STEPS_PER_CHORD = 8;
    // Cmaj7 → Am7 → Fmaj7 → G6, music-box register
    const chords = [
      { pad: [48, 55, 64], pool: [72, 76, 79, 84, 67] },
      { pad: [45, 52, 64], pool: [72, 76, 81, 84, 69] },
      { pad: [53, 60, 69], pool: [72, 77, 81, 84, 69] },
      { pad: [55, 62, 71], pool: [74, 79, 83, 86, 71] }
    ];
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

    function build() {
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = 0;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp); comp.connect(ctx.destination);
      // a soft echo for space
      send = ctx.createGain(); send.gain.value = 0.3;
      const delay = ctx.createDelay(1.2); delay.delayTime.value = 0.46;
      const fb = ctx.createGain(); fb.gain.value = 0.34;
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2300;
      send.connect(delay); delay.connect(lp); lp.connect(fb); fb.connect(delay);
      delay.connect(master);
    }
    function pluck(midi, t, vel) {
      const f = hz(midi);
      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t);
      env.gain.exponentialRampToValueAtTime(0.14 * vel, t + 0.015);
      env.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
      const o1 = ctx.createOscillator(); o1.type = 'sine'; o1.frequency.value = f;
      const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = f * 2;
      const g2 = ctx.createGain(); g2.gain.value = 0.18;
      o1.connect(env); o2.connect(g2); g2.connect(env);
      env.connect(master); env.connect(send);
      o1.start(t); o2.start(t); o1.stop(t + 2.6); o2.stop(t + 2.6);
    }
    function pad(midis, t, dur) {
      midis.forEach((m) => {
        const env = ctx.createGain();
        env.gain.setValueAtTime(0.0001, t);
        env.gain.linearRampToValueAtTime(0.028, t + 1.5);
        env.gain.setValueAtTime(0.028, t + dur - 1.6);
        env.gain.linearRampToValueAtTime(0.0001, t + dur);
        const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = hz(m);
        const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = hz(m) * 1.003;
        const g = ctx.createGain(); g.gain.value = 0.5;
        o.connect(env); o2.connect(g); g.connect(env);
        env.connect(master);
        o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
      });
    }
    function schedule() {
      while (nextTime < ctx.currentTime + 0.4) {
        const chord = chords[Math.floor(step / STEPS_PER_CHORD) % chords.length];
        if (step % STEPS_PER_CHORD === 0) pad(chord.pad, nextTime, BEAT * STEPS_PER_CHORD + 0.4);
        if (Math.random() < 0.62) {
          const note = chord.pool[(Math.random() * chord.pool.length) | 0];
          pluck(note, nextTime + (Math.random() - 0.5) * 0.03, 0.5 + Math.random() * 0.5);
          if (Math.random() < 0.16) pluck(note + 12, nextTime + BEAT * 0.5, 0.25);
        }
        nextTime += BEAT; step++;
      }
    }
    return {
      get enabled() { return enabled; },
      async enable() {
        try {
          if (!ctx) build();
          await ctx.resume();
          enabled = true;
          nextTime = ctx.currentTime + 0.1; step = 0;
          master.gain.cancelScheduledValues(ctx.currentTime);
          master.gain.setTargetAtTime(0.9, ctx.currentTime, 0.4);
          schedule();
          timer = setInterval(schedule, 120);
        } catch { enabled = false; }
      },
      disable() {
        enabled = false;
        clearInterval(timer); timer = null;
        if (ctx && master) {
          master.gain.setTargetAtTime(0, ctx.currentTime, 0.15);
          setTimeout(() => { if (!enabled && ctx.state === 'running') ctx.suspend(); }, 600);
        }
      },
      pageHidden(hidden) {
        if (!ctx || !enabled) return;
        if (hidden) ctx.suspend(); else ctx.resume();
      }
    };
  }
}
