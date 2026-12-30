/** The things on the desk. Each stands at the origin, faces the viewer (+z) and is drawn to real size in centimetres. */
import { CanvasTexture, Group, Matrix4, Quaternion, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, Vector3 } from 'three';
import { Drawing } from './paint.js';
import { ball, ease, hand, lerp, loft, panel, place, skin, slab, TAU, tube, turned } from './shapes.js';

const run = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
/** points along a rounded rectangle lying at height y */
const around = (w, d, r, y, n = 6, from = 0) => { const o = panel(w, d, r, n)(0), p = []; o.forEach((a, i) => { const b = o[(i + 1) % o.length], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let k = 0; k < m; k++) p.push([lerp(a[0], b[0], k / m), y, lerp(a[1], b[1], k / m)]); }); const s = Math.floor(from * p.length); return [...p.slice(s), ...p.slice(0, s)]; };
const upright = place(0, 0, 0, 90), standing = (x, y, z) => place(x, y, z).multiply(upright);
/** a picture shown on a screen */
export function glassFor(canvas, w, h, mats, at, matte) {
  const t = new CanvasTexture(canvas); t.generateMipmaps = true; t.minFilter = LinearMipmapLinearFilter; t.magFilter = LinearFilter; t.anisotropy = 8;
  const m = new Mesh(new PlaneGeometry(w, h), mats.screen(t, matte)); m.applyMatrix4(at); m.renderOrder = 3; m.userData.pic = t; return m;
}

export function desk(kit, [W, D], { cut = null } = {}) {
  // cut: how much of the wood is left at a point, for the view that only shows a corner
  const g = new Drawing(), show = (x, z) => (cut ? cut(x, z) : 1), r = hand(41), out = panel(W, D, 6, 8, 1.7), H = 3.4;
  g.add(loft(out, [[2.1, -H], [.9, -H + .45], [.25, -H + 1.3], [0, -1.5], [.06, -.75], [.28, -.28], [.7, 0]]), 'oak', null, { kind: 'desk', shadow: false });
  // grain: long unsteady lines that never quite run parallel, and two places where the tree shows its rings
  const inside = (x) => D / 2 - 1.2 + 1.7 * (1 - (x / (W / 2)) ** 2);
  for (let i = 0; i < 30; i++) {
    const z = lerp(-D / 2 + 3, D / 2 - 2, (i + r() * .9) / 30), x0 = lerp(-W / 2 + 3, W / 2 - 26, r()), len = lerp(16, 74, r() * r() + .1), x1 = Math.min(W / 2 - 3, x0 + len), k = r() * 9, amp = .25 + r() * .5;
    if (Math.abs(z) > inside(x0)) continue;
    g.line(run(18, (t) => { const x = lerp(x0, x1, t); return [x, .015, z + Math.sin(x * .05 + k) * amp + Math.sin(x * .017 + k * 2) * .8]; }), 'grain', .34 + r() * .4, { a: .22 + r() * .4, wob: .05, ends: .85, fade: (t) => show(lerp(x0, x1, t), z) });
  }
  for (const [cx, cz, s, turn] of [[-W * .16, D * .33, 1, 1], [W * .27, -D * .30, .8, -1]]) for (let i = 0; i < 4; i++) { const l = (6 + i * 5.6) * s, h = (.65 + i * .62) * s; g.line(run(22, (t) => { const a = lerp(-1, 1, t); return [cx + turn * (l * (1 - a * a * 1.75)), .015, cz + a * h * 1.5 + Math.sin(a * 3 + i) * .08]; }), 'grain', .46, { a: (.48 - i * .05) * (cut ? 0 : 1), wob: .05, ends: .8 }); }
  // the edge that catches the light, and end grain along the front
  const lip = (inset, y) => { const o = out(inset), p = []; o.forEach((a, i) => { const b = o[(i + 1) % o.length], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let k = 0; k < m; k++) p.push([lerp(a[0], b[0], k / m), y, lerp(a[1], b[1], k / m)]); }); return p; };
  const top = lip(.62, .02), n = top.length; for (const [a, b, s] of [[.02, .30, .62], [.31, .49, .4], [.52, .80, .5], [.83, .985, .62]]) { const q = top.slice(Math.floor(a * n), Math.floor(b * n)); g.line(q, 'oak', .7, { a: s, wob: .03, ends: .7, fade: (t) => { const c = q[Math.round(t * (q.length - 1))]; return show(c[0], c[2]); } }); }
  for (let i = 0; i < 46; i++) { const x = lerp(-W / 2 + 7, W / 2 - 7, r()), z = D / 2 + 1.7 * (1 - (x / (W / 2)) ** 2) + .02, y = -.9 - r() * 1.2, l = 2 + r() * 9; g.line(run(5, (t) => { const X = Math.min(W / 2 - 6, x + l * t); return [X, y + Math.sin(t * 3) * .06, D / 2 + 1.7 * (1 - (X / (W / 2)) ** 2) + .03]; }), 'grain', .4, { a: .45 * show(x, z), wob: .02, ends: .8 }); }
  if (!cut) for (const [sx, sz] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
    // legs that the pencil never finished
    const x = sx * (W / 2 - 13), z = sz * (D / 2 - 10), L = 21, at = (t) => [x + sx * 2.6 * t, -H + .2 - L * t, z + sz * 1.6 * t], fade = (t) => 1 - ease(.12, .95, t);
    g.add(tube(at, (t) => lerp(2.15, 1.7, t), 14, 14, 1), 'oakEdge', null, { kind: 'fades', shadow: false, fade: (px, y) => 1 - (-y - H) / L * 1.12 });
    if (sz > 0) for (const s of [-1, 1]) g.line(run(12, (t) => { const p = at(t); return [p[0] + s * lerp(2.12, 1.68, t), p[1], p[2] + .5]; }), 'oak', .85, { a: .8, wob: .05, ends: .2, fade });
  }
  return g.build(kit);
}

