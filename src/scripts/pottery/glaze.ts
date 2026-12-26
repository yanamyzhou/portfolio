/**
 * The glaze. Two small textures wrapped around the vase: one holds color and coverage, the other holds what kind of
 * glaze it is (speckled, cloudy, crackled, grainy). The shader in studio.ts turns those into the actual surface.
 */
import { DataTexture, LinearFilter, RepeatWrapping, RGBAFormat, SRGBColorSpace, UnsignedByteType } from 'three';

export const TW = 512, TH = 256;
import type { Glaze } from './glazes-list';

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

/** Soft noise that wraps around the vase without a seam */
function field(cu: number, cv: number, seed: number) {
  const g = new Float32Array(cu * (cv + 1));
  let s = seed;
  for (let i = 0; i < g.length; i++) { s = (s * 16807) % 2147483647; g[i] = s / 2147483647; }
  return (u: number, v: number) => {
    const x = (((u % 1) + 1) % 1) * cu, y = Math.min(0.9999, Math.max(0, v)) * cv, i = Math.floor(x) % cu, j = Math.floor(y), i2 = (i + 1) % cu;
    const fx = smooth(0, 1, x - Math.floor(x)), fy = smooth(0, 1, y - j);
    const a = g[j * cu + i] * (1 - fx) + g[j * cu + i2] * fx, b = g[(j + 1) * cu + i] * (1 - fx) + g[(j + 1) * cu + i2] * fx;
    return a * (1 - fy) + b * fy;
  };
}

export type Coat = { a: Uint8Array; b: Uint8Array };

export class GlazeCoat {
  a = new Uint8Array(TW * TH * 4);
  b = new Uint8Array(TW * TH * 4);
  texA = new DataTexture(this.a, TW, TH, RGBAFormat, UnsignedByteType);
  texB = new DataTexture(this.b, TW, TH, RGBAFormat, UnsignedByteType);
  private order = new Float32Array(TW * TH); // when each spot is reached as the glaze runs down
  private bristle = new Float32Array(TW * TH);
  private pour: { g: Glaze; p: number; from: Coat } | null = null;

  constructor() {
    for (const t of [this.texA, this.texB]) { t.wrapS = RepeatWrapping; t.minFilter = t.magFilter = LinearFilter; t.generateMipmaps = false; }
    this.texA.colorSpace = SRGBColorSpace;
    const drip = field(11, 2, 77), fine = field(34, 3, 5), hair = field(60, 90, 31);
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      const u = x / TW, v = y / (TH - 1), i = y * TW + x;
      this.order[i] = (1 - v) * 0.68 + (1 - drip(u, 0.4 + v * 0.2)) * 0.24 * smooth(0, 0.35, 1 - v) + fine(u, 0.5) * 0.08;
      this.bristle[i] = hair(u, v);
    }
    this.touch();
  }
  private touch() { this.texA.needsUpdate = true; this.texB.needsUpdate = true; }
  save(): Coat { return { a: this.a.slice(), b: this.b.slice() }; }
  load(c: Coat) { this.pour = null; this.a.set(c.a); this.b.set(c.b); this.touch(); }
  clear() { this.pour = null; this.a.fill(0); this.b.fill(0); this.touch(); }
  get bare() { for (let i = 3; i < this.a.length; i += 4) if (this.a[i] > 40) return false; return true; }
  get pouring() { return !!this.pour; }

  /** Lay one glaze over whatever is there, w from 0 to 1 */
  private lay(i: number, w: number, c: number[], k: number[]) {
    const { a, b } = this, o = i * 4, was = a[o + 3] / 255, out = w + was * (1 - w);
    if (out <= 0) return;
    const m = w / out;
    for (let q = 0; q < 3; q++) a[o + q] += Math.round((c[q] - a[o + q]) * m);
    a[o + 3] = Math.round(Math.max(was, out) * 255);
    for (let q = 0; q < 4; q++) b[o + q] += Math.round((k[q] * 255 - b[o + q]) * m);
  }

  /** Pour a glaze over the whole piece. It runs down from the rim. */
  start(g: Glaze) { this.finish(); this.pour = { g, p: 0, from: this.save() }; }
  finish() { if (this.pour) this.step(99); }
  step(dt: number) {
    const f = this.pour;
    if (!f) return false;
    f.p = Math.min(1, f.p + dt / 1.35);
    const e = f.p * f.p * (3 - 2 * f.p) * 1.12, c = rgb(f.g.hex);
    this.a.set(f.from.a); this.b.set(f.from.b);
    for (let i = 0; i < this.order.length; i++) { const w = smooth(0, 0.035, e - this.order[i]); if (w > 0) this.lay(i, w, c, f.g.kind); }
    if (f.p >= 1) this.pour = null;
    this.touch();
    return true;
  }

  /** One dab of the brush. ru and rv are the brush size as a share of the way around and of the height. */
  dab(u: number, v: number, ru: number, rv: number, g: Glaze) {
    const c = rgb(g.hex), x0 = Math.floor((u - ru) * TW), x1 = Math.ceil((u + ru) * TW), y0 = Math.max(0, Math.floor((v - rv) * TH)), y1 = Math.min(TH - 1, Math.ceil((v + rv) * TH));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const xx = ((x % TW) + TW) % TW, i = y * TW + xx;
      const d = Math.hypot((x / TW - u) / ru, (y / TH - v) / rv) + (this.bristle[i] - 0.5) * 0.15;
      const w = 1 - smooth(0.76, 0.98, d);
      if (w > 0.01) this.lay(i, w, c, g.kind);
    }
    this.touch();
  }
}
