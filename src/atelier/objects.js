/** The things on the desk. Each stands at the origin, faces the viewer (+z) and is drawn to real size in centimetres. */
import { CylinderGeometry, MeshBasicMaterial, SRGBColorSpace, CanvasTexture, Group, Matrix4, Quaternion, LinearFilter, LinearMipmapLinearFilter, Mesh, PlaneGeometry, Vector3 } from 'three';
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
  const g = new Drawing(), show = (x, z) => (cut ? cut(x, z) : 1), r = hand(41), out = panel(W, D, 11, 14, 1.2), H = 3.1;
  g.add(loft(out, [[2.6, -H], [1.5, -H + .22], [.7, -H + .7], [.18, -H + 1.35], [0, -1.15], [.08, -.72], [.28, -.38], [.58, -.14], [1.05, 0]]), 'oak', null, { kind: 'desk', shadow: false, hull: .85, tone: (x, y) => ease(-1.0, -3.0, y) * .85 });
  // grain: long unsteady lines that never quite run parallel, and two places where the tree shows its rings
  const inside = (x) => D / 2 - 1.2 + 1.2 * (1 - (x / (W / 2)) ** 2);
  for (let i = 0; i < 42; i++) {
    const z = lerp(-D / 2 + 3, D / 2 - 2, (i + r() * .9) / 42), x0 = lerp(-W / 2 + 3, W / 2 - 26, r()), len = lerp(16, 74, r() * r() + .1), x1 = Math.min(W / 2 - 3, x0 + len), k = r() * 9, amp = .25 + r() * .5;
    if (Math.abs(z) > inside(x0)) continue;
    g.line(run(18, (t) => { const x = lerp(x0, x1, t); return [x, .015, z + Math.sin(x * .05 + k) * amp + Math.sin(x * .017 + k * 2) * .8]; }), 'grain', .42 + r() * .42, { a: .34 + r() * .46, wob: .05, ends: .85, fade: (t) => show(lerp(x0, x1, t), z) });
  }
  for (const [cx, cz, s, turn] of [[-W * .16, D * .33, 1, 1], [W * .27, -D * .30, .8, -1]]) for (let i = 0; i < 4; i++) { const l = (6 + i * 5.6) * s, h = (.65 + i * .62) * s; g.line(run(22, (t) => { const a = lerp(-1, 1, t); return [cx + turn * (l * (1 - a * a * 1.75)), .015, cz + a * h * 1.5 + Math.sin(a * 3 + i) * .08]; }), 'grain', .46, { a: (.48 - i * .05) * (cut ? 0 : 1), wob: .05, ends: .8 }); }
  // the edge that catches the light, and end grain along the front
  const lip = (inset, y) => { const o = out(inset), p = []; o.forEach((a, i) => { const b = o[(i + 1) % o.length], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 4)); for (let k = 0; k < m; k++) p.push([lerp(a[0], b[0], k / m), y, lerp(a[1], b[1], k / m)]); }); return p; };
  const top = lip(.95, .02), n = top.length; for (const [a, b, s] of [[.02, .30, .62], [.31, .49, .4], [.52, .80, .5], [.83, .985, .62]]) { const q = top.slice(Math.floor(a * n), Math.floor(b * n)); g.line(q, 'oak', .7, { a: s, wob: .03, ends: .7, fade: (t) => { const c = q[Math.round(t * (q.length - 1))]; return show(c[0], c[2]); } }); }
  for (let i = 0; i < 46; i++) { const x = lerp(-W / 2 + 13, W / 2 - 13, r()), z = D / 2 + 1.2 * (1 - (x / (W / 2)) ** 2) + .02, y = -.9 - r() * 1.2, l = 2 + r() * 9; g.line(run(5, (t) => { const X = Math.min(W / 2 - 12, x + l * t); return [X, y + Math.sin(t * 3) * .06, D / 2 + 1.2 * (1 - (X / (W / 2)) ** 2) + .03]; }), 'grain', .4, { a: .45 * show(x, z), wob: .02, ends: .8 }); }
  return g.build(kit);
}

