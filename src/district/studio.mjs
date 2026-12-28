/** About page: Amy's studio, drawn with the same pen, camera and light as the district on the home page. */
import { Pen, p, random } from './pen.mjs';
import { planter, shrub, grass, ell } from './nature.mjs';

const R1 = (v) => Math.round(v * 10) / 10;
/** a turned pot: profile is [radius, height] from the foot up */
function pot(g, m, x, y, z, prof, { hollow = true } = {}) {
  const c = prof.map(([r, h]) => [...p(x, y, z + h), r]), L = c.map(([a, b, r]) => [a - r, b]), Q = c.map(([a, b, r]) => [a + r, b]).reverse(), f = c[0], t = c[c.length - 1];
  const foot = ell(f[0], f[1], f[2], f[2] * 0.454, 28).filter((q) => q[1] >= f[1]).sort((a, b) => b[0] - a[0]);
  const body = [...L.slice().reverse(), ...foot.reverse(), ...Q.slice().reverse()];
  g.flat(m + 'f', [...L.slice().reverse(), ...foot, ...Q.slice().reverse()].length ? order(L, foot, Q) : body);
  // the side away from the window turns into shade in two soft steps
  for (const k of [0.25, 0.62]) g.flat('sh3', [...c.map(([a, b, r]) => [a + r * k, b]), ...[...c].reverse().map(([a, b, r]) => [a + r, b])].map((q) => q));
  g.flat('wh', [...c.map(([a, b, r]) => [a - r * 0.72, b]), ...[...c].reverse().map(([a, b, r]) => [a - r * 0.5, b])]);
  g.flat(m + 't', ell(t[0], t[1], t[2], t[2] * 0.454, 28)); if (hollow) g.flat('gd', ell(t[0], t[1] + 0.3, t[2] * 0.82, t[2] * 0.454 * 0.8, 28));
}
const order = (L, foot, Q) => [...L.slice().reverse(), ...foot.sort((a, b) => a[0] - b[0]), ...Q.slice().reverse()].map((q) => q);

