/**
 * The last stop: the same district, seen from the pavement. The four buildings are the ones from the home page,
 * drawn by the same functions with the camera at street level and the finest lines left out, because they are across the road.
 * We stand behind the shelter, so the tram pulls in on the far side of the glass with its doors toward us.
 *
 * Units are page units. y = 0 is the near kerb side of our pavement, up is negative.
 */
import { Pen, p, atStreet } from './pen.mjs';
import { tramArt } from './tram.mjs';
import { claris, loan, markit, pavilion } from './buildings.mjs';
import { tree, planter, person, lamp, ell, grass } from './nature.mjs';

const FAR = -48; // where the buildings meet the far pavement
const tooFine = new Set(['se', 'wd', 'ml', 'dl', 'dl2', 'rf2', 'sh3', 'fine', 'glide']);
const far = (make, x, k) => { const { g } = make(); g.out = g.out.filter((o) => !tooFine.has(o.cls)); return `<g transform="translate(${x} ${FAR}) scale(${k})">${g.svg()}</g>`; };
const band = (cls, a, b) => `<path class="${cls}" d="M-1200 ${a}H2800V${b}H-1200Z"/>`;
const n = (v) => Math.round(v * 10) / 10;

export const scene = () => atStreet(() => {
  const trees = (list) => { const g = new Pen(3); for (const [x, y, h, o] of list) tree(g, x + y * 1.76, -y / 0.17, h, o); return g.svg(); };
  // tree positions are given on the page: x across, y down
  const T = (list) => trees(list.map(([x, y, h, o]) => [x, y, h, o]));

  const back = [
    band('way3', FAR - 3, -40),
    far(claris, 40, 0.66), far(loan, 392, 0.72), far(markit, 946, 0.86), far(pavilion, 1262, 0.82),
    T([[352, FAR + 3, 74, { seed: 14, leaves: 110, spread: 0.24 }], [606, FAR + 3, 88, { seed: 27, leaves: 120, spread: 0.27, kind: 'mp' }], [896, FAR + 3, 70, { seed: 33, leaves: 110, spread: 0.3 }], [1540, FAR + 3, 84, { seed: 61, leaves: 110, spread: 0.23 }]]),
  ].join('');

  const road = [
    band('curb', -41, -39.4), band('way', -39.4, -8), band('sh2', -39.4, -37.6), band('bed', -18.6, -9.4), band('track', -16.6, -16), band('track', -11.8, -11.1),
    band('curb', -8, -5.6), band('way3', -5.6, -4.4), band('way2', -4.4, 60),
    `<path class="fine" d="${[...Array(76)].map((_, i) => `M${i * 48 - 1000} -4.4l-19 64`).join('')}M-1200 13.6H2800"/>`,
  ].join('');

  return { back, road, stop: shelter(), front: near() };
});

