/**
 * How things are drawn: washes of color, pencil hatching in the shade, soft shadows with a pencil grain, and ink lines of uneven weight.
 * Every solid shares one program, so a whole object is a single draw call.
 */
import { BufferGeometry, DataTexture, DoubleSide, Float32BufferAttribute, BackSide, Group, LinearFilter, LinearMipmapLinearFilter, Mesh, RGBAFormat, RepeatWrapping, ShaderMaterial, UnsignedByteType, Vector2, Vector3, Vector4 } from 'three';
import { paints } from './settings.js';
import { hand, lerp } from './shapes.js';

export const names = Object.keys(paints), id = Object.fromEntries(names.map((n, i) => [n, i])), N = names.length;
const rgb = (h) => new Vector3(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));

/** paper: soft blotches in r and g, fine grain in b and a. Tiles without a seam */
function paper() {
  const S = 256, d = new Uint8Array(S * S * 4), lay = (cells, seed) => { const r = hand(seed), v = Float32Array.from({ length: cells * cells }, r), f = (t) => t * t * (3 - 2 * t); return (x, y) => { const u = x / S * cells, w = y / S * cells, i = Math.floor(u), j = Math.floor(w), a = f(u - i), b = f(w - j), g = (p, q) => v[(q % cells) * cells + p % cells]; return lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b); }; };
  const a = lay(6, 11), b = lay(13, 23), c = lay(29, 37), e = lay(9, 71), f = lay(21, 5), g = lay(97, 131), h = lay(128, 17), r = hand(99);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = (y * S + x) * 4; d[i] = 255 * (a(x, y) * .5 + b(x, y) * .32 + c(x, y) * .18); d[i + 1] = 255 * (e(x, y) * .62 + f(x, y) * .38); d[i + 2] = 255 * (g(x, y) * .6 + h(x, y) * .4); d[i + 3] = 255 * r(); }
  const t = new DataTexture(d, S, S, RGBAFormat, UnsignedByteType); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

const bendGLSL = /* glsl */`
uniform vec4 uBend; // x and z push, height where it is full, unused
vec3 bent(vec3 p){ float h = max(p.y, 0.) / uBend.z; return p + vec3(uBend.x, -abs(uBend.x + uBend.y) * .12 * h, uBend.y) * h * h; }`;

const solidV = /* glsl */`
#define N_PAINT ${N}
attribute float aMat; attribute float aFade; attribute float aTone;
uniform vec3 uColor[N_PAINT]; uniform vec3 uTint[N_PAINT]; uniform vec3 uInk[N_PAINT]; uniform vec4 uProp[N_PAINT];
varying vec3 vP, vN, vC, vI; varying vec4 vK; varying float vF;
${bendGLSL}
void main(){
  int m = int(aMat + .5); vC = mix(uColor[m], uTint[m], aTone); vI = uInk[m]; vK = uProp[m]; vF = aFade;
  vec4 w = modelMatrix * vec4(bent(position), 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const shadeGLSL = /* glsl */`