export function monitor(kit, mats, canvas) {
  const g = new Drawing(), tilt = 6, lift = 12, W = 62.3, Ht = 36.2, face = place(0, lift, 1.2, -tilt), mid = face.clone().multiply(place(0, Ht / 2, 0));
  g.add(slab(20.5, 17, .55, 1.3, .16, 5), 'silver', place(0, 0, -1));
  g.add(slab(19.4, 21.5, .75, .9, .16, 4), 'silver2', place(0, 10.4, -6.2, 90 + 7));
  g.add(slab(W, Ht, 1.95, 1.35, .28, 6), 'silver', mid.clone().multiply(place(0, 0, -1.95, 90)), { hull: 1 });
  g.add(slab(W - .9, Ht - .9, .1, 1.0, .03, 8), 'bezel', mid.clone().multiply(place(0, 0, -.02, 90)), { hull: 0 });
  // two reflections and the seam where the arm meets the base
  g.line(run(6, (t) => [lerp(-8.6, 8.6, t), .62, -4.9]), 'steel', .5, { a: .5 }); g.line(run(8, (t) => [lerp(-9, 3, t), .6, 6.6]), 'silver', .4, { a: .45, ends: .8 });
  g.line(run(8, (t) => [lerp(-W / 2 + 2, W / 2 - 2, t), Ht / 2 + .02, -.9]), 'silver', .45, { a: .55, ends: .7, at: mid });
  const o = g.build(kit); o.add(glassFor(canvas, W - 2.3, Ht - 2.2, mats, mid.clone().multiply(place(0, 0, .12)))); o.userData.screen = { at: new Vector3(0, lift + Ht / 2, 2), top: new Vector3(0, lift + Ht, -2.4) }; return o;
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
  const top = .55, kw = 26.8, row = (n, d, z, wide) => { const extra = Object.values(wide).reduce((a, b) => a + b - 1, 0), u = kw / (n + extra); let x = -kw / 2; for (let k = 0; k < n; k++) { const w = u * (wide[k] ?? 1); g.add(slab(w - .34, d - .34, .22, .34, .08, 4), 'key', tilt.clone().multiply(place(x + w / 2, top, z)), { hull: .36, tone: (a, y) => 1 - ease(.02, .2, y) }); x += w; } };
  let z = -4.75; row(14, 1.15, z, {}); z += 1.55; row(14, 1.85, z, { 13: 1.5 }); z += 1.87; row(14, 1.85, z, { 0: 1.5 }); z += 1.87; row(13, 1.85, z, { 0: 1.75, 12: 1.75 }); z += 1.87; row(12, 1.85, z, { 0: 2.25, 11: 2.25 }); z += 1.87; row(10, 1.85, z, { 3: 1.25, 4: 5, 5: 1.25 });
  return g.build(kit);
}

/** an ergonomic mouse: high at the palm, a wing for the thumb, a steel wheel */
export function mouse(kit) {
  const g = new Drawing(), n = 72;
  const out = (y) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), k = (v, p) => Math.sign(v) * Math.abs(v) ** p; let x = k(c, .84) * 3.75, z = k(s, .84) * 6.2; if (x < 0) { const back = Math.exp(-(((z - 1.4) / 3.3) ** 2)); x -= 1.45 * back * (1 - y * .82); x += .55 * Math.exp(-(((z + 2.8) / 2) ** 2)); } return [x, z]; });
  const high = (z) => 2.35 + 2.35 * Math.exp(-(((z - 1.9) / 4.3) ** 2)), pos = [[0, .06], [.02, .0], [0, .06], [.0, .16], [.03, .34], [.10, .56], [.24, .77], [.44, .92], [.68, .985], [.9, 1]];
  const rings = pos.slice(1), P = []; const body = loft((i) => { const y = P.length; P.push(1); const k = Math.max(0, 1 - i), t = rings[Math.min(rings.length - 1, Math.max(0, y - 1))][1]; return out(t).map(([x, z]) => [x * k + (1 - k) * .35, z * k + (1 - k) * 1.1]); }, rings.map(([i, y]) => [i, y]), (x, y, z) => [x, y * high(z) + .12, z]);
  g.add(body, 'shell', null, { hull: .95, tone: (x, y) => 1 - ease(.5, 1.7, y) });
  const on = (x, z) => { const q = Math.min(1, Math.hypot(x / 3.75, z / 6.2)); return high(z) * (1 - .5 * q ** 3.4) + .14; };
  g.add(turned([[.05, -.28], [.72, -.28], [.78, -.2], [.78, .2], [.72, .28], [.05, .28]], 20), 'steel', place(.05, high(-3.3) * .86, -3.35, 0, 0, 90), { hull: .7 });
  g.line(run(12, (t) => { const z = lerp(-6, -4.3, t); return [.05, on(.05, z) + .02, z]; }), 'hinge', .75, { a: .62, wob: 0 }); g.line(run(12, (t) => { const z = lerp(-2.5, .3, t); return [.05, on(.05, z) + .03, z]; }), 'hinge', .75, { a: .62, wob: 0 });
  g.line(run(14, (t) => { const x = lerp(-2.9, 3.1, t), z = .5 + Math.cos((t - .5) * 2.6) * .7; return [x, on(x, z) + .04, z]; }), 'hinge', .55, { a: .5, wob: .01 });
  g.add(turned([[.05, -.5], [.42, -.5], [.42, .5], [.05, .5]], 14), 'steel', place(-3.75, 2.75, .2, 0, 0, 58), { hull: .5 });
  for (let i = 0; i < 5; i++) g.line([[-4.75 + i * .1, 1.35 + i * .24, 2.7 + i * .12], [-4.2 + i * .12, 1.4 + i * .27, 3.7 + i * .1]], 'hinge', .45, { a: .5, wob: .01 });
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
/**
 * One petal. It leaves the middle of the flower leaning out by `from` degrees and bends to `to`, cups across its width,
 * then loosens into folds and a small notch at the rim. Every number is a little different for every petal.
 */
