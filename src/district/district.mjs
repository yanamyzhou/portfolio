/**
 * The home page scene: the four buildings, the ground, planting, people and the tram.
 * Two uses of one set of drawings: still() is finished SVG for the page as it arrives, and measured() is the same
 * marks with their real positions in space, so the browser can look at them from any height.
 */
import { Pen, p, atAngle, alongPage, hull } from './pen.mjs';
import { claris, loan, markit, pavilion } from './buildings.mjs';
import { tree, planter, person, bench, lamp } from './nature.mjs';
import { tramArt } from './tram.mjs';
import { city } from './numbers.js';

/** ground position from a distance across the page (X) and a distance toward you (G) */
const at = (X, G) => [X * 0.8660254 + G * 0.5, X * 0.5 - G * 0.8660254];
const make = { claris, jpmorganchase: loan, markit, 'orange-county-designathon': pavilion };
// where each building's front left corner stands: across, and how far back
const spots = {
  wide: { claris: [54, -102], jpmorganchase: [346, -112], markit: [640, -99], 'orange-county-designathon': [932, -98] },
  tall: { claris: [10, -100], jpmorganchase: [191, -106], markit: [8, -99], 'orange-county-designathon': [193, -98] },
};
const rows = { claris: 232, jpmorganchase: 232 }; // on phones the first two stand in a street of their own, higher up
const T = (g, X, G, h, o) => tree(g, ...at(X, G), h, o), P = (g, X, G, ...o) => planter(g, ...at(X, G), ...o), M = (g, X, G, o) => person(g, ...at(X, G), 0, o);

// A ceramic moon vase with an asymmetric branch and a jasmine tea on the bench.
function studioWalk(g) {
  const [x,y]=at(964,7);
  g.cast('sh',x,y,17,14,11);
  g.box('lime',x,y,0,17,14,10);
  const line=(cls,...pairs)=>g.line(cls,...pairs.map(([a,z])=>[x+a,y+6,z]));
  const vase=[[5,10],[2,14],[1,19],[3,23],[7,25],[7,28],[11,28],[11,25],[15,22],[16,17],[14,13],[12,10],[5,10]];
  g.shape('terrf',vase.map(([a,z])=>[x+a,y+6,z])); line('nib',...vase);
  line('chalk',[5,22],[3.5,19],[4,16]);
  line('nib',[9,28],[5,36],[-4,41],[-7,48]);
  line('etch',[9,28],[13,36],[21,38]); line('etch',[5,36],[5,45],[9,50]);
  for(const [a,z,d] of [[-6,45,-1],[5,42,1],[15,36,1],[1,38,-1]]) {
    g.shape('lf1',[[a,z],[a+d*3,z+4],[a+d*8,z+5],[a+d*4,z]].map(([u,v])=>[x+u,y+6,v]));
  }
  for(const [a,z] of [[-7,48],[9,50],[21,38]]) for(const [u,v] of [[0,1],[-2,0],[2,0]]) {
    g.shape('mp2',[[0,0],[-1,2],[1,3],[2,1]].map(([i,j])=>[x+a+u+i,y+6,z+v+j]));
  }
  const [u,v]=at(566,-40);
  g.box('oak',u+4,v+2,6.6,4,4,6); g.box('crem',u+3.7,v+1.7,12.6,4.6,4.6,1);
  g.line('nib',[u+6,v+3,13],[u+7,v+3,17]);
}

const paving = (X0, X1, G0, G1, sheet = false) => (g) => {
  if (sheet) g.shape('pv', [[...at(X0, G0), 0], [...at(X1, G0), 0], [...at(X1, G1), 0], [...at(X0, G1), 0]]);
  // seams in the paving, cut to the part of the ground you can see
  const u = 32, cut = (X, G, dX, dG) => { let a = -1e9, b = 1e9; for (const [v, d, lo, hi] of [[X, dX, X0, X1], [G, dG, G0, G1]]) { const s = [(lo - v) / d, (hi - v) / d].sort((x, y) => x - y); a = Math.max(a, s[0]); b = Math.min(b, s[1]); } if (b > a) g.line('gg', [...at(X + dX * a, G + dG * a), 0], [...at(X + dX * b, G + dG * b), 0]); };
  for (let i = -60; i < 60; i++) { cut(i * u * 0.8660254, i * u * 0.5, 0.5, -0.8660254); cut(i * u * 0.5, -i * u * 0.8660254, 0.8660254, 0.5); }
};
/** two fine rails set flush in the paving */
const rails = (X0, X1, track) => (g) => {
  g.shape('bed', [[...at(X0, track - 9), 0], [...at(X1, track - 9), 0], [...at(X1, track + 8), 0], [...at(X0, track + 8), 0]]);
  for (const d of [-5, 4]) g.line('rail', [...at(X0, track + d), 0], [...at(X1, track + d), 0]);
};

