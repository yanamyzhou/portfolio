/**
 * The tram. A small two-car electric tram, drawn as a solid with a rounded nose at each end, so it belongs to whatever camera is looking at it.
 * It runs straight across the page: x along the track (0 is its middle), y away from you, z up. 112 long and 25 high beside people who are 18.
 */
import { ell } from './nature.mjs';
import { p } from './pen.mjs';
import { tram as size } from './numbers.js';

const H = size.w / 2, R = 5.5;
//  the section of the body: depth, height, and how far the nose has leaned back by then
const SEC = [[-6.3, 2, 2], [-7, 3.8, 0.7], [-7, 11.6, 0], [-6.4, 20.8, 3.2], [-5.4, 23.4, 4.8], [-3, 25, 8], [3, 25, 8], [5.4, 23.4, 4.8]];
const TURN = [0, 0.5, 1, 1.5708];
const mid = (z) => { let i = 0; while (i < 4 && SEC[i + 1][1] < z) i++; const [a, b] = [SEC[i], SEC[i + 1]], t = (z - a[1]) / (b[1] - a[1]); return a.map((v, k) => v + (b[k] - v) * t); };
/** a point on the skin: along the body, or around the nose (turn, side) */
const skin = ([y, z, lean], turn, side) => [side * (H - lean - R + R * Math.sin(turn)), y * Math.cos(turn), z];

