/** Trees, planting, people and street furniture. All at the scale of the buildings: one storey is about 42 units, a person is 18. */
import { p, SUN, random, up, deep } from './pen.mjs';

const leaf = (x, y, a, l, w) => { const c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + u * c - v * s, y + u * s + v * c]; return [P(0, 0), P(l * 0.35, -w), P(l, 0), P(l * 0.45, w)]; };
const ell = (cx, cy, rx, ry, k = 18) => [...Array(k)].map((_, i) => { const t = (i / k) * Math.PI * 2; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });

/** a slender tree. Leaves are single small shapes in three tones: dark inside, light where the sun lands */
export function tree(g, x, y, h, { seed = 3, kind = 'lf', z = 0, spread = 0.3, leaves = 120, shade = true } = {}) {
  const r = random(seed), [X, Y] = p(x, y, z), top = Y - up(h), tilt = (r() - 0.5) * h * 0.23;
  if (shade) { const s = p(x + SUN[0] * h * 0.72, y + SUN[1] * h * 0.72, z); g.flat('sh', ell(s[0], s[1], h * spread * 0.95, deep(h * spread * 0.3))); g.flat('sh', [[X - 0.8, Y], [X + 0.8, Y + 0.6], [s[0], s[1] + 0.8], [s[0], s[1] - 0.8]]); }
  // trunk and a few reaching limbs
  const knots = [], n = 4 + seed % 3;
  g.see([[X, Y], [X + tilt, top]]);
  const T = (t) => [X + tilt * t + Math.sin(t * 3 + seed) * h * 0.02, Y - up(h * t)];
  const curve = (cls, a, b, bend) => g.bend(cls, a, [(a[0] + b[0]) / 2 + bend, (a[1] + b[1]) / 2 + 2], b);
  curve('tr', [X, Y], T(0.45), 1); curve('tw', T(0.44), T(0.85), -1);
  for (let i = 0; i < n; i++) {
    const t = 0.36 + 0.5 * (i / n), a = T(t), d = i % 2 ? 1 : -1, l = h * spread * (1.05 - Math.abs(t - 0.55) * 1.2) * (0.7 + r() * 0.4), e = [a[0] + d * l, a[1] - up(h * (0.1 + r() * 0.12))];
    curve('tw', a, e, d * 2); knots.push([e, l * 0.62], [[(a[0] + e[0]) / 2, (a[1] + e[1]) / 2 - 3], l * 0.45]);
  }
  knots.push([T(0.93), h * spread * 0.55], [T(0.78), h * spread * 0.6]);
  // soft masses first, so the crown has a body, then single leaves over and around them
  g.open('sway', ` style="transform-origin:${X.toFixed(0)}px ${Y.toFixed(0)}px"`);
  const blob = (c, R, k) => [...Array(15)].map((_, i) => { const a = i / 15 * 6.283, q = R * k * (0.82 + r() * 0.3); return [c[0] + Math.cos(a) * q, c[1] + Math.sin(a) * q * (0.56 + (seed % 5) * .085)]; });
  knots.forEach(([c, R]) => g.flat(kind + '1', blob([c[0] + R * 0.12, c[1] + R * 0.16], R, 0.82)));
  knots.forEach(([c, R]) => g.flat(kind + '2', blob([c[0] - R * 0.1, c[1] - R * 0.08], R, 0.66)));
  // Broken outlines, fine twigs and pairs of sunlight strokes.
  for (const [c,R] of knots) {
    const arc = blob(c,R,.91);
    g.flat('etch',arc.slice(0,6),false);
    g.flat('nib',arc.slice(8,12),false);
    g.flat('etch',[[c[0]-R*.34,c[1]+R*.46],c,[c[0]+R*.59,c[1]-R*.21]],false);
    for (let i=0;i<3;i++) {
      const a=c[0]+(i-2)*R*.24, b=c[1]-R*.28;
      g.flat('chalk',[[a,b],[a+R*.14,b-R*.2]],false);
    }
  }
  const tone = [[], [], []];
  for (let i = 0; i < leaves*.46; i++) {
    const [c, R] = knots[Math.floor(r() * knots.length)], a = r() * 6.283, q = Math.sqrt(r()), lx = c[0] + Math.cos(a) * R * q, ly = c[1] + Math.sin(a) * R * q * 0.62;
    const sun = (c[0] - lx) * 0.5 + (c[1] - ly) * 0.9 + (r() - 0.5) * R * 0.9, s = h * 0.067 * (0.75 + r() * 0.6);
    tone[sun > R * 0.12 ? 2 : sun > -R * 0.35 ? 1 : 0].push(leaf(lx, ly, r() * 6.283, s, s * (kind === 'lf' ? 0.27 : 0.4)));
  }
  tone.forEach((t, i) => t.forEach((l) => g.flat(`${kind}${i + 1}`, l)));
  g.close();
}