export function monitor(kit, mats, canvas) {
  const g = new Drawing(), tilt = 6, lift = 12, W = 62.3, Ht = 36.2, face = place(0, lift, 1.2, -tilt), mid = face.clone().multiply(place(0, Ht / 2, 0));
  g.add(slab(20.5, 17, .55, 1.3, .16, 5), 'silver', place(0, 0, -1));
  g.add(slab(19.4, 21.5, .75, .9, .16, 4), 'silver2', place(0, 10.4, -6.2, 90 + 7));
  g.add(slab(W, Ht, 1.95, 1.35, .28, 6), 'silver', mid.clone().multiply(place(0, 0, -1.95, 90)), { hull: 1.12 });
  g.add(slab(W - .55, Ht - .55, .1, 1.15, .03, 6), 'bezel', mid.clone().multiply(place(0, 0, -.02, 90)), { hull: 0 });
  // two reflections and the seam where the arm meets the base
  g.line(run(6, (t) => [lerp(-8.6, 8.6, t), .62, -4.9]), 'steel', .5, { a: .5 }); g.line(run(8, (t) => [lerp(-9, 3, t), .6, 6.6]), 'silver', .4, { a: .45, ends: .8 });
  g.line(run(8, (t) => [lerp(-W / 2 + 2, W / 2 - 2, t), Ht / 2 + .02, -.9]), 'silver', .45, { a: .55, ends: .7, at: mid });
  const o = g.build(kit); o.add(glassFor(canvas, W - 2.5, Ht - 2.4, mats, mid.clone().multiply(place(0, 0, .12)))); o.userData.screen = { at: new Vector3(0, lift + Ht / 2, 2), top: new Vector3(0, lift + Ht, -2.4) }; return o;
}

/** open: degrees between the keyboard and the lid */
export function laptop(kit, mats, canvas, open = 112, simple = false) {
  const g = new Drawing(), W = 31.3, D = 22.1, T = .95, y = .25;
  g.add(slab(W, D, T, 1.5, .22, 6), 'silver', place(0, y, 0));
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(turned([[.7, 0], [.7, .3]], 10), 'hinge', place(x * 13, 0, z * 8.6), { hull: 0 });
  const top = y + T;
  g.add(slab(27.4, 10.9, .05, .5, .02, 3), 'bezel', place(0, top - .02, -4.1), { hull: 0, shadow: false });
  const rows = [[14, 1.05, .62], [14, 1.72], [14, 1.72], [13, 1.72], [12, 1.72]], kw = 26.8; let z = -4.1 - 5.25;
  rows.forEach(([n, h, dh], i) => { const d = dh ? 1.05 : 1.72, wide = i === 1 ? [13] : i === 2 ? [0] : i === 3 ? [0, 12] : i === 4 ? [0, 11] : [], unit = kw / (n + wide.length * (i === 4 ? .7 : .55)); let x = -kw / 2; for (let k = 0; k < n; k++) { const w = unit * (wide.includes(k) ? (i === 4 ? 1.7 : 1.55) : 1); g.add(slab(w - .28, d - .26, .1, .22, .04, 1), 'darkkey', place(x + w / 2, top, z + d / 2), { hull: 0, shadow: false }); x += w; } z += d; });
  { const h = 1.6; let x = -kw / 2; [1.7, 1.7, 1.7, 2.1, 10.4, 2.1, 1.7, 1.7, 1.7, 1.7].forEach((w) => { const u = w * kw / 26.5; g.add(slab(u - .28, h - .26, .1, .22, .04, 1), 'darkkey', place(x + u / 2, top, z + h / 2), { hull: 0, shadow: false }); x += u; }); }
  g.add(slab(12.8, 7.7, .02, .7, .005, 5), 'pad', place(0, top - .005, 6.4), { hull: 0, shadow: false }); g.line(around(12.8, 7.7, .7, top + .03, 5, .12), 'silver', .5, { a: .55, closed: true, wob: .015, ends: 0 });
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) g.line([[s * 14.35, top + .02, -9 + i * 1.12], [s * 14.35, top + .02, -8.4 + i * 1.12]], 'steel', .55, { a: .5, wob: 0, ends: 0 });
  g.line(run(10, (t) => [lerp(-14, 14, t), y + T * .52, D / 2 + .01]), 'silver', .4, { a: .5, ends: .6, wob: .01 });
  const body = g.build(kit), hinge = new Group(); hinge.position.set(0, y + T - .05, -D / 2 + .55);
  const l = new Drawing(), H = 21.4;
  l.add(tube((t) => [lerp(-12.8, 12.8, t), .05, 0], () => .42, 6, 10), 'hinge', null, { hull: .5 });
  l.add(slab(W, H, .5, 1.5, .14, 6), 'silver', place(0, 0, H / 2 + .1), { hull: 1.05 });
  l.add(slab(W - .3, H - .3, .06, 1.35, .02, 6), 'bezel', place(0, -.055, H / 2 + .1), { hull: 0, shadow: false });
  // lid closed: a quiet line along its edge
  l.line(run(8, (t) => [lerp(-12, 13, t), .52, H - .7]), 'silver', .4, { a: .45, ends: .8 });
  const lid = l.build(kit);
  if (canvas) { const s = glassFor(canvas, W - 1.5, H - 1.9, mats, place(0, -.07, H / 2 + .25, 90)); lid.add(s); body.userData.pic = s.userData.pic; }
  lid.rotation.x = -open * Math.PI / 180; hinge.add(lid); body.add(hinge); body.userData.lid = lid; return body;
}

