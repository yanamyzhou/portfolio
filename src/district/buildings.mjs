/** The four project buildings. Origin is the front left corner at ground level. */
import { Pen, p, random, facing, around } from './pen.mjs';
import { tree, grass, shrub, planter, person, ell } from './nature.mjs';

/** 01 CLARIS: a research building. Open at the base, a clear bay in the middle where you can see how the floors connect. */
export function claris() {
  const g = new Pen(11), s = new Pen(12), r = random(77);
  s.cast('gd2', 0, 0, 200, 104, 214); s.cast('gd1', 14, 14, 172, 82, 172, 0, 0); s.shape('gc', [[14, 8, 0], [204, 8, 0], [208, 104, 0], [186, 100, 0], [30, 98, 0]]);

  // base: a recessed glass lobby between two concrete cores
  g.box('conc', 14, 14, 0, 172, 82, 46);
  let F = g.front(14), R = g.side(186);
  for (const v of [15, 30]) g.rule(F, 'se', [14, v], [44, v]).rule(F, 'se', [164, v], [186, v]).rule(R, 'se', [14, v], [34, v]);
  g.rule(F, 'se', [29, 0], [29, 46]).rule(F, 'se', [175, 0], [175, 46]);
  g.room(F, 44, 1, 164, 42, (i) => {
    i.shape('fl', [[40, 14, 1], [170, 14, 1], [170, 60, 1], [40, 60, 1]]).shape('inb', [[40, 60, 1], [170, 60, 1], [170, 60, 60], [40, 60, 60]]).shape('inn', [[44, 14, 1], [44, 60, 1], [44, 60, 60], [44, 14, 60]]);
    i.quad(i.front(59), 'mistf', 66, 0, 104, 60);
    for (let k = 0; k < 6; k++) i.line('dl', [70 + k * 6, 59, 1], [70 + k * 6, 59, 60]);
    i.box('oak', 74, 38, 1, 28, 8, 10, { wire: false });
    for (const x of [64, 112, 150]) i.box('fros', x, 44, 1, 3.5, 3.5, 60, { wire: false });
    for (const y of [22, 32, 42, 52]) i.line('lt', [50, y, 41.4], [160, y, 41.4]);
    i.box('grap', 122, 40, 1, 16, 6, 6, { wire: false }); person(i, 90, 32, 1, { coat: 'pe2', step: 0 }); person(i, 146, 30, 1, { coat: 'pe3', h: 17 });
  });
  g.quad(F, 'lr', 44, 1, 164, 42);
  for (const u of [64, 84, 104, 112, 124, 144]) g.rule(F, 'mu', [u, 1], [u, 42]);
  g.rule(F, 'mu', [44, 31], [104, 31], [164, 31]).rule(F, 'po', [104, 1], [104, 31]).rule(F, 'po', [124, 1], [124, 31]).rule(F, 'rl', [113, 12], [113, 19]).rule(F, 'rl', [115.5, 12], [115.5, 19]);
  g.on(F, 'rf', [56, 42], [72, 42], [58, 1], [42 + 2, 1]).on(F, 'rf2', [134, 42], [156, 42], [142, 1], [120, 1]);
  g.window(R, 'conc', 36, 2, 88, 40, 5, { bars: [0.25, 0.5, 0.75], rails: [0.72], lit: true });
  // everything under the overhang is in shade
  g.quad(F, 'sh', 14, 32, 186, 46).quad(F, 'sh', 14, 22, 186, 46).quad(F, 'sh2', 14, 10, 186, 22).quad(R, 'sh', 14, 32, 96, 46).quad(R, 'sh2', 14, 24, 96, 32);
  s.shape('spill', [[44, 14, 0], [164, 14, 0], [176, -34, 0], [26, -34, 0]]);
  g.box('conc', 96, 6, 0, 38, 8, 1.6, { wire: false });

  // main volume: three floors of curtain wall, carried past the base
  const z0 = 46, z1 = 172, lv = 42; F = g.front(0); R = g.side(200);
  g.box('alum', 0, 0, z0, 200, 104, z1 - z0);
  g.quad(F, 'gf', 3, z0 + 4, 197, z1 - 3).quad(R, 'gs', 3, z0 + 4, 101, z1 - 3);
  for (let l = 0; l < 3; l++) for (let c = 0; c < 20; c++) {
    if (c > 10 && c < 17) continue;
    const u = 3 + c * 9.7, v = z0 + 4 + l * lv, q = r();
    if (q < 0.2) g.quad(F, 'wh', u, v, u + 9.7, v + 38); else if (q < 0.36) g.quad(F, 'dk', u, v, u + 9.7, v + 38);
    if (r() < (l === 1 ? 0.8 : 0.36)) { g.quad(F, l === 1 ? 'lh' : 'lw', u, v + 8, u + 9.7, v + 37); if (r() < 0.6) g.quad(F, 'gd', u + 2, v + 9, u + 6 + r() * 3, v + 13 + r() * 6); }
  }
  for (let l = 0; l < 3; l++) for (let c = 0; c < 10; c++) { const u = 3 + c * 9.8, v = z0 + 4 + l * lv, q = r(); if (q < 0.25) g.quad(R, 'dk', u, v, u + 9.8, v + 38); else if (q > 0.62) g.quad(R, l === 1 ? 'lh' : 'lw', u, v + 8, u + 9.8, v + 37); }
  // spandrels and ceilings behind the glass
  for (let l = 0; l < 3; l++) { const v = z0 + 4 + l * lv; g.quad(F, 'dk', 3, v, 197, v + 6).quad(R, 'dk', 3, v, 101, v + 6); }

  // the clear bay: floors, a stair that climbs through all three, and the lines that tie them together
  const a = 109, b = 167;
  g.room(F, a, z0 + 3, b, z1 - 3, (i) => {
    i.shape('cb', [[90, 52, 40], [190, 52, 40], [190, 52, 190], [90, 52, 190]]).shape('cb2', [[a, 0, 40], [a, 52, 40], [a, 52, 190], [a, 0, 190]]);
    for (let k = 0; k < 11; k++) i.line('ml', [100 + k * 8, 52, 40], [100 + k * 8, 52, 190]);
    for (let l = 0; l < 4; l++) {
      const v = z0 + 2 + l * lv, w = [0, 26, 14, 30][l];
      i.quad(i.front(52), 'sh2', 80, v + 27, 200, v + 39); i.box('fros', 80, w, v - 3, 120, 60, 3.4, { wire: false });
      if (l < 3) {
        i.line('lt', [112, 40, v + 37], [170, 40, v + 37]);
        i.box('oak', 120 + l * 9, 38, v + 0.4, 20, 7, 7, { wire: false }); person(i, [150, 124, 156][l], [34, 40, 34][l], v + 0.4, { coat: ['pe3', 'pe2', 'terrf'][l], step: 0, h: 16 });
        // glass balustrade
        i.quad(i.front(w), 'wh', 80, v, 200, v + 8).line('rl', [80, w, v + 8], [200, w, v + 8]);
      }
    }
    // stair
    for (let l = 0; l < 3; l++) {
      const v = z0 + 2 + l * lv, up = l % 2 === 0, x0 = up ? 122 : 158, x1 = up ? 158 : 122, y = 20;
      i.shape('grapf', [[x0, y, v], [x0, y, v + 3.4], [x1, y, v + lv + 0.4], [x1, y, v + lv - 3]]).shape('alumt', [[x0, y, v + 3.4], [x0, y + 9, v + 3.4], [x1, y + 9, v + lv + 0.4], [x1, y, v + lv + 0.4]]);
      for (let k = 1; k < 9; k++) { const t = k / 9; i.line('dl', [x0 + (x1 - x0) * t, y, v + 3.4 + (lv - 3) * t], [x0 + (x1 - x0) * t, y + 9, v + 3.4 + (lv - 3) * t]); }
      i.line('rl', [x0, y, v + 11], [x1, y, v + lv + 8]);
    }
  });
  g.quad(F, 'lr', a, z0 + 3, b, z1 - 3);
  g.open('knit').line('kn', [a, 0, z0 + 27], [b, 0, z0 + 27], [b, 0, z0 + 27 + lv], [a, 0, z0 + 27 + lv], [a, 0, z0 + 27 + lv * 2], [b, 0, z0 + 27 + lv * 2]).close();
  for (const u of [a, 128.3, 147.6, b]) g.rule(F, 'mu', [u, z0 + 3], [u, z1 - 3]);
  for (let l = 1; l < 3; l++) g.rule(F, 'mu', [a, z0 + 2 + l * lv], [b, z0 + 2 + l * lv]);
  g.on(F, 'rf2', [a + 14, z1 - 3], [a + 32, z1 - 3], [a, z0 + 52], [a, z0 + 88]).on(F, 'rf2', [a + 38, z1 - 3], [a + 44, z1 - 3], [a + 6, z0 + 3], [a, z0 + 3]);
  for (const u of [a - 1.6, b]) g.quad(F, 'grapf', u, z0 + 3, u + 1.6, z1 - 3);

  // floor bands, then vertical fins in front of them, each with its own thin shadow
  for (let l = 1; l < 3; l++) { const v = z0 + 2 + l * lv; for (const [w, x0, x1, k] of [[F, 0, a - 1.6, 'f'], [F, b + 1.6, 200, 'f'], [R, 0, 104, 's']]) g.trace(w, [[x0, v - 1.6], [x1, v - 1.6]], false).trace(w, [[x0, v + 2], [x1, v + 2]], false).quad(w, 'sh2', x0, v - 5, x1, v - 1.6).quad(w, 'alum' + k, x0, v - 1.6, x1, v + 2).rule(w, 'hl', [x0, v + 2], [x1, v + 2]); }
  for (let c = 0; c <= 20; c++) { const u = 3 + c * 9.7; if (u > a - 3 && u < b + 2) continue; g.quad(F, 'sh', u + 1.1, z0 + 4, u + 3, z1 - 3); g.quad(F, 'alumt', u - 0.5, z0 + 1, u + 1.1, z1).trace(F, [[u, z0], [u, z1]], false); }
  for (let c = 0; c <= 10; c++) { const u = 3 + c * 9.8; g.quad(R, 'alumf', u - 0.4, z0 + 1, u + 0.8, z1).quad(R, 'dk', u + 0.8, z0 + 1, u + 2, z1); }
  g.on(F, 'rf', [30, z1 - 3], [58, z1 - 3], [12, z0 + 42], [3, z0 + 42], [3, z0 + 72]).on(F, 'rf2', [70, z1 - 3], [80, z1 - 3], [30, z0 + 4], [20, z0 + 4]);
  g.line('hl', [0, 0, z1], [200, 0, z1], [200, 104, z1]).line('hl', [200, 0, z1], [200, 0, z0]);
  g.quad(F, 'alumf', 0, z0, 200, z0 + 2.4).quad(R, 'alums', 0, z0, 104, z0 + 2.4);

  for (let l = 0; l < 3; l++) { const v = z0 + 2 + l * lv, up = l % 2 === 0; g.trace(F, [[up ? 122 : 158, v], [up ? 158 : 122, v + lv]], false).trace(F, [[up ? 122 : 158, v + 5], [up ? 158 : 122, v + lv + 5]], false); }
  // terrace on the left, where the top floors step back
  g.shape('concf', [[3, 3, z1], [70, 3, z1], [70, 101, z1], [3, 101, z1]]);
  for (let k = 1; k < 7; k++) g.line('gm', [3, 3 + k * 14, z1], [60, 3 + k * 14, z1]);
  for (let k = 1; k < 5; k++) g.line('gm', [3 + k * 14, 3, z1], [3 + k * 14, 101, z1]);
  g.box('oak', 8, 74, z1, 42, 22, 1.4, { wire: false }); for (let k = 1; k < 6; k++) g.line('wd', [8, 74 + k * 3.7, z1 + 1.4], [50, 74 + k * 3.7, z1 + 1.4]);
  tree(g, 20, 84, 40, { seed: 21, z: z1 + 1, leaves: 80, spread: 0.32 });
  planter(g, 8, 46, 9, 22, 6, { z: z1, seed: 31, m: 'fros' }); person(g, 34, 60, z1, { coat: 'pe2', step: 0 }); person(g, 40, 56, z1, { coat: 'pe1', step: 0 });
  planter(g, 10, 8, 40, 8, 6, { z: z1, seed: 5, m: 'fros', plant: 'grass' });

  // top volume: graphite, louvered, slid forward to the right
  const t0 = z1 + 5, t1 = 226; F = g.front(6); R = g.side(214);
  g.shape('sh', [[58, 0, z1], [200, 0, z1], [200, 6, z1], [58, 6, z1]]);
  g.box('grap', 66, 12, z1, 134, 84, 6, { wire: false });
  g.box('mist', 58, 6, t0, 156, 92, t1 - t0);
  g.quad(F, 'gf', 61, t0 + 4, 211, t1 - 5).quad(R, 'gs', 9, t0 + 4, 95, t1 - 5);
  for (let c = 0; c < 12; c++) if (r() < 0.55) g.quad(F, 'lw', 61 + c * 12.5, t0 + 5, 73.5 + c * 12.5, t1 - 14);
  for (let c = 0; c < 6; c++) if (r() < 0.5) g.quad(R, 'lw', 9 + c * 14.3, t0 + 5, 23 + c * 14.3, t1 - 14);
  g.on(F, 'rf', [96, t1 - 5], [124, t1 - 5], [106, t0 + 4], [78, t0 + 4]).on(F, 'rf2', [170, t1 - 5], [178, t1 - 5], [160, t0 + 4], [152, t0 + 4]);
  for (let c = 1; c < 12; c++) g.rule(F, 'mu', [61 + c * 12.5, t0 + 4], [61 + c * 12.5, t1 - 5]);
  for (let k = 0; k < 9; k++) { const v = t0 + 8 + k * 4.4; g.quad(F, 'grapf', 61, v, 211, v + 1).rule(F, 'hl', [61, v + 1], [211, v + 1]).quad(R, 'graps', 9, v, 95, v + 1); }
  // roof
  g.parapet('mist', 'concf', 58, 6, t1, 156, 92, 3.5, 4);
  for (let k = 0; k < 4; k++) { const x = 80 + k * 15; g.shape('sh2', [[x + 1, 20, t1], [x + 14, 20, t1], [x + 14, 44, t1], [x + 1, 44, t1]]); g.shape('graps', [[x, 20, t1 + 1], [x + 12, 20, t1 + 1], [x + 12, 42, t1 + 6], [x, 42, t1 + 6]]).line('ml', [x + 4, 20, t1 + 1], [x + 4, 42, t1 + 6]).line('ml', [x + 8, 20, t1 + 1], [x + 8, 42, t1 + 6]).line('ml', [x, 31, t1 + 3.5], [x + 12, 31, t1 + 3.5]); }
  g.cast('sh', 152, 34, 40, 40, 13, t1); g.box('alum', 152, 34, t1, 40, 40, 13);
  for (let k = 1; k < 6; k++) g.rule(g.front(34), 'dl', [155, t1 + k * 2.1], [189, t1 + k * 2.1]).rule(g.side(192), 'dl', [37, t1 + k * 2.1], [71, t1 + k * 2.1]);
  g.box('alum', 84, 60, t1, 52, 20, 3, { wire: false }); g.shape('gf', [[86, 62, t1 + 3], [134, 62, t1 + 3], [134, 78, t1 + 3], [86, 78, t1 + 3]]); for (let k = 1; k < 5; k++) g.line('ml', [86 + k * 9.6, 62, t1 + 3], [86 + k * 9.6, 78, t1 + 3]);
  // terrace rail last: it is closest to you
  g.shape('wh', [[0.5, 0.5, z1], [58, 0.5, z1], [58, 0.5, z1 + 10], [0.5, 0.5, z1 + 10]]).line('rl', [0.5, 0.5, z1 + 10], [58, 0.5, z1 + 10]); for (let k = 0; k < 6; k++) g.line('rl', [0.5 + k * 11.5, 0.5, z1], [0.5 + k * 11.5, 0.5, z1 + 10]);
  return { g, s };
}