export function grass(g, x, y, z, w, d, seed = 5, k = 14, h = 11) {
  const r = random(seed);
  for (let i = 0; i < k; i++) { const [X, Y] = p(x + r() * w, y + r() * d, z), l = h * (0.6 + r() * 0.6), b = (r() - 0.35) * l * 0.7; g.see([[X, Y - up(l)]]); g.bend(i % 4 ? 'gr' : 'gr2', [X, Y], [X + b * 0.2, Y - up(l * 0.7)], [X + b, Y - up(l)]); }
}
export function shrub(g, x, y, z, R, seed = 9, k = 34, kind = 'lf') {
  const r = random(seed), [X, Y] = p(x, y, z + R * 0.7), tone = [[], [], []];
  g.flat(kind + '1', ell(X, Y + R * 0.15, R * 0.86, R * 0.62));
  for (let i = 0; i < k; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * R, lx = X + Math.cos(a) * q, ly = Y + Math.sin(a) * q * 0.78, s = R * 0.42; tone[ly < Y - R * 0.15 && lx < X + R * 0.4 ? 2 : ly < Y + R * 0.3 ? 1 : 0].push(leaf(lx, ly, r() * 6.283, s, s * 0.36)); }
  tone.forEach((t, i) => t.forEach((l) => g.flat(`${kind}${i + 1}`, l)));
}
export function planter(g, x, y, w, d, h = 7, { m = 'conc', seed = 4, z = 0, plant = 'mix' } = {}) {
  if (!z) g.cast('sh', x, y, w, d, h);
  g.box(m, x, y, z, w, d, h, { wire: false });
  g.shape('soils', [[x + 1.5, y + 1.5, z + h], [x + w - 1.5, y + 1.5, z + h], [x + w - 1.5, y + d - 1.5, z + h], [x + 1.5, y + d - 1.5, z + h]]);
  const long = Math.max(w, d), c = Math.max(1, Math.round(long / 11));
  for (let i = c - 1; i >= 0; i--) {
    const t = (i + 0.5) / c, a = w >= d ? x + w * t : x + w / 2, b = w >= d ? y + d / 2 : y + d * t;
    if (plant === 'grass' || (plant === 'mix' && i % 3 === 1)) grass(g, a - 4, b - 2, z + h, 8, 4, seed + i * 7, 13);
    else shrub(g, a, b, z + h - 1, Math.min(w, d) * 0.46 + 1.6, seed + i * 11, 22);
  }
}
/** a scale figure, the kind an architect cuts out for a model */
export function person(g, x, y, z = 0, { coat = 'pe1', bag = false, step = 1, h = 18, walk = '' } = {}) {
  const [X, Y] = p(x, y, z), k = h / 18, q = (a, b) => [X + a * k, Y + up(b * k)];
  if (walk) g.open('walk', ` style="${walk}"`);
  const s = p(x + SUN[0] * h, y + SUN[1] * h, z);
  g.flat('sh', [[X - 1.6, Y], [X + 1.6, Y + 0.7], [s[0] + 1.2, s[1] + 0.6], [s[0] - 1, s[1] - 0.8]]);
  g.flat('pe1', [q(-1.5, -8), q(0.2, -8), q(-0.4 - step, 0), q(-1.7 - step, 0)]).flat('pe1', [q(-0.2, -8), q(1.6, -8), q(1.5 + step, 0), q(0.3 + step, 0)]);
  g.flat(coat, [q(-1.9, -14.2), q(-0.9, -15), q(0.9, -15), q(1.9, -14.2), q(2.1, -7), q(-2.1, -7)]);
  if (bag) g.flat('oaks', [q(1.7, -9.5), q(3.8, -9.5), q(3.8, -6), q(1.7, -6)]);
  g.flat('skin', ell(X, Y - up(16.6 * k), 1.35 * k, 1.6 * k, 10)).flat('pe2', [q(-1.4, -16.8), q(-1, -18.3), q(0.7, -18.4), q(1.4, -17.2), q(0, -17.6)]);
  if (walk) g.close();
}
export function bench(g, x, y, w = 34) {
  g.cast('sh', x, y, w, 9, 6);
  g.box('conc', x + 4, y + 1, 0, 4, 7, 5, { wire: false, edge: false }).box('conc', x + w - 8, y + 1, 0, 4, 7, 5, { wire: false, edge: false });
  g.box('oak', x, y, 5, w, 9, 1.6, { wire: false });
  for (const t of [3, 6]) g.line('wd', [x, y + t, 6.6], [x + w, y + t, 6.6]);
}
export function lamp(g, x, y, h = 58, post = 'po') {
  const s = p(x + SUN[0] * h, y + SUN[1] * h, 0), a = p(x, y, 0); g.flat('sh', [[a[0], a[1] - 0.6], [a[0], a[1] + 0.6], [s[0], s[1] + 0.5], [s[0], s[1] - 0.5]]);
  g.line(post, [x, y, 0], [x, y, h], [x + h * 0.26, y, h]); g.line('lt', [x + h * 0.09, y, h - 1.2], [x + h * 0.26, y, h - 1.2]);
  const b = p(x + h * 0.17, y, 0); g.flat('pool', ell(b[0], b[1], h * 0.68, deep(h * 0.26))); g.see([p(x, y, h)]);
}
export { ell };
