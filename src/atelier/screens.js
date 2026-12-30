/**
 * What is on the three screens. One small, made-up idea (planning a Friday dinner) told at three stages:
 * a loose sketch on the tablet, boxes lining up on the monitor, then the finished thing with one task checked off.
 * p runs from 0 to 1 with the scroll. night runs from 0 to 1 with the lights.
 */
import { ease, hand, lerp } from './shapes.js';

export const sizes = { monitor: [1240, 701], tablet: [800, 601], laptop: [860, 563] };
const FONT = '"Instrument Sans Variable", "Figtree Variable", system-ui, sans-serif';
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { const x = hex(a), y = hex(b); return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join()})`; };
const two = { app: ['#E9E9E3', '#222723'], bar: ['#FBFAF7', '#2A302B'], line: ['#DEDED6', '#3C443D'], ink: ['#222521', '#EDEEE6'], soft: ['#6A7068', '#A9B0A6'], faint: ['#B9BCB3', '#59615A'], sheet: ['#FFFFFF', '#363E38'], wire: ['#E4E5DF', '#48524A'], wire2: ['#CFD2CA', '#667067'], sage: ['#45614D', '#ABC5AA'], wash: ['#E7EEE4', '#3F5042'], blush: ['#EED5D1', '#6B5350'], petal: ['#D8AAA9', '#B98F8D'], on: ['#FFFFFF', '#1C231E'], paper: ['#FCFBF7', '#333833'], lead: ['#565C54', '#B7BDB3'], cup: ['#EFE3CC', '#5E5442'] };
const colors = (night) => Object.fromEntries(Object.entries(two).map(([k, [a, b]]) => [k, night <= 0 ? a : night >= 1 ? b : mix(a, b, night)]));
/** [tasks]: the words of the finished design */
const tasks = [['Pick up flowers', 'Before 5 pm'], ['Choose the tea', 'Jasmine or oolong'], ['Set the table', 'Six seats']];

function pen(c, w, h, W, H) {
  c.setTransform(w / W, 0, 0, h / H, 0, 0); c.textBaseline = 'middle'; c.lineCap = c.lineJoin = 'round'; c.globalAlpha = 1;
  const box = (x, y, bw, bh, r, fill, stroke, lw = 1.5) => { c.beginPath(); c.roundRect(x, y, bw, bh, Math.min(r, bw / 2, bh / 2)); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } };
  const say = (t, x, y, size, weight, color, a = 1) => { if (a <= 0) return; const k = c.globalAlpha; c.globalAlpha = k * a; c.font = `${weight} ${size}px ${FONT}`; c.fillStyle = color; c.fillText(t, x, y); c.globalAlpha = k; };
  const path = (pts, color, lw, close) => { c.beginPath(); pts.forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); if (close) c.closePath(); c.strokeStyle = color; c.lineWidth = lw; c.stroke(); };
  return { box, say, path };
}
function pointer(c, x, y, fill, edge, s = 1) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); [[0, 0], [0, 25], [6.4, 19.4], [10.8, 29], [15.2, 27], [10.9, 17.6], [19, 17]].forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...q)); c.closePath(); c.fillStyle = fill; c.strokeStyle = edge; c.lineWidth = 2.6; c.stroke(); c.fill(); c.restore(); }

/** the design itself, drawn inside x, y, w. s says how far along it is */
function dinner(c, d, k, x, y, w, s) {
  const { box, say } = d, u = w / 440, f = s.look, pad = 34 * u, iw = w - pad * 2, open = s.open, bar = (bx, by, bw, bh, a) => { if (a <= 0) return; c.save(); c.globalAlpha *= a; box(bx, by, bw * u, bh * u, 5 * u, k.wire2); c.restore(); }, gone = 1 - ease(0, .5, f), here = ease(.4, 1, f);
  let cy = y + 46 * u;
  bar(x + pad, cy - 13 * u, 216, 26, gone); say('Friday dinner', x + pad, cy, 37 * u, 600, k.ink, here); cy += 38 * u;
  bar(x + pad, cy - 7 * u, 128, 14, gone); say(s.done > .5 ? 'One thing left' : 'Two things left', x + pad, cy, 20 * u, 450, k.soft, here);
  // a small bowl of flowers in the corner of the header: the one picture in the layout
  { const bx = x + w - pad - 70 * u, by = y + 24 * u; box(bx, by, 70 * u, 70 * u, lerp(6, 18, f) * u, f > .02 ? k.wire : k.wire); if (f < 1) { c.save(); c.globalAlpha *= (1 - f) * .8; d.path([[bx + 8 * u, by + 8 * u], [bx + 62 * u, by + 62 * u]], k.wire2, 2 * u); d.path([[bx + 62 * u, by + 8 * u], [bx + 8 * u, by + 62 * u]], k.wire2, 2 * u); c.restore(); } if (f > 0) { c.save(); c.globalAlpha *= f; box(bx, by, 70 * u, 70 * u, 18 * u, k.blush); const q = (px, py, r, col) => { c.beginPath(); c.ellipse(bx + px * u, by + py * u, r * u, r * 1.25 * u, 0, 0, 7); c.fillStyle = col; c.fill(); }; d.path([[bx + 35 * u, by + 56 * u], [bx + 33 * u, by + 34 * u]], k.sage, 2.6 * u); d.path([[bx + 35 * u, by + 56 * u], [bx + 48 * u, by + 38 * u]], k.sage, 2.6 * u); q(32, 26, 9, k.sheet); q(49, 33, 7, k.petal); box(bx + 25 * u, by + 50 * u, 20 * u, 12 * u, 5 * u, k.cup); c.restore(); } }
  cy += 32 * u; box(x + pad, cy, iw, 9 * u, 5 * u, k.wire); c.save(); c.globalAlpha *= f; box(x + pad, cy, iw * lerp(.34, .67, s.done), 9 * u, 5 * u, k.sage); c.restore(); cy += 32 * u;
  const rowsY = [];
  tasks.forEach(([name, note], i) => {
    const more = i === 1 ? open * 62 * u : 0, h = 70 * u + more, off = s.rough[i], ox = off[0] * u, oy = off[1] * u, rx = x + pad + ox, ry = cy + oy, dw = off[2] * u, chosen = i === 1 ? s.pick : 0, ticked = i === 0 ? 1 : i === 1 ? s.done : 0;
    rowsY.push([rx, ry, iw + dw, h]);
    box(rx, ry, iw + dw, h, lerp(5, 16, f) * u, f > .5 ? (chosen > .5 ? k.wash : k.app) : k.wire); if (f > 0 && f < 1) { c.save(); c.globalAlpha *= f; box(rx, ry, iw + dw, h, 16 * u, k.app); c.restore(); }
    if (chosen > 0) { c.save(); c.globalAlpha *= chosen; box(rx, ry, iw + dw, h, 16 * u, k.wash, k.sage, 2.4 * u); c.restore(); }
    const my = ry + 35 * u, mx = rx + 32 * u; c.beginPath(); c.arc(mx, my, 12.5 * u, 0, 7); c.strokeStyle = f > .4 ? k.faint : k.wire2; c.lineWidth = 2.6 * u; c.stroke();
    if (ticked * f > 0) { c.save(); c.globalAlpha *= ticked * f; c.beginPath(); c.arc(mx, my, 13.6 * u * lerp(.6, 1, ticked), 0, 7); c.fillStyle = k.sage; c.fill(); d.path([[mx - 5.6 * u, my + .4 * u], [mx - 1.4 * u, my + 4.8 * u], [mx + 6.2 * u, my - 4.6 * u]], k.on, 3 * u); c.restore(); }
    bar(rx + 60 * u, my - 9 * u, [150, 128, 142][i], 18, gone); say(name, rx + 60 * u, my + 1 * u, 23 * u, 550, k.ink, here * (ticked > .5 ? .62 : 1));
    if (more > 4 * u) { const a = ease(.35, 1, open) * f; say(note, rx + 60 * u, my + 36 * u, 18.5 * u, 450, k.soft, a); c.save(); c.globalAlpha *= a; box(rx + iw - 112 * u, my + 20 * u, 92 * u, 34 * u, 17 * u, s.press > .5 ? k.sage : k.sheet, k.sage, 2 * u); say(s.press > .5 ? 'Done' : 'Jasmine', rx + iw - 66 * u - (s.press > .5 ? 22 : 34) * u, my + 37.5 * u, 17.5 * u, 550, s.press > .5 ? k.on : k.sage); c.restore(); }
    cy += h + lerp(18, 13, f) * u;
  });
  return rowsY;
}

/** where things stand at p, shared by all three screens so they always agree */
export function stage(p) {
  const tidy = ease(.13, .34, p), drag = ease(.17, .32, p), look = ease(.35, .58, p), pick = ease(.62, .68, p), open = ease(.64, .73, p), press = p > .775 ? 1 : 0, done = ease(.775, .83, p), w = 1 - tidy;
  return { tidy, drag, look, pick, open, press, done, rough: [[-9 * w, 5 * w, -34 * w], [7 * w, -3 * w, -12 * w], [lerp(70, 0, drag), lerp(74, 0, drag), lerp(-40, 0, drag)]] };
}

export function drawMonitor(cv, p, night) {
  const c = cv.getContext('2d'), k = colors(night), d = pen(c, cv.width, cv.height, ...sizes.monitor), { box, say, path } = d, s = stage(p);
  box(0, 0, 1240, 701, 0, k.app);
  // canvas: a quiet dot grid
  c.fillStyle = k.faint; c.globalAlpha = .4; for (let x = 222; x < 1020; x += 32) for (let y = 78; y < 700; y += 32) c.fillRect(x, y, 2, 2); c.globalAlpha = 1;
  // the screen being designed, and the same thing on a phone
  const ax = 262, ay = 112, aw = 440, ah = 520, bx = 768, bw = 196, bh = 424;
  say('Planner', ax, ay - 20, 17, 500, k.soft); say('Phone', bx, ay - 20, 17, 500, k.soft, lerp(.6, 1, s.look));
  c.save(); c.shadowColor = `rgba(40,46,40,${lerp(.10, .25, night)})`; c.shadowBlur = 22; c.shadowOffsetY = 6; box(ax, ay, aw, ah, lerp(4, 12, s.look), k.sheet); box(bx, ay, bw, bh, lerp(8, 24, s.look), k.sheet); c.restore();
  const rows = dinner(c, d, k, ax, ay, aw, s);
  c.save(); c.beginPath(); c.roundRect(bx, ay, bw, bh, 24); c.clip(); c.globalAlpha = lerp(.75, 1, s.look); dinner(c, d, k, bx - 2, ay + 26, bw + 4, { ...s, rough: s.rough.map((r) => r.map((v) => v * .5)) }); c.globalAlpha = 1; c.restore();
  // guides appear while a box is being lined up
  const guide = ease(.2, .28, p) * (1 - ease(.34, .40, p)); if (guide > 0) { c.globalAlpha = guide; path([[ax + 34, 84], [ax + 34, 668]], k.petal, 2); path([[ax + aw - 34, 84], [ax + aw - 34, 668]], k.petal, 2); c.globalAlpha = 1; }
  // the box that is selected, with its handles
  const held = ease(.13, .17, p) * (1 - ease(.36, .42, p)); if (held > 0) { const [x, y, w, h] = rows[2]; c.globalAlpha = held; box(x - 3, y - 3, w + 6, h + 6, 4, null, k.sage, 2.6); for (const q of [[x - 3, y - 3], [x + w + 3, y - 3], [x - 3, y + h + 3], [x + w + 3, y + h + 3]]) box(q[0] - 5, q[1] - 5, 10, 10, 2, k.sheet, k.sage, 2.2); c.globalAlpha = 1; }
  // toolbar
  box(0, 0, 1240, 50, 0, k.bar); path([[0, 50], [1240, 50]], k.line, 1.6); say('Friday dinner', 24, 26, 18, 550, k.ink); 
  const tools = [[560, () => path([[553, 17], [553, 33], [557.5, 29], [561, 35.5], [564, 34], [560.6, 27.6], [566.5, 27.2]], k.sage, 2, true)], [604, () => { box(595, 17, 18, 17, 2, null, k.soft, 2); }], [648, () => { c.beginPath(); c.arc(648, 25.5, 8.6, 0, 7); c.strokeStyle = k.soft; c.lineWidth = 2; c.stroke(); }], [692, () => { path([[684, 18], [700, 18]], k.soft, 2); path([[692, 18], [692, 34]], k.soft, 2); }]];
  box(541, 9, 38, 33, 8, k.wash); tools.forEach(([, f]) => f());
  // layers
  box(0, 51, 196, 650, 0, k.bar); path([[196, 51], [196, 701]], k.line, 1.6); say('Layers', 24, 84, 16, 550, k.soft);
  [['Planner', 0], ['Header', 1], ['Progress', 1], ['Tasks', 1], ['Task 1', 2], ['Task 2', 2], ['Task 3', 2], ['Phone', 0]].forEach(([t, n], i) => { const y = 122 + i * 38, sel = (i === 6 ? held : 0) || (i === 5 ? s.pick * (1 - ease(.86, .93, p)) : 0); if (sel > 0) { c.globalAlpha = sel; box(10, y - 17, 176, 34, 7, k.wash); c.globalAlpha = 1; } box(24 + n * 18, y - 6, 12, 12, 2.5, null, sel > .4 ? k.sage : k.faint, 1.8); say(t, 46 + n * 18, y + 1, 16.5, sel > .4 ? 550 : 450, sel > .4 ? k.sage : k.ink); });
  // properties
  box(1026, 51, 214, 650, 0, k.bar); path([[1026, 51], [1026, 701]], k.line, 1.6);
  const row = (y, a, b, on = 1) => { say(a, 1048, y, 16, 450, k.soft); c.globalAlpha = on; box(1136, y - 16, 82, 31, 6, k.app); say(b, 1150, y + 1, 16, 500, k.ink); c.globalAlpha = 1; };
  say('Layout', 1048, 84, 16, 550, k.ink); row(122, 'Gap', p > .31 ? '12' : '18'); row(162, 'Padding', '32'); row(202, 'Corner', String(Math.round(lerp(4, 16, s.look)))); path([[1048, 236], [1218, 236]], k.line, 1.6);
  say('Type', 1048, 268, 16, 550, k.ink); say('Ag', 1048, 311, 38, 600, k.ink, lerp(.25, 1, s.look)); say('Title', 1108, 311, 16, 450, k.soft); path([[1048, 348], [1218, 348]], k.line, 1.6);
  say('Color', 1048, 380, 16, 550, k.ink); [[k.ink, 0], [k.sage, .12], [k.wash, .2], [k.blush, .28]].forEach(([col, w], i) => { const a = ease(w, w + .4, s.look); box(1048 + i * 43, 404, 34, 34, 8, k.wire); c.globalAlpha = a; box(1048 + i * 43, 404, 34, 34, 8, col); c.globalAlpha = 1; });
  // the designer's hand
  const grab = rows[2], tap = rows[1]; let x = 846, y = 590;
  const go = (a, b, X, Y) => { const t = ease(a, b, p); x = lerp(x, X, t); y = lerp(y, Y, t); };
  go(.06, .15, ax + 34 + 70 + 190, grab[1] + 44); if (p > .15 && p < .34) { x = grab[0] + 190; y = grab[1] + 44; } else if (p >= .34) { x = grab[0] + 190; y = grab[1] + 44; }
  go(.36, .46, 1112, 428); go(.54, .63, tap[0] + 236, tap[1] + 40); go(.70, .765, tap[0] + tap[2] - 62, tap[1] + 78); go(.86, .97, ax + aw + 34, 604);
  pointer(c, x, y, k.ink, k.sheet, 1.12);
}

/** the tablet: pencil on glass. Lines are loose at first and steadier later */
export function drawTablet(cv, p, night) {
  const c = cv.getContext('2d'), k = colors(night), d = pen(c, cv.width, cv.height, ...sizes.tablet), r = hand(5), firm = ease(.12, .36, p), A = lerp(3.4, .5, firm), last = ease(.0, .13, p);
  d.box(0, 0, 800, 601, 0, k.paper); c.fillStyle = k.faint; c.globalAlpha = .34; for (let x = 32; x < 800; x += 32) for (let y = 30; y < 600; y += 32) c.fillRect(x, y, 2, 2); c.globalAlpha = 1;
  const stroke = (pts, w = 2.6, color = k.lead, t = 1, twice = true) => { for (let n = twice ? 2 : 1; n--;) { const a = r() * 9, b = r() * 9, over = lerp(7, 1, firm) * (.4 + r()); c.beginPath(); const m = 26, len = []; let L = 0; for (let i = 1; i < pts.length; i++) { const q = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(q); L += q; } const end = (L + over * 2) * t; for (let i = 0; i <= m; i++) { let s = i / m * end - over, j = 0; while (j < len.length - 1 && s > len[j]) s -= len[j++]; const u = s / (len[j] || 1), x = lerp(pts[j][0], pts[j + 1][0], u), y = lerp(pts[j][1], pts[j + 1][1], u), g = i / m * 6; c[i ? 'lineTo' : 'moveTo'](x + Math.sin(g + a) * A * .8 + Math.sin(g * 2.3 + b) * A * .4, y + Math.sin(g * 1.2 + b) * A * .8 + Math.cos(g * 2.6 + a) * A * .4); } c.strokeStyle = color; c.lineWidth = w * (n ? .62 : 1); c.globalAlpha = n ? .5 * (1 - firm * .6) : .9; c.stroke(); } c.globalAlpha = 1; };
  const frame = (x, y, w, h, lw, col, t) => { stroke([[x, y], [x + w, y]], lw, col, t); stroke([[x + w, y], [x + w, y + h]], lw, col, t); stroke([[x + w, y + h], [x, y + h]], lw, col, t); stroke([[x, y + h], [x, y]], lw, col, t); };
  const shadeIn = (x, y, w, h, col, a) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.strokeStyle = col; c.lineWidth = 2.2; c.globalAlpha = a; for (let i = -h; i < w; i += 9) { c.beginPath(); c.moveTo(x + i + Math.sin(i) * 2, y + h); c.lineTo(x + i + h * .8, y + Math.cos(i) * 2); c.stroke(); } c.restore(); };
  // the planner
  frame(74, 62, 356, 470, 3.4); stroke([[104, 112], [262, 112]], 8); stroke([[104, 146], [196, 146]], 3.4); frame(340, 88, 62, 62, 2.6); stroke([[342, 90], [400, 148]], 1.7, k.lead, 1, false); stroke([[400, 90], [342, 148]], 1.7, k.lead, 1, false);
  stroke([[104, 184], [400, 184]], 3); shadeIn(104, 178, 108, 12, k.sage, .75);
  [[104, 214, 296], [104, 300, 296], [104, 386, 296]].forEach(([x, y, w], i) => { const o = (1 - firm) * [-4, 6, 3][i]; if (i === 1) shadeIn(x + o, y, w, 66, k.sage, .34); frame(x + o, y, w, 66, 2.8, i === 1 ? k.sage : k.lead); c.beginPath(); c.arc(x + 32 + o, y + 34, 12, 0, 6.1 + firm * .2); c.strokeStyle = k.lead; c.lineWidth = 2.4; c.stroke(); stroke([[x + 62 + o, y + 34], [x + 62 + o + [150, 118, 136][i], y + 34]], 4.4); }); stroke([[126, 247], [134, 256], [150, 236]], 3.4, k.sage);
  stroke([[196, 496], [308, 496]], 3, k.lead); 
  // one idea leads to the next
  c.globalAlpha = .9; const arrow = [[452, 250], [486, 226], [520, 226], [548, 246]]; c.beginPath(); c.moveTo(...arrow[0]); c.bezierCurveTo(...arrow[1], ...arrow[2], ...arrow[3]); c.strokeStyle = k.sage; c.lineWidth = 3; c.stroke(); stroke([[532, 246], [549, 247], [549, 229]], 3, k.sage, 1, false);
  // the phone, and the last line of it, drawn as you begin to scroll
  frame(574, 112, 160, 322, 3.2); stroke([[594, 150], [664, 150]], 6); [[594, 190], [594, 246], [594, 302]].forEach(([x, y], i) => frame(x, y, 120, 42, 2.4, i === 1 ? k.sage : k.lead)); if (last > 0) stroke([[594, 380], [714, 380]], 5, k.lead, last, false);
  // spacing notes
  stroke([[446, 214], [446, 280]], 2, k.petal, 1, false); stroke([[440, 214], [452, 214]], 2, k.petal, 1, false); stroke([[440, 280], [452, 280]], 2, k.petal, 1, false); stroke([[582, 482], [722, 478]], 3, k.faint); stroke([[582, 506], [676, 504]], 3, k.faint);
  const pick = ease(.14, .2, p) * (1 - ease(.5, .62, p)); if (pick > 0) { c.globalAlpha = pick; d.box(96, 378, 312, 82, 6, null, k.sage, 3); for (const q of [[96, 378], [408, 378], [96, 460], [408, 460]]) d.box(q[0] - 6, q[1] - 6, 12, 12, 2, k.paper, k.sage, 2.6); c.globalAlpha = 1; }
}

/** the laptop: short notes back and forth on the left, the working preview on the right */
export function drawLaptop(cv, p, night) {
  const c = cv.getContext('2d'), k = colors(night), d = pen(c, cv.width, cv.height, ...sizes.laptop), { box, say, path } = d, s = stage(p);
  box(0, 0, 860, 563, 0, k.app); box(0, 0, 344, 563, 0, k.bar); path([[344, 0], [344, 563]], k.line, 2);
  say('Try three versions', 30, 58, 25, 600, k.ink);
  const step = p < .38 ? 0 : p < .6 ? 1 : 2;
  [['Version 1', 'Just the list', 0], ['Version 2', 'Clearer steps', .38], ['Version 3', 'Quieter color', .6]].forEach(([a, b, from], i) => { const y = 104 + i * 108, on = i === step, show = i === 0 ? 1 : ease(from - .05, from + .03, p); c.globalAlpha = lerp(.32, 1, show); box(22, y, 300, 90, 14, on ? k.wash : k.app, on ? k.sage : null, 2.6); say(a, 44, y + 31, 21, 550, on ? k.sage : k.ink); say(b, 44, y + 61, 19, 450, k.soft); if (show > .9 && !on) path([[284, y + 31], [289, y + 36], [299, y + 24]], k.faint, 3); c.globalAlpha = 1; });
  box(22, 462, 300, 72, 14, k.app, k.line, 2); path([[44, 498], [190, 498]], k.faint, 6); box(272, 482, 34, 34, 17, k.sage); path([[289, 507], [289, 492], [283, 498], [289, 492], [295, 498]], k.on, 2.6);
  c.save(); c.shadowColor = `rgba(40,46,40,${lerp(.12, .3, night)})`; c.shadowBlur = 26; c.shadowOffsetY = 8; box(424, 58, 356, 448, lerp(8, 24, s.look), k.sheet); c.restore(); c.save(); c.beginPath(); c.roundRect(424, 58, 356, 448, 24); c.clip(); dinner(c, d, k, 424, 70, 356, { ...s, rough: s.rough.map((r) => r.map((v) => v * .35)) }); c.restore();
  // the notch
  box(384, -20, 92, 36, 9, '#2B2F2D');
}