/** 02 Commercial Loan Portal: a stone banking hall. The same module repeated, floor over floor, around one clear entrance. */
export function loan() {
  const g = new Pen(21), s = new Pen(22), r = random(41), W = 184, D = 120, H = 146;
  s.cast('gd2', 0, 0, W, D, 176); s.cast('gd1', 0, 0, W, D, H); s.shape('gc', [[-6, -24, 0], [W + 8, -8, 0], [W + 9, D + 2, 0], [W, D, 0], [0, 0, 0]]);
  g.box('lime', 0, 0, 0, W, D, H);
  let F = g.front(0), R = g.side(W);
  // stone coursing
  for (let k = 1; k < 13; k++) { const v = k * 11; g.rule(F, 'se', [0, v], [W, v]).rule(R, 'se', [0, v], [D, v]); }
  for (let k = 0; k < 13; k++) for (let c = 0; c < 9; c++) if (r() < 0.5) { const u = 6 + c * 20.4 + (k % 2 ? 5 : 0); g.rule(F, 'se', [u, k * 11], [u, k * 11 + 11]); if (c < 6) g.rule(R, 'se', [u, k * 11], [u, k * 11 + 11]); }
  for (let i = 0; i < 26; i++) { const u = 6 + Math.floor(r() * 9) * 20.4, k = Math.floor(r() * 12); g.quad(F, i % 2 ? 'wh' : 'sh3', u - 6, k * 11, u + 6, k * 11 + 11); }
  g.quad(F, 'sh3', 0, 0, W, 8).quad(R, 'sh2', 0, 0, D, 8);
  // base course
  g.box('conc', -1.5, -1.5, 0, W + 3, 1.5, 7, { wire: false }); g.box('conc', W, -1.5, 0, 1.5, D + 1.5, 7, { wire: false });
  // window bays: nine across, six deep. The middle three make room for the entrance
  const bay = W / 9, dep = 8, win = (w, u, v0, v1, o = {}) => g.window(w, 'lime', u, v0, u + 11.4, v1, dep, { glass: 'lg', ...o });
  for (let c = 0; c < 9; c++) {
    const u = c * bay + 4.5, mid = c > 2 && c < 6;
    if (!mid) win(F, u, 16, 52, { rails: [0.68], lit: r() < 0.6 });
    win(F, u, 68, 137, { rails: [0.46, 0.54], lit: false });
    g.quad(F, 'lavef', u + 3.8, 99, u + 11.4, 106.5); // a lavender-gray panel marks each floor
    if (r() < 0.5) g.quad(F, 'lw', u + 3.8, 107, u + 11.4, 130); if (r() < 0.4) g.quad(F, 'lw', u + 3.8, 72, u + 11.4, 98);
  }
  for (let c = 0; c < 6; c++) {
    const u = c * 20 + 4.4;
    win(R, u, 16, 52, { rails: [0.68], lit: r() < 0.5 }); win(R, u, 68, 137, { rails: [0.46, 0.54] });
    g.quad(R, 'laves', u, 99, u + 2, 106.5);
  }
  // slim projecting fins between the upper bays, each casting its own shadow
  for (let c = 0; c <= 9; c++) { const u = Math.min(c * bay, W - 1.2) + (c === 0 ? 1.2 : 0); g.quad(F, 'sh', u + 1.2, 62, u + 4.4, 142).quad(F, 'limet', u - 1.6, 60, u + 1.2, 142).quad(F, 'limes', u + 0.5, 60, u + 1.2, 142); }
  for (let c = 0; c <= 6; c++) g.quad(R, 'limef', Math.min(c * 20 - 0.8, D - 1.8), 60, Math.min(c * 20 + 0.8, D), 142).quad(R, 'sh', Math.min(c * 20 + 0.8, D), 60, Math.min(c * 20 + 2.6, D), 142);
  g.trace(F, [[0, 99], [W, 99]], false).trace(F, [[0, 106.5], [W, 106.5]], false);
  // belt course
  g.quad(F, 'sh', 0, 52.5, W, 57).quad(R, 'sh2', 0, 52, D, 57); g.box('lime', -2, -2, 57, W + 4, 2, 4, { wire: false }); g.box('lime', W, -2, 57, 2, D + 2, 4, { wire: false });
  // the entrance: one tall glazed opening and the hall behind it
  const a = 3 * bay + 3, b = 6 * bay - 3;
  g.room(F, a, 7.8, b, 53, (i) => {
    i.shape('fl', [[40, 0, 7.8], [150, 0, 7.8], [150, 54, 7.8], [40, 54, 7.8]]).shape('inb', [[40, 54, 0], [150, 54, 0], [150, 54, 80], [40, 54, 80]]).shape('inn', [[a, 0, 0], [a, 54, 0], [a, 54, 80], [a, 0, 80]]);
    for (let k = 0; k < 9; k++) i.quad(i.front(54), 'limes', 62 + k * 9, 0, 64 + k * 9, 80);
    for (const y of [16, 32, 46]) i.box('lime', a + 5, y, 7.8, 5, 5, 70, { wire: false }).line('lt', [a + 14, y, 50], [b + 10, y, 50]);
    i.box('oak', 82, 40, 7.8, 32, 6, 9, { wire: false }); person(i, 98, 34, 7.8, { coat: 'pe2', step: 0, h: 16 }); person(i, 88, 16, 7.8, { coat: 'pe1', bag: true, h: 16 });
  });
  g.quad(F, 'lr', a, 7.8, b, 53).quad(F, 'sh', a, 36, b, 53).quad(F, 'sh2', a, 24, b, 36).quad(F, 'sh', a, 7.8, a + 5, 53);
  for (let k = 1; k < 6; k++) g.rule(F, k === 3 ? 'po' : 'mu', [a + (b - a) * k / 6, 7.8], [a + (b - a) * k / 6, k === 3 ? 34 : 53]);
  g.rule(F, 'mu', [a, 34], [b, 34]).on(F, 'rf', [a + 8, 53], [a + 20, 53], [a + 6, 7.8], [a, 7.8], [a, 24]);
  // a stone surround, standing proud of the wall, so the way in reads from across the plaza
  for (const u of [a - 6, b]) g.quad(F, 'sh', u + 6, 7, u + 9, 53).box('lime', u, -4.5, 5, 6, 4.5, 49, { wire: false }); g.quad(F, 'sh', a - 6, 49.5, b + 6, 53).box('lime', a - 7, -5.5, 52, b - a + 14, 5.5, 5.4, { wire: false });
  g.rule(F, 'rl', [90.5, 17], [90.5, 25]).rule(F, 'rl', [93.6, 17], [93.6, 25]);
  s.shape('spill', [[a, -24, 0], [b, -24, 0], [b + 16, -62, 0], [a - 22, -62, 0]]);
  // steps
  for (let k = 0; k < 3; k++) { g.box('lime', 48, -24 + k * 7, 0, 88, 24 - k * 7, 2.6 * (k + 1), { wire: k === 0 }); }
  for (const x of [38, 136]) { g.box('conc', x, -20, 0, 10, 20, 9, { wire: false }); shrub(g, x + 5, -14, 9, 5.4, x); shrub(g, x + 5, -5, 9, 5.4, x + 3); }
  // canopy: a thin steel plate on two blades
  g.box('alum', a - 4, -22, 0, 1.4, 1.4, 47, { wire: false, edge: false }).box('alum', b + 2, -22, 0, 1.4, 1.4, 47, { wire: false, edge: false });
  g.box('alum', a - 9, -25, 47, b - a + 18, 25, 2.8); g.line('lt', [a - 7, -25, 46.6], [b + 7, -25, 46.6]);
  for (let k = 1; k < 7; k++) g.line('dl', [a - 9 + k * 10.4, -25, 49.8], [a - 9 + k * 10.4, 0, 49.8]);
  // cornice
  g.quad(F, 'sh', 0, 137, W, H).quad(F, 'sh2', 0, 132, W, 137).quad(R, 'sh', 0, 138, D, H);
  g.box('lime', -4, -4, H, W + 8, D + 8, 5); g.box('alum', -4, -4, H + 5, W + 8, D + 8, 1, { wire: false });
  // attic, set back, with a colonnade
  const z = H + 6; g.shape('concf', [[-2, -2, z], [W + 2, -2, z], [W + 2, D + 2, z], [-2, D + 2, z]]); g.cast('sh', 18, 18, W - 36, D - 36, 26, z);
  g.box('conc', 18, 18, z, W - 36, D - 36, 24); F = g.front(18); R = g.side(W - 18);
  g.quad(F, 'gf', 22, z + 3, W - 22, z + 20).quad(R, 'gs', 21, z + 3, D - 21, z + 20);
  for (let c = 0; c < 14; c++) { const u = 22 + c * 10; if (r() < 0.5) g.quad(F, 'lw', u, z + 3, u + 10, z + 20); }
  for (let c = 0; c < 8; c++) { const u = 21 + c * 9.75; if (r() < 0.5) g.quad(R, 'lw', u, z + 3, u + 9.75, z + 20); }
  for (let c = 0; c <= 14; c++) { const u = 21 + c * 10; g.quad(F, 'sh2', u + 2.2, z, u + 4.4, z + 22).quad(F, 'limet', u, z, u + 2.2, z + 22); }
  for (let c = 0; c <= 8; c++) { const u = 19.5 + c * 9.75; g.quad(R, 'limed', u, z, u + 1.8, z + 22); }
  g.quad(F, 'sh', 18, z + 18, W - 18, z + 23); g.box('lime', 13, 13, z + 23, W - 26, D - 26, 4);
  g.parapet('lime', 'concf', 13, 13, z + 27, W - 26, D - 26, 3.4, 5);
  // a long skylight over the hall
  g.box('alum', 50, 44, z + 27, 84, 30, 3, { wire: false }); g.shape('gf', [[52, 46, z + 30], [132, 46, z + 30], [132, 72, z + 30], [52, 72, z + 30]]).shape('lw', [[52, 46, z + 30], [132, 46, z + 30], [132, 72, z + 30], [52, 72, z + 30]]);
  for (let k = 1; k < 10; k++) g.line('ml', [52 + k * 8, 46, z + 30], [52 + k * 8, 72, z + 30]); g.line('ml', [52, 59, z + 30], [132, 59, z + 30]);
  person(g, 60, -34, 0, { coat: 'pe1', bag: true }); person(g, 128, -10, 5.2, { coat: 'pe3', step: 0.6 });
  return { g, s };
}