function petal(o) {
  const N = 16, line = [[o.r0, o.y0]], d = o.len / N; for (let i = 0; i < N; i++) { const u = (i + .5) / N, a = (lerp(o.from, o.to, u ** .85) + o.curl * Math.max(0, (u - .7) / .3) ** 1.6) * Math.PI / 180, [x, y] = line[i]; line.push([x + Math.sin(a) * d, y + Math.cos(a) * d]); }
  const er = [Math.cos(o.turn), 0, Math.sin(o.turn)], et = [-Math.sin(o.turn), 0, Math.cos(o.turn)];
  return (U, v) => {
    const notch = o.notch * Math.max(0, Math.cos((v - o.at) * 5.2)) ** 3, u = Math.min(1, U * (1 - .17 * v * v - notch * U + o.uneven * v * U)), k = Math.min(N - .001, u * N), i = Math.floor(k), t = k - i, r = lerp(line[i][0], line[i + 1][0], t), y = lerp(line[i][1], line[i + 1][1], t), dx = (line[i + 1][0] - line[i][0]) / d, dy = (line[i + 1][1] - line[i][1]) / d;
    const half = o.wide * (.16 + .84 * Math.min(1, u * 1.75) ** .8) * Math.sqrt(Math.max(.06, 1 - (Math.max(0, u - .52) / .52) ** 3.2)), Rc = o.wide * o.cup, q = v * half / Rc, side = Math.sin(q) * Rc;
    const fold = o.fold * u ** 2.6 * (Math.sin(v * 3.6 + o.at * 9) + .62 * Math.sin(v * 8.3 + o.at * 23) + .34 * Math.sin(v * 15 + o.at * 5)), into = Rc * (1 - Math.cos(q)) + fold;
    return [er[0] * r + et[0] * side - er[0] * dy * into, y + dx * into, er[2] * r + et[2] * side - er[2] * dy * into];
  };
}
/** a peony, petal by petal, from the loose outer ones to the tight folds in the middle. open 0 (closed) to 1 (full) */
function peony(g, at, axis, paint, S, open, seed) {
  const r = hand(seed), j = (a) => (r() - .5) * 2 * a, rot = new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(...axis).normalize())).setPosition(...at).multiply(place(0, 0, 0, 0, seed * 37));
  // [how many, length, width, leans out from, bends to, starts at height, cup, folds, color at the root]
  const rings = open > .8
    ? [[6, .98, .60, 112, 26, 0, 1.30, .045, .30], [7, .90, .52, 88, 10, .06, 1.12, .055, .42], [8, .80, .43, 66, -6, .10, 1.0, .060, .55], [8, .70, .34, 47, -20, .13, .92, .066, .70], [8, .60, .27, 31, -26, .16, .86, .070, .84], [6, .50, .20, 15, -22, .19, .8, .06, 1]]
    : [[5, .98, .62, 92, 2, 0, 1.12, .040, .30], [6, .93, .55, 66, -12, .05, 1.0, .045, .44], [7, .86, .46, 46, -22, .09, .94, .05, .60], [7, .76, .36, 29, -26, .12, .88, .055, .78], [6, .64, .26, 14, -22, .15, .82, .05, 1]];
  let spin = r() * 6; rings.forEach(([n, len, wide, from, to, y0, cup, fold, deep], ring) => {
    for (let i = 0; i < n; i++) {
      spin += TAU / n * (1 + j(.13)); const big = 1 + j(.10), o = { len: S * len * big, wide: S * wide * (1 + j(.14)), from: from + j(9), to: to + j(11), curl: (ring < 2 ? 34 : 16) * (.25 + r() * 1.1), r0: S * .07, y0: S * y0, turn: spin, cup: cup * (1 + j(.14)), fold: S * fold * (.7 + r() * .7), notch: r() < .62 ? .05 + r() * .11 : .015, at: j(.62), uneven: j(.09) }, p = petal(o), k = .72 + r() * .5;
      g.add(skin(p, 13, 9, .045, (u, v) => Math.min(1, Math.max(0, deep * k * (1 - ease(.12, .92, u)) + .10 * deep * Math.abs(v) + (ring > 2 ? .10 : 0)))), paint, rot.clone(), { hull: ring < 2 ? .72 : .5 });
      // the rim, drawn where it matters and left open elsewhere
      if (r() < .8) { const a = -.85 + r() * .5, b = a + .55 + r() * .9; g.line(run(12, (t) => p(.985, Math.min(.92, lerp(a, b, t)))), paint, .5 + r() * .3, { a: .55 + r() * .3, wob: .015, ends: .85, at: rot }); }
      if (ring < 3) for (let q = 0; q < 2; q++) { const v = j(.55), from2 = .34 + r() * .2; g.line(run(8, (t) => p(lerp(from2, from2 + .34, t), v * (.7 + .5 * t))), paint, .36, { a: .30 + r() * .16, wob: .02, ends: .9, at: rot }); }
    }
  });
  for (let i = 0; i < 4; i++) { const p = petal({ len: S * .42, wide: S * .15, from: 118 + j(12), to: 74 + j(16), curl: 20, r0: S * .03, y0: -S * .03, turn: i / 4 * TAU + j(.4), cup: 1.2, fold: 0, notch: 0, at: 0, uneven: 0 }); g.add(skin(p, 7, 4, .04, (u) => .3 + .5 * u), 'leaf2', rot.clone(), { hull: .6 }); }
  return rot;
}
/** a bud that has only just begun to show its color */
function budding(g, at, axis, S, seed) {
  const r = hand(seed), j = (a) => (r() - .5) * 2 * a, rot = new Matrix4().makeRotationFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(...axis).normalize())).setPosition(...at);
  g.add(ball(S * .46, S * .62, S * .46, 26, (a, y) => 1 + .03 * Math.sin(a * 3 + y)), 'bud', rot.clone().multiply(place(0, S * .66, 0)), { hull: .7, tone: (x, y) => .3 + .3 * ease(S * .5, -S * .5, y) });
  for (let i = 0; i < 5; i++) { const p = petal({ len: S * (1.72 + j(.10)), wide: S * .66, from: 78 + j(5), to: -50 + j(7), curl: 14, r0: S * .06, y0: 0, turn: i * 2.4 + j(.2), cup: .90, fold: S * .022, notch: .03, at: j(.5), uneven: j(.1) }); g.add(skin(p, 12, 7, .04, (u) => .62 * (1 - ease(.1, .95, u)) + .08), 'bud', rot.clone(), { hull: .75 }); g.line(run(10, (t) => p(.98, lerp(-.8, .5 + j(.3), t))), 'bud', .55, { a: .65, wob: .015, ends: .8, at: rot }); }
  for (let i = 0; i < 4; i++) { const p = petal({ len: S * (i % 2 ? .95 : .78), wide: S * .30, from: 80 + j(8), to: -14 + j(14), curl: 30 * r(), r0: S * .05, y0: -S * .04, turn: i / 4 * TAU + .5 + j(.3), cup: 1.0, fold: 0, notch: 0, at: 0, uneven: 0 }); g.add(skin(p, 9, 5, .045, (u) => .2 + .4 * u), 'leaf', rot.clone(), { hull: .75 }); }
}
/** one petal that let go */
export function fallen(mats, seed = 5) {
  const g = new Drawing(), p = petal({ len: 4.6, wide: 2.1, from: 84, to: 62, curl: -6, r0: -2.2, y0: .10, turn: 0, cup: 1.5, fold: .16, notch: .09, at: .2 + seed * .02, uneven: .06 });
  g.add(skin(p, 13, 9, .05, (u) => .55 * (1 - ease(0, .7, u))), 'rose', null, { hull: .8 }); g.line(run(10, (t) => p(.98, lerp(-.8, .3, t))), 'rose', .55, { a: .6, wob: .01, ends: .8 }); for (const v of [-.3, .05, .4]) g.line(run(8, (t) => p(lerp(.12, .6, t), v)), 'rose', .36, { a: .35, wob: .015, ends: .9 });
  return g.build(mats.kit());
}
function blade(g, from, to, over, wide, paint, seed, twist = 0) {
  const p = (t) => { const a = 1 - t; return [a * a * from[0] + 2 * a * t * over[0] + t * t * to[0], a * a * from[1] + 2 * a * t * over[1] + t * t * to[1], a * a * from[2] + 2 * a * t * over[2] + t * t * to[2]]; };
  const at = (u, v) => { const q = p(u), e = p(Math.min(1, u + .02)), b = p(Math.max(0, u - .02)), t = new Vector3(e[0] - b[0], e[1] - b[1], e[2] - b[2]).normalize(), tw = twist + u * .7, s = new Vector3(Math.sin(tw), .25, Math.cos(tw)); s.addScaledVector(t, -s.dot(t)).normalize(); const n = new Vector3().crossVectors(s, t), w = wide * Math.sin(Math.PI * Math.min(1, .16 + u * .83)) ** .85, f = Math.abs(v) ** 1.6 * w * .38; return [q[0] + s.x * v * w + n.x * f, q[1] + s.y * v * w + n.y * f, q[2] + s.z * v * w + n.z * f]; };
  g.add(skin(at, 18, 5, .05), paint, null, { hull: .85 });
  for (const [v, a, m] of [[0, .6, .94], [-.45, .35, .8], [.45, .35, .8]]) g.line(run(12, (t) => at(lerp(.05, m, t), v)), paint, .45, { a, wob: .02, ends: .7 });
}
/** a hand-thrown vessel, a little off center, with one full peony, one opening, one bud and a long blade of grass */
export function flowers(mats) {
  const o = new Group(), still = mats.kit(), v = new Drawing(), H = 14.6, un = (a, y) => 1 + .022 * Math.sin(a + .7 + y * .09) + .012 * Math.sin(a * 2 + 1 + y * .25) + .006 * Math.sin(a * 5 + y * .8);
  const prof = [[.1, 0], [2.5, 0], [2.72, .1], [2.8, .45], [3.3, 1.0], [4.5, 1.95], [5.5, 3.1], [6.1, 4.4], [6.28, 5.7], [6.05, 7.0], [5.35, 8.2], [4.3, 9.3], [3.2, 10.35], [2.42, 11.4], [2.05, 12.5], [2.02, 13.4], [2.2, 14.2], [2.5, 14.55], [2.46, 14.72], [2.2, 14.66], [1.86, 14.0], [1.72, 12.4], [.1, 12.2]];
  const lean = (g) => { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const y = p[i + 1]; p[i] += -.10 * Math.sin(y * .22) * 2.4; p[i + 1] = y + (y > 13.6 ? p[i] * .07 : 0); } g.computeVertexNormals(); return g; };
  v.add(lean(turned(prof.slice(0, 19), 64, un)), 'clay', null, { hull: .95, tone: (x, y, z) => Math.max(0, .55 * ease(3.0 + .5 * Math.sin(Math.atan2(z, x) * 3) + .3 * Math.sin(Math.atan2(z, x) * 7), 1.4, y)) }); v.add(lean(turned(prof.slice(18), 48, un)), 'hollow', null, { hull: 0 });
  const wide = (y) => { for (let i = 3; i < 18; i++) if (prof[i + 1][1] >= y) return lerp(prof[i][0], prof[i + 1][0], (y - prof[i][1]) / (prof[i + 1][1] - prof[i][1])); return 2.4; };
  const on = (a, y) => { const k = wide(y) * un(a, y) + .05; return [Math.cos(a) * k - .24 * Math.sin(y * .22), y, Math.sin(a) * k]; };
  for (const [y, a0, a1, a] of [[4.0, .5, 1.6, .34], [5.3, 1.2, 2.5, .28], [7.6, .3, 1.2, .32], [9.4, 1.1, 2.2, .28], [12.2, .6, 1.9, .3]]) v.line(run(16, (t) => on(lerp(a0, a1, t), y + .12 * Math.sin(t * 3))), 'clay', .42, { a, wob: .02, ends: .9 });
  v.line(run(30, (t) => { const a = lerp(-.1, 3.2, t); return on(a, 2.25 + .28 * Math.sin(a * 3) + .16 * Math.sin(a * 7)); }), 'clay', .5, { a: .42, wob: .02, ends: .7 }); v.line(run(30, (t) => { const a = t * TAU; const p = on(a, 14.45); return [p[0] * 1.0, 14.74 + p[0] * .07, p[2]]; }), 'clay', .5, { a: .6, ends: 0, wob: .015 });
  const r = hand(77); for (let i = 0; i < 16; i++) { const a = lerp(.2, 2.9, r()), y = lerp(3, 11, r()), l = .05 + r() * .09; v.line([on(a, y), on(a + l, y + .03)], 'clay', .7, { a: .35, wob: 0, ends: .3 }); }
  o.add(v.build(still));
  const curve = (c) => (t) => { const a = 1 - t, w = [a * a * a, 3 * a * a * t, 3 * a * t * t, t * t * t]; return [0, 1, 2].map((k) => w.reduce((m, q, i) => m + q * c[i][k], 0)); }, out = [];
  const branch = (c, thick, stiff, more) => { const kit = mats.kit(); kit.bend.z = c[3][1]; const g = new Drawing(), at = curve(c); g.add(tube(at, (t) => lerp(thick, thick * .74, t), 28, 12), 'stem', null, { hull: .75, tone: (x, y) => .55 * ease(24, 12, y) }); g.line(run(16, (t) => { const p = at(lerp(.1, .9, t)); return [p[0] + .1, p[1], p[2] + thick * .9]; }), 'stem', .38, { a: .4, wob: .02, ends: .8 }); more(g, c[3], at); const m = g.build(kit); m.userData.head = new Vector3(...c[3]); o.add(m); out.push({ kit, node: m, head: m.userData.head, stiff, x: 0, z: 0, vx: 0, vz: 0 }); };
  branch([[.2, 12, .2], [-.6, 16, .8], [-2.6, 18.2, 2.4], [-5.0, 19.8, 3.8]], .46, 2.2, (g, e) => { peony(g, e, [-.34, .74, .62], 'cream', 8.3, 1, 11); blade(g, [-.9, 12.6, .6], [-16.2, 15.4, 5.6], [-8.4, 18.6, 3.0], 2.0, 'leaf2', 4, -.5); });
  branch([[.4, 12, -.2], [1.6, 18, -.6], [3.2, 23.5, -.6], [6.8, 28.4, .4]], .44, 1.7, (g, e) => { peony(g, e, [.36, .80, .50], 'rose', 7.1, .55, 23); blade(g, [1.0, 13.4, .3], [15.4, 21.0, 3.4], [7.6, 21.8, 1.6], 1.75, 'leaf', 3, .5); });
  branch([[-.2, 12, -.4], [-1.6, 20, -1.2], [-5.0, 29, -1.0], [-9.6, 35.0, .4]], .36, 1.3, (g, e) => { budding(g, e, [-.42, .86, .26], 2.9, 7); blade(g, [-3.4, 24.2, -1.0], [-12.8, 25.0, 3.2], [-8.4, 28.4, .6], 1.15, 'leaf', 9, -.2); });
  { const kit = mats.kit(); kit.bend.z = 44; const g = new Drawing(), at = curve([[-.2, 12, -.6], [-1.4, 32, -2.0], [-9, 47.5, -2.6], [-23, 45.2, -1.2]]); g.add(tube(at, (t) => lerp(.17, .035, t), 40, 6, .6), 'leaf', null, { hull: .55, tone: (x, y) => .5 * ease(36, 14, y) }); g.line(run(24, (t) => { const p = at(lerp(.2, .97, t)); return [p[0], p[1], p[2] + .14]; }), 'leaf', .4, { a: .5, wob: .01, ends: .6 }); const m = g.build(kit); m.userData.head = new Vector3(-20, 46, -1); o.add(m); out.push({ kit, node: m, head: m.userData.head, stiff: .55, x: 0, z: 0, vx: 0, vz: 0 }); }
  o.userData.stems = out; return o;
}

