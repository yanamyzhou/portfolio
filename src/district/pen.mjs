/**
 * The drafting table. Every building, tree and bench in the district is drawn with this pen, at build time.
 *
 *   camera   orthographic, turned 30 degrees, tilting between a high view and the street. x runs right and toward you, y runs right and away, z is up.
 *            You always see a front (facing -y), a side (facing +x) and a roof.
 *   sun      late morning, from the upper left. Fronts are lit, sides are in shade, roofs are brightest,
 *            and shadows fall to the right (see SUN).
 *   color    shapes only get a class name. The day and evening colors for each class live in materials.mjs.
 */
const C = 0.8660254, S = 0.5, RAD = Math.PI / 180;
/** The camera only ever tilts. Seen from an elevation of e degrees, ground depth is squeezed by sin(e) and height by cos(e). */
const from = (deg) => { const s = Math.sin(deg * RAD), k = Math.cos(deg * RAD); return { a: C, b: S, c: S * s, d: -C * s, k, hk: k / 0.891, gk: s / 0.454 }; };
const REST = from(27); // the angle the About page studio is drawn from
const street = { a: 1, b: 0.3, c: 0, d: -0.17, k: 1, hk: 1, gk: 1 }; // standing on the pavement, in the footer
let cam = REST;
const using = (c, draw) => { const was = cam; cam = c; try { return draw(); } finally { cam = was; } };
/** draw something as seen from this many degrees above the horizon */
export const atAngle = (deg, draw) => using(from(deg), draw);
/** draw something that runs straight across the page, like the tram, from the same height */
export const alongPage = (deg, draw) => { const { c, d, ...o } = from(deg); return using({ ...o, a: 1, b: 0, c: 0, d: -Math.sin(deg * RAD) }, draw); };
export const p = (x, y, z = 0) => [x * cam.a + y * cam.b, x * cam.c + y * cam.d - z * cam.k];
/** page units for things drawn flat, like leaves and people: up the page, and along the ground */
export const up = (v) => v * cam.hk;
export const deep = (v) => v * cam.gk;
/** how much a direction on the ground faces you */
export const facing = (x, y) => x * cam.b - y * cam.a;
/** draw something from the pavement instead of from above */
export const atStreet = (draw) => using(street, draw);
export const SUN = [0.5, 0.4]; // how far a shadow travels along x and y for each unit of height
const n = (v) => String(Math.round(v * 10) / 10 || 0).replace(/^(-?)0\./, '$1.');
/** relative coordinates, rounded without drifting: about a third smaller than absolute ones */
export const path = (pts, close = true) => {
  let x = 0, y = 0, o = '';
  pts.forEach((q, i) => { const X = Math.round(q[0] * 10) / 10, Y = Math.round(q[1] * 10) / 10, a = n(X - x), b = n(Y - y); if (i && a === '0' && b === '0') return; o += (i ? (i === 1 ? 'l' : a[0] === '-' ? '' : ' ') : 'M') + a + (b[0] === '-' ? '' : ' ') + b; x = X; y = Y; });
  return o + (close ? 'z' : '');
};
export const random = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
let ids = 0;

export class Pen {
  constructor(seed = 7) { this.out = []; this.wire = []; this.hidden = []; this.box2 = [1e9, 1e9, -1e9, -1e9]; this.rnd = random(seed); this.wires = false; this.pts = []; }
  see(pts) { this.pts.push(...pts); const b = this.box2; for (const [x, y] of pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } }
  /** every mark is kept as points until the end, so the same drawing can be written as SVG or measured for the moving camera */
  put(cls, pts, close = true, bend = false) { const l = this.out[this.out.length - 1], s = { pts, close, bend }; if (l && l.cls === cls && !l.attr) l.segs.push(s); else this.out.push({ cls, segs: [s] }); return this; }
  /** a curve: start, handle, end */
  bend(cls, a, c, b) { return this.put(cls, [a, c, b], false, true); }
  raw(s) { this.out.push({ raw: s }); return this; }
  open(cls, extra = '') { this.out.push({ open: cls, extra }); return this; }
  close() { this.out.push({ shut: 1 }); return this; }
  /** filled shape from points in space */
  shape(cls, pts, architectural = false) { const q = pts.map((a) => p(...a)); this.see(q); this.put(cls, q);
    // Ink selected structural planes. Use world dimensions so the pen marks
    // keep their identities at every camera angle and in the static artwork.
    if (!architectural || q.length !== 4 || !/^(lime|conc|alum|mist|fros|crem|oak|sage|terr|rose|lave|pear)[fst]$|^g[fs]$/.test(cls)) return this;
    const [a,b,c,d] = q;
    const length = (i) => Math.hypot(...pts[i].map((v,j) => v - pts[0][j]));
    const w = Math.round(length(1)), h = Math.round(length(3));
    if (Math.max(w,h) < 27 || Math.min(w,h) < 1.35) return this;
    const r = random(117 + w*103+h*937);
    const mix = (s,t,k) => s.map((v,i) => v+(t[i]-v)*k);
    const point = (u,v) => mix(mix(a,b,u),mix(d,c,u),v);
    if (cls.endsWith('s') && w > 9 && h > 7) {
      // Short diagonal cuts gather along the shaded return of each wall.
      for (let i=1.5; i<h-1; i+=3.2+r()*1.4) {
        const span = Math.min(w*.86, (4+r()*10), (h-i)*1.6);
        this.put('hatch',[point(.02,i/h), point(span/w,(i+span*.6)/h)],false);
      }
    }
    const stroke = (s,t,len) => {
      if (len<6) return;
      const m=mix(s,t,.38+r()*.23);
      m[0]+=r()*.8-.4; m[1]+=r()*.92-.46;
      this.bend(len>65?'nib':'etch',mix(s,t,-r()*1.45/len),m,mix(s,t,1+r()*1.3/len));
      if (len>55) this.put('hatch',[[s[0]-.7,s[1]+1],mix(s,t,.19+r()*.24)],false);
    };
    stroke(a,b,w); stroke(b,c,h); stroke(c,d,w); stroke(d,a,h);
    return this; }
  line(cls, ...pts) { return this.put(cls, pts.map((a) => p(...a)), false); }
  flat(cls, pts, close = true) { this.see(pts); return this.put(cls, pts, close); }
  svg() { return this.out.map(write).join(''); }