export function room() {
  const g = new Pen(51), r = random(12), X = 196, Y = 150, H = 112, T = 5;
  g.wires = false;
  g.cast('sh3', -T, -4, X + T, Y + T + 4, 60);
  // floor and the two walls that stay
  g.box('conc', -T, 0, -7, X + T, Y + T, 7);
  g.shape('oakt', [[0, 0, 0], [X, 0, 0], [X, Y, 0], [0, Y, 0]]);
  for (let k = 1; k < 19; k++) g.line('wd', [0, k * 7.9, 0], [X, k * 7.9, 0]); for (let k = 0; k < 19; k++) { const a = 20 + r() * 150; g.line('wd', [a, k * 7.9, 0], [a, k * 7.9 + 7.9, 0]); }
  const B = g.front(Y), S = g.side(0);
  g.quad(B, 'cremf', 0, 0, X, H); g.quad(S, 'crems', 0, 0, Y, H);
  g.shape('limet', [[-T, 0, H], [0, 0, H], [0, Y, H], [X, Y, H], [X, Y + T, H], [-T, Y + T, H]]).shape('limef', [[-T, 0, -0.1], [0, 0, 0], [0, 0, H], [-T, 0, H]]).shape('limes', [[X, Y, 0], [X, Y + T, 0], [X, Y + T, H], [X, Y, H]]);
  g.quad(B, 'cremt', 0, 0, X, 5).quad(S, 'cremf', 0, 0, Y, 5);
  // the tall window, and the light it lays across the floor
  const y0 = 22, y1 = 96, z0 = 22, z1 = 98;
  g.quad(S, 'alumf', y0 - 3, z0 - 3, y1 + 3, z1 + 3).quad(S, 'sky', y0, z0, y1, z1); g.on(S, 'wh', [y0 + 20, z1], [y0 + 46, z1], [y0 + 20, z0], [y0, z0], [y0, z0 + 20]);
  for (const t of [1 / 3, 2 / 3]) g.quad(S, 'alumt', y0 + (y1 - y0) * t - 0.8, z0, y0 + (y1 - y0) * t + 0.8, z1); g.quad(S, 'alumt', y0, 72, y1, 73.6);
  g.box('lime', 0, y0 - 4, z0 - 5, 6, y1 - y0 + 8, 2.4);
  const sun = (y, z) => [0.72 * z + 4, y + 0.3 * z, 0.1];
  for (let i = 0; i < 3; i++) for (const [a, b] of [[z0, 71], [75, z1]]) { const u = y0 + ((y1 - y0) / 3) * i + 1.2, v = y0 + ((y1 - y0) / 3) * (i + 1) - 1.2; g.shape('ray', [sun(u, a), sun(v, a), sun(v, b), sun(u, b)]); }
  pot(g, 'rose', 4, 40, z0 - 2.6, [[2, 0], [3.4, 3], [2.6, 7], [1.4, 9], [1.8, 11]]); pot(g, 'fros', 4, 56, z0 - 2.6, [[3, 0], [4, 3], [3.4, 6]]);

  // a rug
  const rug = [...Array(40)].map((_, i) => { const t = i / 40 * 6.283; return [118 + 46 * Math.cos(t), 58 + 34 * Math.sin(t), 0.3]; }); g.shape('rosef', rug); g.shape('roset', rug.map(([x, y, z]) => [118 + (x - 118) * 0.86, 58 + (y - 58) * 0.86, z]));

  // back wall: a pinned drawing of the district, two frames, a shelf of books and pots
  g.quad(B, 'sh3', 26, 52, 78, 92).quad(B, 'oakf', 24, 54, 76, 94).quad(B, 'cremt', 26, 56, 74, 92);
  { const o = [[31, 13, 24], [43, 12, 21], [55, 12, 12], [64, 7, 17]]; for (const [u, w, h] of o) g.rule(B, 'dl', [u, 62], [u + w - 2, 62], [u + w - 2, 62 + h], [u, 62 + h], [u, 62]); for (let k = 0; k < 4; k++) g.rule(B, 'dl', [31, 66 + k * 5], [42, 66 + k * 5]); for (let k = 0; k < 4; k++) g.rule(B, 'dl', [45 + k * 2.4, 64], [45 + k * 2.4, 80]); g.rule(B, 'dl', [28, 61], [72, 61]).quad(B, 'sagef', 55, 72, 65, 74).quad(B, 'rosef', 64, 74, 69, 79); }
  g.box('oak', 104, Y - 13, 72, 80, 13, 2.6); g.quad(B, 'sh2', 106, 60, 186, 72);
  { let x = 108; const c = ['sagef', 'cremf', 'terrf', 'lavef', 'mistf', 'rosef', 'grapf', 'peacf']; for (let i = 0; i < 9; i++) { const w = 2.6 + r() * 1.8, h = 13 + r() * 6; g.box(c[i % 8].slice(0, 4), x, Y - 11, 74.6, w, 9, h, { edge: false }); g.quad(g.front(Y - 11), 'wh', x, 74.6 + h * 0.7, x + w, 74.6 + h * 0.78); x += w; } }
  pot(g, 'crem', 150, Y - 6, 74.6, [[3, 0], [4.6, 3], [4.8, 7], [2.8, 11], [2.2, 13]]); pot(g, 'sage', 163, Y - 6, 74.6, [[3.4, 0], [4.4, 3], [4.2, 6]]); shrub(g, 175, Y - 6, 78, 5, 88, 26); pot(g, 'terr', 175, Y - 6, 74.6, [[2.6, 0], [3.6, 5]], { hollow: false }); shrub(g, 175, Y - 6, 78, 5.4, 89, 26);

  // after dark the lamp warms the wall behind the desk
  g.room(B, 0, 0, X, H, (i) => { const q = p(104, Y, 66); i.flat('warm', ell(q[0], q[1], 104, 84, 40)); }, 'none');
  // desk
  const D = { x: 86, y: 104, w: 104, d: 34, z: 34 };
  g.cast('sh', D.x, D.y, D.w, D.d, D.z, 0, D.z - 2);
  for (const [x, y] of [[D.x + 3, D.y + D.d - 5], [D.x + D.w - 5, D.y + D.d - 5], [D.x + 3, D.y + 2], [D.x + D.w - 5, D.y + 2]]) g.box('oak', x, y, 0, 2.4, 2.4, D.z - 3, { edge: false });
  g.box('oak', D.x + D.w - 34, D.y + 3, 12, 30, D.d - 5, D.z - 15); for (const v of [18, 25]) g.rule(g.front(D.y + 3), 'dl', [D.x + D.w - 34, v], [D.x + D.w - 4, v]); for (const v of [15, 21.5, 28]) g.rule(g.front(D.y + 3), 'po', [D.x + D.w - 21, v], [D.x + D.w - 17, v]);
  g.box('oak', D.x, D.y, D.z - 3, D.w, D.d, 3);
  // on the desk: a drawing underway, a pencil, tea, and a small model of the first building
  const z = D.z; g.shape('sh3', [[97, 110, z], [131, 110, z], [131, 131, z], [97, 131, z]]); g.shape('cremt', [[95, 109, z + 0.4], [112, 109, z + 0.4], [112, 131, z + 0.4], [95, 131, z + 0.4]]).shape('cremf', [[112, 109, z + 0.4], [129, 109, z + 0.4], [129, 131, z + 0.4], [112, 131, z + 0.4]]).line('dl', [112, 109, z + 0.4], [112, 131, z + 0.4]);
  g.line('dl', [98, 114, z + 0.5], [108, 114, z + 0.5], [108, 125, z + 0.5], [98, 125, z + 0.5], [98, 114, z + 0.5]).line('dl', [98, 119, z + 0.5], [108, 119, z + 0.5]).line('dl', [103, 114, z + 0.5], [103, 125, z + 0.5]); for (let k = 0; k < 5; k++) g.line('dl', [115, 113 + k * 3.4, z + 0.5], [126 - (k % 2) * 4, 113 + k * 3.4, z + 0.5]);
  g.line('pen', [132, 108, z + 0.8], [139, 121, z + 0.8]);
  g.box('fros', 150, 118, z, 24, 14, 1.4, { edge: false }); g.box('mist', 153, 120, z + 3.6, 14, 8, 9); for (let k = 1; k < 6; k++) g.rule(g.front(120), 'ml', [153 + k * 2.4, z + 3.6], [153 + k * 2.4, z + 12.6]); g.box('conc', 154.5, 121.5, z + 1.4, 11, 6, 2.2, { edge: false }); g.box('grap', 157, 120.6, z + 12.6, 11, 7, 4);
  pot(g, 'fros', 142, 110, z, [[2.4, 0], [3.2, 2], [3.3, 5]]); { const q = p(142, 110, z + 5); g.flat('terrf', ell(q[0], q[1] + 0.4, 2.6, 1.1, 14)); g.raw(`<g class="steam"><path d="M${R1(q[0] - 1)} ${R1(q[1] - 2)}q-3-4 0-8t0-8"/><path d="M${R1(q[0] + 1.6)} ${R1(q[1] - 2)}q3-3.4 0-7t0-7"/></g>`); }
  // lamp
  { const y = 131, b = p(92, y, z); g.flat('graps', ell(b[0], b[1], 4.6, 2.1)).flat('grapt', ell(b[0], b[1] - 1, 4.6, 2.1)); g.line('po', [92, y, z + 1], [92, y, z + 26], [106, y - 6, z + 36]); const q = p(108, y - 7, z + 34); g.flat('grapf', [[q[0] - 5.4, q[1] + 3.4], [q[0] - 2, q[1] - 3.6], [q[0] + 2, q[1] - 3.6], [q[0] + 5.4, q[1] + 3.4]]).flat('ltf', ell(q[0], q[1] + 3.4, 5.2, 2)); const c = p(110, 118, z + 0.6); g.flat('beam', [[q[0] - 5, q[1] + 4], [q[0] + 5, q[1] + 4], [c[0] + 22, c[1]], [c[0] - 22, c[1]]]).flat('pool2', ell(c[0], c[1], 24, 10, 26)); }
  // chair
  g.cast('sh2', 112, 76, 20, 20, 18); for (const [x, y] of [[113, 94], [131, 94], [113, 77], [131, 77]]) g.line('leg', [x, y, 0], [x, y, 18]);
  g.box('sage', 112, 76, 18, 20, 20, 2.4); g.line('leg', [113, 77, 20], [113, 77, 36]).line('leg', [131, 77, 20], [131, 77, 36]); g.box('oak', 111.5, 75.6, 29, 21, 1.8, 8);

  // corner tree in a ceramic pot
  { const x = 22, y = 122; const s = p(x + 14, y + 10, 0); g.flat('sh2', ell(s[0], s[1], 15, 6)); pot(g, 'crem', x, y, 0, [[7, 0], [9, 5], [9.6, 14]]); const q = p(x, y, 14); g.open('sway', ` style="transform-origin:${R1(q[0])}px ${R1(q[1])}px"`);
    for (let i = 0; i < 9; i++) { const a = -1.57 + (i - 4) * 0.27, l = 36 + (i % 3) * 7, ex = q[0] + Math.cos(a) * l * 0.8, ey = q[1] + Math.sin(a) * l, bend = (ex - q[0]) * 0.1; g.see([[ex, ey]]); g.put('gr', `M${R1(q[0])} ${R1(q[1])}Q${R1(q[0] + bend)} ${R1((q[1] + ey) / 2)} ${R1(ex)} ${R1(ey)}`); const t = Math.atan2(ey - q[1], ex - q[0]), w = 4.6, L = 15, c = Math.cos(t), s2 = Math.sin(t), P = (u, v) => [ex + u * c - v * s2, ey + u * s2 + v * c]; g.flat(i % 3 === 0 ? 'lf1' : i % 3 === 1 ? 'lf2' : 'lf3', [P(-7, 0), P(-2, -w), P(4, -w * 0.9), P(L - 5, 0), P(4, w * 0.9), P(-2, w)]); g.flat('sh3', [P(-7, 0), P(L - 5, 0), P(4, w * 0.9), P(-2, w)]); } g.close(); }
  // finished pieces by the window
  g.cast('sh2', 10, 20, 26, 18, 12); g.box('oak', 10, 20, 0, 26, 18, 12); pot(g, 'lave', 18, 31, 12, [[3, 0], [5, 4], [4.4, 9], [2.2, 13], [2.8, 15]]); pot(g, 'peac', 29, 27, 12, [[3.4, 0], [4.6, 3], [4.8, 6]]);
  return g;
}