/** the word on the fascia, as outlines (Outfit SemiBold, the type of the project itself) */
const SIGN = [[[0.67,0.0],[0.67,5.55],[2.17,5.55],[2.17,0.0]],[[4.29,0.0],[4.29,3.28],[4.25,3.58],[4.15,3.83],[3.98,4.03],[3.76,4.18],[3.51,4.27],[3.23,4.3],[3.03,4.29],[2.86,4.25],[2.69,4.18],[2.54,4.09],[2.41,3.97],[2.31,3.83],[2.23,3.66],[2.19,3.48],[2.17,3.28],[1.59,3.56],[1.62,3.98],[1.71,4.35],[1.87,4.68],[2.08,4.98],[2.34,5.22],[2.63,5.41],[2.98,5.56],[3.34,5.64],[3.73,5.67],[4.11,5.64],[4.45,5.55],[4.77,5.41],[5.07,5.21],[5.32,4.97],[5.52,4.69],[5.68,4.35],[5.77,3.98],[5.8,3.56],[5.8,0.0]],[[7.91,0.0],[7.91,3.28],[7.88,3.58],[7.78,3.83],[7.61,4.03],[7.38,4.18],[7.13,4.27],[6.85,4.3],[6.66,4.29],[6.49,4.25],[6.32,4.18],[6.16,4.09],[6.04,3.97],[5.93,3.83],[5.86,3.66],[5.81,3.48],[5.8,3.28],[4.93,3.48],[5.0,3.92],[5.11,4.3],[5.29,4.64],[5.52,4.95],[5.79,5.2],[6.11,5.4],[6.46,5.55],[6.84,5.64],[7.23,5.67],[7.64,5.64],[8.01,5.55],[8.35,5.41],[8.66,5.21],[8.92,4.96],[9.13,4.67],[9.29,4.32],[9.39,3.94],[9.42,3.52],[9.42,0.0]],[[13.08,-0.11],[12.58,-0.07],[12.13,0.06],[11.71,0.26],[11.32,0.55],[11.01,0.9],[10.75,1.3],[10.56,1.76],[10.45,2.25],[10.41,2.77],[10.45,3.31],[10.56,3.8],[10.75,4.25],[11.02,4.67],[11.33,5.01],[11.71,5.29],[12.14,5.5],[12.59,5.63],[13.08,5.67],[13.47,5.64],[13.82,5.56],[14.14,5.43],[14.44,5.24],[14.69,5.02],[14.9,4.76],[15.06,4.45],[15.16,4.13],[15.2,3.78],[15.2,1.78],[15.16,1.42],[15.06,1.1],[14.9,0.8],[14.68,0.54],[14.44,0.31],[14.14,0.13],[13.81,-0.01],[13.46,-0.09],[13.08,-0.11]],[[13.35,1.28],[13.75,1.33],[14.09,1.46],[14.38,1.7],[14.6,2.01],[14.72,2.37],[14.77,2.78],[14.75,3.07],[14.69,3.32],[14.59,3.56],[14.45,3.77],[14.29,3.95],[14.09,4.09],[13.87,4.2],[13.62,4.26],[13.35,4.28],[13.08,4.26],[12.84,4.19],[12.62,4.09],[12.42,3.94],[12.26,3.77],[12.13,3.56],[12.03,3.32],[11.97,3.06],[11.95,2.78],[11.97,2.49],[12.03,2.23],[12.13,2.0],[12.26,1.78],[12.43,1.61],[12.62,1.47],[12.85,1.36],[13.09,1.3],[13.35,1.28]],[[14.69,0.0],[14.69,1.49],[14.93,2.85],[14.69,4.19],[14.69,5.55],[16.18,5.55],[16.18,0.0]],[[17.63,0.0],[17.63,5.55],[19.14,5.55],[19.14,0.0]],[[19.14,3.07],[18.55,3.46],[18.67,4.11],[18.86,4.64],[19.15,5.08],[19.53,5.41],[20.01,5.61],[20.57,5.67],[20.84,5.65],[21.08,5.61],[21.3,5.54],[21.51,5.43],[21.7,5.29],[21.88,5.11],[20.94,4.03],[20.85,4.11],[20.75,4.18],[20.64,4.23],[20.51,4.27],[20.37,4.29],[20.23,4.3],[19.92,4.27],[19.66,4.16],[19.44,4.0],[19.27,3.75],[19.17,3.45],[19.14,3.07]],[[26.28,0.0],[24.13,2.86],[26.27,5.55],[28.0,5.55],[25.5,2.52],[25.55,3.25],[28.12,0.0]],[[22.74,0.0],[22.74,8.31],[24.24,8.31],[24.24,0.0]],[[28.92,0.0],[28.92,5.55],[30.44,5.55],[30.44,0.0]],[[29.68,6.45],[29.45,6.48],[29.25,6.56],[29.07,6.7],[28.94,6.88],[28.86,7.08],[28.83,7.31],[28.86,7.54],[28.94,7.75],[29.07,7.92],[29.25,8.07],[29.45,8.15],[29.68,8.18],[29.92,8.15],[30.13,8.06],[30.3,7.92],[30.43,7.74],[30.51,7.54],[30.53,7.31],[30.51,7.08],[30.43,6.88],[30.3,6.7],[30.12,6.56],[29.92,6.48],[29.68,6.45]],[[32.71,0.0],[32.71,7.87],[34.21,7.87],[34.21,0.0]],[[31.41,4.23],[31.41,5.55],[35.51,5.55],[35.51,4.23]]];