  /** a solid block: lit front, shaded side, bright roof, a hairline of light where the planes meet */
  box(m, x, y, z, w, d, h, { edge = true, wire = true, top = true } = {}) {
    const X = x + w, Y = y + d, Z = z + h;
    this.shape(m + 'f', [[x, y, z], [X, y, z], [X, y, Z], [x, y, Z]], true);
    this.shape(m + 's', [[X, y, z], [X, Y, z], [X, Y, Z], [X, y, Z]], true);
    if (top) this.shape(m + 't', [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], true);
    if (edge) this.line('hl', [x, y, Z], [X, y, Z], [X, Y, Z]).line('hl', [X, y, Z], [X, y, z]);
    if (wire) this.draft(x, y, z, w, d, h);
    return this;
  }
  /** the same block as a construction drawing */
  draft(x, y, z, w, d, h) {
    if (!this.wires) return this;
    const X = x + w, Y = y + d, Z = z + h, L = (...a) => path(a.map((q) => p(...q)), false);
    this.wire.push(L([x, y, z], [X, y, z], [X, Y, z], [X, Y, Z], [x, Y, Z], [x, y, Z], [x, y, z]), L([x, y, Z], [X, y, Z], [X, Y, Z]), L([X, y, z], [X, y, Z]));
    if (w > 40) this.hidden.push(L([x, y, z], [x, Y, z], [X, Y, z]), L([x, Y, z], [x, Y, Z]));
    return this;
  }
  /** a roof with a parapet around it */
  parapet(m, floor, x, y, z, w, d, rim = 3, deep = 4) {
    const a = x + rim, b = y + rim, A = x + w - rim, B = y + d - rim, i = 0.98 * deep, j = 1.7 * deep;
    this.shape(floor, [[a, b, z], [A, b, z], [A, B, z], [a, B, z]]);
    this.shape(m + 'f', [[a, B, z], [A, B, z], [A, B - j, z], [a + i, B - j, z]], true);
    this.shape(m + 's', [[a, b, z], [a, B, z], [a + i, B - j, z], [a + i, b, z]], true);
    this.shape('sh2', [[a + i, b, z], [a + i, B - j, z], [a + i + 6, B - j, z], [a + i + 6, b, z]]);
    return this;
  }

  /** a wall you can draw on. u runs along the wall, v is height */
  front(y) { const u = cam.b / cam.a; return { at: (u, v) => [u, y, v], in: [u, (cam.c * u - cam.d) / cam.k], k: 'f' }; }
  side(x) { const u = -cam.a / cam.b; return { at: (u, v) => [x, u, v], in: [u, (cam.d * u + cam.c) / cam.k], k: 's' }; }
  quad(w, cls, u0, v0, u1, v1) { return this.shape(cls, [w.at(u0, v0), w.at(u1, v0), w.at(u1, v1), w.at(u0, v1)]); }
  on(w, cls, ...uv) { return this.shape(cls, uv.map((a) => w.at(...a))); }
  /** a line that only shows in the construction drawing */
  trace(w, uv, close = true) { if (this.wires) this.wire.push(path(uv.map((a) => p(...w.at(...a))), close)); return this; }
  rule(w, cls, ...uv) { if (cls === 'mu' || cls === 'po') this.trace(w, uv, false); return this.line(cls, ...uv.map((a) => w.at(...a))); }

