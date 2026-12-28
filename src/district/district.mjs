/**
 * Puts the four buildings on one piece of ground. Two arrangements of the same drawings:
 * a street of four on wide screens, two by two on phones.
 */
import { Pen, p, random, hull } from './pen.mjs';
import { claris, loan, markit, pavilion } from './buildings.mjs';
import { tree, planter, person, bench, lamp, shrub, grass } from './nature.mjs';

const at = (sx, sy) => { const d = 0.866 * 0.393 + 0.5 * 0.227; return [(0.393 * sx + 0.5 * sy) / d, (0.227 * sx - 0.866 * sy) / d]; }; // ground position under a point on the page
const F = (a) => a.map((v) => Math.round(v * 10) / 10).join(' ');
const svg = (g, box, cls) => `<svg class="${cls}" viewBox="${F(box)}" aria-hidden="true" focusable="false">${g}</svg>`;

export const stages = {
  wide: { w: 1200, h: 334, k: 1, base: [292], spots: { claris: [52, 238], jpmorganchase: [343, 228], markit: [638, 240], 'orange-county-designathon': [930, 234] } },
  tall: { w: 360, h: 492, k: 0.69, base: [203, 447], spots: { claris: [8, 174], jpmorganchase: [191, 168], markit: [8, 414], 'orange-county-designathon': [194, 412] } },
};
const draw = { claris, jpmorganchase: loan, markit, 'orange-county-designathon': pavilion };
const sheen = {
  claris: [[0, 0, 50], [200, 0, 50], [200, 0, 169], [0, 0, 169]], jpmorganchase: [[64.3, 0, 8], [119.7, 0, 8], [119.7, 0, 53], [64.3, 0, 53]],
  markit: [[10, 0, 5], [126, 0, 5], [126, 0, 41], [10, 0, 41]], 'orange-county-designathon': [[7, 26, 1], [70, 26, 1], [70, 26, 44], [7, 26, 44]],
};

export function buildings() {
  return Object.entries(draw).map(([slug, make], i) => {
    const { g, s } = make(), b = g.box2, m = 4, box = [b[0] - m, b[1] - m, b[2] - b[0] + m * 2, b[3] - b[1] + m * 2];
    const q = sheen[slug].map((a) => p(...a)), x0 = Math.min(...q.map((a) => a[0])), x1 = Math.max(...q.map((a) => a[0])), y0 = Math.min(...q.map((a) => a[1])), y1 = Math.max(...q.map((a) => a[1])), w = (x1 - x0) * 0.3;
    const shine = `<clipPath id="dxs${i}"><path d="M${q.map((a) => F(a)).join('L')}Z"/></clipPath><g clip-path="url(#dxs${i})"><path class="sheen" style="--x:${Math.round(x1 - x0 + w * 2.2)}px" d="M${F([x0 - w, y0])}h${w.toFixed(0)}L${F([x0 - w * 1.2, y1])}h${(-w).toFixed(0)}Z"/></g>`;
    const place = Object.fromEntries(Object.entries(stages).map(([n, t]) => { const [x, y] = t.spots[slug]; return [n, { l: ((x + box[0] * t.k) / t.w) * 100, t: ((y + box[1] * t.k) / t.h) * 100, w: ((box[2] * t.k) / t.w) * 100, h: ((box[3] * t.k) / t.h) * 100, label: ((t.base[t.spots[slug][1] > t.h / 2 && t.base.length > 1 ? 1 : 0] - y - box[1] * t.k) / (box[3] * t.k)) * 100 }]; }));
    // the area you can point at: the outline of the building, carried down to its name
    { const y = b[1] - m + (place.wide.label / 100) * box[3] + 16, x = box[0] + box[2] / 2; g.pts.push([x - 46, y], [x + 46, y]); }
    const hit = `<svg class="dx-hit" viewBox="${F(box)}" aria-hidden="true" focusable="false"><path d="M${hull(g.pts).map((a) => a.map(Math.round).join(' ')).join('L')}Z"/></svg>`;
    return { slug, place, hit, ratio: box[2] / box[3], shadow: svg(s.svg(), box, 'dx-s'), art: svg(g.svg() + shine, box, 'dx-m'), draft: svg(`<path class="w2" d="${g.hidden.join('')}"/><path class="w1" pathLength="1" d="${g.wire.join('')}"/>`, box, 'dx-w') };
  });
}