/** every separate drawing in a scene: where it is anchored on the page, and how to draw it. Back to front */
function parts(size) {
  const t = city[size], wide = size === 'wide', out = [], put = (name, x, row, draw, seed = 3, more = {}) => out.push({ name, x, row, draw: () => { const g = new Pen(seed); draw(g); return g; }, ...more });
  const each = Object.keys(make), built = (slug, k) => () => make[slug]()[k];
  const block = (slug) => { const [X, G] = spots[size][slug], row = (!wide && rows[slug]) || t.line; for (const k of ['s', 'g']) out.push({ name: slug, part: k, x: X, G: G - t.track, row, draw: built(slug, k) }); };
  const flat = (name, draw, seed, more) => put(name, 0, more?.row ?? t.line, draw, seed, { G: -t.track, ...more });
  if (wide) {
    flat('ground', paving(-60, 1260, -300, 76, true), 3, { fade: 1 });
    flat('ground', rails(-60, 1260, t.track), 3, { fade: 2 });
    flat('props', (g) => { T(g, 322, -150, 104, { seed: 14, leaves: 150, spread: 0.22 }); T(g, 614, -160, 96, { seed: 27, leaves: 180, spread: 0.29, kind: 'mp' }); T(g, 906, -158, 84, { seed: 33, leaves: 170, spread: 0.31 }); }, 8);
    each.forEach(block);
    flat('props', (g) => {
      P(g, 292, -16, 13, 50, 8, { seed: 13 }); bench(g, ...at(566, -40), 36); P(g, 600, -52, 11, 40, 8, { seed: 23, plant: 'grass' }); P(g, 886, -26, 12, 34, 8, { seed: 47 });
      T(g, 20, -40, 60, { seed: 52, leaves: 140, spread: 0.34 }); T(g, 1186, -52, 88, { seed: 61, leaves: 130, spread: 0.22 });
      lamp(g, ...at(262, 26), 58, 'br'); lamp(g, ...at(850, 26), 58, 'br');
      studioWalk(g); M(g, 306, 20, { coat: 'pe3', step: 0.9 }); M(g, 315, 23, { coat: 'terrf', step: 0.8, h: 17 }); M(g, 604, 2, { coat: 'pe2', bag: true }); M(g, 910, 16, { coat: 'pe1', step: 1.1 });
    }, 5);
  } else {
    const W = 360 / t.k;
    flat('ground', paving(-40, W + 40, -260, 40), 3, { fade: 1, row: rows.claris });
    flat('ground', paving(-40, W + 40, -260, 70), 3, { fade: 1 });
    flat('ground', rails(-40, W + 40, t.track), 3, { fade: 2 });
    flat('props', (g) => T(g, 262, -150, 84, { seed: 14, leaves: 110, spread: 0.24 }), 8, { row: rows.claris });
    block(each[0]); block(each[1]);
    flat('props', (g) => { P(g, 250, -20, 11, 30, 8, { seed: 13 }); M(g, 244, 4, { coat: 'pe3' }); }, 5, { row: rows.claris });
    flat('props', (g) => T(g, 264, -150, 80, { seed: 27, leaves: 110, spread: 0.24, kind: 'mp' }), 8);
    block(each[2]); block(each[3]);
    flat('props', (g) => { P(g, 252, -22, 11, 28, 8, { seed: 47 }); M(g, 262, 12, { coat: 'pe2', bag: true }); }, 5);
  }
  return out;
}
const F = (v) => Math.round(v * 10) / 10;
const place = (o, t, deg) => `translate(${F(o.x)} ${F(o.row + o.G * t.k * Math.sin((deg * Math.PI) / 180))})${t.k === 1 ? '' : ` scale(${t.k})`}`;

/** the picture the page arrives with: the view from above, as finished SVG */
export function still(size) {
  const t = city[size], deg = t.top;
  const layer = (list) => atAngle(deg, () => list.map((o) => `<g transform="${place(o, t, deg)}">${o.draw().svg()}</g>`).join(''));
  const all = parts(size);
  const tram = alongPage(deg, () => tramArt(new Pen(9)).svg());
  return { paved: layer(all.filter((o) => o.fade)), scene: layer(all.filter((o) => !o.fade)) + `<g transform="translate(${t.from} ${t.line}) scale(${t.k})">${tram}</g>` };
}

