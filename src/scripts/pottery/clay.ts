/**
 * The clay. A grid of radii (angle x height) plus an overall height is the whole vase, so any shape a visitor makes,
 * round or lopsided, is real geometry: outer wall, rounded rim, hollow inside and floor are all rebuilt from it.
 */
import { BufferAttribute, BufferGeometry, Vector3 } from 'three';

export const NU = 96; // columns around
export const NV = 72; // rows up the wall
const RIM = 6, INNER = 26;
const WALL = 0.085;
const R_MIN = 0.2, R_MAX = 1.3;
export const H_MIN = 0.55, H_MAX = 2.25;
const MAX_SLOPE = 2.7; // how far a wall may lean before it would fold over
const TAU = Math.PI * 2;

export type Shape = { r: Float32Array; h: number };
export type Touch = { t: number; side: number; angle: number; target: number; from: number; height: number | null; still: boolean; rim: boolean };

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

export class Clay {
  r = new Float32Array(NU * NV);
  h = 1.05;
  geometry = new BufferGeometry();
  private rows = 3 + NV + RIM + INNER + 2;
  private pos: Float32Array;
  private nor: Float32Array;
  private wob = new Float32Array(NU * NV);
  private tmp = new Float32Array(NU * NV);

  constructor() {
    const n = this.rows * (NU + 1);
    this.pos = new Float32Array(n * 3);
    this.nor = new Float32Array(n * 3);
    const at = new Float32Array(n * 3); // u, height 0..1, inside?
    const idx: number[] = [];
    for (let j = 0; j < this.rows; j++) for (let i = 0; i <= NU; i++) {
      const k = (j * (NU + 1) + i) * 3, o = j - 3;
      at[k] = i / NU;
      at[k + 1] = o < 0 ? 0 : o < NV ? o / (NV - 1) : 1;
      at[k + 2] = o >= NV + RIM ? 1 : 0;
      if (j < this.rows - 1 && i < NU) {
        const a = j * (NU + 1) + i, b = a + 1, c = a + NU + 1, d = c + 1;
        idx.push(a, c, b, b, c, d);
      }
    }
    this.geometry.setAttribute('position', new BufferAttribute(this.pos, 3));
    this.geometry.setAttribute('normal', new BufferAttribute(this.nor, 3));
    this.geometry.setAttribute('aPot', new BufferAttribute(at, 3));
    this.geometry.setIndex(idx);
    // a hand never makes a perfect circle
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) {
      const a = (i / NU) * TAU, t = j / NV;
      this.wob[j * NU + i] = 0.0045 * Math.sin(2 * a + 5 * t) + 0.003 * Math.sin(3 * a - 9 * t + 1) + 0.0022 * Math.sin(41 * t + a);
    }
    this.reset();
  }

  reset() {
    this.h = 1.05;
    for (let j = 0; j < NV; j++) {
      const t = j / (NV - 1);
      const r = 0.62 + 0.03 * Math.cos(t * Math.PI) - 0.035 * Math.pow(t, 10);
      this.r.fill(r, j * NU, (j + 1) * NU);
    }
    this.build();
  }
  save(): Shape { return { r: this.r.slice(), h: this.h }; }
  load(s: Shape) { this.r.set(s.r); this.h = s.h; this.build(); }

  /** Average radius at a height (0 foot, 1 rim) */
  mean(t: number) {
    const j = Math.round(clamp(t, 0, 1) * (NV - 1)) * NU;
    let s = 0;
    for (let i = 0; i < NU; i++) s += this.r[j + i];
    return s / NU;
  }
  /** Radius on the outside at any angle and height */
  at(angle: number, t: number) {
    const u = ((((angle / TAU) % 1) + 1) % 1) * NU, v = clamp(t, 0, 1) * (NV - 1);
    const i = Math.floor(u) % NU, i2 = (i + 1) % NU, j = Math.min(NV - 2, Math.floor(v)), fu = u - Math.floor(u), fv = v - j;
    const a = this.r[j * NU + i] * (1 - fu) + this.r[j * NU + i2] * fu, b = this.r[(j + 1) * NU + i] * (1 - fu) + this.r[(j + 1) * NU + i2] * fu;
    return a * (1 - fv) + b * fv;
  }
  widest() { let m = 0; for (const x of this.r) if (x > m) m = x; return m; }

  /**
   * One frame of a hand on the clay. The wall eases toward the hand and gets harder to move near its limits.
   * On a turning wheel the whole ring moves; on a still wheel only the side being pressed does.
   */
  press(t: Touch, dt: number) {
    const cur = t.still ? this.at(t.angle, t.t) : this.mean(t.t);
    const goal = clamp(t.target, R_MIN, R_MAX);
    const room = goal > cur ? (R_MAX - cur) / 0.45 : (cur - R_MIN) / 0.22;
    const give = 0.25 + 0.75 * clamp(room, 0, 1);
    const top = 0.95 * dt;
    const move = clamp((goal - cur) * (1 - Math.exp(-dt * 7.5)) * give, -top, top);
    // a bigger push moves more of the wall with it. Pushing out from inside swells a round belly; squeezing in makes a soft waist.
    const size = Math.abs(goal - t.from) / this.h, out = !t.rim && goal > t.from;
    const s = Math.min(0.42, Math.max(t.rim ? 0.15 : 0.17, size * (out ? 1.2 : 0.62))), dome = out ? clamp((s - 0.18) / 0.14, 0, 1) : 0;
    for (let j = 0; j < NV; j++) {
      const v = j / (NV - 1), d = (v - t.t) / s;
      let w = Math.exp(-d * d) * (1 - dome) + Math.pow(Math.max(0, 1 - (d * d) / 1.6), 0.72) * dome;
      if (w < 0.002) continue;
      w *= 0.35 + 0.65 * clamp(v / 0.12, 0, 1); // the foot is stuck to the wheel
      for (let i = 0; i < NU; i++) {
        let k = w;
        if (t.still) { const a = wrap((i / NU) * TAU - t.angle) / 0.62; k *= Math.exp(-a * a); }
        this.r[j * NU + i] += move * k;
      }
    }
    if (t.height !== null) this.lift(this.h + (clamp(t.height, H_MIN, H_MAX) - this.h) * (1 - Math.exp(-dt * 6)));
    // clay only smooths out while it is moving
    this.relax(t.t, s * 1.9, (t.still ? 0.1 : 0.2) * clamp(Math.abs(move) / 0.006, t.height !== null ? 0.1 : 0, 1), 2);
    this.build();
  }
  /** Taller walls get a little thinner, because the amount of clay stays the same */
  lift(h: number) {
    const n = clamp(h, H_MIN, H_MAX), k = Math.pow(this.h / n, 0.22);
    for (let i = 0; i < this.r.length; i++) this.r[i] = clamp(this.r[i] * k, R_MIN, R_MAX);
    this.h = n;
  }
  /** Slider shaping: set the width of one part */
  widen(t: number, target: number) {
    const move = clamp(target, R_MIN, R_MAX) - this.mean(t);
    for (let j = 0; j < NV; j++) {
      const d = (j / (NV - 1) - t) / 0.16, w = Math.exp(-d * d);
      for (let i = 0; i < NU; i++) this.r[j * NU + i] += move * w;
    }
    this.relax(t, 0.4, 0.15, 6);
    this.build();
  }

  /** Neighbors follow each other, and no wall may lean far enough to fold */
  private relax(t: number, reach: number, amount: number, passes: number) {
    const { r, tmp } = this;
    for (let p = 0; p < passes; p++) {
      tmp.set(r);
      for (let j = 0; j < NV; j++) {
        const d = (j / (NV - 1) - t) / reach, w = amount * Math.exp(-d * d);
        if (w < 0.002) continue;
        const up = Math.min(NV - 1, j + 1), dn = Math.max(0, j - 1);
        for (let i = 0; i < NU; i++) {
          const l = tmp[j * NU + ((i + NU - 1) % NU)], q = tmp[j * NU + ((i + 1) % NU)], c = tmp[j * NU + i];
          r[j * NU + i] = c + w * ((tmp[up * NU + i] + tmp[dn * NU + i] + l + q) / 4 - c);
        }
      }
    }
    const max = (MAX_SLOPE * this.h) / (NV - 1);
    for (let p = 0; p < 8; p++) {
      let bent = false;
      for (let j = 0; j < NV - 1; j++) for (let i = 0; i < NU; i++) {
        const a = j * NU + i, b = a + NU, d = r[b] - r[a], over = Math.abs(d) - max;
        if (over > 0) { const m = (over / 2) * Math.sign(d); r[a] += m; r[b] -= m; bent = true; }
      }
      if (!bent) break;
    }
    // and round off whatever edges that left
    for (let p = 0; p < 3; p++) {
      tmp.set(r);
      for (let j = 1; j < NV - 1; j++) {
        const d = (j / (NV - 1) - t) / reach; if (d * d > 2.2) continue;
        for (let i = 0; i < NU; i++) { const k = j * NU + i; r[k] = tmp[k] + 0.45 * Math.min(1, amount * 6) * ((tmp[k + NU] + tmp[k - NU]) / 2 - tmp[k]); }
      }
    }
    for (let i = 0; i < r.length; i++) r[i] = clamp(r[i], R_MIN, R_MAX);
  }

  build() {
    const { pos, nor, r, h, wob } = this, S = NU + 1;
    const put = (j: number, i: number, rad: number, y: number) => {
      const a = (i / NU) * TAU, k = (j * S + i) * 3;
      pos[k] = Math.cos(a) * rad; pos[k + 1] = y; pos[k + 2] = Math.sin(a) * rad;
    };
    const dh = h / (NV - 1), floor = 0.12;
    for (let i = 0; i <= NU; i++) {
      const c = i % NU, foot = r[c] + wob[c];
      put(0, i, 0, 0.012); put(1, i, foot - 0.06, 0.012); put(2, i, foot - 0.022, 0);
      for (let v = 0; v < NV; v++) put(3 + v, i, r[v * NU + c] + wob[v * NU + c] - 0.012 * Math.exp(-v * 0.8), 0.012 + v * dh);
      const top = r[(NV - 1) * NU + c] + wob[(NV - 1) * NU + c], mid = top - WALL / 2, y = 0.012 + h;
      for (let q = 0; q < RIM; q++) { const a = ((q + 1) / (RIM + 1)) * Math.PI; put(3 + NV + q, i, mid + (WALL / 2) * Math.cos(a), y + (WALL / 2) * Math.sin(a) * 0.95); }
      let last = 0;
      for (let q = 0; q < INNER; q++) {
        const yy = y - (q / (INNER - 1)) * (h - floor), v = clamp((yy - 0.012) / dh, 0, NV - 1.001), v0 = Math.floor(v), f = v - v0;
        const a = r[v0 * NU + c], b = r[(v0 + 1) * NU + c], lean = (r[Math.min(NV - 1, v0 + 2) * NU + c] - r[Math.max(0, v0 - 1) * NU + c]) / (3 * dh);
        const ease = Math.min(1, q / 4); // starts at an even wall, then stays even measured across the wall
        const inn = a + (b - a) * f - WALL * (1 + (Math.sqrt(1 + lean * lean) - 1) * ease) - 0.05 * Math.pow(q / (INNER - 1), 8);
        last = Math.max(0.06, inn);
        put(3 + NV + RIM + q, i, last, yy);
      }
      put(this.rows - 2, i, last * 0.75, floor - 0.012); put(this.rows - 1, i, 0, floor - 0.02);
    }
    // normals from the grid itself, so the seam never shows
    for (let j = 0; j < this.rows; j++) {
      const up = Math.min(this.rows - 1, j + 1) * S, dn = Math.max(0, j - 1) * S;
      for (let i = 0; i <= NU; i++) {
        const k = (j * S + i) * 3;
        if (j === 0 || j === this.rows - 1) { nor[k] = 0; nor[k + 1] = j ? 1 : -1; nor[k + 2] = 0; continue; }
        const a = (j * S + ((i + 1) % NU)) * 3, b = (j * S + ((i + NU - 1) % NU)) * 3, c = (up + i) * 3, d = (dn + i) * 3;
        const ux = pos[a] - pos[b], uy = pos[a + 1] - pos[b + 1], uz = pos[a + 2] - pos[b + 2];
        const vx = pos[c] - pos[d], vy = pos[c + 1] - pos[d + 1], vz = pos[c + 2] - pos[d + 2];
        const x = vy * uz - vz * uy, y = vz * ux - vx * uz, z = vx * uy - vy * ux, l = Math.hypot(x, y, z) || 1;
        nor[k] = x / l; nor[k + 1] = y / l; nor[k + 2] = z / l;
      }
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;
  }

  /** Where a ray (in the clay's own space) meets the outside. Null when it misses. */
  hit(o: Vector3, d: Vector3): { angle: number; t: number; point: Vector3 } | null {
    const R = this.widest() + 0.05, a = d.x * d.x + d.z * d.z, b = o.x * d.x + o.z * d.z, c = o.x * o.x + o.z * o.z - R * R, q = b * b - a * c;
    if (q <= 0) return null;
    const s0 = (-b - Math.sqrt(q)) / a, s1 = (-b + Math.sqrt(q)) / a, p = new Vector3();
    const inside = (s: number) => { p.copy(d).multiplyScalar(s).add(o); return p.y >= 0 && p.y <= this.h + 0.05 && Math.hypot(p.x, p.z) <= this.at(Math.atan2(p.z, p.x), p.y / this.h); };
    const N = 90;
    let prev = s0;
    for (let i = 0; i <= N; i++) {
      const s = s0 + ((s1 - s0) * i) / N;
      if (inside(s)) {
        let lo = prev, hi = s;
        for (let k = 0; k < 8; k++) { const m = (lo + hi) / 2; if (inside(m)) hi = m; else lo = m; }
        inside(hi);
        return { angle: Math.atan2(p.z, p.x), t: clamp(p.y / this.h, 0, 1), point: p };
      }
      prev = s;
    }
    return null;
  }
}
