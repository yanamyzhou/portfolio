/**
 * What is on the three screens: the same plain wireframe at three moments. Loose on the tablet, lined up on the monitor, tried out on the laptop.
 * It is nobody's product, only the way a design looks while it is being worked on.
 * p runs from 0 to 1 with the scroll. night runs from 0 to 1 with the lights.
 */
import { ease, hand, lerp } from './shapes.js';

export const sizes = { monitor: [1240, 701], tablet: [800, 601], laptop: [860, 563] };
const FONT = '"Instrument Sans Variable", "Figtree Variable", system-ui, sans-serif';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join()})`; };
const two = { canvas: ['#EBEBE8', '#232624'], panel: ['#FDFDFB', '#2F3330'], line: ['#E1E1DC', '#414642'], ink: ['#33362F', '#E6E6DE'], soft: ['#7B7E76', '#A9AEA5'], sheet: ['#FFFFFF', '#3A3F3B'], g1: ['#F1F1EE', '#444A45'], g2: ['#DFDFDA', '#545B55'], g3: ['#C4C5BF', '#737B74'], g4: ['#8E918A', '#A3ABA2'], g5: ['#50534C', '#DADCD3'], blue: ['#0D99FF', '#4FB1FA'], blueWash: ['#E3F2FE', '#2E4556'], guide: ['#D98C8C', '#D9A09E'], rosewood: ['#873E58', '#F1B5C6'], on: ['#FFFFFF', '#262B27'], paper: ['#FDFCF8', '#343834'], lead: ['#5C605A', '#B9BEB5'], leadSoft: ['#A3A69E', '#7F867E'] };
const colors = (night) => Object.fromEntries(Object.entries(two).map(([k, [a, b]]) => [k, night <= 0 ? a : night >= 1 ? b : mix(a, b, night)]));

function pen(c, w, h, W, H) {
  c.setTransform(w / W, 0, 0, h / H, 0, 0); c.textBaseline = 'middle'; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 1;
  const box = (x, y, bw, bh, r, fill, stroke, lw = 1.5) => { c.beginPath(); c.roundRect(x, y, bw, bh, Math.max(0, Math.min(r, bw / 2, bh / 2))); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  const say = (t, x, y, size, weight, color) => { c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = color; c.fillText(t, x, y); };
  const path = (pts, color, lw, close) => { c.beginPath(); pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); if (close) c.closePath(); c.strokeStyle = color; c.lineWidth = lw; c.stroke(); };
  const dot = (x, y, r, fill, stroke, lw = 1.5) => { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  const at = (a, f) => { if (a <= .003) return; c.save(); c.globalAlpha *= a; f(); c.restore(); };
  const lift = (dark, f) => { c.save(); c.shadowColor = `rgba(38,40,34,${dark})`; c.shadowBlur = 20; c.shadowOffsetY = 5; f(); c.restore(); };
  /** a picture that is not there yet: a box with a horizon in it */
  const image = (k, x, y, w2, h2, r) => { c.save(); c.beginPath(); c.roundRect(x, y, w2, h2, r); c.clip(); c.fillStyle = k.g2; c.fillRect(x, y, w2, h2); c.fillStyle = k.g3; c.beginPath(); c.moveTo(x, y + h2); c.lineTo(x + w2 * .34, y + h2 * .48); c.lineTo(x + w2 * .56, y + h2 * .78); c.lineTo(x + w2 * .72, y + h2 * .60); c.lineTo(x + w2, y + h2); c.closePath(); c.fill(); dot(x + w2 * .74, y + h2 * .30, h2 * .10, k.g1); c.restore(); };
  return { box, say, path, dot, at, lift, image };
}
/** the arrow every design tool uses */
function arrow(c, x, y, fill, edge, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(0, 0); c.lineTo(7.4, 22.6); c.lineTo(11.4, 12.9); c.lineTo(21, 9.2); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = edge; c.lineWidth = 4.4; c.stroke(); c.fillStyle = fill; c.fill(); c.restore(); }

/** where the work stands at p, shared by all three screens so they always agree */
export function stage(p) {
  return { drawn: ease(0, .18, p), reach: ease(.10, .24, p), picked: ease(.20, .26, p) * (1 - ease(.76, .82, p)), align: ease(.27, .42, p), guide: ease(.30, .37, p) * (1 - ease(.44, .50, p)), refine: ease(.46, .64, p), other: ease(.52, .70, p), wire: ease(.74, .84, p) * (1 - ease(.95, 1, p) * .0), press: p > .885 && p < .94 ? 1 : 0, done: ease(.90, .97, p) };
}

export function drawMonitor(cv, p, night) {
  const c = cv.getContext('2d'), k = colors(night), d = pen(c, cv.width, cv.height, ...sizes.monitor), { box, say, path, dot, at, lift, image } = d, s = stage(p), R = s.refine, L = (a, b) => lerp(a, b, R);
  c.fillStyle = k.canvas; c.fillRect(0, 0, 1240, 701);
  const ax = 226, ay = 92, aw = 480, ah = 420;
  say('Desktop', ax, ay - 17, 16, 500, s.picked > .5 ? k.soft : k.soft); lift(lerp(.07, .22, night), () => box(ax, ay, aw, ah, 5, k.sheet));
  // header
  box(ax, ay, aw, 46, 5, k.sheet); path([[ax, ay + 46], [ax + aw, ay + 46]], k.line, 1.6); dot(ax + 28, ay + 23, 9, k.g5); [[56, 46], [118, 40], [174, 50]].forEach(([x, w], i) => box(ax + x, ay + 18.5, w, 9, 4.5, i ? k.g3 : k.g4)); dot(ax + aw - 28, ay + 23, 11, k.g2);
  // sidebar
  path([[ax + 108, ay + 46], [ax + 108, ay + ah]], k.line, 1.6); [0, 1, 2, 3, 4].forEach((i) => { const y = ay + 74 + i * 32; if (i === 1) box(ax + 12, y - 13, 84, 26, 6, k.g1); box(ax + 22, y - 5, 10, 10, 2.5, i === 1 ? k.g5 : k.g3); box(ax + 40, y - 4, [44, 38, 48, 34, 42][i], 8, 4, i === 1 ? k.g4 : k.g2); });
  // content: a title, a line under it, two blocks that need to line up, two fields and one thing to do next
  const cx = ax + 132; box(cx, ay + 70, 152, 16, 5, k.g5); box(cx, ay + 97, 232, 8, 4, k.g3);
  const b1 = [cx, ay + 124, 152, 128], b2 = [lerp(cx + 184, cx + 172, s.align), lerp(ay + 146, ay + 124, s.align), lerp(136, 152, s.align), 128];
  const card = ([x, y, w, h], f, chosen) => { box(x, y, w, h, 7, k.g1); at(1 - f, () => { path([[x + 12, y + 12], [x + w - 12, y + h - 12]], k.g3, 1.8); path([[x + w - 12, y + 12], [x + 12, y + h - 12]], k.g3, 1.8); }); at(f, () => { box(x, y, w, h, 7, k.sheet, k.g2, 2); image(k, x + 9, y + 9, w - 18, 62, 5); box(x + 12, y + 83, 78, 9, 4.5, k.g4); box(x + 12, y + 101, 54, 7, 3.5, k.g3); dot(x + w - 20, y + 97, 8, null, k.g3, 2.2); }); at(chosen * f, () => { box(x, y, w, h, 7, null, k.rosewood, 3); dot(x + w - 20, y + 97, 9.4, k.rosewood); path([[x + w - 24, y + 97.4], [x + w - 21, y + 100.6], [x + w - 15.6, y + 93.8]], k.on, 2.3); }); };
  card(b1, R, 0); card(b2, R, s.done);
  const fy = ay + 274; [[cx, 152], [cx + 172, 152]].forEach(([x, w], i) => { const o = i ? lerp(12, 0, s.align) : 0; box(x + o, fy, lerp(44, 58, i), 7, 3.5, k.g3); box(x + o, fy + 15, w - o, 32, L(3, 7), k.sheet, k.g2, 2); box(x + o + 12, fy + 27, [72, 50][i], 8, 4, k.g2); });
  const bt = [cx + 216, ay + 356, 108, 38]; box(...bt, L(4, 9), s.press ? k.rosewood : R > .5 ? k.g5 : k.g4); box(bt[0] + 28, bt[1] + 15, 52, 8, 4, k.sheet); at(R, () => box(cx + 118, ay + 356, 84, 38, 9, null, k.g3, 2)); at(R, () => box(cx + 140, ay + 371, 40, 8, 4, k.g3));
  // a second way to lay it out
  const bx = 758, by = 92, bw = 232, bh = 420; at(s.other, () => { const y0 = lerp(10, 0, s.other); say('Tablet', bx, by - 17 + y0, 16, 500, k.soft); lift(lerp(.07, .22, night), () => box(bx, by + y0, bw, bh, 5, k.sheet)); const y = by + y0; dot(bx + 24, y + 23, 8, k.g5); box(bx + bw - 44, y + 17, 22, 3, 1.5, k.g4); box(bx + bw - 44, y + 25, 22, 3, 1.5, k.g4); path([[bx, y + 46], [bx + bw, y + 46]], k.line, 1.6);
    at(1 - s.done, () => { box(bx + 22, y + 68, 118, 14, 5, k.g5); box(bx + 22, y + 92, 164, 8, 4, k.g3); image(k, bx + 22, y + 116, bw - 44, 112, 7); [0, 1, 2].forEach((i) => { const q = y + 246 + i * 40; dot(bx + 34, q + 12, 8, null, k.g3, 2.2); box(bx + 54, q + 7, [110, 88, 122][i], 9, 4.5, k.g3); if (i < 2) path([[bx + 22, q + 32], [bx + bw - 22, q + 32]], k.line, 1.5); }); });
    at(s.done, () => { dot(bx + bw / 2, y + 148, 32, k.g1); path([[bx + bw / 2 - 13, y + 149], [bx + bw / 2 - 4, y + 159], [bx + bw / 2 + 14, y + 137]], k.rosewood, 5); box(bx + bw / 2 - 58, y + 204, 116, 14, 5, k.g5); box(bx + bw / 2 - 76, y + 228, 152, 8, 4, k.g3); box(bx + 22, y + 262, bw - 44, 62, 8, k.g1); box(bx + 36, y + 278, 84, 9, 4.5, k.g4); box(bx + 36, y + 298, 120, 8, 4, k.g3); });
    box(bx + 22, y + bh - 60, bw - 44, 38, 9, s.done > .5 ? k.sheet : k.g5, s.done > .5 ? k.g3 : null, 2); box(bx + bw / 2 - 26, y + bh - 45, 52, 8, 4, s.done > .5 ? k.g4 : k.sheet); });
  // lining things up
  at(s.guide, () => { path([[cx - 26, ay + 124], [ax + aw + 22, ay + 124]], k.guide, 2); path([[cx - 26, ay + 252], [ax + aw + 22, ay + 252]], k.guide, 2); });
  at(s.picked, () => { const [x, y, w, h] = b2; box(x - 2, y - 2, w + 4, h + 4, 1, null, k.blue, 2.6); for (const q of [[x - 2, y - 2], [x + w + 2, y - 2], [x - 2, y + h + 2], [x + w + 2, y + h + 2]]) box(q[0] - 4.5, q[1] - 4.5, 9, 9, 1.5, k.sheet, k.blue, 2.2); });
  // the prototype connection, from the button to the next frame
  if (s.wire > 0) { const x0 = bt[0] + bt[2], y0 = bt[1] + 19, x1 = bx - 3, y1 = by + 176; at(Math.min(1, s.wire * 3), () => { box(bt[0] - 2, bt[1] - 2, bt[2] + 4, bt[3] + 4, 9, null, k.blue, 2.4); }); c.save(); c.beginPath(); const B = (t) => { const a = 1 - t, X = [x0, x0 + 46, x1 - 46, x1], Y = [y0, y0, y1, y1]; return [a * a * a * X[0] + 3 * a * a * t * X[1] + 3 * a * t * t * X[2] + t * t * t * X[3], a * a * a * Y[0] + 3 * a * a * t * Y[1] + 3 * a * t * t * Y[2] + t * t * t * Y[3]]; }; for (let i = 0; i <= 28; i++) c[i ? 'lineTo' : 'moveTo'](...B(i / 28 * s.wire)); c.strokeStyle = k.blue; c.lineWidth = 3; c.stroke(); c.restore(); dot(x0 + 2, y0, 6, k.sheet, k.blue, 2.6); at(ease(.9, 1, s.wire), () => path([[x1 - 10, y1 - 7], [x1, y1], [x1 - 10, y1 + 7]], k.blue, 3)); }
  // layers
  c.fillStyle = k.panel; c.fillRect(0, 0, 182, 701); path([[182, 0], [182, 701]], k.line, 1.6); box(20, 20, 20, 20, 5, k.g5); box(50, 25, 74, 10, 5, k.g4); path([[0, 60], [182, 60]], k.line, 1.6); say('Layers', 20, 86, 16, 550, k.ink);
  [[0, 66, 0], [1, 52, 1], [1, 62, 1], [1, 44, 1], [2, 58, 2], [2, 50, 2], [1, 48, 1], [1, 56, 3]].forEach(([n, w, kind], i) => { const y = 120 + i * 32, on = i === 5 ? s.picked : 0; at(on, () => { c.fillStyle = k.blueWash; c.fillRect(0, y - 15, 182, 30); }); const x = 22 + n * 16, col = on > .5 ? k.blue : k.soft; if (kind === 0) { path([[x + 3, y - 6], [x + 3, y + 6]], col, 1.8); path([[x + 9, y - 6], [x + 9, y + 6]], col, 1.8); path([[x, y - 3], [x + 12, y - 3]], col, 1.8); path([[x, y + 3], [x + 12, y + 3]], col, 1.8); } else if (kind === 2) box(x, y - 6, 12, 12, 2, null, col, 1.8); else if (kind === 3) dot(x + 6, y, 6, null, col, 1.8); else { path([[x, y - 5], [x + 12, y - 5]], col, 1.8); path([[x, y], [x + 12, y]], col, 1.8); path([[x, y + 5], [x + 8, y + 5]], col, 1.8); } box(x + 22, y - 4, w, 8, 4, on > .5 ? k.blue : i ? k.g3 : k.g4); });
  // properties
  c.fillStyle = k.panel; c.fillRect(1034, 0, 206, 701); path([[1034, 0], [1034, 701]], k.line, 1.6); dot(1064, 30, 11, k.g3); box(1146, 16, 74, 28, 7, k.blue); say('Share', 1163, 31, 15, 550, '#FFFFFF'); path([[1034, 60], [1240, 60]], k.line, 1.6); say('Design', 1054, 86, 16, 550, k.ink); say('Prototype', 1122, 86, 16, 450, s.wire > .3 ? k.ink : k.soft);
  const field = (x, y, w, a, b) => { box(x, y, w, 30, 6, k.g1); say(a, x + 10, y + 16, 14.5, 450, k.soft); say(b, x + 32, y + 16, 14.5, 500, k.ink); }; const num = (v) => String(Math.round(v));
  field(1054, 112, 78, 'X', num(b2[0] - ax)); field(1142, 112, 78, 'Y', num(b2[1] - ay)); field(1054, 150, 78, 'W', num(b2[2])); field(1142, 150, 78, 'H', '128'); path([[1034, 200], [1240, 200]], k.line, 1.6);
  say('Layout', 1054, 226, 15.5, 550, k.ink); for (let i = 0; i < 9; i++) dot(1070 + (i % 3) * 22, 256 + Math.floor(i / 3) * 18, i === 4 ? 4.4 : 2.4, i === 4 ? k.blue : k.g3); field(1142, 252, 78, '↔', num(lerp(32, 20, s.align))); path([[1034, 316], [1240, 316]], k.line, 1.6);
  say('Fill', 1054, 342, 15.5, 550, k.ink); [k.g5, k.g3, k.g1].forEach((f, i) => { box(1054, 362 + i * 34, 22, 22, 5, f, k.line, 1.5); box(1088, 369 + i * 34, [62, 74, 54][i], 8, 4, k.g3); }); path([[1034, 474], [1240, 474]], k.line, 1.6); say('Stroke', 1054, 500, 15.5, 550, k.ink); box(1054, 520, 22, 22, 5, null, k.g3, 2.4); box(1088, 527, 50, 8, 4, k.g3);
  // the floating toolbar
  lift(lerp(.13, .32, night), () => box(492, 636, 232, 46, 13, k.panel)); box(500, 643, 34, 32, 8, k.blue); arrow(c, 510, 650, '#FFFFFF', k.blue, .74); const ty = 659; path([[558, ty - 9], [558, ty + 9]], k.ink, 2); path([[569, ty - 9], [569, ty + 9]], k.ink, 2); path([[554, ty - 5], [573, ty - 5]], k.ink, 2); path([[554, ty + 5], [573, ty + 5]], k.ink, 2); box(596, ty - 8.5, 17, 17, 2, null, k.ink, 2); path([[641, ty + 8], [645, ty - 1], [653, ty - 9], [658, ty - 4], [650, ty + 4], [641, ty + 8]], k.ink, 2, true); path([[680, ty - 8], [696, ty - 8]], k.ink, 2); path([[688, ty - 8], [688, ty + 9]], k.ink, 2);
  // the designer's hand
  let x = 742, y = 560; const go = (t, X, Y) => { x = lerp(x, X, t); y = lerp(y, Y, t); }; go(s.reach, b2[0] + b2[2] * .62, b2[1] + 82); go(ease(.47, .56, p), 1096, 268); go(ease(.60, .73, p), bt[0] + 74, bt[1] + 24); go(ease(.95, 1, p), bt[0] + 128, bt[1] + 62); arrow(c, x, y, k.ink, k.sheet, 1.16);
}

/** the tablet: pencil on glass. Two quick ideas, one crossed out, and the one worth keeping */
export function drawTablet(cv, p, night) {
  const c = cv.getContext('2d'), k = colors(night), d = pen(c, cv.width, cv.height, ...sizes.tablet), r = hand(5), s = stage(p), A = 2.7;
  c.fillStyle = k.paper; c.fillRect(0, 0, 800, 601);
  const stroke = (pts, w = 2.6, color = k.lead, t = 1, twice = true) => { if (t <= 0) return; for (let n = twice ? 2 : 1; n--;) { const a = r() * 9, b = r() * 9, over = 6 * (.3 + r()), len = []; let sum = 0; for (let i = 1; i < pts.length; i++) { const q = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(q); sum += q; } const end = (sum + over * 2) * t, m = Math.max(10, Math.round(end / 9)); let old = null; for (let i = 0; i <= m; i++) { let z = i / m * end - over, j = 0; while (j < len.length - 1 && z > len[j]) z -= len[j++]; const u = z / (len[j] || 1), g = i / m * 6, q = [lerp(pts[j][0], pts[j + 1][0], u) + Math.sin(g + a) * A * .7 + Math.sin(g * 2.3 + b) * A * .35, lerp(pts[j][1], pts[j + 1][1], u) + Math.sin(g * 1.2 + b) * A * .7 + Math.cos(g * 2.6 + a) * A * .35]; if (old) { c.beginPath(); c.moveTo(...old); c.lineTo(...q); c.strokeStyle = color; c.lineWidth = w * (n ? .6 : 1) * (.72 + .42 * Math.abs(Math.sin(i * .37 + a))); c.globalAlpha = (n ? .42 : .86); c.stroke(); } old = q; } } c.globalAlpha = 1; };
  const frame = (x, y, w, h, lw, col, t = 1) => { const q = (i) => Math.min(1, Math.max(0, t * 4 - i)); stroke([[x, y], [x + w, y]], lw, col, q(0)); stroke([[x + w, y], [x + w, y + h]], lw, col, q(1)); stroke([[x + w, y + h], [x, y + h]], lw, col, q(2)); stroke([[x, y + h], [x, y]], lw, col, q(3)); };
  const tone = (x, y, w, h, col, a) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = col; c.lineWidth = 2.4; c.globalAlpha = a; for (let i = -h; i < w; i += 8) { c.beginPath(); c.moveTo(x + i + Math.sin(i * 1.7) * 3, y + h + 2); c.lineTo(x + i + h * .8 + Math.sin(i) * 3, y - 2); c.stroke(); } c.restore(); };
  // the one worth keeping: the same layout as the monitor
  frame(56, 58, 424, 372, 3.6); stroke([[60, 108], [476, 108]], 2.6); c.beginPath(); c.arc(84, 84, 10, 0, 6.5); c.strokeStyle = k.lead; c.lineWidth = 2.8; c.stroke(); stroke([[114, 84], [156, 84]], 4); stroke([[176, 84], [212, 84]], 4, k.leadSoft); stroke([[232, 84], [276, 84]], 4, k.leadSoft);
  stroke([[148, 112], [146, 426]], 2.4); [140, 170, 200, 230].forEach((y, i) => stroke([[74, y], [74 + [48, 40, 52, 38][i], y]], 3.6, i === 1 ? k.lead : k.leadSoft)); stroke([[174, 142], [300, 142]], 8); stroke([[174, 168], [384, 168]], 3, k.leadSoft);
  frame(174, 192, 128, 104, 3); stroke([[178, 196], [298, 292]], 1.9, k.leadSoft, 1, false); stroke([[298, 196], [178, 292]], 1.9, k.leadSoft, 1, false);
  // the last box, drawn as you begin to scroll
  frame(326, 196, 126, 102, 3, k.lead, s.drawn); const z = ease(.55, 1, s.drawn); stroke([[330, 200], [448, 294]], 1.9, k.leadSoft, z, false); stroke([[448, 200], [330, 294]], 1.9, k.leadSoft, z, false);
  stroke([[176, 326], [212, 326]], 2.6, k.leadSoft); frame(174, 338, 128, 30, 2.4); stroke([[328, 326], [370, 326]], 2.6, k.leadSoft); frame(326, 338, 126, 30, 2.4); frame(366, 384, 86, 28, 3); tone(368, 386, 82, 24, k.rosewood, .62);
  // another idea, and the one that did not work
  frame(566, 58, 168, 236, 3.2); stroke([[588, 92], [668, 92]], 6); stroke([[588, 114], [706, 114]], 2.8, k.leadSoft); frame(588, 134, 124, 60, 2.5); [216, 240, 264].forEach((y, i) => { c.beginPath(); c.arc(596, y, 6, 0, 6.4); c.strokeStyle = k.lead; c.lineWidth = 2.2; c.stroke(); stroke([[614, y], [614 + [74, 58, 82][i], y]], 3, k.leadSoft); });
  frame(566, 352, 168, 176, 2.6, k.leadSoft); stroke([[586, 382], [654, 382]], 4, k.leadSoft); frame(586, 402, 54, 44, 2, k.leadSoft); frame(658, 402, 54, 44, 2, k.leadSoft); stroke([[586, 474], [708, 474]], 2.6, k.leadSoft); stroke([[586, 496], [676, 496]], 2.6, k.leadSoft); stroke([[552, 338], [748, 540]], 3.2, k.guide, 1, false); stroke([[744, 344], [556, 536]], 3.2, k.guide, 1, false);
  c.beginPath(); c.moveTo(494, 236); c.bezierCurveTo(512, 196, 532, 186, 554, 186); c.strokeStyle = k.lead; c.lineWidth = 3; c.stroke(); stroke([[542, 175], [556, 186], [543, 198]], 3, k.lead, 1, false);
  stroke([[64, 476], [226, 474]], 3, k.leadSoft); stroke([[64, 502], [178, 500]], 3, k.leadSoft); stroke([[64, 528], [204, 527]], 3, k.leadSoft);
}

/** the laptop: the small parts the design is made of, and a phone to try them on */
export function drawLaptop(cv, p, night) {
  const c = cv.getContext('2d'), k = colors(night), d = pen(c, cv.width, cv.height, ...sizes.laptop), { box, say, path, dot, at, lift, image } = d, s = stage(p), R = ease(.48, .62, p), on = s.done;
  c.fillStyle = k.canvas; c.fillRect(0, 0, 860, 563); c.fillStyle = k.panel; c.fillRect(0, 0, 860, 52); path([[0, 52], [860, 52]], k.line, 2); box(24, 17, 18, 18, 5, k.g5); box(54, 21, 92, 10, 5, k.g4);
  say('Components', 40, 90, 21, 550, k.ink); lift(lerp(.06, .2, night), () => box(38, 112, 456, 408, 8, k.sheet));
  // buttons: three weights, two states
  const btn = (x, y, w, fill, edge, bar) => { box(x, y, w, 44, 10, fill, edge, 2.4); box(x + w / 2 - 24, y + 17.5, 48, 9, 4.5, bar); };
  btn(66, 140, 118, k.g5, null, k.sheet); btn(206, 140, 118, null, k.g3, k.g4); btn(346, 140, 118, k.g1, null, k.g3); btn(66, 202, 118, k.g4, null, k.sheet); btn(206, 202, 118, k.g1, k.g4, k.g5); btn(346, 202, 118, null, k.g2, k.g2);
  path([[66, 270], [466, 270]], k.line, 2);
  // fields: empty, and the one being worked on
  box(66, 292, 60, 9, 4.5, k.g4); box(66, 312, 188, 46, 9, null, k.g3, 2.4); box(82, 331, 88, 9, 4.5, k.g3); box(278, 292, 72, 9, 4.5, k.g4); box(278, 312, 188, 46, 9, null, R > .5 ? k.blue : k.g3, 2.8); box(294, 331, lerp(56, 104, R), 9, 4.5, R > .5 ? k.g5 : k.g3); at(R, () => path([[294 + 114, 324], [294 + 114, 347]], k.blue, 2.6));
  path([[66, 386], [466, 386]], k.line, 2);
  // choices
  dot(82, 430, 14, null, k.g3, 2.8); dot(134, 430, 14, null, k.g5, 2.8); dot(134, 430, 7, k.g5); box(178, 416, 28, 28, 7, null, k.g3, 2.8); box(226, 416, 28, 28, 7, k.g5); path([[233, 430], [238, 435.6], [247.500, 424]], k.sheet, 3.4); const tog = (x, t, col) => { box(x, 414, 58, 32, 16, col); dot(x + lerp(16, 42, t), 430, 11.5, k.sheet); }; tog(286, 0, k.g3); tog(364, 1, k.g5);
  box(66, 474, 128, 9, 4.5, k.g3); box(66, 492, 86, 8, 4, k.g2);
  // the phone
  say('Phone', 570, 90, 21, 550, k.soft); lift(lerp(.09, .26, night), () => box(568, 112, 226, 420, 24, k.sheet)); const x = 568; box(x + 24, 140, 106, 15, 5, k.g5); box(x + 24, 166, 160, 9, 4.5, k.g3); at(1 - R, () => { box(x + 24, 192, 178, 96, 8, k.g1); path([[x + 36, 204], [x + 190, 276]], k.g3, 2); path([[x + 190, 204], [x + 36, 276]], k.g3, 2); }); at(R, () => image(k, x + 24, 192, 178, 96, 10));
  [0, 1, 2].forEach((i) => { const y = 306 + i * 48, sel = i === 1 ? on : 0; box(x + 24, y, 178, 38, lerp(4, 10, R), k.g1); at(sel, () => box(x + 24, y, 178, 38, 10, null, k.rosewood, 3)); dot(x + 44, y + 19, 7.5, null, k.g3, 2.4); at(sel, () => dot(x + 44, y + 19, 8.4, k.rosewood)); box(x + 64, y + 14.5, [92, 74, 104][i], 9, 4.5, sel > .5 ? k.g5 : k.g3); });
  box(x + 24, 466, 178, 42, lerp(5, 12, R), R > .5 ? k.g5 : k.g4); box(x + 87, 482.500, 52, 9, 4.5, k.sheet); box(384, -20, 92, 34, 9, '#303432');
}