/** where you can point: each building's outline through the whole descent, carried down to its name */
export function targets() {
  const out = {};
  for (const size of ['wide', 'tall']) {
    const t = city[size], pts = {};
    for (const deg of [t.top, (t.top + t.street) / 2, t.street]) atAngle(deg, () => { for (const o of parts(size)) if (o.part === 'g') { const g = o.draw(), y = o.row + o.G * t.k * Math.sin((deg * Math.PI) / 180); (pts[o.name] ??= []).push(...hull(g.pts).map(([a, b]) => [o.x + a * t.k, y + b * t.k])); } });
    for (const [slug, q] of Object.entries(pts)) {
      const X = q.map((a) => a[0]), row = (size === 'tall' && rows[slug]) || t.line, drop = row === t.line ? t.label - t.line : t.label2, y1 = row + drop + 6, x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...q.map((a) => a[1])), c = (x0 + x1) / 2;
      const H = hull([...q, [c - 40, y1], [c + 40, y1]]);
      (out[slug] ??= {})[size] = { l: x0 / t.w * 100, t: y0 / t.h * 100, w: (x1 - x0) / t.w * 100, h: (y1 - y0) / t.h * 100, label: (row + drop - y0) / (y1 - y0) * 100, x: F(c), hit: `<svg class="dx-hit dx-hit-${size}" viewBox="0 0 ${F(x1 - x0)} ${F(y1 - y0)}" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M${H.map(([a, b]) => `${Math.round(a - x0)} ${Math.round(b - y0)}`).join('L')}Z"/></svg>` };
    }
  }
  return out;
}

/**
 * The same drawings, solved for the camera. Tilting it never moves anything sideways, and moves every point up the page by
 *   ground * sin(tilt) - height * cos(tilt) + drift
 * so three views of a drawing are enough to know ground, height and drift for each of its points. A fourth view checks the answer.
 */
export function measured() {
  const rad = Math.PI / 180, V = [25, 40, 55], rows3 = V.map((d) => [Math.sin(d * rad), -Math.cos(d * rad), 1]);
  const det = ([a, b, c]) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]), D = det(rows3);
  const inv = [0, 1, 2].map((j) => [0, 1, 2].map((i) => det(rows3.map((r, m) => r.map((v, k) => (k === j ? (m === i ? 1 : 0) : v)))) / D));
  const names = [], cls = (c) => { let i = names.indexOf(c); if (i < 0) i = names.push(c) - 1; return i; };
  let worst = 0;
  const solve = (draw, using) => {
    const [A, B, C, K] = [...V, 33].map((d) => using(d, draw).out), ops = [], X = [], G = [], Z = [], E = [];
    const add = (get) => { const a = get(A), b = get(B), c = get(C), k = get(K); if (a.length !== b.length || a.length !== c.length) throw new Error('views differ'); a.forEach((q, i) => {
      const y = [q[1], b[i][1], c[i][1]], [g, z, e] = inv.map((r) => r[0] * y[0] + r[1] * y[1] + r[2] * y[2]); worst = Math.max(worst, Math.abs(g * Math.sin(33 * rad) - z * Math.cos(33 * rad) + e - k[i][1]), Math.abs(q[0] - c[i][0])); X.push(Math.round(q[0] * 10)); G.push(Math.round(g * 10)); Z.push(Math.round(z * 10)); E.push(Math.round(e * 10)); }); return a.length; };
    A.forEach((o, i) => {
      if (o.cls === 'kn') return;
      if (o.cls) { ops.push(cls(o.cls), o.segs.length); o.segs.forEach((s, j) => ops.push(add((l) => l[i].segs[j].pts) * 4 + (s.bend ? 2 : 0) + (s.close ? 1 : 0))); }
      else if (o.clip) ops.push(-1, add((l) => l[i].clip)); else if (o.open) ops.push(o.open === 'awn' ? -2 : -3); else if (o.shut) ops.push(-4);
    });
    const delta = (a) => a.map((v, i) => v - (i ? a[i - 1] : 0));
    // drift is zero for anything built from planes, so it is stored as runs
    const runs = []; delta(E).forEach((v) => { if (!v && runs.length && runs[runs.length - 2] === 0) runs[runs.length - 1]++; else runs.push(v, 1); });
    return { ops, x: delta(X), g: delta(G), z: delta(Z), e: runs };
  };
  const art = [], seen = {}, scenes = {};
  for (const size of ['wide', 'tall']) scenes[size] = parts(size).map((o) => { const key = o.part ? o.name + o.part : null; let i = key ? seen[key] : undefined; if (i === undefined) { i = art.push(solve(o.draw, (d, f) => atAngle(d, f))) - 1; if (key) seen[key] = i; } return [i, F(o.x), F(o.row), F(o.G), o.fade ?? 0, o.part ? o.name : '']; });
  const tram = art.push(solve(() => tramArt(new Pen(9)), (d, f) => alongPage(d, f))) - 1;
  if (worst > 0.02) throw new Error(`the camera and the drawings disagree by ${worst}`);
  return { names, art, scenes, tram };
}
