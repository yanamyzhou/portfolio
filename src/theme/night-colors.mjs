/**
 * How a daytime color becomes a nighttime color.
 * The palette lives in tokens.css (dark block); these are the same values, used for the colors written directly
 * into the case studies. The hue is always kept, so each project keeps its own accent.
 */
export const NIGHT = {
  bg: '#211D29', surface: '#302A39', raised: '#3D3548', line: '#50465C', wire: '#A396AE',
  ivory: '#F5EDE7', soft: '#E2D9E0', muted: '#C4B9CC', faint: '#B0A5BC',
};
/** Good, bad and neutral marks: each one is 3:1 or more against the page, against a card, and against the white symbol inside it */
export const STATUS = { '#16A34A': '#3F9A60', '#22C55E': '#3F9A60', '#34A853': '#3F9A60', '#EF4444': '#DC5A5E', '#7B8494': '#877C94', '#9CA3AF': '#877C94' };
const cl = (x, a, b) => Math.min(b, Math.max(a, x));
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const gam = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055);
export function toLch([r, g, b]) {
  [r, g, b] = [r, g, b].map((v) => lin(v / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [L, Math.hypot(A, B), Math.atan2(B, A)];
}
export function fromLch(L, C, h) {
  const A = C * Math.cos(h), B = C * Math.sin(h);
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3, m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3, s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => Math.round(cl(gam(Math.max(0, v)), 0, 1) * 255));
}
const hex = (c) => '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
const un = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** "#abc", "#aabbcc", "#aabbccdd", "rgb(…)", "rgba(…)" → [r, g, b, a] */
export function parse(s) {
  if (s === 'white') return [255, 255, 255, 1];
  if (s === 'black') return [0, 0, 0, 1];
  if (s[0] === '#') {
    let h = s.slice(1);
    if (h.length < 5) h = [...h].map((c) => c + c).join('');
    return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)).concat(h.length > 6 ? parseInt(h.slice(6), 16) / 255 : 1);
  }
  const n = s.replace(/var\(--[\w-]+(?:,\s*([\d.]+))?\)/g, '$1').match(/[\d.]+%?/g);
  if (!n || n.length < 3) return null;
  const a = n[3] === undefined ? 1 : n[3].endsWith('%') ? parseFloat(n[3]) / 100 : +n[3];
  return [+n[0], +n[1], +n[2], a];
}
const out = (h, a) => (a >= 0.995 ? h : `rgba(${un(h).join(',')},${+a.toFixed(3)})`);

/** role: text, bg, line (quiet card edges), wire (arrows, connectors and dashes that mean something: 3:1 or more), shadow */
export function night(value, role) {
  const p = parse(value);
  if (!p || p.some(Number.isNaN)) return value;
  const a = p[3];
  if (a === 0) return value;
  const [L, C, h] = toLch(p), plain = C < 0.03 || (C < 0.045 && L < 0.5) || (L > 0.93 && C < 0.02);
  if (role === 'shadow') return L > 0.8 ? `rgba(255,255,255,${+(a * 0.06).toFixed(3)})` : `rgba(8,5,12,${+cl(a * 2.4, 0.12, 0.5).toFixed(3)})`;
  if (role === 'wire') return plain ? out(L > 0.5 ? NIGHT.wire : NIGHT.muted, a) : out(hex(fromLch(0.68, cl(C, 0.05, 0.1), h)), a);
  if (role === 'text') {
    if (L > 0.86) return value; // light words sit on a colored fill, which stays dark enough
    if (plain) return out(L < 0.36 ? NIGHT.ivory : L < 0.47 ? NIGHT.soft : L < 0.62 ? NIGHT.muted : NIGHT.faint, a);
    return out(hex(fromLch(cl(0.98 - L * 0.36, 0.76, 0.86), Math.min(C, 0.1) * 0.92, h)), a);
  }
  if (role === 'line') {
    if (plain) return out(L > 0.86 ? NIGHT.line : L > 0.6 ? NIGHT.wire : NIGHT.muted, a);
    return out(hex(fromLch(L > 0.8 ? 0.47 : 0.66, Math.min(C, 0.085), h)), a);
  }
  // backgrounds
  if (plain) {
    if (L > 0.985) return out(NIGHT.surface, a);
    if (L > 0.95) return out('#2A2432', a);
    if (L > 0.84) return out(NIGHT.raised, a);
    if (L > 0.55) return out('#5B5067', a);
    return out(L < 0.3 ? '#4B4157' : '#6E6379', a);
  }
  if (L > 0.88) return out(hex(fromLch(0.325, cl(C * 1.05, 0.024, 0.042), h)), a);
  if (L > 0.72) return out(hex(fromLch(0.42, cl(C * 0.75, 0.03, 0.065), h)), a);
  if (L > 0.48) return out(hex(fromLch(cl(L, 0.5, 0.62), Math.min(C, 0.13), h)), a);
  return out(hex(fromLch(cl(L + 0.13, 0.52, 0.56), Math.min(C, 0.1), h)), a); // 3:1 against the page, and still 4.5:1 under white words
}

const COLOR = /#[0-9a-fA-F]{3,8}\b|rgba?\((?:[^()]|\([^()]*\))*\)|(?<![\w-])(?:white|black)(?![\w-])/g;
export function roleOf(prop) {
  if (/shadow/.test(prop)) return 'shadow';
  if (/^(color|-webkit-text-fill-color|caret-color|text-decoration(-color)?|fill-text)$/.test(prop)) return 'text';
  if (/^(border|outline|column-rule|stroke)/.test(prop)) return 'line';
  if (/^(background|fill)/.test(prop)) return 'bg';
  return null;
}
/** Every literal color in a value, turned to night. Null when there was nothing to turn. */
export function nightValue(prop, value, wrap = (day, dark) => dark, as = null) {
  let role = as || roleOf(prop);
  if (role === 'line' && /dashed|dotted/.test(value)) role = 'wire'; // a broken edge always says something
  if (!role || !(COLOR.test(value) || /var\(--color-(white|black)\)/.test(value))) return null;
  value = value.replace(/var\(--color-(white|black)\)/g, '$1');
  COLOR.lastIndex = 0;
  let hit = false;
  const v = value.replace(COLOR, (c) => { const d = (role !== 'text' && role !== 'shadow' && STATUS[c.toUpperCase()]) || night(c, role); if (d !== c) hit = true; return d === c ? c : wrap(c, d, role); });
  COLOR.lastIndex = 0;
  return hit ? v : null;
}
/** Icons and SVG drawings: thin strokes and dark fills read as ink, pale fills read as paper */
export function nightInk(value, kind) {
  const p = parse(value); if (!p) return value;
  const [L, C] = toLch(p);
  if (STATUS[value.toUpperCase()]) return STATUS[value.toUpperCase()];
  if (kind === 'stroke' && value.toUpperCase() === '#5F6675') return NIGHT.wire; // connecting lines
  if (kind === 'stroke') return L > 0.97 ? value : night(value, L > 0.6 ? 'wire' : 'text'); // white strokes are the symbol inside a badge
  if (C > 0.1 && L > 0.7) return value; // gold stars stay gold
  if (L > 0.9 && C < 0.05) return value; // white glyphs on colored badges
  if (L > 0.72 && C >= 0.03) return night(value, 'bg');
  return L > 0.72 ? night(value, 'line') : C > 0.08 && L > 0.48 ? value : night(value, 'text');
}