export function keyboard(kit) {
  const g = new Drawing(), W = 27.9, D = 11.5, tilt = place(0, .28, 0, 3.4);
  g.add(slab(W, D, .55, 1.15, .16, 6), 'silver', tilt.clone(), { hull: 1 });
  const top = .55, kw = 26.8, row = (n, d, z, wide) => { const extra = Object.values(wide).reduce((a, b) => a + b - 1, 0), u = kw / (n + extra); let x = -kw / 2; for (let k = 0; k < n; k++) { const w = u * (wide[k] ?? 1); g.add(slab(w - .3, d - .3, .24, .26, .07, 2), 'key', tilt.clone().multiply(place(x + w / 2, top, z)), { hull: .42 }); x += w; } };
  let z = -4.75; row(14, 1.15, z, {}); z += 1.55; row(14, 1.85, z, { 13: 1.5 }); z += 1.87; row(14, 1.85, z, { 0: 1.5 }); z += 1.87; row(13, 1.85, z, { 0: 1.75, 12: 1.75 }); z += 1.87; row(12, 1.85, z, { 0: 2.25, 11: 2.25 }); z += 1.87; row(10, 1.85, z, { 3: 1.25, 4: 5, 5: 1.25 });
  return g.build(kit);
}

/** an ergonomic mouse: high at the palm, a wing for the thumb, a steel wheel */
export function mouse(kit) {
  const g = new Drawing(), n = 40;
  const out = (y) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), k = (v, p) => Math.sign(v) * Math.abs(v) ** p; let x = k(c, .84) * 3.75, z = k(s, .84) * 6.2; if (x < 0) { const back = Math.exp(-(((z - 1.4) / 3.3) ** 2)); x -= 1.45 * back * (1 - y * .82); x += .55 * Math.exp(-(((z + 2.8) / 2) ** 2)); } return [x, z]; });
  const high = (z) => 2.35 + 2.35 * Math.exp(-(((z - 1.9) / 4.3) ** 2)), pos = [[0, .06], [.02, .0], [0, .06], [.0, .16], [.03, .34], [.10, .56], [.24, .77], [.44, .92], [.68, .985], [.9, 1]];
  const rings = pos.slice(1), P = []; const body = loft((i) => { const y = P.length; P.push(1); const k = Math.max(0, 1 - i), t = rings[Math.min(rings.length - 1, Math.max(0, y - 1))][1]; return out(t).map(([x, z]) => [x * k + (1 - k) * .35, z * k + (1 - k) * 1.1]); }, rings.map(([i, y]) => [i, y]), (x, y, z) => [x, y * high(z) + .12, z]);
  g.add(body, 'graphite', null, { hull: 1 });
  const on = (x, z) => { const q = Math.min(1, Math.hypot(x / 3.75, z / 6.2)); return high(z) * (1 - .5 * q ** 3.4) + .14; };
  g.add(turned([[.05, -.28], [.72, -.28], [.78, -.2], [.78, .2], [.72, .28], [.05, .28]], 20), 'steel', place(.05, high(-3.3) * .86, -3.35, 0, 0, 90), { hull: .7 });
  g.line(run(12, (t) => { const z = lerp(-6, -4.3, t); return [.05, on(.05, z) + .02, z]; }), 'graphite', .8, { a: .9, wob: 0 }); g.line(run(12, (t) => { const z = lerp(-2.5, .3, t); return [.05, on(.05, z) + .03, z]; }), 'graphite', .8, { a: .9, wob: 0 });
  g.line(run(14, (t) => { const x = lerp(-2.9, 3.1, t), z = .5 + Math.cos((t - .5) * 2.6) * .7; return [x, on(x, z) + .04, z]; }), 'graphite', .7, { a: .8, wob: .01 });
  g.add(turned([[.05, -.5], [.42, -.5], [.42, .5], [.05, .5]], 14), 'steel', place(-3.75, 2.75, .2, 0, 0, 58), { hull: .5 });
  for (let i = 0; i < 5; i++) g.line([[-4.75 + i * .1, 1.35 + i * .24, 2.7 + i * .12], [-4.2 + i * .12, 1.4 + i * .27, 3.7 + i * .1]], 'graphite', .45, { a: .7, wob: .01 });
  return g.build(kit);
}