/** one peony from the same bunch, laid across the closed laptop */
export function cutPeony(mats) {
  const g = new Drawing(), at = (t) => [lerp(14.5, -4.2, t), .45 + 2.0 * t * t, 1.6 * Math.sin(t * 2.4)];
  g.add(tube(at, (t) => lerp(.46, .38, t), 28, 12), 'stem', null, { hull: .8, tone: (x) => .4 * ease(4, 14, x) }); g.line(run(16, (t) => { const p = at(lerp(.05, .85, t)); return [p[0], p[1] + .42, p[2] + .1]; }), 'stem', .38, { a: .4, wob: .02, ends: .8 });
  blade(g, [6.4, .6, 1.2], [-2.2, .9, 8.0], [4.4, 2.6, 6.0], 1.7, 'leaf2', 6, 1.4); blade(g, [8.6, .6, 1.0], [15.6, .7, -5.4], [11.8, 2.4, -1.8], 1.45, 'leaf', 8, 1.9);
  peony(g, at(1), [-.62, .62, .48], 'rose', 7.1, .55, 23); return g.build(mats.kit());
}

/** jasmine milk tea. full: how much is left */
export function tea(mats, full = .6) {
  const o = new Group(), kit = mats.kit(), g = new Drawing(), H = 14.2, R = (y) => lerp(3.45, 4.55, y / H), r = hand(8);
  g.add(turned([[.1, 0], [5.35, 0], [5.6, .12], [5.62, .5], [5.4, .72], [.1, .74]], 40, (a) => 1 + .008 * Math.sin(a * 3)), 'stone', null, { hull: .9 });
  const y0 = .85, top = y0 + H * full;
  g.add(turned([[.1, y0 + .2], [R(.2) - .32, y0 + .2], [R(.6) - .26, y0 + .6], [R(H * full) - .26, top], [.1, top + .01]], 36), 'tea', null, { hull: 0, tone: (x, y) => ease(top, y0 + .5, y) * .9 });
  g.add(turned([[.1, top + .015], [R(H * full) - .3, top + .015], [R(H * full) - .3, top + .03], [.1, top + .035]], 36), 'teaTop', null, { hull: 0, shadow: false });
  g.add(turned([[R(H) - .02, y0 + H - .15], [R(H) + .22, y0 + H - .1], [R(H) + .24, y0 + H + .3], [R(H) + .02, y0 + H + .42], [R(H) - .35, y0 + H + .4], [R(H) - .5, y0 + H + .15], [.1, y0 + H + .12]], 40), 'glass', null, { kind: 'glass' });
  g.add(turned([[3.2, y0], [3.42, y0 + .05], [R(.6), y0 + .6], [R(H), y0 + H]], 40), 'glass', null, { kind: 'glass' });
  const ring = (y, rad, a0, a1, w, a) => g.line(run(30, (t) => { const q = lerp(a0, a1, t); return [Math.cos(q) * rad, y, Math.sin(q) * rad]; }), 'glass', w, { a, wob: .015, ends: a1 - a0 > 6 ? 0 : .6 });
  ring(y0 + H + .42, R(H) + .04, 0, TAU, .8, .85); ring(y0 + H - .1, R(H) + .24, .1, 3.0, .7, .7); ring(y0 + .06, 3.44, .1, 3.0, .7, .6); ring(top, R(H * full), .05, 3.1, .5, .45); ring(y0 + H + .2, R(H) - .5, 0, TAU, .4, .4);
  for (const [a, y1, y2, s] of [[2.32, 2.4, 9.6, .5], [2.46, 3.4, 6.2, .4]]) g.line(run(8, (t) => { const y = lerp(y1, y2, t); return [Math.cos(a) * (R(y) + .04), y0 + y, Math.sin(a) * (R(y) + .04)]; }), 'ice', 1.5, { a: s, wob: .02, ends: .7 });
  // A tapered takeaway cup with a pressed lid, blush paper sleeve and jasmine seal.
  g.add(turned([[4.5,15],[4.88,15.12],[4.88,15.48],[4.58,15.61],[4.35,16.1],[3.9,16.25],[.12,16.25]],56), 'cream', null, { hull:.64 });
  g.add(turned([[4.6,15],[4.77,15.08],[4.77,15.27],[4.62,15.33]],48), 'bud');
  g.add(turned([[R(3.1)+.08,3.95],[R(3.1)+.14,4.05],[R(11.8)+.14,12.65],[R(11.8)+.08,12.75]],56), 'rose', null, { hull:.35 });
  const wrap = document.createElement('canvas');
  wrap.width = 384; wrap.height = 320;
  const ctx = wrap.getContext('2d');
  ctx.fillStyle = '#772843'; ctx.textAlign = 'center';
  ctx.font = 'bold 90px Georgia, serif'; ctx.fillText('MOLLY',192,178,348);
  ctx.font = 'bold 78px Georgia, serif'; ctx.fillText('TEA',192,263);
  ctx.font = '76px serif'; ctx.fillText('✿',192,88);
  const ink = new CanvasTexture(wrap);
  ink.colorSpace = SRGBColorSpace;
  const label = new Mesh(new CylinderGeometry(R(11.8)+.19, R(3.1)+.19, 8.55, 32, 1, true, -1.49, 2.24),
    new MeshBasicMaterial({ map:ink, transparent:true, depthWrite:false, polygonOffset:true, polygonOffsetFactor:-1 }));
  label.position.y = 8.35; label.renderOrder = 5; label.userData.pic = ink;
  o.add(label);
  // Jasmine sprig printed on the reverse.
  const on = (u, v) => { const y = 5.6 + v, a = 4.42 - u / R(y); return [Math.cos(a) * (R(y) + .17), y0 + y, Math.sin(a) * (R(y) + .17)]; };
  for (let i = 0; i < 5; i++) { const b = i / 5 * TAU + .3; g.line(run(12, (t) => { const q = (t - .5) * 2, l = 1.15 * (1 - q * q) + .12, s = Math.sin(t * Math.PI * 2) * .3; return on(Math.cos(b) * l - Math.sin(b) * s, Math.sin(b) * l + Math.cos(b) * s); }), 'sage', .62, { a: .8, wob: .02, ends: .3 }); }
  g.line(run(12, (t) => on(.5 + t * 1.7, -1.5 - t * 1.5 + Math.sin(t * 3) * .3)), 'sage', .6, { a: .75, wob: .02 }); g.line(run(10, (t) => on(1.25 + Math.sin(t * Math.PI) * .75 + t * .3, -2.1 + t * 1.15)), 'sage', .55, { a: .7, wob: .02 });
  for (let i = 0; i < 13; i++) { const a = lerp(.3, 2.8, r()), y = lerp(1, Math.max(5, H * full + 1), r()), s = .1 + r() * .12; g.line(run(8, (t) => { const q = t * TAU, k = R(y) + .05; return [Math.cos(a + Math.cos(q) * s / k) * k, y0 + y + Math.sin(q) * s * 1.25, Math.sin(a + Math.cos(q) * s / k) * k]; }), 'glass', .4, { a: .45, wob: 0, ends: .5 }); }
  o.add(g.build(kit));
  const ice = new Group(), ik = mats.kit(); [[-1.3, .1, .9, 20, 34, 12], [1.35, -.15, 1.1, -14, 10, 24], [.25, -.35, -1.5, 30, 60, -10]].slice(0, full > .4 ? 3 : 2).forEach(([x, y, z, a, b, c]) => { const q = new Drawing(); q.add(slab(2.2, 2.1, 2, .5, .35, 3), 'ice', place(x * (full > .4 ? 1 : .85), top - 1.15 + y, z * (full > .4 ? 1 : .8), a, b, c), { hull: .5, shadow: false }); ice.add(q.build(ik)); }); o.add(ice);
  const straw = new Group(), s = new Drawing(); straw.position.set(.5, y0 + H + .3, .2);
  s.add(tube((t) => [lerp(-1.7, .95, t), lerp(-H + 1.4, 5.9, t), lerp(-1.1, .5, t)], () => .62, 8, 14, 1), 'bud', null, { hull: .8 }); s.add(tube((t) => [lerp(.948, .953, t), lerp(5.89, 5.915, t), .5], () => .36, 1, 12), 'hollow', null, { hull: 0 });
  s.line(run(6, (t) => [lerp(.36, 1.16, t) - .12, lerp(1.2, 5.6, t), lerp(.12, .48, t) + .5]), 'straw', .4, { a: .4, ends: .8 }); straw.add(s.build(mats.kit())); o.add(straw);
  o.userData = { ice, straw, spin: 0, ring: 0 }; return o;
}

