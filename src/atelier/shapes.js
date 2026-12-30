/** Geometry helpers. Every solid is a smooth closed skin, so the ink outline around it never breaks at a corner. */
import { BufferGeometry, Float32BufferAttribute, Matrix4, Quaternion, Euler, Vector3 } from 'three';

export const TAU = Math.PI * 2, rad = (d) => d * Math.PI / 180, lerp = (a, b, t) => a + (b - a) * t;
export const ease = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/** the same "random" every time, so the drawing never shivers */
export const hand = (seed) => () => { seed = (seed * 16807 + 11) % 2147483647; return (seed & 0xfffff) / 0xfffff; };

const solid = (pos, idx) => { const g = new BufferGeometry(); g.setAttribute('position', new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };

/** a rounded rectangle seen from above; bow pushes the front edge out in the middle */
export const panel = (w, d, r, n = 5, bow = 0) => (inset = 0) => {
  const hw = w / 2 - inset, hd = d / 2 - inset, q = Math.max(.02, Math.min(r - inset * .8, hw, hd)), o = [];
  [[1, 1, 0], [-1, 1, 1], [-1, -1, 2], [1, -1, 3]].forEach(([sx, sz, k]) => {
    for (let i = 0; i <= n; i++) { const a = (k + i / n) * Math.PI / 2; o.push([sx * (hw - q) + Math.cos(a) * q, sz * (hd - q) + Math.sin(a) * q]); }
    if (bow) { const a = o[o.length - 1], b = k === 0 ? -1 : k === 2 ? 1 : 0; if (b) for (let i = 1; i < 12; i++) o.push([lerp(a[0], b * (hw - q), i / 12), a[1]]); }
  });
  return bow ? o.map(([x, z]) => [x, z + bow * Math.sign(z) * Math.min(1, Math.abs(z) / hd) * (1 - (x / hw) ** 2)]) : o;
};
/** stacks outlines into a solid: rings are [inset, height] from the bottom up */
export function loft(outline, rings, warp) {
  const pos = [], idx = []; let n = 0;
  const first = rings[0], last = rings[rings.length - 1], all = [[first[0] + .35, first[1]], ...rings, [last[0] + .35, last[1]]];
  all.forEach(([i, y]) => { const o = outline(i); n = o.length; o.forEach(([x, z]) => pos.push(x, y, z)); });
  for (let r = 0; r < all.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); }
  for (const [r, y, flip] of [[0, first[1], 1], [all.length - 1, last[1], 0]]) {
    const c = pos.length / 3; let cx = 0, cz = 0; for (let i = 0; i < n; i++) { cx += pos[(r * n + i) * 3] / n; cz += pos[(r * n + i) * 3 + 2] / n; } pos.push(cx, y, cz);
    for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; flip ? idx.push(a, b, c) : idx.push(b, a, c); }
  }
  if (warp) for (let i = 0; i < pos.length; i += 3) { const p = warp(pos[i], pos[i + 1], pos[i + 2]); pos[i] = p[0]; pos[i + 1] = p[1]; pos[i + 2] = p[2]; }
  return solid(pos, idx);
}
/** a slab with soft edges */
export const slab = (w, d, h, r, e = .15, n = 5) => loft(panel(w, d, r, n), [[e, 0], [e * .3, e * .3], [0, e], [0, h - e], [e * .3, h - e * .3], [e, h]]);
/** turned on a wheel: [radius, height] from the bottom up. off(angle, height) makes it a little uneven */
export function turned(profile, n = 32, off = () => 1) {
  const pos = [], idx = [];
  profile.forEach(([r, y]) => { for (let i = 0; i < n; i++) { const a = i / n * TAU, k = r * off(a, y); pos.push(Math.cos(a) * k, y, Math.sin(a) * k); } });
  for (let r = 0; r < profile.length - 1; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; idx.push(a, a + n, b, b, a + n, b + n); }
  return solid(pos, idx);
}
/** a soft body: an ellipsoid */
export const ball = (rx, ry, rz, n = 22, off) => turned(Array.from({ length: 19 }, (_, i) => { const a = (i / 18 - .5) * Math.PI; return [Math.max(.001, Math.cos(a)), Math.sin(a) * ry]; }), n, off).scale(rx, 1, rz);
/** a tube along points, thick(t) wide, flat(t) squashed */
export function tube(at, thick, m = 24, n = 8, flat = 1, up = [0, 0, 1]) {
  const pos = [], idx = [], p = new Vector3(), q = new Vector3(), t = new Vector3(), u = new Vector3(), v = new Vector3(), w = new Vector3(...up);
  for (let i = 0; i <= m; i++) {
    const s = i / m; p.set(...at(s)); q.set(...at(Math.min(1, s + .01))); t.set(...at(Math.max(0, s - .01))); t.subVectors(q, t).normalize(); u.crossVectors(w, t).normalize(); v.crossVectors(t, u);
    const r = Math.max(.001, thick(s)); for (let j = 0; j < n; j++) { const a = j / n * TAU, c = Math.cos(a) * r, d = Math.sin(a) * r * flat; pos.push(p.x + u.x * c + v.x * d, p.y + u.y * c + v.y * d, p.z + u.z * c + v.z * d); }
  }
  for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; idx.push(a, b, a + n, b, b + n, a + n); }
  for (const [r, f] of [[0, 1], [m, 0]]) { const c = pos.length / 3; pos.push(...at(r / m)); for (let j = 0; j < n; j++) { const a = r * n + j, b = r * n + (j + 1) % n; f ? idx.push(b, a, c) : idx.push(a, b, c); } }
  return solid(pos, idx);
}
/** a petal or a leaf: a thin skin with two sides. at(u along, v across from -1 to 1) */
export function skin(at, nu = 12, nv = 6, thick = .07, tone = null) {
  const tones = [], rows = [], e = .002; const a = new Vector3(), b = new Vector3(), c = new Vector3(), d = new Vector3(), n = new Vector3();
  const side = (k) => { for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { const u = lerp(.003, .997, i / nu * .35 + (.5 - .5 * Math.cos(i / nu * Math.PI)) * .65), v = lerp(-1, 1, j / nv); a.set(...at(u, v)); b.set(...at(u + e, v)).sub(a); c.set(...at(u, v + e)).sub(a); n.crossVectors(c, b).normalize(); const t = thick * k * (1 - .8 * Math.max(Math.abs(v) ** 4, (2 * i / nu - 1) ** 6)); if (tone) tones.push(tone(u, v)); rows.push(a.x + n.x * t, a.y + n.y * t, a.z + n.z * t); } };
  side(1); side(-1); const w = nv + 1, half = (nu + 1) * w, idx = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const p = i * w + j; idx.push(p, p + 1, p + w, p + 1, p + w + 1, p + w); idx.push(half + p, half + p + w, half + p + 1, half + p + 1, half + p + w, half + p + w + 1); }
  const rim = []; for (let j = 0; j < nv; j++) rim.push(j); for (let i = 0; i < nu; i++) rim.push(i * w + nv); for (let j = nv; j > 0; j--) rim.push(nu * w + j); for (let i = nu; i > 0; i--) rim.push(i * w);
  rim.forEach((p, i) => { const q = rim[(i + 1) % rim.length]; idx.push(p, half + p, q, q, half + p, half + q); });
  const g = solid(rows, idx); if (tone) g.userData.tone = tones; return g;
}
export const place = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rad(rx), rad(ry), rad(rz), 'YXZ')), Array.isArray(s) ? new Vector3(...s) : new Vector3(s, s, s));