export function tablet(kit, mats, canvas) {
  const g = new Drawing();
  // the folio lies folded underneath and a little askew
  g.add(slab(29.4, 23, .55, 1.3, .2, 6), 'folio', place(-.5, 0, .35, 0, -1.4), { hull: 1 }); g.add(slab(29, 22.7, .3, 1.3, .13, 6), 'folio', place(-.1, .55, .1, 0, -.5), { hull: .7 });
  g.add(slab(28.1, 21.5, .55, 1.7, .14, 7), 'silver', place(0, .85, 0), { hull: .9 }); g.add(slab(27.7, 21.1, .05, 1.5, .02, 7), 'bezel', place(0, 1.38, 0), { hull: 0, shadow: false });
  g.line(run(8, (t) => [lerp(-12, 11, t), .3, 11.9 + t * .5]), 'folio', .4, { a: .5, ends: .7 });
  const o = g.build(kit); o.add(glassFor(canvas, 26.2, 19.7, mats, place(0, 1.45, 0, -90), .55)); return o;
}
export function pencil(kit) {
  const g = new Drawing();
  g.add(turned([[.02, 0], [.09, .08], [.4, 1.75], [.44, 1.95], [.445, 15.9], [.4, 16.3], [.25, 16.5], [.02, 16.55]], 18), 'pencil', place(0, .46, 8.2, -90), { hull: .85 });
  g.line(run(10, (t) => [Math.cos(t * Math.PI) * .45, .46 + Math.sin(t * Math.PI) * .45, 6.3]), 'pencil', .5, { a: .7, wob: 0 }); g.line(run(8, (t) => [.12, .9, lerp(4.6, -6.6, t)]), 'pencil', .35, { a: .4, wob: .01, ends: .8 });
  return g.build(kit);
}