/** a small soft rabbit that has clearly been hugged before */
export function bunny(mats) {
  const o = new Group(), g = new Drawing(), kit = mats.kit(), r = hand(19), lump = (k) => (a, y) => 1 + .022 * Math.sin(a * 3 + y * 1.3 + k) + .014 * Math.sin(a * 5 - y * 2 + k);
  g.add(ball(4.35, 4.7, 3.9, 44, lump(1)), 'fur', place(0, 4.45, 0, -4, 0, 2), { tone: (x, y) => .55 * ease(1, -4.5, y) }); g.add(ball(3.35, 2.95, 3.1, 40, lump(4)), 'fur', place(.25, 10.45, .7, 7, 0, -5), { tone: (x, y) => .3 * ease(-.5, -3, y) });
  g.add(ball(1.45, 1.0, 1.15, 30), 'fur', place(.34, 9.95, 3.05, 0, 0, -4), { hull: 0 });
  for (const s of [-1, 1]) { g.add(ball(1.86, 1.41, 2.58, 30, lump(s)), 'fur', place(s * 2.66, 1.39, 3.42, 0, s * 17), { hull: .9 }); g.add(ball(1.18, 2.67, 1.16, 26, lump(s + 3)), 'fur', place(s * 3.05, 5.35, 2.15, -34, s * 12, s * 20), { hull: .85 }); }
  // Velvet nose and catchlights above the embroidered smile.
  g.add(ball(.46,.29,.22,20), 'nose', place(.32,10.28,4.22), { hull:.6 });
  for (const x of [-1.05,1.56]) g.add(ball(.088,.088,.068,10),'cream',place(x-.08,x<0?11.12:10.93,3.9),{hull:0});
  for (const [x, y] of [[-1.05, 10.95], [1.56, 10.76]]) { g.add(ball(.34, .37, .29, 18), 'eye', place(x, y, 3.65, 0, 0, -5), { hull: 0 }); g.line([[x - .3, y + .06, 3.62], [x + .3, y - .02, 3.62]], 'eye', .55, { a: .55, wob: 0, ends: .5 }); }
  for (const [x, l] of [[-.20, .20], [-.10, .27], [0, .31], [.10, .27], [.20, .20]]) g.line([[.32 + x, 10.24 + l * .5, 4.36], [.32 + x * .55, 10.24 - l * .55, 4.38]], 'nose', 1.15, { a: .95, wob: 0, ends: 0 });
  g.line(run(5, (t) => [.32, lerp(10.05, 9.62, t), 4.36]), 'thread', .7, { a: .75, wob: .01 }); g.line(run(10, (t) => { const x = lerp(-.42, .42, t); return [.32 + x, 9.52 + Math.abs(x) * .42, 4.30 - Math.abs(x) * .3]; }), 'thread', .7, { a: .7, wob: .005 });
  // the seam down one side, stitch by stitch, and the soft creases where it sits
  const skinAt = (a, b) => { const c = Math.cos(b); return [Math.cos(a) * c * 4.35 * 1.03, 4.45 + Math.sin(b) * 4.7 * 1.02, Math.sin(a) * c * 3.9 * 1.03]; }; for (let i = 0; i < 11; i++) { const b = lerp(-.75, 1.0, i / 10), a = 1.02 + .10 * Math.sin(b * 2); g.line([skinAt(a, b), skinAt(a - .01, b + .095)], 'thread', .75, { a: .7, wob: 0, ends: .2 }); }
  for (const [a, b, l, t2] of [[1.85, -.42, .5, .20], [2.05, -.10, .34, .14], [1.3, .82, .5, -.12]]) g.line(run(8, (t) => skinAt(a + t * l, b + t * t2)), 'fur', .5, { a: .45, wob: .02, ends: .9 });
  for (let i = 0; i < 16; i++) { const a = lerp(.25, 2.9, r()), b = lerp(-.8, .9, r()); g.line([skinAt(a, b), skinAt(a + .03, b - .11)], 'fur', .4, { a: .34, wob: .02, ends: .6 }); }
  o.add(g.build(kit));
  const ears = []; for (const [s, len, drop] of [[-1, 11.8, .15], [1, 12.4, .76]]) {
    const e = new Group(), d = new Drawing(); e.position.set(.25 + s * 1.75, 12.65 - (s > 0 ? .55 : 0), .2); const at = (t) => [s * (3.1 * Math.sin(Math.min(1, t * 1.35) * 1.45) + t * .3), .75 * Math.sin(t * 3.4) * (1 - t) - len * .80 * t * t * (1.15 - .15 * t), .35 + t * 2.1 + drop * t];
    d.add(tube(at, (t) => 1.66 * Math.sin(Math.PI * (.19 + t * .81)) ** .42, 26, 24, .5, [s * .4, .25, 1]), 'fur', null, { hull: .9, tone: (x, y) => .25 * ease(-3, -8, y) });
    d.add(tube(t => {
      const p = at(.38 + t * .57);
      return [p[0] + s * .19, p[1], p[2] + .57];
    }, t => .87 * Math.sin(Math.PI*t) ** .5, 21, 16, .32), 'rose', null, { hull:0 });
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