/** paving, planting, seats and lamps. Everything is placed by where it lands on the page */
function ground(t, plots) {
  const g = new Pen(3), k = t.k, W = t.w / k, H = t.h / k;
  // stepped terraces under the buildings, joined into one plaza
  for (const [x, y, w, d] of plots) { const [a, b] = at(x / k, y / k); g.shape('pv', [[a, b, 0], [a + w, b, 0], [a + w, b + d, 0], [a, b + d, 0]]); }
  for (const [x, y, w, d] of plots) { const [a, b] = at(x / k, y / k); g.shape('pv2', [[a, b, 0], [a + w, b, 0], [a + w, b - 4, 0], [a, b - 4, 0]]); }
  const u = 32, c = [[-0.03 * W, -0.04 * H], [1.03 * W, -0.04 * H], [1.03 * W, 1.14 * H], [-0.03 * W, 1.14 * H]].map((q) => at(...q)), X = c.map((q) => q[0]), Y = c.map((q) => q[1]);
  for (let x = Math.floor(Math.min(...X) / u) * u; x < Math.max(...X); x += u) { const e = clip([x, Math.min(...Y)], [x, Math.max(...Y)], W, H); if (e) g.flat('gg', e, false); }
  for (let y = Math.floor(Math.min(...Y) / u) * u; y < Math.max(...Y); y += u) { const e = clip([Math.min(...X), y], [Math.max(...X), y], W, H); if (e) g.flat('gg', e, false); }
  return g;
}
function clip(a, b, W, H) { // keep only the part of a seam that is on the page
  const A = p(...a), B = p(...b); let t0 = 0, t1 = 1; const d = [B[0] - A[0], B[1] - A[1]];
  for (const [q, r] of [[-d[0], A[0] + 0.03 * W], [d[0], 1.03 * W - A[0]], [-d[1], A[1] + 0.04 * H], [d[1], 1.14 * H - A[1]]]) { if (!q) { if (r < 0) return null; continue; } const v = r / q; if (q < 0) t0 = Math.max(t0, v); else t1 = Math.min(t1, v); }
  return t0 < t1 ? [t0, t1].map((v) => [A[0] + d[0] * v, A[1] + d[1] * v]) : null;
}

export function wide() {
  const t = stages.wide, g = ground(t, [[30, 268, 330, 190], [320, 258, 340, 190], [612, 268, 340, 190], [900, 262, 300, 190]]), f = new Pen(5), box = [0, 0, t.w, t.h], T = (q, x, y, h, o) => tree(q, ...at(x, y), h, o);
  const m = new Pen(8);
  T(m, 320, 216, 104, { seed: 14, leaves: 190, spread: 0.22 }); T(m, 610, 208, 96, { seed: 27, leaves: 260, spread: 0.29, kind: 'mp' }); T(m, 905, 212, 78, { seed: 33, leaves: 250, spread: 0.33 });
  const P = (q, x, y, ...o) => planter(q, ...at(x, y), ...o);
  P(f, 286, 274, 13, 54, 8, { seed: 13 }); bench(f, ...at(562, 279), 36); P(f, 586, 262, 11, 40, 8, { seed: 23, plant: 'grass' }); P(f, 880, 268, 12, 34, 8, { seed: 47 });
  T(f, 22, 262, 58, { seed: 52, leaves: 190, spread: 0.34 }); T(f, 1178, 256, 88, { seed: 61, leaves: 150, spread: 0.22 });
  lamp(f, ...at(244, 300)); lamp(f, ...at(838, 304));
  person(f, ...at(300, 300), 0, { coat: 'pe3', step: 0.9 }); person(f, ...at(309, 302), 0, { coat: 'terrf', step: 0.8, h: 17 }); person(f, ...at(604, 296), 0, { coat: 'pe2', bag: true }); person(f, ...at(906, 292), 0, { coat: 'pe1', step: 1.1 });
  return { back: svg(g.svg(), [-0.03 * box[2], -0.04 * box[3], box[2] * 1.06, box[3] * 1.18], 'dx-g') + svg(m.svg(), box, 'dx-f'), front: svg(f.svg(), box, 'dx-f') };
}
export function tall() {
  const t = stages.tall, k = t.k, g = ground(t, [[-6, 200, 330, 190], [176, 192, 330, 190], [-6, 438, 330, 190], [176, 432, 330, 190]]), f = new Pen(6), box = [0, 0, t.w / k, t.h / k], q = (x, y) => at(x / k, y / k);
  const m = new Pen(9);
  tree(m, ...q(182, 160), 80, { seed: 14, leaves: 170, spread: 0.26 }); tree(m, ...q(186, 394), 84, { seed: 27, leaves: 170, spread: 0.26, kind: 'mp' });
  planter(f, ...q(172, 200), 11, 34, 8, { seed: 13 }); planter(f, ...q(174, 436), 11, 30, 8, { seed: 47 }); person(f, ...q(166, 212), 0, { coat: 'pe3' }); person(f, ...q(186, 458), 0, { coat: 'pe2', bag: true });
  return { back: svg(g.svg(), [-0.03 * box[2], -0.04 * box[3], box[2] * 1.06, box[3] * 1.18], 'dx-g') + svg(m.svg(), box, 'dx-f'), front: svg(f.svg(), box, 'dx-f') };
}