/** 03 markit: the neighborhood grocer. Oak, sage, and shelves worth looking at. */
export function markit() {
  const g = new Pen(31), s = new Pen(32), r = random(19), W = 196, D = 112;
  s.cast('gd2', 84, 0, 112, D, 116); s.cast('gd1', 0, 0, W, D, 62); s.shape('gc', [[-4, -16, 0], [W + 3, -6, 0], [W + 8, D, 0], [W, D, 0], [0, 0, 0]]);
  g.box('crem', 0, 0, 0, W, D, 62);
  let F = g.front(0), R = g.side(W);
  g.quad(F, 'concf', 0, 0, W, 5).trace(F, [[0, 47], [W, 47]], false).trace(F, [[131, 0], [157, 0], [157, 42], [131, 42]]);
  // the shop window
  const jars = (i, x0, x1, y, z, k) => { for (let x = x0; x < x1 - 3; x += 3.4) { const h = 3 + r() * 3.6, c = ['fr1', 'fr2', 'fr3', 'fr4', 'sagef', 'cremf', 'fr5', 'oakf'][Math.floor(r() * 8)]; i.quad(i.front(y), c, x, z, x + 2.5, z + h); if (k && r() < 0.4) i.quad(i.front(y), 'cremt', x, z + h * 0.3, x + 2.5, z + h * 0.62); } };
  const heap = (i, x, y, z, w, d, c, R0 = 1.7) => { for (let v = d - 1; v > 0; v -= 2.8) for (let u = 1; u < w; u += 2.9) { const q = p(x + u + r() * 0.6, y + v, z + 0.8 + r() * 1.2); i.flat(c, ell(q[0], q[1], R0, R0 * 0.94, 7)); if (r() < 0.5) i.flat('wh', ell(q[0] - 0.5, q[1] - 0.5, 0.45, 0.4, 6)); } };
  const crate = (i, x, y, z, w, d, c, o = {}) => { i.box('oak', x, y, z, w, d, 5, { wire: false }); i.shape('oaks', [[x + 0.8, y + 0.8, z + 5], [x + w - 0.8, y + 0.8, z + 5], [x + w - 0.8, y + d - 0.8, z + 5], [x + 0.8, y + d - 0.8, z + 5]]); i.line('wd', [x, y, z + 2.5], [x + w, y, z + 2.5], [x + w, y + d, z + 2.5]); if (c === 'leaf') for (let k = 0; k < w / 4; k++) shrub(i, x + 2.5 + k * 4, y + d / 2, z + 3.4, 3.2, 50 + k + x, 12); else heap(i, x, y, z + 5, w, d, c, o.R); };
  g.room(F, 10, 5, 126, 43, (i) => {
    i.shape('fl', [[0, 0, 5], [140, 0, 5], [140, 46, 5], [0, 46, 5]]).shape('inb', [[0, 46, 0], [150, 46, 0], [150, 46, 70], [0, 46, 70]]).shape('inn', [[10, 0, 0], [10, 46, 0], [10, 46, 70], [10, 0, 70]]);
    // back wall of shelves
    for (let k = 0; k < 4; k++) { const z = 10 + k * 9; i.box('oak', 26, 42, z - 1.2, 108, 4, 1.2, { wire: false }); jars(i, 28, 132, 43, z, true); }
    for (const x of [26, 53, 80, 107, 133]) i.box('oak', x, 41, 5, 1.6, 4, 44, { wire: false, edge: false });
    // an island of produce
    i.cast('sh2', 34, 14, 66, 14, 9, 5); i.box('sage', 34, 14, 5, 66, 14, 8, { wire: false });
    crate(i, 36, 15, 13, 14, 12, 'fr1'); crate(i, 52, 15, 13, 14, 12, 'fr2'); crate(i, 68, 15, 13, 14, 12, 'leaf'); crate(i, 84, 15, 13, 14, 12, 'fr3');
    for (const x of [44, 68, 92]) { i.line('dl', [x, 20, 60], [x, 20, 40]); const q = p(x, 20, 38.5); i.flat('grapf', [[q[0] - 3.4, q[1] + 1.4], [q[0] - 1, q[1] - 1.8], [q[0] + 1, q[1] - 1.8], [q[0] + 3.4, q[1] + 1.4]]).flat('ltf', ell(q[0], q[1] + 1.7, 2.2, 1, 8)); }
    person(i, 112, 22, 5, { coat: 'terrf', step: 0, h: 17 }); person(i, 24, 26, 5, { coat: 'pe3', step: 0, h: 16, bag: true });
  });
  g.quad(F, 'lr', 10, 5, 126, 43).on(F, 'rf', [30, 43], [46, 43], [24, 5], [10, 5], [10, 8]).on(F, 'rf2', [82, 43], [100, 43], [76, 5], [58, 5]);
  const post = (u, w = 2) => g.trace(F, [[u, 5], [u + w, 5], [u + w, 43], [u, 43]]).quad(F, 'sh2', u + w, 5, u + w + 1.6, 43).quad(F, 'oakf', u, 5, u + w, 44).rule(F, 'wd', [u + w, 5], [u + w, 44]);
  for (const u of [8.5, 38, 67, 96, 125]) post(u); g.quad(F, 'oakf', 8, 41.5, 160, 44.5).quad(F, 'oakf', 8, 4, 127, 6).quad(F, 'oaks', 8, 4, 127, 4.6);
  for (const [u0, u1] of [[40, 67], [98, 125]]) g.rule(F, 'wd', [u0, 34], [u1, 34]);
  // door
  g.quad(F, 'gf', 131, 1, 157, 42).quad(F, 'lw', 131, 1, 157, 42); g.on(F, 'rf', [141, 42], [150, 42], [140, 1], [131, 1]);
  for (const u of [129, 143.2, 157]) g.quad(F, 'sagef', u, 0, u + 2.4, 42).rule(F, 'dl', [u + 2.4, 0], [u + 2.4, 42]); g.quad(F, 'sagef', 130, 0, 158, 7).quad(F, 'sagef', 130, 34, 158, 36).rule(F, 'po', [141.4, 15], [141.4, 24]).rule(F, 'po', [147.4, 15], [147.4, 24]);
  // oak boarding by the door
  g.quad(F, 'oakf', 162, 3, 194, 46); for (let u = 164; u < 194; u += 2.6) g.rule(F, 'wd', [u, 3], [u, 46]);
  g.quad(F, 'sagef', 170, 20, 186, 36).quad(F, 'cremt', 171.4, 21.4, 184.6, 34.6); for (let k = 0; k < 4; k++) g.rule(F, 'dl', [173.4, 31.6 - k * 2.6], [182 - (k % 2) * 3, 31.6 - k * 2.6]);
  // fascia and the shop's own name
  g.quad(F, 'cremf', 0, 47, W, 62).rule(F, 'se', [0, 47], [W, 47]);
  for (const c of SIGN) g.shape('sign', c.map(([u, v]) => [17 + u, 0, 51.4 + v]));
  // side wall
  g.quad(R, 'oaks', 0, 5, 26, 58); for (let u = 2; u < 26; u += 2.6) g.rule(R, 'wd', [u, 5], [u, 58]);
  g.window(R, 'crem', 34, 14, 66, 46, 4, { bars: [0.33, 0.66], rails: [0.7], lit: true }); g.window(R, 'crem', 74, 14, 104, 46, 4, { bars: [0.5], rails: [0.7], lit: true });
  planter(g, W, 34, 8, 70, 8, { m: 'oak', seed: 61 });
  // roof terrace over the shop
  g.box('sage', -2, -2, 62, W + 4, D + 4, 3); g.parapet('sage', 'oakt', -2, -2, 65, W + 4, D + 4, 3, 2.4);
  for (let k = 1; k < 26; k++) g.line('wd', [3, 2 + k * 4.2, 65], [86, 2 + k * 4.2, 65]);
  planter(g, 6, 94, 62, 12, 7, { z: 65, m: 'crem', seed: 71 });
  tree(g, 20, 78, 34, { seed: 44, z: 65, leaves: 70, spread: 0.34 });
  // two chairs and a table
  const tb = p(50, 46, 72.5); g.line('po', [50, 46, 65], [50, 46, 72.5]); g.flat('oaks', ell(tb[0], tb[1] + 0.8, 7, 4)).flat('oakt', ell(tb[0], tb[1], 7, 4)); g.flat('cremt', ell(tb[0] - 2, tb[1] - 0.6, 1.4, 0.9, 8)).flat('fr2', ell(tb[0] + 2, tb[1] - 0.8, 1.1, 1.1, 8));
  for (const [x, y] of [[36, 48], [58, 32]]) { g.box('sage', x, y, 69, 6.5, 6.5, 1.2, { wire: false, edge: false }); for (const q of [[0, 0], [6.5, 0], [6.5, 6.5]]) g.line('po', [x + q[0], y + q[1], 65], [x + q[0], y + q[1], 69]); g.quad(g.front(y + 6.5), 'sagef', x, 70, x + 6.5, 78); }
  planter(g, 6, 6, 74, 9, 6, { z: 65, m: 'crem', seed: 77 });
  // the upper floor: an oak box with one large window
  const x0 = 88, z = 65, h = 52, w2 = W - x0 + 2; g.cast('sh2', x0, 4, w2, D - 8, 20, z);
  g.box('oak', x0, 2, z, w2, D - 6, h); F = g.front(2); R = g.side(x0 + w2);
  for (let u = x0 + 2.6; u < x0 + w2; u += 3) g.rule(F, 'wd', [u, z], [u, z + h]).trace(F, u > x0 + 66 ? [[u, z], [u, z + h]] : [[u, z], [u, z + 9]], false); for (let u = 4; u < D - 5; u += 3) g.rule(R, 'wd', [u, z], [u, z + h]);
  for (let k = 0; k < 17; k++) { const u = x0 + 2.6 + Math.floor(r() * 35) * 3; g.quad(F, ['rf2', 'sh3', 'sh2'][k % 3], u, z, Math.min(u + 3, x0 + w2), z + h); if (k < 12) { const v = 4 + Math.floor(r() * 33) * 3; g.quad(R, ['rf2', 'sh3'][k % 2], v, z, Math.min(v + 3, D - 4), z + h); } }
  g.quad(F, 'sagef', x0 + 13, z + 9, x0 + 65, z + 42).quad(F, 'sages', x0 + 63.6, z + 9, x0 + 65, z + 42);
  g.room(F, x0 + 16, z + 12, x0 + 62, z + 39, (i) => {
    i.shape('inb', [[80, 34, z], [180, 34, z], [180, 34, z + 60], [80, 34, z + 60]]).shape('inn', [[x0 + 16, 0, z], [x0 + 16, 34, z], [x0 + 16, 34, z + 60], [x0 + 16, 0, z + 60]]).shape('fl', [[80, 2, z + 9], [180, 2, z + 9], [180, 34, z + 9], [80, 34, z + 9]]);
    i.quad(i.front(33), 'sagef', x0 + 34, z + 26, x0 + 46, z + 42).quad(i.front(33), 'cremt', x0 + 35.5, z + 27.5, x0 + 44.5, z + 40.5); i.box('oak', x0 + 36, 14, z + 9, 24, 9, 8, { wire: false });
    person(i, x0 + 32, 20, z + 9, { coat: 'sagef', step: 0, h: 17 }); person(i, x0 + 54, 24, z + 9, { coat: 'terrf', step: 0, h: 18 });
    const q = p(x0 + 48, 18, z + 34); i.line('dl', [x0 + 48, 18, z + 60], [x0 + 48, 18, z + 36]).flat('cremt', ell(q[0], q[1], 4.4, 3));
  });
  g.quad(F, 'lr', x0 + 16, z + 12, x0 + 62, z + 39).on(F, 'rf', [x0 + 28, z + 39], [x0 + 39, z + 39], [x0 + 27, z + 12], [x0 + 16, z + 12]);
  for (const u of [31.3, 46.6]) g.rule(F, 'mu', [x0 + u, z + 12], [x0 + u, z + 39]);
  g.box('sage', x0 + 13, -4, z + 6, 52, 6, 5, { wire: false }); for (let k = 0; k < 7; k++) k % 3 === 1 ? grass(g, x0 + 15 + k * 7, -3, z + 11, 6, 3, 80 + k, 9, 8) : shrub(g, x0 + 17 + k * 7.4, -1, z + 10, 4, 90 + k, 16);
  for (const u of [74, 88]) g.window(F, 'oak', x0 + u, z + 11, x0 + u + 9, z + 39, 3.5, { rails: [0.55], lit: u === 74 });
  for (const u of [14, 40, 66]) g.window(R, 'oak', u, z + 11, u + 16, z + 39, 3.5, { bars: [0.5], lit: u !== 40 });
  g.box('sage', x0 - 2, 0, z + h, w2 + 4, D - 2, 3.4); g.parapet('sage', 'concf', x0 - 2, 0, z + h + 3.4, w2 + 4, D - 2, 3, 3);
  for (let k = 0; k < 3; k++) { const x = x0 + 14 + k * 28; g.box('alum', x, 34, z + h + 3, 20, 30, 3, { wire: false }); g.shape('gf', [[x + 2, 36, z + h + 6], [x + 18, 36, z + h + 6], [x + 18, 62, z + h + 6], [x + 2, 62, z + h + 6]]).line('ml', [x + 10, 36, z + h + 6], [x + 10, 62, z + h + 6]).line('ml', [x + 2, 49, z + h + 6], [x + 18, 49, z + h + 6]); }
  // out front: crates under a canvas awning
  s.shape('spill', [[10, 0, 0], [160, 0, 0], [170, -36, 0], [-4, -36, 0]]);
  F = g.front(0);
  g.cast('sh', 12, -17, 52, 16, 9); for (let k = 0; k < 3; k++) { const x = 12 + k * 17.6; g.box('oak', x, -8, 0, 15.6, 7, 9, { wire: false }); crate(g, x, -9, 9, 15.6, 8, ['fr1', 'leaf', 'fr2', 'fr3', 'fr5', 'fr4'][k]); g.box('oak', x, -16, 0, 15.6, 7, 3, { wire: false }); crate(g, x, -17, 3, 15.6, 8, ['fr4', 'fr1', 'leaf', 'fr5', 'fr2', 'leaf'][k]); }
  g.quad(F, 'sh2', 6, 33, 162, 44);
  g.open('awn');
  const A = 6, B = 162, yo = -13, zt = 48.6, zb = 45, N = 13;
  g.quad(F, 'sh', A, 36, B + 4, 46).shape('sages', [[A, 0, 44], [B, 0, 44], [B, yo + 1, zb - 4], [A, yo + 1, zb - 4]]);
  for (let k = 0; k < N; k++) { const u = A + (B - A) * k / N, v = A + (B - A) * (k + 1) / N; g.shape(k % 2 ? 'cremf' : 'sagef', [[u, 0, zt], [v, 0, zt], [v, yo, zb], [u, yo, zb]]); }
  for (let k = 0; k < N; k++) { const u = A + (B - A) * k / N, v = A + (B - A) * (k + 1) / N; g.shape(k % 2 ? 'crems' : 'sages', [[u, yo, zb], [v, yo, zb], [v, yo, zb - 4.6], [u, yo, zb - 4.6]]); }
  g.shape('sages', [[B, 0, zt], [B, yo, zb], [B, yo, zb - 4.6], [B, 0, zb - 1.6]]).line('hl', [A, yo, zb], [B, yo, zb]).line('hl', [A, 0, zt], [B, 0, zt]);
  g.close(); if (g.wires) g.wire.push('M' + [[A, 0, zt], [A, yo, zb], [B, yo, zb], [B, 0, zt]].map((q) => p(...q).map((v) => v.toFixed(1)).join(' ')).join('L'));
  person(g, 142, -30, 0, { coat: 'pe3', bag: true, step: 1 });
  return { g, s };
}