uniform sampler2D uPaper, uShadow; uniform mat4 uSun; uniform vec3 uTo, uKey, uFill, uBounce, uGlow, uGlowAt, uGlowDir, uLamp, uEye; uniform float uFall, uReach, uSheen, uTexel, uVeil, uSweep; uniform float uTaps;
const float GA = 2.399963;
float sunlight(vec3 p, vec3 n, float g){
  vec4 s = uSun * vec4(p + n * .22, 1.); vec3 c = s.xyz * .5 + .5; if (c.x < 0. || c.y < 0. || c.x > 1. || c.y > 1.) return 1.;
  float z = c.z - .0012, a = g * 6.2832, block = 0., hits = 0.;
  for (float i = 0.; i < 6.; i++) { float r = sqrt((i + .5) / 6.) * 27. * uTexel; vec2 o = vec2(cos(i * GA + a), sin(i * GA + a)) * r; float d = texture2D(uShadow, c.xy + o).r; if (d < z) { block += d; hits++; } }
  if (hits < .5) return 1.;
  float wide = clamp((z - block / hits) * 235., 1.2, 34.) * uTexel, sum = 0.;
  for (float i = 0.; i < 20.; i++) { if (i >= uTaps) break; float r = sqrt((i + .5) / uTaps) * wide; vec2 o = vec2(cos(i * GA + a), sin(i * GA + a)) * r; sum += step(z, texture2D(uShadow, c.xy + o).r); }
  return sum / uTaps;
}
vec2 flatten(vec3 p, vec3 n){ vec3 a = abs(n); return a.y > a.x && a.y > a.z ? p.xz : a.z > a.x ? p.xy : p.zy; }
// afternoon light through a thin curtain: broad, soft, and never a straight edge
float curtain(vec3 p){ vec2 q = p.xz - uTo.xz / uTo.y * p.y; q = vec2(q.x * .92 + q.y * .39, q.y * .92 - q.x * .39); return smoothstep(.36, .66, texture2D(uPaper, q * vec2(.0024, .0046) + vec2(.31, .12)).g * .8 + texture2D(uPaper, q * .011).r * .2); }
vec3 shade(vec3 c, vec3 ink, vec4 k, vec3 p, vec3 n, float open, out float washOut){
  vec3 v = normalize(uEye - p); vec2 q = flatten(p, n);
  vec4 blot = texture2D(uPaper, q * .019), grit = texture2D(uPaper, q * .19), fine = texture2D(uPaper, q * .061);
  float form = smoothstep(-.58, .84, dot(n, uTo)), sun = sunlight(p, n, grit.a), w = min(form, .16 + .84 * sun) * open;
  w += (blot.g * .7 + fine.r * .3 - .5) * .24 * k.z;
  // half smooth, half laid down in two washes. Pigment settles in a faint line where a wash dried
  float wash = mix(smoothstep(.0, 1., w), smoothstep(.15, .33, w) * .46 + smoothstep(.48, .74, w) * .54, .42), tide = exp(-pow((w - .60) / .035, 2.)) * .030 * k.z;
  float near = mix(1., pow(smoothstep(uReach, 6., distance(p, uLamp)), .8), uFall);
  vec3 toG = uGlowAt - p; float gd = length(toG), lamb = max(0., dot(n, toG / gd) * .7 + .3) * smoothstep(-.1, .5, dot(-toG / gd, uGlowDir));
  float veil = 1. + uVeil * (curtain(p) - .45);
  vec3 lit = uFill * mix(.88, 1., n.y * .5 + .5) + uKey * wash * near * veil * (1. + uVeil * .4) + uBounce * smoothstep(.3, -.6, n.y) + uGlow * lamb * 900. / (900. + gd * gd);
  lit *= mix(mix(vec3(1., .980, .955), vec3(1.), uFall), vec3(1.), clamp(wash, 0., 1.));
  vec3 o = c * (1. + (blot.r - .5) * .16 * k.z + (fine.g - .5) * .07 * k.z - tide) * lit;
  // colored pencil: short soft strokes all leaning the same way, stronger away from the light
  float str = texture2D(uPaper, vec2(dot(p, vec3(.72, .52, -.86)) * .30, dot(p, vec3(.55, .30, .62)) * .021)).b; o *= 1. - (str - .46) * .23 * (1. - k.x * .6) * k.z * (1.05 - clamp(w, 0., 1.) * .72) * (1. - .45 * uFall);
  float nv = max(0., dot(n, v)); o *= 1. - .10 * pow(1. - nv, 2.5) * (1. - k.x * .5);
  // petals glow a little when the light is behind them; cloth has a weave
  float thin = max(k.w, 0.), back = pow(max(0., .5 - .5 * dot(n, uTo)), 1.4) * (.35 + .65 * sun); o += c * c * uKey * thin * back * near * 1.25;
  if (k.w < 0.) { vec2 z = q * 7.5; float fz = max(fwidth(z.x), fwidth(z.y)); o *= 1. + sin(z.x * 3.1416 + floor(z.y) * 3.1416) * sin(z.y * 6.2832) * .045 * (1. - smoothstep(.25, .8, fz)) + (grit.b - .5) * .10; }
  // satin metal and glaze
  vec3 r = reflect(-v, n); float sky = smoothstep(-.35, .95, r.y * .75 - r.x * .45 + (blot.g - .5) * .3), hi = pow(max(0., dot(normalize(v + uTo), n)), 38.);
  o = mix(o, o * mix(.83, 1.13, sky), k.x) + uKey * hi * k.x * sun * 1.3 * uSheen * near;
  o += vec3(.075, .070, .058) * k.x * exp(-pow((p.x + p.z * .5 - uSweep) / 6., 2.)) * uSheen;
  // pencil hatching: only in the shade, broken where the paper is rough
  float dark = 1. - smoothstep(.10, .60, w), h = dot(p, vec3(.80, .46, -.92)) * 1.7 + (blot.r - .5) * 1.4, fw = fwidth(h), l = abs(fract(h) - .5), ln = 1. - smoothstep(.09, .09 + fw * 1.5, l);
  ln *= smoothstep(.34, .66, texture2D(uPaper, vec2(floor(h) * .137, dot(p, vec3(.55, .3, .62)) * .045)).g) * (1. - smoothstep(.35, .9, fw));
  o = mix(o, mix(ink, o * .66, uFall), ln * dark * k.y * mix(.30, .5, uFall));
  washOut = w; return o;
}`;

const solidF = /* glsl */`
varying vec3 vP, vN, vC, vI; varying vec4 vK; varying float vF;
${shadeGLSL}
void main(){
  vec3 n = normalize(vN); if (!gl_FrontFacing) n = -n; float w;
  vec3 o = shade(vC, vI, vK, vP, n, 1., w);
  #ifdef GLASS
  float nv = abs(dot(n, normalize(uEye - vP))); float rim = pow(1. - nv, 2.2);
  float glint = pow(max(0., dot(normalize(normalize(uEye - vP) + uTo), n)), 24.) + .5 * smoothstep(.86, .99, dot(reflect(-normalize(uEye - vP), n), normalize(vec3(-.55, .35, .75))));
  gl_FragColor = vec4(mix(o * 1.04, vI, rim * .55) + glint * .16 * uSheen, .09 + rim * .55 + glint * .30);
  #elif defined(FADES)
  float g = texture2D(uPaper, vP.xy * .05).r; gl_FragColor = vec4(o, smoothstep(.05, .75, vF + (g - .5) * .45));
  #else
  gl_FragColor = vec4(o, 1.);
  #endif
}`;

/** the desk: grain in long bands, and every object resting on it darkens the wood just around its base */
const deskF = /* glsl */`
varying vec3 vP, vN, vC, vI; varying vec4 vK; varying float vF;
uniform vec4 uFeet[12]; uniform vec4 uFeet2[12]; uniform vec4 uEdge; uniform float uSoft;
${shadeGLSL}
void main(){
  vec3 n = normalize(vN); float open = 1.;
  for (int i = 0; i < 12; i++) { vec4 f = uFeet[i], g = uFeet2[i]; if (f.z <= 0.) continue; vec2 d = vP.xz - f.xy; d = vec2(g.x * d.x - g.y * d.y, g.y * d.x + g.x * d.y); vec2 q = abs(d) - f.zw + g.z; float s = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - g.z; open *= 1. - g.w * (exp(-max(s, 0.) * 1.25) * .48 + exp(-max(s, 0.) * .27) * .20); }
  float top = smoothstep(.5, .95, n.y), band = texture2D(uPaper, vec2(vP.x * .0042, vP.z * .052)).r, fine = texture2D(uPaper, vec2(vP.x * .011, vP.z * .33 + vP.y * .3)).g;
  float ring = texture2D(uPaper, vec2(vP.x * .0068 + .4, vP.z * .117 + band * .22)).g; float hair = texture2D(uPaper, vec2(vP.x * .021, vP.z * .92 + vP.y)).b; vec3 c = vC * (1. + (band - .5) * .08 + (fine - .5) * .11 - (hair - .45) * .10); c = mix(c, c * vec3(.925, .885, .835), smoothstep(.56, .80, ring) * .5 * top); float w;
  vec3 o = shade(c, vI, vK, vP, n, mix(1., open, top), w); o *= mix(vec3(1.), mix(vec3(.85, .815, .78), vec3(1.), open), top);
  float a = 1.;
  if (uSoft > 0.) { vec4 b = texture2D(uPaper, vP.xz * .03); vec2 e = min(vP.xz - uEdge.xy, uEdge.zw - vP.xz); a = smoothstep(0., 1., clamp(min(e.x, e.y) / uSoft + (b.r - .5) * .5 + (texture2D(uPaper, vec2(vP.x * .02, vP.z * .4)).g - .5) * .5, 0., 1.)); }
  gl_FragColor = vec4(o, a);
}`;

const hullV = /* glsl */`
#define N_PAINT ${N}
attribute float aMat; attribute float aHull; attribute float aFade; uniform vec3 uInk[N_PAINT]; uniform vec2 uPx; uniform float uLine; uniform vec3 uTo; uniform sampler2D uPaper; varying vec3 vI; varying float vF, vW;
${bendGLSL}
void main(){
  vI = uInk[int(aMat + .5)]; vF = aFade; vW = aHull; vec4 w = modelMatrix * vec4(bent(position), 1.); gl_Position = projectionMatrix * viewMatrix * w;
  vec3 n = normalize(mat3(viewMatrix) * mat3(modelMatrix) * normal); vec2 d = normalize(n.xy + 1e-5);
  float v = texture2D(uPaper, position.xz * .017 + position.y * .023).g; // a pen presses harder in some places
  // and lets go of the line altogether here and there, mostly where the light falls
  float lit = smoothstep(-.15, .75, dot(normalize(mat3(modelMatrix) * normal), uTo)), gone = smoothstep(.30, .47, texture2D(uPaper, position.xy * .031 + position.z * .027 + aMat * .11).r + (1. - lit) * .16);
  gl_Position.xy += d * uPx * aHull * uLine * (.55 + v * 1.15) * mix(1.12, .52, lit) * mix(.12, 1., gone) * gl_Position.w * smoothstep(.05, .35, length(n.xy));
}`;
const hullF = /* glsl */`varying vec3 vI; varying float vF, vW; void main(){ if (vW < .01) discard; gl_FragColor = vec4(vI, clamp(vF * 1.4 - .2, 0., 1.)); }`;

const lineV = /* glsl */`
#define N_PAINT ${N}
attribute vec3 aPrev, aNext; attribute vec4 aPen; // side, width, strength, paint
uniform vec3 uInk[N_PAINT]; uniform vec2 uPx; uniform float uLine; varying vec3 vI; varying vec3 vL;
${bendGLSL}
vec4 at(vec3 p){ return projectionMatrix * viewMatrix * modelMatrix * vec4(bent(p), 1.); }
void main(){
  vI = uInk[int(aPen.w + .5)]; vec4 c = at(position), a = at(aPrev), b = at(aNext); vec2 s = 1. / uPx;
  vec2 d = b.xy / b.w * s - a.xy / a.w * s; d = length(d) < 1e-4 ? vec2(1., 0.) : normalize(d);
  float w = aPen.y * uLine, full = max(w, .5); vL = vec3(aPen.x * (full * .5 + .75), full * .5, aPen.z * w / full);
  c.xy += vec2(-d.y, d.x) * aPen.x * (full * .5 + .75) * uPx * c.w; c.z -= .0011 * c.w; gl_Position = c;
}`;
const lineF = /* glsl */`varying vec3 vI; varying vec3 vL; uniform float uScale; void main(){ float a = 1. - smoothstep(vL.y - .5 / uScale, vL.y + .5 / uScale, abs(vL.x)); gl_FragColor = vec4(vI, a * vL.z); if (gl_FragColor.a < .004) discard; }`;

const screenV = /* glsl */`varying vec2 vU; varying vec3 vP, vN; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`;
const screenF = /* glsl */`varying vec2 vU; varying vec3 vP, vN; uniform sampler2D uPic; uniform vec3 uEye, uTo; uniform float uBright, uSheen, uMatte;
void main(){ vec3 c = texture2D(uPic, vU).rgb * uBright; vec3 v = normalize(uEye - vP), r = reflect(-v, normalize(vN)); float g = smoothstep(.2, 1., dot(r, normalize(vec3(-.7, .55, .2)))); c += g * .07 * uSheen * (1. - uMatte); gl_FragColor = vec4(c, 1.); }`;

/** one set of these for each scene */
export function studio({ feet = [], edge = null, taps = 16 } = {}) {
  const u = {
    uColor: { value: names.map((n) => rgb(paints[n][0])) }, uInk: { value: names.map((n) => rgb(paints[n][1])) },
    uTint: { value: names.map((n) => rgb(paints[n][7] ?? paints[n][0])) }, uProp: { value: names.map((n) => { const [a, b, c, d = 0] = paints[n].slice(3, 7); return new Vector4(a, b, c, d); }) },
    uPaper: { value: paper() }, uShadow: { value: null }, uSun: { value: null }, uTexel: { value: 1 / 2048 }, uTaps: { value: taps },
    uTo: { value: new Vector3() }, uKey: { value: new Vector3() }, uFill: { value: new Vector3() }, uBounce: { value: new Vector3() }, uGlow: { value: new Vector3() }, uGlowAt: { value: new Vector3(0, 28, -16) }, uGlowDir: { value: new Vector3(0, 0, 1) }, uLamp: { value: new Vector3() },
    uFall: { value: 0 }, uVeil: { value: 0 }, uSweep: { value: -999 }, uGround: { value: new Vector4() }, uReach: { value: 100 }, uSheen: { value: 1 }, uEye: { value: new Vector3() }, uPx: { value: new Vector2(.002, .002) }, uLine: { value: 1 }, uScale: { value: 2 }, uBright: { value: 1 },
  };
  const day = names.map((n) => rgb(paints[n][1])), night = names.map((n) => rgb(paints[n][2]).multiplyScalar(n === 'grain' ? .8 : .74));
  const pads = (k) => Array.from({ length: 12 }, (_, i) => feet[i]?.[k] ?? new Vector4());
  const own = () => ({ ...u, uBend: { value: new Vector4(0, 0, 30, 0) } });
  const kit = (mine = own()) => ({
    bend: mine.uBend.value,
    solid: new ShaderMaterial({ uniforms: mine, vertexShader: solidV, fragmentShader: solidF }),
    glass: new ShaderMaterial({ uniforms: mine, vertexShader: solidV, fragmentShader: solidF, defines: { GLASS: 1 }, transparent: true, depthWrite: false, side: DoubleSide }),
    fades: new ShaderMaterial({ uniforms: mine, vertexShader: solidV, fragmentShader: solidF, defines: { FADES: 1 }, transparent: true }),
    desk: new ShaderMaterial({ uniforms: { ...mine, uFeet: { value: pads(0) }, uFeet2: { value: pads(1) }, uEdge: { value: edge ? new Vector4(...edge.slice(0, 4)) : new Vector4() }, uSoft: { value: edge ? edge[4] : 0 } }, vertexShader: solidV, fragmentShader: deskF, transparent: !!edge }),
    hull: new ShaderMaterial({ uniforms: mine, vertexShader: hullV, fragmentShader: hullF, side: BackSide, transparent: false }),
    line: new ShaderMaterial({ uniforms: mine, vertexShader: lineV, fragmentShader: lineF, transparent: true, depthWrite: false, side: DoubleSide }),
    depth: new ShaderMaterial({ uniforms: mine, vertexShader: `${bendGLSL}\nvoid main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(bent(position), 1.); }`, fragmentShader: 'void main(){ gl_FragColor = vec4(1.); }', side: DoubleSide }),
  });
  const screen = (pic, matte = 0) => new ShaderMaterial({ uniforms: { uPic: { value: pic }, uEye: u.uEye, uTo: u.uTo, uBright: u.uBright, uSheen: u.uSheen, uMatte: { value: matte } }, vertexShader: screenV, fragmentShader: screenF });
  /** the soft shadow under the whole tabletop */
  const ground = (hw, hd) => new ShaderMaterial({ uniforms: { uGround: u.uGround, uPaper: u.uPaper, uHalf: { value: new Vector2(hw, hd) } }, transparent: true, depthWrite: false, vertexShader: 'varying vec2 vQ; varying vec3 vE; void main(){ vQ = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); vE = gl_Position.xyw; }', fragmentShader: 'varying vec2 vQ; varying vec3 vE; uniform vec4 uGround; uniform vec2 uHalf; uniform sampler2D uPaper; void main(){ vec2 q = abs(vQ) - uHalf + 14.; float s = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 14., a = pow(smoothstep(13., -13., s), 1.7); vec2 e = 1. - abs(vE.xy / vE.z); a *= smoothstep(0., .13, e.y) * smoothstep(0., .07, e.x); gl_FragColor = vec4(uGround.rgb, a * uGround.a * (.92 + .16 * texture2D(uPaper, vQ * .02).r)); }' });
  const inks = (t) => u.uInk.value.forEach((c, i) => c.lerpVectors(day[i], night[i], t));
  return { u, kit, screen, inks, ground };
}

/** a rounded footprint on the desk: center, half size, turn, corner, strength */
export const foot = (x, z, w, d, turn = 0, r = 1, k = 1) => { const a = turn * Math.PI / 180; return [new Vector4(x, z, w / 2, d / 2), new Vector4(Math.cos(a), Math.sin(a), r, k)]; };

/** collects the parts and ink lines of one object, then packs them into a few meshes */
export class Drawing {
  constructor() { this.parts = { solid: [], glass: [], fades: [], desk: [] }; this.pens = []; this.r = hand(7); }
  add(geo, paint, at, { hull = 1, kind = 'solid', fade = null, shadow = true, tone = null } = {}) { const t = geo.userData.tone ?? (tone ? Array.from({ length: geo.attributes.position.count }, (_, i) => tone(...geo.attributes.position.array.slice(i * 3, i * 3 + 3))) : null); if (at) geo.applyMatrix4(at); this.parts[kind].push({ geo, paint: id[paint], hull, fade, shadow, tone: t }); return this; }
  /** an ink line through points. a strength, wob how unsteady in cm, ends how much it thins out */
  line(points, paint, w = .6, { a = .8, wob = .04, ends = .3, closed = false, at = null, fade = null } = {}) {
    const r = hand(Math.floor(this.r() * 9e5) + 3), v = new Vector3(), k = [r() * 9, r() * 9, r() * 9, r() * 9], n = points.length;
    const p = points.map((q, i) => { v.set(...q); if (at) v.applyMatrix4(at); const s = i * .9; v.x += (Math.sin(s + k[0]) + Math.sin(s * 2.3 + k[1])) * wob * .5; v.y += Math.sin(s * 1.4 + k[2]) * wob * .4; v.z += (Math.sin(s * 1.1 + k[3]) + Math.sin(s * 2.7 + k[0])) * wob * .5; return [v.x, v.y, v.z]; });
    if (closed) p.push([...p[0]]);
    const m = p.length; this.pens.push(p.map((q, i) => { const t = i / (m - 1), tip = ends ? Math.min(1, Math.min(t, 1 - t) / .14) : 1, press = .82 + .3 * Math.sin(t * 7 + k[2]) * Math.sin(t * 3 + k[1]); return { q, prev: p[Math.max(0, i - 1)], next: p[Math.min(m - 1, i + 1)], w: w * press * lerp(1 - ends, 1, tip), a: a * lerp(1 - ends, 1, tip) * (fade ? fade(t) : 1), c: id[paint] }; }));
    return this;
  }
  build(kit) {
    const g = new Group(); g.userData.kit = kit;
    for (const [kind, list] of Object.entries(this.parts)) {
      if (!list.length) continue;
      const pos = [], nor = [], mat = [], hull = [], fad = [], ton = [], idx = []; let casts = false;
      for (const { geo, paint, hull: h, fade, shadow, tone } of list) { const b = pos.length / 3, P = geo.attributes.position.array, M = geo.attributes.normal.array; for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(M[i]); } for (let i = 0; i < P.length / 3; i++) { mat.push(paint); hull.push(h); ton.push(tone ? tone[i] : 0); fad.push(fade ? fade(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) : 1); } for (const i of geo.index.array) idx.push(i + b); casts ||= shadow; geo.dispose(); }
      const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new Float32BufferAttribute(nor, 3)); geo.setAttribute('aMat', new Float32BufferAttribute(mat, 1)); geo.setAttribute('aHull', new Float32BufferAttribute(hull, 1)); geo.setAttribute('aTone', new Float32BufferAttribute(ton, 1)); geo.setAttribute('aFade', new Float32BufferAttribute(fad, 1)); geo.setIndex(idx);
      const body = new Mesh(geo, kit[kind]); body.userData.casts = casts && kind === 'solid'; body.renderOrder = { desk: 0, fades: -1, solid: 1, glass: 6 }[kind]; body.frustumCulled = false; g.add(body);
      if (kind === 'solid') { const o = new Mesh(geo, kit.hull); o.renderOrder = 1; o.frustumCulled = false; g.add(o); }
    }
    if (this.pens.length) {
      const pos = [], prev = [], next = [], pen = [], idx = [];
      for (const s of this.pens) s.forEach((p, i) => { const b = pos.length / 3; for (const k of [-1, 1]) { pos.push(...p.q); prev.push(...p.prev); next.push(...p.next); pen.push(k, p.w, p.a, p.c); } if (i < s.length - 1) idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); });
      const geo = new BufferGeometry(); geo.setAttribute('position', new Float32BufferAttribute(pos, 3)); geo.setAttribute('aPrev', new Float32BufferAttribute(prev, 3)); geo.setAttribute('aNext', new Float32BufferAttribute(next, 3)); geo.setAttribute('aPen', new Float32BufferAttribute(pen, 4)); geo.setIndex(idx);
      const m = new Mesh(geo, kit.line); m.renderOrder = 4; m.frustumCulled = false; g.add(m);
    }
    return g;
  }
}