export function tramArt(g, { doors = false } = {}) {
  const wall = (cls, x0, z0, x1, z1) => { const zs = [z0, ...SEC.slice(1, 5).map((s) => s[1]).filter((z) => z > z0 && z < z1), z1], L = zs.map(mid); return g.shape(cls, [...L.map((s) => [x0, s[0], s[1]]), ...L.reverse().map((s) => [x1, s[0], s[1]])]); };
  const rule = (cls, x, z0, z1) => { const a = mid(z0), b = mid(z1); return g.line(cls, [x, a[0], a[1]], [x, b[0], b[1]]); };
  // around a nose, between two heights
  const nose = (cls, z0, z1, side, from = 0) => { for (let i = from; i < 3; i++) { const a = mid(z0), b = mid(z1), c = typeof cls === 'function' ? cls(i) : cls; g.shape(c, [skin(a, TURN[i], side), skin(a, TURN[i + 1], side), skin(b, TURN[i + 1], side), skin(b, TURN[i], side)]); } };

  // what it stands on
  g.shape('sh', [[-H + 4, -8, 0], [H + 1, -8, 0], [H + 7, -3, 0], [H + 7, 7, 0], [-H + 10, 7, 0], [-H + 1, 0, 0]]);
  for (const x of [-36, 36]) { g.shape('grapf', [[x - 11, -5, 0.5], [x + 11, -5, 0.5], [x + 13, -5, 4], [x - 13, -5, 4]]); for (const d of [-6, 6]) { const q = p(x + d, -5.4, 2.4); g.flat('tyre', ell(q[0], q[1], 2.5, 2.4, 14)).flat('alums', ell(q[0], q[1], 1.1, 1.05, 10)); } }
  g.shape('graps', [[-H + 9, -4, 1.4], [H - 9, -4, 1.4], [H - 9, -4, 4], [-H + 9, -4, 4]]);

  // the body, strip by strip from the skirt to the roof
  const strips = ['pears', 'pearf', 'pearf', 'pearf', 'pearf', 'peart', 'peart'];
  for (let i = 0; i < 7; i++) {
    const a = SEC[i], b = SEC[i + 1], cut = (s) => H - s[2] - R;
    g.shape(strips[i], [[-cut(a), a[0], a[1]], [cut(a), a[0], a[1]], [cut(b), b[0], b[1]], [-cut(b), b[0], b[1]]]);
    if (i < 5) for (const side of [-1, 1]) for (let k = 0; k < 3; k++) { const q = [skin(a, TURN[k], side), skin(a, TURN[k + 1], side), skin(b, TURN[k + 1], side), skin(b, TURN[k], side)]; g.shape(strips[i], q); if (side > 0) g.shape(['sh3', 'sh2', 'sh'][k], q); else if (k) g.shape('sh3', q); }
  }
  // one band of dark frame with the glass set into it, carried around both ends
  const zb = 12.4, zt = 20.6, cut = H - R - 1.6;
  wall('tfr', -cut, zb - 0.5, cut, zt + 0.5);
  for (const side of [-1, 1]) { nose('tfr', zb - 0.5, zt + 0.5, side); nose('tg', zb, zt - 0.2, side); nose('tl', zb, zt - 0.2, side); if (side > 0) nose('sh2', zb, zt, side, 1); }
  const pane = (a, b) => { wall('tg', a, zb, b, zt).shape('dk', [[a, mid(18.6)[0], 18.6], [b, mid(18.6)[0], 18.6], [b, mid(zt)[0], zt], [a, mid(zt)[0], zt]]); for (let x = a + 1.6; x < b - 3.4; x += 4.7) wall('seat', x, zb, x + 2.6, zb + 3.1); wall('tl', a, zb, b, zt); };
  for (const s of [-1, 1]) for (const [a, b] of [[2.2, 9.6], [10.4, 17.6], [31.4, 38.4], [39.2, 47.6]]) pane(...(s < 0 ? [-b, -a] : [a, b]));
  for (const [a, w] of [[3, 4], [33, 4], [-15, 5], [-44, 4]]) g.shape('trf', [[a + 3, mid(zt)[0], zt], [a + 3 + w, mid(zt)[0], zt], [a + w - 1, mid(zb)[0], zb], [a - 1, mid(zb)[0], zb]]);
  // the stripe, the skirt line, the joint between the two cars
  wall('petrf', -H + R + 0.4, 9.7, H - R - 0.4, 11); for (const s of [-1, 1]) nose('petrf', 9.7, 11, s); nose('sh2', 9.7, 11, 1, 1);
  g.line('fine', [-H + 7, -7, 3.8], [H - 7, -7, 3.8]);
  wall('grapf', -1.3, 2.6, 1.3, 24); for (const x of [-0.5, 0.5]) rule('dl', x, 3, 23.6);
  // doors: two pairs, glazed almost to the floor
  for (const c of size.doors) {
    const a = c - 6, b = c + 6, z0 = 3.2, z1 = 21.2;
    wall('tfr', a - 0.6, z0 - 0.4, b + 0.6, z1 + 0.5);
    if (doors) {
      wall('inside', a, z0, b, z1).shape('tl', [[a, -7, z0], [b, -7, z0], [b, mid(z1)[0], z1], [a, mid(z1)[0], z1]]); rule('pole', c, z0 + 0.6, z1);
      const q = [[a, z0], [b, z0], [b, z1], [a, z1]].map(([x, z]) => p(x, mid(z)[0], z)); g.out.push({ clip: q, id: 'dxd' + (c > 0 ? 1 : 0) });
    }
    for (const [x0, x1, n] of [[a, c, 'l'], [c, b, 'r']]) { if (doors) g.open('leaf ' + n); wall('pears', x0 + 0.15, z0, x1 - 0.15, z1); wall('tg', x0 + 0.9, z0 + 1.5, x1 - 0.9, z1 - 0.8); wall('tl', x0 + 0.9, z0 + 1.5, x1 - 0.9, z1 - 0.8); if (doors) g.close(); }
    if (doors) g.out.push({ shut: 1 }); else rule('dl', c, z0, z1);
  }
  // Hand-lettered AZ on the enamel panel, repeated on the footer tram.
  wall('petrf', 6, 3.8, 17, 10);
  const enamel = (...a) => g.line('chalk', ...a.map(([x,z])=>[x,mid(z)[0],z]));
  enamel([7,5],[8.8,9],[10.5,5]); enamel([7.8,6.45],[9.9,6.45]);
  enamel([11.8,9],[15.5,9],[11.8,5],[15.6,5]);
  // roof: two slim equipment covers
  g.shape('sh3', [[-H + 12, -3, 25], [H - 12, -3, 25], [H - 12, -1.6, 25], [-H + 12, -1.6, 25]]);
  for (const [x, w] of [[-42, 24], [-12, 7], [8, 30]]) g.box('pear', x, -1.8, 25, w, 3.6, 1.5, { edge: false });
  // lamps, and the number of the line
  for (const [s, c] of [[1, 'head'], [-1, 'tail']]) { const q = p(...skin(mid(7.2), 0.78, s)); g.flat(c, ell(q[0], q[1], 1, 0.75, 12)); }
  wall('display', 33.2, 21.4, 40.8, 23.2); { const d = mid(22.3)[0], S = (...a) => g.line('led', ...a.map(([x, z]) => [x, d, z])); S([35.4, 21.75], [36.5, 21.75], [36.5, 22.85], [35.4, 22.85], [35.4, 21.75]); S([38.1, 22.85], [38.1, 21.75]); }
  return g;
}