/* ---------- flowers ---------- */
function tulip(g, at, along, paint, size, spread, turn, seed, lift = .35) {
  // the head follows its stem, then reaches a little for the light
  const r = hand(seed), up = new Vector3(0, 1, 0), dir = new Vector3(...along).normalize().lerp(up, lift).normalize(), rot = new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(up, dir)).setPosition(...at).multiply(place(0, 0, 0, 0, turn));
  g.add(ball(size * .115, size * .10, size * .115, 12), 'stem', rot.clone(), { hull: .6 });
  for (const [ring, k] of [[0, 3], [1, 3]]) for (let i = 0; i < k; i++) {
    const a0 = i / k * TAU + ring * .55 * (TAU / 6 * 2) + (r() - .5) * .16, h = size * (ring ? 1 : .955) * (1 + (r() - .5) * .08), wide = (ring ? .98 : 1.08) * (1 + (r() - .5) * .1), out = spread * (ring ? 1 : .8), curl = ring ? .16 + r() * .22 : 0, R = size * .37;
    const p = (u, v) => { const prof = Math.sin(Math.PI * Math.min(1, u * .84)) ** .58, rr = R * (.05 + 1.06 * prof * out) * (ring ? 1.05 : .93) + R * curl * Math.max(0, u - .7) ** 1.5 * 3 - R * .10 * v * v * u, w = wide * 1.12 * Math.sin(Math.PI * Math.min(1, .16 + u * .84)) ** .55, phi = a0 + v * w, tip = u * h - .10 * h * v * v * u ** 4; return [Math.cos(phi) * rr, tip, Math.sin(phi) * rr]; };
    g.add(skin(p, 13, 7, .055), paint, rot.clone(), { hull: .82 });
    for (const [v, a] of [[0, .5], [-.42, .32], [.46, .3]]) g.line(run(9, (t) => { const u = lerp(.1, .52 + r() * .3, t), q = p(u, v * (1 - .3 * t)); const k2 = 1 + .06 / Math.hypot(q[0], q[2]); return [q[0] * k2, q[1], q[2] * k2]; }), paint, .42, { a, wob: .02, ends: .85, at: rot });
  }
}
function blade(g, from, to, over, wide, paint, seed, twist = 0) {
  const p = (t) => { const a = 1 - t; return [a * a * from[0] + 2 * a * t * over[0] + t * t * to[0], a * a * from[1] + 2 * a * t * over[1] + t * t * to[1], a * a * from[2] + 2 * a * t * over[2] + t * t * to[2]]; };
  const at = (u, v) => { const q = p(u), e = p(Math.min(1, u + .02)), b = p(Math.max(0, u - .02)), t = new Vector3(e[0] - b[0], e[1] - b[1], e[2] - b[2]).normalize(), tw = twist + u * .7, s = new Vector3(Math.sin(tw), .25, Math.cos(tw)); s.addScaledVector(t, -s.dot(t)).normalize(); const n = new Vector3().crossVectors(s, t), w = wide * Math.sin(Math.PI * Math.min(1, .16 + u * .83)) ** .85, f = Math.abs(v) ** 1.6 * w * .38; return [q[0] + s.x * v * w + n.x * f, q[1] + s.y * v * w + n.y * f, q[2] + s.z * v * w + n.z * f]; };
  g.add(skin(at, 18, 5, .05), paint, null, { hull: .85 });
  for (const [v, a, m] of [[0, .6, .94], [-.45, .35, .8], [.45, .35, .8]]) g.line(run(12, (t) => at(lerp(.05, m, t), v)), paint, .45, { a, wob: .02, ends: .7 });
}
/** three tulips, two leaves and a blade of grass. The tall one leans toward the middle of the desk */
export function flowers(mats, { few = false } = {}) {
  const o = new Group(), still = mats.kit(), v = new Drawing(), un = (a, y) => 1 + .018 * Math.sin(a * 2 + 1 + y * .2) + .011 * Math.sin(a * 3 + y * .5), H = few ? 9.5 : 12.5, s = few ? .8 : 1;
  const prof = [[.1, 0], [2.7, 0], [2.85, .12], [2.75, .55], [2.95, .95], [4.3, 2], [5.55, 3.7], [6.0, 5.4], [5.75, 7.1], [4.7, 8.9], [3.3, 10.3], [2.45, 11.2], [2.3, 11.9], [2.62, 12.5], [2.42, 12.62], [2.05, 12.1], [2.0, 10.6], [.1, 10.4]].map(([r, y]) => [r * s, y * H / 12.5]);
  v.add(turned(prof.slice(0, 15), 40, un), 'clay', null, { hull: 1.05 }); v.add(turned(prof.slice(14), 32, un), 'hollow', null, { hull: 0 });
  for (const [y, a0, a1, a] of [[3.1, .3, 1.7, .4], [4.6, .9, 2.3, .34], [6.9, .2, 1.3, .4], [8.6, 1.0, 2.2, .34], [1.15, .5, 2.6, .5]]) { const rr = (y < 1.3 ? 3.2 : 0) || lerp(...[[2, 4.3], [3.7, 5.55], [5.4, 6], [7.1, 5.75], [8.9, 4.7], [10.3, 3.3]].reduce((m, q, i, l) => (q[0] <= y && l[i + 1] ? [q[1], l[i + 1][1], (y - q[0]) / (l[i + 1][0] - q[0])] : m), [5, 5, 0])); v.line(run(14, (t) => { const q = lerp(a0, a1, t), k = (rr * un(q, y) + .05) * s; return [Math.cos(q) * k, y * H / 12.5, Math.sin(q) * k]; }), 'clay', .42, { a, wob: .03, ends: .85 }); }
  v.line(run(24, (t) => { const q = t * TAU; return [Math.cos(q) * 2.56 * s, H + .05, Math.sin(q) * 2.56 * s]; }), 'clay', .55, { a: .7, ends: 0, wob: .02 });
  // where the glaze stopped
  v.line(run(26, (t) => { const q = lerp(-.1, 3.1, t), y = 2.15 + .3 * Math.sin(q * 3) + .16 * Math.sin(q * 7), k = (lerp(4.3, 5.55, (y - 2) / 1.7) * un(q, y) + .05) * s; return [Math.cos(q) * k, y * H / 12.5, Math.sin(q) * k]; }), 'clay', .6, { a: .6, wob: .02, ends: .6 });
  o.add(v.build(still));
  const stems = few ? [['blush', 5.2, [[.2, 8.4, 0], [-1, 15, .6], [-5, 20.5, 1.2], [-9.2, 22.6, 1.8]], .92, 40, 8, .3]] : [
    ['white', 6.4, [[.4, 11, 0], [.6, 21, -.6], [4.6, 31, -.6], [11.4, 37.5, .6]], .92, 20, 5, .3],
    ['blush', 5.7, [[-.5, 11, .4], [-2.8, 17, 1.4], [-7, 24, 2.8], [-10.8, 28.4, 3.6]], 1.0, 70, 9, .32],
    ['ivory', 4.8, [[.5, 11, .8], [2.6, 14.5, 3], [5.6, 18, 5.4], [8.9, 20.2, 7.2]], .86, 10, 14, .3],
  ];
  const out = [];
  stems.forEach(([paint, size, c, spread, turn, seed, lean], i) => {
    const kit = mats.kit(); kit.bend.z = c[3][1]; const g = new Drawing(), at = (t) => { const a = 1 - t, w = [a * a * a, 3 * a * a * t, 3 * a * t * t, t * t * t]; return [0, 1, 2].map((k) => w.reduce((s2, q, j) => s2 + q * c[j][k], 0)); };
    g.add(tube(at, (t) => lerp(.42, .32, t), 26, 9), 'stem', null, { hull: .8 }); g.line(run(16, (t) => { const p = at(lerp(.06, .9, t)); return [p[0] + .1, p[1], p[2] + .36]; }), 'stem', .4, { a: .45, wob: .02, ends: .8 });
    tulip(g, c[3], [c[3][0] - c[2][0], c[3][1] - c[2][1], c[3][2] - c[2][2]], paint, size, spread, turn, seed, lean);
    if (!few && i === 0) blade(g, [.9, 10.6, .4], [15.5, 20.5, 3.4], [6.5, 26, 1], 1.55, 'leaf', 3, .5);
    if (!few && i === 1) { blade(g, [-.8, 10.6, .2], [-14.8, 14.2, 5.2], [-7.5, 22.5, 2.2], 1.75, 'leaf2', 4, -.6); g.add(tube((t) => { const a = 1 - t; return [a * a * -.6 + 2 * a * t * -2.6 + t * t * -9.6, a * a * 11 + 2 * a * t * 33 + t * t * 41, a * a * -.4 + 2 * a * t * -2.4 + t * t * -3]; }, (t) => lerp(.13, .03, t), 24, 5), 'leaf', null, { hull: .6 }); }
    if (few) blade(g, [.5, 8.4, .3], [8.6, 11.8, 3.4], [4.2, 17, 1.4], 1.25, 'leaf', 3, .4);
    const m = g.build(kit); m.userData.head = new Vector3(...c[3]); o.add(m); out.push({ kit, node: m, head: m.userData.head, stiff: [1, .82, .6][i] ?? 1, x: 0, z: 0, vx: 0, vz: 0 });
  });
  o.userData.stems = out; return o;
}