  /** glass set back into a wall: you see the pane, the inner sill and one jamb */
  window(w, m, u0, v0, u1, v1, deep, { lit = false, glass = 'g', bars = [], rails = [], streak = true, vary = true } = {}) {
    const [i, j] = w.in.map((q) => q * deep), f = w.k === 'f';
    this.quad(w, glass + w.k, u0, v0, u1, v1).trace(w, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    // no two panes alike: some catch the sky, some have a blind half down, some look into a darker room
    if (vary) { const q = this.rnd(); if (q < 0.26) this.quad(w, 'dk', u0, v0, u1, v1); else if (q < 0.44) this.quad(w, 'rf2', u0, v0, u1, v1); else if (q < 0.62) this.quad(w, 'bl' + w.k, u0, v1 - (v1 - v0) * (0.18 + this.rnd() * 0.3), u1, v1); }
    if (lit) this.quad(w, lit === true ? 'lw' : lit, u0, v0, u1, v1);
    if (streak) { const W = u1 - u0, H = v1 - v0, s = Math.min(W * 0.4, H * 0.3); this.on(w, 'rf', [u0 + W * 0.3, v1], [u0 + W * 0.62, v1], [u0 + W * 0.62 - s, v0 + H * 0.35], [Math.max(u0, u0 + W * 0.3 - s), v0 + H * 0.35]); }
    for (const b of bars) this.rule(w, 'mu', [u0 + (u1 - u0) * b, v0], [u0 + (u1 - u0) * b, v1]);
    for (const r of rails) this.rule(w, 'mu', [u0, v0 + (v1 - v0) * r], [u1, v0 + (v1 - v0) * r]);
    // the lintel and the lit side of the opening throw a shadow onto the glass
    this.quad(w, 'sh2', u0, v1 - Math.min(deep * 1.1, (v1 - v0) * 0.3), u1, v1);
    if (f) this.on(w, m + 's', [u0, v0], [u0, v1], [u0 + i, v1], [u0 + i, v0 + j]).on(w, m + 't', [u0, v0], [u0 + i, v0 + j], [u1, v0 + j], [u1, v0]);
    else this.on(w, m + 'f', [u1, v0], [u1, v1], [u1 + i, v1], [u1 + i, v0 + j]).on(w, m + 'd', [u1, v0], [u1 + i, v0 + j], [u0, v0 + j], [u0, v0]);
    return this;
  }

  /** a big window with a real room behind it. inside() draws the room in the same space, and only what fits the opening shows */
  room(w, u0, v0, u1, v1, inside, tint = 'tint') {
    const id = 'dx' + (++ids).toString(36);
    const q = [w.at(u0, v0), w.at(u1, v0), w.at(u1, v1), w.at(u0, v1)].map((a) => p(...a)); this.see(q);
    const keep = this.box2.slice(), seen = this.pts.length, wires = this.wires; this.wires = false;
    this.out.push({ clip: q, id });
    inside(this);
    this.out.push({ shut: 1 }); this.box2 = keep; this.pts.length = seen; this.wires = wires;
    this.quad(w, tint + w.k, u0, v0, u1, v1);
    return this;
  }

  /** the shadow a block throws on the ground, or on a roof at height z0 */
  cast(cls, x, y, w, d, h, z0 = 0, lift = 0) {
    const a = SUN[0], b = SUN[1], P = [];
    for (const t of [lift, h]) for (const [u, v] of [[x, y], [x + w, y], [x + w, y + d], [x, y + d]]) P.push([u + a * t, v + b * t, z0]);
    return this.shape(cls, around(P));
  }
}
const seg = ({ pts, close, bend }) => (bend ? `M${n(pts[0][0])} ${n(pts[0][1])}Q${pts.slice(1).map((q) => `${n(q[0])} ${n(q[1])}`).join(' ')}` : path(pts, close));
const write = (o) => (o.raw ? o.raw : o.open ? `<g class="${o.open}"${o.extra}>` : o.shut ? '</g>' : o.clip ? `<clipPath id="${o.id}"><path d="${path(o.clip)}"/></clipPath><g clip-path="url(#${o.id})">` : `<path class="${o.cls}"${o.attr ?? ''} d="${o.segs.map(seg).join('')}"/>`);

const wrap = (P, X, Y) => {
  const s = [...P].sort((a, b) => X(a) - X(b) || Y(a) - Y(b)), x = (o, a, b) => (X(a) - X(o)) * (Y(b) - Y(o)) - (Y(a) - Y(o)) * (X(b) - X(o));
  const half = (q) => { const r = []; for (const c of q) { while (r.length > 1 && x(r[r.length - 2], r[r.length - 1], c) <= 1e-6) r.pop(); r.push(c); } r.pop(); return r; };
  return [...half(s), ...half(s.reverse())];
};
/** the outline around points on the page, and around points on the ground (the same corners whatever the camera does) */
export const hull = (P) => wrap(P, (a) => a[0], (a) => a[1]);
export const around = (P) => wrap(P, (a) => a[0], (a) => a[1]);