/** 04 Designathon: an exhibition pavilion. A drum with a slanted roof, a white gallery, and one ribbon that ties them together. */
export function pavilion() {
  const g = new Pen(41), s = new Pen(42), r = random(8), cx = 126, cy = 58, R = 60;
  const circ = (rad, z, a0 = 0, a1 = 6.2832, k = 48) => [...Array(k + 1)].map((_, i) => { const t = a0 + (a1 - a0) * i / k; return [cx + rad * Math.cos(t), cy + rad * Math.sin(t), typeof z === 'function' ? z(t) : z]; });
  const top = (t) => 122 + 30 * Math.cos(t - 2.3); // the roof plane, high at the back left
  const shadow = [[circ(R, 0), 0], [circ(R, 0), 1]].flatMap(([c, k]) => c.map(([x, y], i) => { const h = k ? top(i / 48 * 6.2832) : 0; return [x + 0.5 * h, y + 0.4 * h, 0]; }));
  { const S = around(shadow); s.shape('gd1', S); s.flat('gd2', S.map((q) => p(...q)).map(([x, y]) => [x + 9, y - 1])); }
  s.cast('gd1', 0, 26, 96, 72, 56); s.shape('gc', circ(R + 3, 0));

  // the white gallery
  const W = 96, y0 = 26, D = 72, H = 56; g.box('fros', 0, y0, 0, W, D, H); let F = g.front(y0);
  for (let k = 1; k < 8; k++) g.rule(F, 'se', [k * 12, 0], [k * 12, H]); g.rule(F, 'se', [0, 44], [W, 44]);
  g.room(F, 7, 1, 70, 44, (i) => {
    i.shape('concf', [[0, 26, 1], [90, 26, 1], [90, 76, 1], [0, 76, 1]]).shape('frosf', [[0, 76, 0], [100, 76, 0], [100, 76, 70], [0, 76, 70]]).shape('fross', [[7, 26, 0], [7, 76, 0], [7, 76, 70], [7, 26, 70]]);
    const B = i.front(75.5), fr = (u, v, w, h, c) => i.quad(B, 'sh2', u + 1, v - 1, u + w + 1, v + h - 1).quad(B, 'grapf', u, v, u + w, v + h).quad(B, 'cremt', u + 0.8, v + 0.8, u + w - 0.8, v + h - 0.8).quad(B, c, u + 2, v + 2, u + w - 2, v + h - 2);
    fr(24, 14, 14, 18, 'rosef'); fr(42, 14, 10, 13, 'lavef'); fr(42, 29, 10, 8, 'sagef'); fr(56, 14, 20, 23, 'peacf');
    i.on(B, 'roses', [27, 16], [31, 26], [36, 16]).on(B, 'terrf', [60, 16], [66, 30], [74, 16]).on(B, 'cremt', [64, 24], [66, 30], [68.6, 24]);
    i.box('fros', 30, 46, 1, 9, 9, 11, { wire: false }); const q = p(34.5, 50.5, 17); i.flat('peacs', ell(q[0], q[1], 4.6, 4.6, 14)).flat('peacf', ell(q[0] - 1, q[1] - 1, 3.4, 3.4, 12)); i.box('fros', 56, 40, 1, 8, 8, 8, { wire: false }).box('lave', 58, 42, 9, 4, 4, 9, { wire: false });
    person(i, 46, 58, 1, { coat: 'pe1', step: 0, h: 17 }); person(i, 51, 56, 1, { coat: 'rosef', step: 0, h: 16 }); person(i, 22, 48, 1, { coat: 'pe2', step: 0, h: 17 });
    for (const y of [36, 50, 64]) i.line('lt', [4, y, 43], [74, y, 43]);
  }, 'none');
  g.quad(F, 'lr', 7, 1, 70, 44).quad(F, 'sh2', 7, 35, 70, 44); g.quad(F, 'fross', 7, 1, 9, 44); g.rule(F, 'dl', [7, 1], [7, 44], [70, 44], [70, 1]);
  g.parapet('fros', 'concf', 0, y0, H, W, D, 3, 3.4);
  // slanted rooflights on the gallery
  for (let k = 0; k < 4; k++) { const x = 8 + k * 14; g.shape('fross', [[x, 38, H], [x + 9, 38, H], [x + 9, 38, H + 8], [x, 38, H + 2]]).shape('gf', [[x, 38, H + 2], [x + 9, 38, H + 8], [x + 9, 88, H + 8], [x, 88, H + 2]]).shape('lw', [[x, 38, H + 2], [x + 9, 38, H + 8], [x + 9, 88, H + 8], [x, 88, H + 2]]).shape('fross', [[x + 9, 38, H], [x + 9, 88, H], [x + 9, 88, H + 8], [x + 9, 38, H + 8]]).line('hl', [x, 38, H + 2], [x + 9, 38, H + 8], [x + 9, 88, H + 8]); }

  // the drum. Angles -150 to 30 degrees face you
  const N = 36, a0 = facing(Math.cos(-2.75), Math.sin(-2.75)) > 0 ? -2.84 : -2.7, a1 = 0.62, at = (i) => a0 + (a1 - a0) * i / N, P = (rad, t, z) => [cx + rad * Math.cos(t), cy + rad * Math.sin(t), z];
  const lum = (t) => Math.cos(t) * -0.62 + Math.sin(t) * -0.78; // toward the sun
  const strip = (cls, rad, i, z0, z1) => g.shape(cls, [P(rad, at(i), z0), P(rad, at(i + 1), z0), P(rad, at(i + 1), typeof z1 === 'function' ? z1(at(i + 1)) : z1), P(rad, at(i), typeof z1 === 'function' ? z1(at(i)) : z1)]);
  const shade = (rad, z0, z1, k0 = 1) => { for (let i = 0; i < N; i++) { const l = lum(at(i + 0.5)); const c = l < -0.35 ? 'v4' : l < -0.05 ? 'v3' : l < 0.25 ? 'v2' : l < 0.6 ? 'v1' : l > 0.93 ? 'v0' : null; if (c && !(c === 'v0' && !k0)) strip(c, rad, i, z0, z1); } };
  // the ribbon: one bent sheet of enamelled steel. It leaves the plaza, climbs around the drum on brackets, joins the rim of the roof and becomes its crown
  const HR = 11, RR = R + 8, T0 = -1.9, T1 = 0.75, ramp = [], crown = [];
  { const A0 = [10, 4], A1 = [cx + RR * Math.cos(T0), cy + RR * Math.sin(T0)], d0 = [84, -20], d1 = [-Math.sin(T0) * 92, Math.cos(T0) * 92];
    for (let i = 0; i < 24; i++) { const t = i / 24, h = [2 * t ** 3 - 3 * t * t + 1, t ** 3 - 2 * t * t + t, -2 * t ** 3 + 3 * t * t, t ** 3 - t * t]; ramp.push({ x: h[0] * A0[0] + h[1] * d0[0] + h[2] * A1[0] + h[3] * d1[0], y: h[0] * A0[1] + h[1] * d0[1] + h[2] * A1[1] + h[3] * d1[1] }); }
    for (let i = 0; i <= 40; i++) { const t = T0 + (T1 - T0) * i / 40; ramp.push({ t, x: cx + RR * Math.cos(t), y: cy + RR * Math.sin(t) }); }
    for (let i = 0; i <= 84; i++) { const t = T1 + 6.2832 * i / 84; crown.push({ t, x: cx + RR * Math.cos(t), y: cy + RR * Math.sin(t), z: top(t) - 5 + 17 * ((1 + Math.cos(t - 2.3)) / 2) ** 1.5 }); }
    let l = 0; ramp.forEach((q, i) => { if (i) l += Math.hypot(q.x - ramp[i - 1].x, q.y - ramp[i - 1].y); q.s = l; }); ramp.forEach((q) => { q.z = 1 + (crown[0].z - 1) * (q.s / l) ** 1.3; });
    for (const L of [ramp, crown]) L.forEach((q, i) => { const m = L[Math.max(0, i - 1)], n = L[Math.min(L.length - 1, i + 1)], dx = n.x - m.x, dy = n.y - m.y, k = Math.hypot(dx, dy); q.nx = dy / k; q.ny = -dx / k; }); }
  const front = (q) => facing(q.nx, q.ny) > 0, TH = 3;
  const sheet = (L, want) => { for (let i = 0; i < L.length - 1; i++) { const u = L[i], v = L[i + 1]; if (!want(u)) continue; const o = (q, k, z) => [q.x + q.nx * k, q.y + q.ny * k, q.z + z], l = u.nx * -0.62 + u.ny * -0.78, f = front(u);
    if (f) { const c = Math.max(0, Math.min(7, Math.round(3.6 - l * 3.9))); g.shape('q' + c, [o(u, TH, 0), o(v, TH, 0), o(v, TH, HR), o(u, TH, HR)]); }
    else { const c = Math.max(0, Math.min(7, Math.round(3.6 + l * 3.9))); g.shape('i' + c, [o(u, 0, 0), o(v, 0, 0), o(v, 0, HR), o(u, 0, HR)]); }
    g.shape('lavet', [o(u, 0, HR), o(v, 0, HR), o(v, TH, HR), o(u, TH, HR)]); g.line('hl', o(u, f ? TH : 0, HR), o(v, f ? TH : 0, HR)); if (i % 12 === 6) g.line('dl2', o(u, f ? TH : 0, 0), o(u, f ? TH : 0, HR)); } };
  s.flat('gd1', [...ramp.slice(0, 30).map((q) => p(q.x + 0.5 * q.z, q.y + 0.4 * q.z)), ...ramp.slice(0, 30).reverse().map((q) => p(q.x + 0.5 * (q.z + HR), q.y + 0.4 * (q.z + HR)))]);
  sheet(crown, (q) => !front(q)); crown.forEach((q, i) => { if (i % 5 === 2 && !front(q)) g.line('br', P(R, q.t, top(q.t)), [q.x, q.y, q.z + 2]); });
  // glass base with slim columns
  for (let i = 0; i < N; i++) strip('gf', R - 7, i, 0, 44);
  for (let i = 0; i < N; i += 2) if (r() < 0.75) { strip('lw', R - 7, i, 2, 40); strip('lw', R - 7, i + 1, 2, 40); }
  shade(R - 7, 0, 44, 0);
  for (let i = 0; i <= N; i += 3) g.line('mu', P(R - 7, at(i), 0), P(R - 7, at(i), 44)); g.line('mu', ...circ(R - 7, 30, a0, a1, N)); g.line('hl', ...circ(R - 7, 1, a0, a1, N));
  for (const i of [7, 8, 22, 23]) strip('rf', R - 7, i, 0, 44);
  for (let i = 0; i < N; i++) strip('sh', R - 7, i, 28, 44);
  for (let i = 2; i < N; i += 5) { const c = P(R - 2, at(i), 0); g.shape('frost', [[c[0] - 1, c[1], 0], [c[0] + 1, c[1], 0], [c[0] + 1, c[1], 46], [c[0] - 1, c[1], 46]]).line('dl', [c[0] + 1, c[1], 0], [c[0] + 1, c[1], 46]); }
  // folded panels: each one is a slim facet, rising to the slanted edge
  for (let i = 0; i < N; i++) strip(i % 2 ? 'rosef' : 'roset', R, i, 44, top);
  shade(R, 44, top);
  for (let i = 0; i <= N; i++) g.line(i % 2 ? 'dl2' : 'ml', P(R, at(i), 44), P(R, at(i), top(at(i))));
  for (const [i, z, h] of [[9, 62, 26], [11, 62, 26], [13, 62, 26], [24, 60, 18], [26, 60, 18], [28, 60, 18]]) { strip('gd', R, i, z, z + h); strip('lw', R, i, z, z + h); }
  s.shape('pool', circ(R + 46, 0));
  // the cut line at the base, with light under it
  g.line('lt', ...circ(R - 0.5, 43.4, a0, a1, N)); g.line('hl', ...circ(R, 45, a0, a1, N));
  // roof: rim, sloping deck, a fan of glass
  g.shape('roset', circ(R, top)); g.line('hl', ...circ(R, top)); g.shape('roses', circ(R - 4, (t) => top(t) - 0.5));
  const deck = (rad) => (t) => 122 + 30 * (rad / R) * Math.cos(t - 2.3) - 3;
  g.shape('peact', circ(R - 5, deck(R - 5)).map(([x, y, z]) => [x + 1.4, y - 2, z]));
  // long rooflights running with the building, trimmed to the circle: even north light for the gallery below
  const hgt = (x, y) => 122 + 30 / R * Math.hypot(x - cx, y - cy) * Math.cos(Math.atan2(y - cy, x - cx) - 2.3) - 3;
  for (let k = 4; k >= -4; k--) { const y = cy + k * 11, l = Math.sqrt(Math.max(0, 49 * 49 - (k * 11 + 3) ** 2)); if (l < 12) continue; const q = (x, dy, dz = 0) => [x, y + dy, hgt(x, y + dy) + dz];
    g.shape('sh', [q(cx - l + 2, 0), q(cx + l + 3, 0), q(cx + l + 3, 7), q(cx - l + 2, 7)]).shape('roses', [q(cx - l, 0), q(cx + l, 0), q(cx + l, 0, 1.6), q(cx - l, 0, 1.6)]).shape('gf', [q(cx - l, 0, 1.6), q(cx + l, 0, 1.6), q(cx + l, 6, 3), q(cx - l, 6, 3)]).shape('lw', [q(cx - l, 0, 1.6), q(cx + l, 0, 1.6), q(cx + l, 6, 3), q(cx - l, 6, 3)]).line('hl', q(cx - l, 6, 3), q(cx + l, 6, 3));
    for (let x = cx - l + 9; x < cx + l; x += 9) g.line('ml', q(x, 0, 1.6), q(x, 6, 3)); }
  // wires for the drum
  const pt = (c) => 'M' + c.map((q) => p(...q).map((v) => v.toFixed(1)).join(' ')).join('L');
  g.wire.push(pt(circ(R, 0)), pt(circ(R, 44)), pt(circ(R, top))); for (let i = 0; i <= N; i += 3) g.wire.push(pt([P(R, at(i), 0), P(R, at(i), top(at(i)))]));
  g.hidden.push(pt([[cx, cy, 0], [cx, cy, 122]]), pt([[cx - R, cy, 44], [cx + R, cy, 44]]));

  // where it stands off the drum it throws a shadow on the panels
  for (const [L, lo, hi] of [[ramp, 0, 1], [crown, 0, 1]]) for (let i = 0; i < L.length - 1; i++) { const [u, v] = [L[i], L[i + 1]]; if (u.t === undefined || !front(u) || Math.sin(u.t) > 0.35) continue; const z = (q) => Math.min(q.z - 10, top(q.t) - 3); if (z(u) < 40) continue; g.shape('sh', [P(R + 0.2, u.t + 0.09, z(u)), P(R + 0.2, v.t + 0.09, z(v)), P(R + 0.2, v.t + 0.09, z(v) + 9), P(R + 0.2, u.t + 0.09, z(u) + 9)]); }
  // brackets first, then the sheet in front of them
  for (const L of [ramp, crown]) L.forEach((q, i) => { if (q.t !== undefined && i % 5 === 2 && front(q)) g.line('br', P(R, q.t, q.z + HR - 2), [q.x, q.y, q.z + HR - 2]); });
  for (const i of [9, 16]) { const q = ramp[i]; g.box('alum', q.x - 0.8, q.y + 0.6, 0, 1.6, 1.6, q.z + 2, { wire: false, edge: false }); g.cast('sh', q.x - 0.8, q.y + 0.6, 1.6, 1.6, q.z); }
  sheet(crown, front); sheet(ramp, front);
  { const c = ramp.filter(front).map((q) => p(q.x + q.nx * 3, q.y + q.ny * 3, q.z + HR * 0.55)); g.out.push({ cls: 'glide', attr: ' pathLength="100"', segs: [{ pts: c, close: false }] }); }
  for (const L of [ramp, crown]) g.wire.push(pt(L.map((q) => [q.x, q.y, q.z])), pt(L.map((q) => [q.x, q.y, q.z + HR])));
  person(g, 40, -30, 0, { coat: 'pe2', step: 1 }); person(g, 84, -44, 0, { coat: 'rosef', step: 0.4 }); person(g, 90, -46, 0, { coat: 'pe1', step: 0.4, h: 17 });
  return { g, s };
}