/** one tulip, cut and laid down */
export function cutTulip(mats) {
  const g = new Drawing(), at = (t) => [lerp(12.5, -8.5, t), .42 + .5 * t * t, 1.4 * Math.sin(t * 2.6)];
  g.add(tube(at, (t) => lerp(.38, .3, t), 26, 9), 'stem', null, { hull: .85 }); g.line(run(16, (t) => { const p = at(lerp(.05, .92, t)); return [p[0], p[1] + .36, p[2] + .1]; }), 'stem', .4, { a: .45, wob: .02, ends: .8 });
  blade(g, [5.6, .5, .9], [-5.2, 1.0, 6.6], [2, 2.6, 5.4], 1.25, 'leaf2', 6, 1.4); tulip(g, at(1), [-1, .12, -.12], 'blush', 5.4, .9, 30, 21, .06); return g.build(mats.kit());
}

/** jasmine milk tea. full: how much is left */
export function tea(mats, full = .6) {
  const o = new Group(), kit = mats.kit(), g = new Drawing(), H = 14.2, R = (y) => lerp(3.45, 4.55, y / H), r = hand(8);
  g.add(turned([[.1, 0], [5.35, 0], [5.6, .12], [5.62, .5], [5.4, .72], [.1, .74]], 40, (a) => 1 + .008 * Math.sin(a * 3)), 'stone', null, { hull: .9 });
  const y0 = .85, top = y0 + H * full;
  g.add(turned([[.1, y0 + .2], [R(.2) - .32, y0 + .2], [R(.6) - .26, y0 + .6], [R(H * full) - .26, top], [.1, top + .01]], 36), 'tea', null, { hull: 0 });
  g.add(turned([[.1, top + .015], [R(H * full) - .3, top + .015], [R(H * full) - .3, top + .03], [.1, top + .035]], 36), 'teaTop', null, { hull: 0, shadow: false });
  g.add(turned([[R(H) - .02, y0 + H - .15], [R(H) + .22, y0 + H - .1], [R(H) + .24, y0 + H + .3], [R(H) + .02, y0 + H + .42], [R(H) - .35, y0 + H + .4], [R(H) - .5, y0 + H + .15], [.1, y0 + H + .12]], 40), 'glass', null, { kind: 'glass' });
  g.add(turned([[3.2, y0], [3.42, y0 + .05], [R(.6), y0 + .6], [R(H), y0 + H]], 40), 'glass', null, { kind: 'glass' });
  const ring = (y, rad, a0, a1, w, a) => g.line(run(30, (t) => { const q = lerp(a0, a1, t); return [Math.cos(q) * rad, y, Math.sin(q) * rad]; }), 'glass', w, { a, wob: .015, ends: a1 - a0 > 6 ? 0 : .6 });
  ring(y0 + H + .42, R(H) + .04, 0, TAU, .8, .85); ring(y0 + H - .1, R(H) + .24, .1, 3.0, .7, .7); ring(y0 + .06, 3.44, .1, 3.0, .7, .6); ring(top, R(H * full), .05, 3.1, .5, .45); ring(y0 + H + .2, R(H) - .5, 0, TAU, .4, .4);
  for (const [a, y1, y2, s] of [[2.32, 2.4, 9.6, .5], [2.46, 3.4, 6.2, .4]]) g.line(run(8, (t) => { const y = lerp(y1, y2, t); return [Math.cos(a) * (R(y) + .04), y0 + y, Math.sin(a) * (R(y) + .04)]; }), 'ice', 1.5, { a: s, wob: .02, ends: .7 });
  // a jasmine blossom on the cup, five petals and a leaf
  const on = (u, v) => { const y = 5.6 + v, a = 1.28 - u / R(y); return [Math.cos(a) * (R(y) + .06), y0 + y, Math.sin(a) * (R(y) + .06)]; };
  for (let i = 0; i < 5; i++) { const b = i / 5 * TAU + .3; g.line(run(12, (t) => { const q = (t - .5) * 2, l = 1.15 * (1 - q * q) + .12, s = Math.sin(t * Math.PI * 2) * .3; return on(Math.cos(b) * l - Math.sin(b) * s, Math.sin(b) * l + Math.cos(b) * s); }), 'sage', .62, { a: .8, wob: .02, ends: .3 }); }
  g.line(run(12, (t) => on(.5 + t * 1.7, -1.5 - t * 1.5 + Math.sin(t * 3) * .3)), 'sage', .6, { a: .75, wob: .02 }); g.line(run(10, (t) => on(1.25 + Math.sin(t * Math.PI) * .75 + t * .3, -2.1 + t * 1.15)), 'sage', .55, { a: .7, wob: .02 });
  for (let i = 0; i < 15; i++) { const a = lerp(.3, 2.8, r()), y = lerp(1, H * full + 1, r()), s = .1 + r() * .09; g.line(run(8, (t) => { const q = t * TAU, k = R(y) + .05; return [Math.cos(a + Math.cos(q) * s / k) * k, y0 + y + Math.sin(q) * s * 1.25, Math.sin(a + Math.cos(q) * s / k) * k]; }), 'glass', .4, { a: .45, wob: 0, ends: .5 }); }
  o.add(g.build(kit));
  const ice = new Group(), ik = mats.kit(); [[-1.3, .1, .9, 20, 34, 12], [1.35, -.15, 1.1, -14, 10, 24], [.25, -.35, -1.5, 30, 60, -10]].slice(0, full > .4 ? 3 : 2).forEach(([x, y, z, a, b, c]) => { const q = new Drawing(); q.add(slab(2.2, 2.1, 2, .5, .35, 3), 'ice', place(x * (full > .4 ? 1 : .85), top - 1.15 + y, z * (full > .4 ? 1 : .8), a, b, c), { hull: .5, shadow: false }); ice.add(q.build(ik)); }); o.add(ice);
  const straw = new Group(), s = new Drawing(); straw.position.set(.5, y0 + H + .3, .2);
  s.add(tube((t) => [lerp(-1.7, .95, t), lerp(-H + 1.4, 5.9, t), lerp(-1.1, .5, t)], () => .52, 8, 14, 1), 'straw', null, { hull: .8 }); s.add(tube((t) => [lerp(.948, .953, t), lerp(5.89, 5.915, t), .5], () => .36, 1, 12), 'hollow', null, { hull: 0 });
  s.line(run(6, (t) => [lerp(.36, 1.16, t) - .12, lerp(1.2, 5.6, t), lerp(.12, .48, t) + .5]), 'straw', .4, { a: .4, ends: .8 }); straw.add(s.build(mats.kit())); o.add(straw);
  o.userData = { ice, straw, spin: 0, ring: 0 }; return o;
}