/** the shelter: a thin roof on four slim posts, glass on our side, open to the road */
function shelter() {
  const g = new Pen(51), X = 706, Y = -46, W = 172, D = 40, H = 68, at = (x, y, z) => [X + x, Y + y, z];
  const box = (m, x, y, z, w, d, h, o = {}) => g.box(m, X + x, Y + y, z, w, d, h, { wire: false, edge: false, ...o });
  const F = g.front(Y), q = (cls, u0, v0, u1, v1) => g.quad(F, cls, X + u0, v0, X + u1, v1);
  // ground: slab, the shadow of the roof, and the light that falls through it in the evening
  g.shape('gc', [at(-16, -8, 0), at(W + 22, -8, 0), at(W + 44, D + 14, 0), at(4, D + 14, 0)]);
  { const c = p(...at(W / 2, D / 2 - 14, 0)); g.flat('pool', ell(c[0], c[1], 150, 17, 28)); }
  box('conc', -4, 0, 0, W + 8, D, 1.6, { edge: true });
  // the open side, further from us
  for (const x of [0, W - 2.4]) box('alum', x, D - 3, 1.6, 2.4, 2.4, H - 1.6);
  // side panes
  for (const x of [1, W - 1]) { const w = g.side(X + x); g.quad(w, 'paneS', Y + 3, 8, Y + D - 4, H - 6); g.rule(w, 'pe', [Y + 3, 8], [Y + D - 4, 8], [Y + D - 4, H - 6]); }
  // bench: two oak boards on steel blades
  for (const x of [16, 52, 88]) box('grap', x, 14, 1.6, 2, 12, 13);
  g.cast('sh2', X + 10, Y + 12, 88, 16, 3, 1.6);
  box('oak', 10, 12, 14.6, 88, 7, 2.4, { edge: true }); box('oak', 10, 20.4, 14.6, 88, 7, 2.4, { edge: true });
  box('oak', 10, 27, 22, 88, 1.6, 6, { edge: true });
  // someone early
  person(g, X + 152, Y + 24, 1.6, { coat: 'terrf', step: 0, h: 38 });
  // our side: three panes and a route board
  for (const [a, b] of [[3, 57], [59, 113], [115, W - 3]]) {
    q('pane', a, 7, b, H - 6); g.on(F, 'glint', [X + a + 16, H - 6], [X + a + 27, H - 6], [X + a + 8, 7], [X + a, 7], [X + a, 16]); g.on(F, 'glint2', [X + a + 32, H - 6], [X + a + 35, H - 6], [X + a + 16, 7], [X + a + 13, 7]);
    g.rule(F, 'pe', [X + a, 7], [X + b, 7], [X + b, H - 6], [X + a, H - 6], [X + a, 7]);
  }
  q('dotsband', 3, 31, 113, 31.8);
  for (const x of [0, 57, 113, W - 2.4]) box('alum', x, -1.2, 1.6, 2.4, 2.4, H - 1.6);
  for (const x of [57, 113]) q('sh2', x + 2.4, 7, x + 4.4, H - 6);
  // the route board: four stops, the four projects
  g.open('route');
  q('sh2', 121.6, 17, 146.6, 53); q('grapf', 120, 18, 145, 54); q('board', 121.4, 19.4, 143.6, 52.6); q('petrf', 121.4, 48.4, 143.6, 52.6);
  { const S = [[127, 43.5], [127, 37], [134, 30.5], [134, 24]], P = S.map(([u, v]) => p(X + u, Y, v)); g.raw(`<path class="line" d="M${P.map((a) => a.map(n).join(' ')).join('L')}"/>`); P.forEach((a, i) => { g.raw(`<circle class="st s${i}" cx="${n(a[0])}" cy="${n(a[1])}" r="1.9"/>`); q('mark', S[i][0] + 3.4, S[i][1] - 0.5, S[i][0] + [8, 10, 6, 8][i], S[i][1] + 0.5); }); }
  g.close();
  // roof: one thin plate, carried past the posts. A light strip under it, a line of petrol along its edge
  g.line('lt', at(4, 2, H - 0.6), at(W - 4, 2, H - 0.6)); g.quad(F, 'lamp', X + 2, H - 14, X + W - 2, H - 1);
  g.shape('sh', [at(-2, 0, H), at(W + 2, 0, H), at(W + 2, 0, H - 4), at(-2, 0, H - 4)]);
  box('alum', -18, -9, H, W + 42, D + 16, 4.2, { edge: true }); g.quad(g.front(Y - 9), 'petrf', X - 18, H + 0.1, X + W + 24, H + 1.3);
  for (let k = 1; k < 7; k++) g.line('fine', at(-18 + k * 30.6, -9, H + 4.2), at(-18 + k * 30.6, D + 7, H + 4.2));
  // the stop sign
  const sx = W + 58, S = g.front(Y - 2); g.cast('sh', X + sx, Y - 2, 1.8, 1.8, 40);
  box('grap', sx, -2, 0, 1.8, 1.8, 82); g.quad(S, 'sh2', X + sx + 1.8, 60, X + sx + 3.4, 81); box('petr', sx - 7.2, -3, 62, 16, 1.4, 19, { edge: true });
  { const V = g.front(Y - 3), u = X + sx - 7.2; g.quad(V, 'cremt', u + 3.6, 70, u + 12.4, 77.4).quad(V, 'petrf', u + 4.8, 72.8, u + 11.2, 76).quad(V, 'cremt', u + 4.6, 69, u + 6.4, 70).quad(V, 'cremt', u + 9.6, 69, u + 11.4, 70).quad(V, 'cremt', u + 4, 65.2, u + 12, 66); }
  return g.svg();
}

/** what stands closest to us */
function near() {
  const g = new Pen(52), at = (x, y) => [x + y * 1.76, -y / 0.17];
  lamp(g, ...at(566, 9), 128, 'po3'); lamp(g, ...at(1188, 9), 128, 'po3');
  const T = (x, y, h, o) => tree(g, ...at(x, y), h, o);
  T(280, 14, 118, { seed: 21, leaves: 190, spread: 0.27 }); T(1246, 14, 132, { seed: 71, leaves: 190, spread: 0.21 }); T(1540, 15, 104, { seed: 52, leaves: 160, spread: 0.3 });
  const P = (x, y, w, s, o) => planter(g, ...at(x, y), w, 26, 12, { seed: s, ...o });
  P(596, 12, 66, 13, {}); P(1080, 12, 62, 47, { plant: 'grass' }); P(330, 12, 80, 23, { plant: 'grass' }); P(1424, 13, 78, 61, {});
  person(g, ...at(500, 15), 0, { coat: 'pe2', bag: true, h: 40 });
  return g.svg();
}

/** the tram from the home page, larger, because here we stand beside it. Its doors open */
export const tramAtStop = () => atStreet(() => tramArt(new Pen(9), { doors: true }).svg());