/** four objects, each on a low plinth, like pieces in a small show */
const plinth = (g, w, d) => { g.wires = false; g.cast('sh3', 0, 0, w, d, 22); g.cast('sh2', 0, 0, w, d, 10); g.box('lime', 0, 0, 0, w, d, 9); g.quad(g.front(0), 'sh3', 0, 0, w, 3); };
var box = (g, m = 5, top = 0) => { const b = g.box2; return [b[0] - m, b[1] - m - top, b[2] - b[0] + m * 2, b[3] - b[1] + m * 2 + top].map(R1).join(' '); };

export const roomBox = (g) => box(g, 6);
export function ikebana() {
  const g = new Pen(61); plinth(g, 78, 60); const x = 38, y = 32, z = 9, q = p(x, y, z + 10);
  { const s = p(x + 14, y + 10, z); g.flat('sh2', ell(s[0], s[1], 22, 8.5)); }
  pot(g, 'fros', x, y, z, [[13, 0], [18, 2], [21, 6], [21.5, 10]]); g.flat('gd', ell(q[0], q[1] + 0.4, 18, 7.6)); g.flat('grapf', ell(q[0] - 3, q[1] + 1.6, 6, 2.4));
  const o = [q[0] - 3, q[1] + 1], heart = (cx, cy, s, a, c, i) => { const C = Math.cos(a), S = Math.sin(a), P = (u, v) => `${R1(cx + (u * C - v * S) * s)} ${R1(cy + (u * S + v * C) * s)}`; g.see([[cx - s, cy - s], [cx + s, cy + s]]);
    return `<path class="${c}" d="M${P(0, 0.2)}C${P(-0.35, -0.55)} ${P(-1.15, -0.3)} ${P(-0.95, 0.35)}C${P(-0.8, 0.85)} ${P(-0.25, 1.15)} ${P(0, 1.6)}C${P(0.25, 1.15)} ${P(0.8, 0.85)} ${P(0.95, 0.35)}C${P(1.15, -0.3)} ${P(0.35, -0.55)} ${P(0, 0.2)}Z"/><path class="sh3" d="M${P(0, 0.2)}C${P(0.35, -0.55)} ${P(1.15, -0.3)} ${P(0.95, 0.35)}C${P(0.8, 0.85)} ${P(0.25, 1.15)} ${P(0, 1.6)}Z"/><path class="${i ? 'spad' : 'ml'}" d="M${P(0, 0.22)}Q${P(0.12, 0.62)} ${P(i ? 0.02 : 0, i ? 0.95 : 1.4)}"/>`; };
  const stem = (ex, ey, bend, inner, d) => { g.see([[ex, ey]]); g.raw(`<g class="grow" style="--d:${d}s;transform-origin:${R1(o[0])}px ${R1(o[1])}px"><path class="stem" d="M${R1(o[0])} ${R1(o[1])}Q${R1(o[0] + bend)} ${R1((o[1] + ey) / 2)} ${R1(ex)} ${R1(ey)}"/>${inner}</g>`); };
  stem(o[0] - 24, o[1] - 34, -16, heart(o[0] - 24, o[1] - 34, 11, 0.9, 'lf1', 0), 0.1);
  stem(o[0] + 6, o[1] - 82, -10, heart(o[0] + 6, o[1] - 82, 12.5, -0.5, 'terrf', 1), 0.5);
  stem(o[0] - 16, o[1] - 62, -14, heart(o[0] - 16, o[1] - 62, 10.5, 0.55, 'rosef', 1), 0.8);
  stem(o[0] + 25, o[1] - 30, 12, heart(o[0] + 25, o[1] - 30, 11.5, -1.0, 'peacf', 1), 1.1);
  return { g, box: box(g) };
}
export function lightbox() {
  const g = new Pen(62); plinth(g, 78, 60); const z = 9;
  // a drawing board on a wedge: the page is a tilted plane, so everything on it is drawn flat and laid down with one matrix
  const x0 = 9, w = 60, ya = 8, yb = 50, za = z + 5, zb = z + 33;
  g.shape('sh2', [[x0 + 6, ya, z], [x0 + w + 16, ya + 6, z], [x0 + w + 16, yb + 8, z], [x0 + 6, yb + 8, z]]);
  g.shape('oaks', [[x0 + w, ya, z], [x0 + w, yb, z], [x0 + w, yb, zb], [x0 + w, ya, za]]).shape('oakf', [[x0, ya, z], [x0 + w, ya, z], [x0 + w, ya, za], [x0, ya, za]]).shape('oakt', [[x0, ya, za], [x0 + w, ya, za], [x0 + w, yb, zb], [x0, yb, zb]]).line('hl', [x0, ya, za], [x0 + w, ya, za], [x0 + w, yb, zb]);
  const o = p(x0, yb, zb), a = p(x0 + w, yb, zb), b = p(x0, ya, za), W = 60, H = 48, m = [(a[0] - o[0]) / W, (a[1] - o[1]) / W, (b[0] - o[0]) / H, (b[1] - o[1]) / H].map((v) => v.toFixed(4)).join(' ');
  const ghosts = [[11, 12], [17, 31], [25, 13], [32, 31], [39, 17], [45, 31]];
  g.raw(`<g transform="matrix(${m} ${o[0].toFixed(1)} ${o[1].toFixed(1)})"><rect class="cremt" x="4.5" y="4" width="51" height="39" rx="1"/><path class="pg" d="M9 36.5H51M22 7h.1M30 7h.1M38 7h.1"/><path class="arc" d="M8 16Q11 8 13 16T17 31Q21 4 25 13T32 31Q36 9 39 17T45 31"/>${ghosts.map(([x, y], i) => `<ellipse class="gh" cx="${x}" cy="${y}" rx="${i % 2 ? 4.4 : 3.7}" ry="${i % 2 ? 3 : 3.9}" style="--k:${i}"/>`).join('')}</g>`);
  g.line('pen', [x0 + 40, ya - 3, z + 1], [x0 + 60, ya - 5, z + 1]);
  return { g, box: box(g, 5, 30) };
}
export function tv() {
  const g = new Pen(63), r = random(3); plinth(g, 78, 60); const z = 9, y = 26, x = 5, w = 68, h = 42;
  g.cast('sh2', 14, 20, 50, 20, 6, z); g.box('oak', 10, 18, z, 58, 24, 11); for (const u of [29, 48]) g.rule(g.front(18), 'dl', [u, z + 1], [u, z + 11]);
  g.box('grap', 30, y + 2, z + 11, 18, 8, 1.4); g.box('grap', 37, y + 4, z + 12, 4, 2, 6, { edge: false }); g.box('grap', x, y, z + 16, w, 3.4, h);
  const F = g.front(y), a = x + 2, b = x + w - 2, c = z + 18, d = z + 14 + h, q = [F.at(a, c), F.at(b, c), F.at(b, d), F.at(a, d)].map((k) => p(...k));
  g.raw(`<clipPath id="st-tv"><path d="M${q.map((k) => k.map(R1).join(' ')).join('L')}Z"/></clipPath><g clip-path="url(#st-tv)">`);
  g.quad(F, 'tv1', a, c, b, d).on(F, 'tv2', [a, c + 13], [a + 13, c + 23], [a + 24, c + 15], [a + 38, c + 26], [a + 52, c + 14], [b, c + 20], [b, c], [a, c]).on(F, 'tv3', [a, c + 9], [a + 30, c + 6], [b, c + 11], [b, c], [a, c]);
  // two people under one umbrella
  { const m = p(...F.at(a + 32, c + 6)); g.flat('pe1', [[m[0] - 4, m[1]], [m[0] - 3.4, m[1] - 9], [m[0] - 1, m[1] - 9], [m[0] - 0.4, m[1]]]).flat('terrs', [[m[0] + 0.4, m[1] + 0.6], [m[0] + 0.8, m[1] - 7.6], [m[0] + 3, m[1] - 7.6], [m[0] + 3.8, m[1] + 0.6]]).flat('skin', ell(m[0] - 2.2, m[1] - 10.6, 1.5, 1.7, 10)).flat('skin', ell(m[0] + 1.9, m[1] - 9.2, 1.4, 1.6, 10)).flat('terrf', [[m[0] - 9, m[1] - 13], [m[0] - 6, m[1] - 17], [m[0], m[1] - 18.6], [m[0] + 6, m[1] - 16.4], [m[0] + 9, m[1] - 11.8]]); }
  g.raw(`<g class="snow">${[...Array(22)].map(() => { const k = p(...F.at(a + r() * (b - a), d + 4)); return `<circle cx="${R1(k[0])}" cy="${R1(k[1])}" r="${R1(0.5 + r() * 0.6)}" style="--w:${R1(-r() * 6)}s;--t:${R1(3.6 + r() * 3)}s"/>`; }).join('')}</g></g>`);
  g.on(F, 'rf2', [a + 12, d], [a + 26, d], [a + 8, c], [a, c], [a, c + 8]);
  return { g, box: box(g) };
}
export function record() {
  const g = new Pen(64); plinth(g, 78, 60); const z = 9, x = 8, y = 7, w = 62, d = 46;
  g.cast('sh2', x, y, w, d, 12, z); g.box('oak', x, y, z + 1.5, w, d, 9); g.shape('cremt', [[x + 1.6, y + 1.6, z + 10.5], [x + w - 1.6, y + 1.6, z + 10.5], [x + w - 1.6, y + d - 1.6, z + 10.5], [x + 1.6, y + d - 1.6, z + 10.5]]);
  const c = p(x + 25, y + 23, z + 10.5), e = p(x + 25, y + 23, z + 12.6);
  g.flat('sh2', ell(c[0] + 2, c[1] + 0.6, 20.6, 9.4, 40)).flat('grapf', ell(c[0], c[1], 20, 9.1, 40));
  g.raw(`<g transform="matrix(.866 .227 -.5 .393 ${R1(e[0])} ${R1(e[1])})"><g class="spin"><circle class="vinyl" r="20"/><circle class="gro" r="17.4"/><circle class="gro" r="14.8"/><circle class="gro" r="12"/><path class="glint" d="M0 0L-13.4-13.4A19 19 0 0 1-7-17.7ZM0 0L13.4 13.4A19 19 0 0 1 7 17.7Z"/><clipPath id="st-al"><circle r="9.4"/></clipPath><image href="/images/about/bitter-tea.jpg" x="-9.4" y="-9.4" width="18.8" height="18.8" clip-path="url(#st-al)" preserveAspectRatio="xMidYMid slice"/><circle class="hole" r=".9"/></g></g>`);
  { const b = p(x + 53, y + 38, z + 10.5); g.flat('alums', ell(b[0], b[1], 4.6, 2.1)).flat('alumt', ell(b[0], b[1] - 2, 4.6, 2.1)); g.line('arm', [x + 53, y + 38, z + 13.6], [x + 52, y + 20, z + 14.4], [x + 42.6, y + 12, z + 13.4]); g.box('grap', x + 40, y + 9.4, z + 12.6, 4, 3.6, 1.6, { edge: false }); }
  for (const k of [6, 13]) { const b = p(x + 55, y + k, z + 10.5); g.flat('alums', ell(b[0], b[1], 2, 0.95, 12)).flat('alumt', ell(b[0], b[1] - 1, 2, 0.95, 12)); }
  return { g, box: box(g, 5, 22) };
}
export const css3 = (() => {
  const d = ['.dx .warm{fill:url(#dx-pl);opacity:0}'], n = ['[data-theme="dark"] .dx .warm{opacity:.6}'], r = (c, a, b) => { d.push(`.dx .${c}{${a}}`); n.push(`[data-theme="dark"] .dx .${c}{${b}}`); };
  r('sky', 'fill:#D3E1E7', 'fill:#2B3C4A'); r('ray', 'fill:#FFF6DF;fill-opacity:.62', 'fill:#9DB7CC;fill-opacity:.07');
  r('beam', 'fill:#FFE9BF;opacity:0', 'fill:#FFE0A6;opacity:.13'); r('pool2', 'fill:#FFE9BF;opacity:0', 'fill:#FFE0A6;opacity:.34');
  r('leg', 'fill:none;stroke:#8E7053;stroke-width:1.5', 'fill:none;stroke:#3F352C;stroke-width:1.5'); r('pen', 'fill:none;stroke:#BB8D79;stroke-width:1.6;stroke-linecap:round', 'fill:none;stroke:#8E6A58;stroke-width:1.6;stroke-linecap:round');
  r('steam path', 'fill:none;stroke:#A9A49B;stroke-width:.9;stroke-linecap:round', 'fill:none;stroke:#C9CFD2;stroke-width:.9;stroke-linecap:round');
  r('stem', 'fill:none;stroke:#7C9076;stroke-width:1.7;stroke-linecap:round', 'fill:none;stroke:#4A6152;stroke-width:1.7;stroke-linecap:round'); r('spad', 'fill:none;stroke:#F2DFB4;stroke-width:2.2;stroke-linecap:round', 'fill:none;stroke:#C8AE79;stroke-width:2.2;stroke-linecap:round');
  r('pg', 'fill:none;stroke:#B7B0A3;stroke-width:.6;stroke-linecap:round', 'fill:none;stroke:#8D959A;stroke-width:.6;stroke-linecap:round'); r('arc', 'fill:none;stroke:#A9B5BB;stroke-width:.5;stroke-dasharray:1.4 1.6', 'fill:none;stroke:#7F8D95;stroke-width:.5;stroke-dasharray:1.4 1.6'); r('gh', 'fill:#BB8D79;stroke:#936755;stroke-width:.4', 'fill:#C58F77;stroke:#5E4034;stroke-width:.4');
  r('tv1', 'fill:#93A7B8', 'fill:#93A7B8'); r('tv2', 'fill:#B9C7D2', 'fill:#B9C7D2'); r('tv3', 'fill:#EDF1F3', 'fill:#E3E9EC'); r('snow circle', 'fill:#fff', 'fill:#fff');
  r('vinyl', 'fill:#2F3336', 'fill:#15181A'); r('gro', 'fill:none;stroke:#4A5053;stroke-width:.4', 'fill:none;stroke:#30363A;stroke-width:.4'); r('glint', 'fill:#fff;fill-opacity:.12', 'fill:#fff;fill-opacity:.08'); r('hole', 'fill:#F2EEE6', 'fill:#C9C5BD'); r('arm', 'fill:none;stroke:#8B979E;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round', 'fill:none;stroke:#8B979E;stroke-width:1.4;stroke-linecap:round;stroke-linejoin:round');
  return d.join('') + n.join('');
})();