/** a small soft rabbit that has clearly been hugged before */
export function bunny(mats) {
  const o = new Group(), g = new Drawing(), kit = mats.kit(), r = hand(19), lump = (k) => (a, y) => 1 + .022 * Math.sin(a * 3 + y * 1.3 + k) + .014 * Math.sin(a * 5 - y * 2 + k);
  g.add(ball(4.1, 4.75, 3.7, 26, lump(1)), 'fur', place(0, 4.55, 0, -4)); g.add(ball(3.35, 3.05, 3.1, 26, lump(4)), 'fur', place(.25, 10.75, .55, 4, 0, -4));
  g.add(ball(1.45, 1.05, 1.2, 16), 'fur', place(.34, 9.95, 3.05, 0, 0, -4), { hull: 0 });
  for (const s of [-1, 1]) { g.add(ball(1.55, 1.25, 2.35, 16, lump(s)), 'fur2', place(s * 2.75, 1.2, 3.35, 0, s * 17), { hull: .9 }); g.add(ball(1.05, 2.35, 1.05, 14, lump(s + 3)), 'fur', place(s * 3.05, 5.35, 2.15, -34, s * 12, s * 20), { hull: .85 }); }
  g.add(ball(.27, .31, .18, 12), 'eye', place(-1.12, 11.25, 3.3), { hull: 0 }); g.add(ball(.27, .31, .18, 12), 'eye', place(1.62, 11.08, 3.28), { hull: 0 }); g.add(ball(.36, .24, .24, 12), 'nose', place(.34, 10.42, 4.15, 0, 0, -4), { hull: .3 });
  g.line(run(5, (t) => [.34 + Math.sin(t * 3) * .02, lerp(10.2, 9.75, t), 4.28 - t * .06]), 'fur', .55, { a: .8, wob: .01 }); g.line(run(8, (t) => [lerp(-.25, .92, t), 9.72 - Math.sin(t * Math.PI) * -.16 - .12, 4.12]), 'fur', .5, { a: .65, wob: .01 });
  // fur: short strokes that follow the body
  const tuft = (cx, cy, cz, rx, ry, rz, n) => { for (let i = 0; i < n; i++) { const a = lerp(.12, 3.0, r()), b = lerp(-.95, .95, r()), l = .16 + r() * .13; g.line(run(3, (t) => { const p = b - t * l, c = Math.cos(p); return [cx + Math.cos(a + t * .05) * c * rx * 1.02, cy + Math.sin(p) * ry * 1.02, cz + Math.sin(a + t * .05) * c * rz * 1.02]; }), 'fur', .42, { a: .5, wob: .02, ends: .7 }); } };
  tuft(0, 4.55, 0, 4.1, 4.75, 3.7, 34); tuft(.25, 10.75, .55, 3.35, 3.05, 3.1, 15); o.add(g.build(kit));
  const ears = []; for (const [s, len, drop] of [[-1, 9.2, 0], [1, 8.6, .5]]) {
    const e = new Group(), d = new Drawing(); e.position.set(.25 + s * 1.75, 13.05 - (s > 0 ? .25 : 0), .2); const at = (t) => [s * (2.35 * Math.sin(Math.min(1, t * 1.35) * 1.45) + t * .25), .75 * Math.sin(t * 3.4) * (1 - t) - len * .80 * t * t * (1.15 - .15 * t), .35 + t * 1.15 + drop * t];
    d.add(tube(at, (t) => 1.42 * Math.sin(Math.PI * Math.min(1, .17 + t * .74)) ** .62, 18, 14, .5, [s * .4, .25, 1]), 'fur', null, { hull: .95 });
    d.line(run(10, (t) => { const p = at(lerp(.3, .86, t)); return [p[0] + s * .1, p[1], p[2] + .78]; }), 'fur', .5, { a: .55, ends: .8 }); for (let i = 0; i < 5; i++) { const p = at(.35 + i * .12); d.line([[p[0] - .5 + r(), p[1], p[2] + .74], [p[0] - .5 + r() * .8, p[1] - .6, p[2] + .78]], 'fur', .42, { a: .45, ends: .6 }); }
    e.add(d.build(kit)); o.add(e); ears.push(e);
  }
  o.userData = { ears, side: 1 }; return o;
}

export function camera(kit) {
  const g = new Drawing(), y = 2.95, W = 10.2, H = 5.8;
  g.add(slab(W, H, 2.9, 1.1, .3, 6), 'camera', standing(0, y, -1.45), { hull: 1 });
  const lens = place(.75, y - .1, 1.4, 90); g.add(turned([[2.55, 0], [2.62, .08], [2.62, .85], [2.5, .98], [2.3, 1.0]], 36), 'steel', lens.clone(), { hull: .9 }); g.add(turned([[2.32, .9], [2.3, 1.0], [2.2, 2.1], [2.05, 2.2], [1.5, 2.16], [1.35, 1.95], [.1, 1.98]], 36), 'camera', lens.clone(), { hull: .8 }); g.add(turned([[1.4, 1.99], [1.2, 2.13], [.7, 2.25], [.05, 2.28]], 28), 'lens', lens.clone(), { hull: 0 });
  for (const [r, h, a] of [[2.6, .5, .5], [1.75, 2.2, .6], [1.38, 2.18, .5]]) g.line(run(30, (t) => [.75 + Math.cos(t * TAU) * r, y - .1 + Math.sin(t * TAU) * r, 1.42 + h]), 'camera', .5, { a, wob: 0, ends: 0 });
  g.add(turned([[.05, 0], [.55, 0], [.58, .06], [.58, .3], [.45, .38], [.05, .38]], 18), 'steel', place(-2.6, y + H / 2 - .02, .1), { hull: .7 }); g.add(turned([[.05, 0], [.85, 0], [.88, .06], [.88, .3], [.8, .36], [.05, .36]], 22), 'camera', place(-4 + .35, y + H / 2 - .02, -.5), { hull: .7 });
  g.line(run(8, (t) => [lerp(-4.5, 4.4, t), y + 1.95, 1.47]), 'steel', .4, { a: .45, ends: .7 }); g.add(slab(1.5, .7, .06, .15, .02, 2), 'lens', standing(3.7, y + 2.1, 1.44), { hull: .4 });
  g.add(tube((t) => { const a = 1 - t; return [-5.1 - Math.sin(t * 3.3) * 5.4 + t * 1.2, a * a * a * 4.6 + .18, -.3 + t * 7.8 - Math.sin(t * 6) * 1.0]; }, () => .2, 30, 7, .6), 'camera', null, { hull: .5 });
  return g.build(kit);
}
