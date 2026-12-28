/**
 * The miniature city. The page arrives with a finished picture of it; this takes over in exactly the same position and lets the camera
 * come down to the street as you scroll. Nothing runs while nothing moves.
 *
 *   camera   follows the scroll position, and only that. It never holds the page back
 *   tram     goes, in this order: where scrolling puts it, to the building in keyboard focus, to the pointer, or nowhere
 */
import { city, tram as size } from '../district/numbers.js';

const RAD = Math.PI / 180, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), smooth = (t) => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;

/** turn a stored drawing back into points: across, ground, height, drift */
const unpack = ({ ops, x, g, z, e }) => {
  const n = x.length, X = new Float32Array(n), G = new Float32Array(n), Z = new Float32Array(n), E = new Float32Array(n);
  let a = 0, b = 0, c = 0, d = 0, r = 0, left = e[1] || 0;
  for (let i = 0; i < n; i++) { X[i] = (a += x[i]) / 10; G[i] = (b += g[i]) / 10; Z[i] = (c += z[i]) / 10; while (!left) { r += 2; left = e[r + 1]; } d += e[r]; left--; E[i] = d / 10; }
  return { ops, X, G, Z, E };
};

/** draw one object. o: where it stands, how much of its light is on */
function ink(c, art, paint, names, o) {
  const { ops, X, G, Z, E } = art, { s, h, sx, sy, k, lit, on, mood } = o; // s, h: how much ground and height the camera sees
  const y = (i) => G[i] * s - Z[i] * h + E[i] + dy;
  let i = 0, q = 0, dy = 0, last = null; const undo = [], home = () => c.setTransform(k, 0, 0, k, sx, sy); home();
  while (q < ops.length) {
    const op = ops[q++];
    if (op === -1) { const n = ops[q++]; c.save(); undo.push(1); last = null; c.beginPath(); for (let j = 0; j < n; j++, i++) j ? c.lineTo(X[i], y(i)) : c.moveTo(X[i], y(i)); c.closePath(); c.clip(); continue; }
    if (op === -2) { undo.push(2); dy = on * 1.3; continue; } // the awning gives a little
    if (op === -3) { undo.push(0); continue; }
    if (op === -4) { const u = undo.pop(); if (u === 1) { c.restore(); last = null; } if (u === 2) dy = 0; continue; }
    const p = paint[op], name = names[op], segs = ops[q++]; let a = p[0] ? 1 : 0;
    if (p[0] === 3 && p[3] === 0) a = name === 'tl' ? lit * 0.8 : name === 'lh' ? on * mood.lh : lit + (1 - lit) * on * mood.lw;
    else if (name === 'lr') a = lit * 0.2 + on * mood.lr; else if (name === 'pool') a = lit * 0.34; else if (name === 'spill') a = lit * 0.3 + on * mood.spill; else if (name === 'glide') a = on > 0.01 && on < 0.99 && o.rise ? 0.42 * Math.sin(on * Math.PI) : 0;
    if (a < 0.004) { for (let m = 0; m < segs; m++) i += ops[q++] >> 2; continue; }
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const box = p[0] > 2;
    c.beginPath();
    for (let m = 0; m < segs; m++) {
      const w = ops[q++], n = w >> 2;
      if (box) for (let j = i; j < i + n; j++) { const v = y(j); if (X[j] < x0) x0 = X[j]; if (X[j] > x1) x1 = X[j]; if (v < y0) y0 = v; if (v > y1) y1 = v; }
      c.moveTo(X[i], y(i));
      if (w & 2) c.quadraticCurveTo(X[i + 1], y(i + 1), X[i + 2], y(i + 2)); else for (let j = i + 1; j < i + n; j++) c.lineTo(X[j], y(j));
      if (w & 1) c.closePath(); i += n;
    }
    if (p[0] === 2) {
      if (name === 'glide') { c.save(); c.setLineDash([22, 400]); c.lineDashOffset = 20 - on * 190; c.globalAlpha = a; c.lineWidth = p[3]; c.lineCap = 'round'; c.strokeStyle = p[1]; c.stroke(); c.restore(); last = null; continue; }
      if (last !== op) { c.globalAlpha = p[2]; c.strokeStyle = p[1]; c.lineWidth = p[3]; c.lineCap = c.lineJoin = 'round'; } c.stroke(); last = op;
    } else if (box) {
      const w = x1 - x0, t = y1 - y0; if (w < 0.01 || t < 0.01) continue;
      c.transform(w, 0, 0, t, x0, y0); let f;
      if (p[0] === 3) { f = c.createLinearGradient(0, 0, p[3], 1); p[1].forEach((v, j) => f.addColorStop([0, 0.45, 1][j], v)); }
      else if (p[0] === 4) { f = c.createRadialGradient(0.5, 0.5, 0, 0.5, 0.5, 0.5); f.addColorStop(0, 'rgba(255,217,160,1)'); f.addColorStop(0.45, 'rgba(255,217,160,.45)'); f.addColorStop(1, 'rgba(255,217,160,0)'); }
      else { f = c.createLinearGradient(0.42, 0.1, 0.3, 1); f.addColorStop(0, 'rgba(255,217,160,1)'); f.addColorStop(1, 'rgba(255,217,160,0)'); }
      c.globalAlpha = a; c.fillStyle = f; c.fill(); home(); last = null;
    } else { if (last !== op) { c.globalAlpha = p[2] * (name === 'lr' ? a : 1); c.fillStyle = p[1]; } c.fill(); last = name === 'lr' ? null : op; }
  }
}

const moods = { // what a little attention does to each building
  claris: { lw: 0.34, lh: 0.62, lr: 0.3, spill: 0.12 }, jpmorganchase: { lw: 0.16, lh: 0, lr: 0.52, spill: 0.4 },
  markit: { lw: 0.72, lh: 0, lr: 0.4, spill: 0.22 }, 'orange-county-designathon': { lw: 0.44, lh: 0, lr: 0.3, spill: 0 }, '': { lw: 0, lh: 0, lr: 0, spill: 0 },
};

export async function miniature(root) {
  const stage = root.querySelector('.dx-stage'), links = [...root.querySelectorAll('.dx-b')], calm = matchMedia('(prefers-reduced-motion: reduce)'), doc = document.documentElement;
  const near = matchMedia('(hover: hover) and (pointer: fine)');
  const get = async (u) => { const r = await fetch(u); if (!r.ok) throw 0; return r.json(); };
  // the picture first: the moving scene never competes with it for the connection
  const pic = [...stage.querySelectorAll('.dx-still img')].find((i) => i.offsetWidth); if (pic && !pic.complete) await new Promise((f) => { pic.onload = pic.onerror = f; setTimeout(f, 4000); });
  let d; try { d = await get(root.dataset.city); } catch { return root.classList.add('is-still'); } // the picture stays
  const arts = d.art.map(unpack), cv = stage.querySelector('.dx-cv'), tv = stage.querySelector('.dx-tram'), c = cv.getContext('2d'), tc = tv.getContext('2d');
  // the paving is drawn on a sheet of its own, because it fades out toward the edges
  const under = document.createElement('canvas'), uc = under.getContext('2d');

  let t, scene, W = 0, k = 1, dpr = 1, paint, lit, shown = false, seen = true;
  let deg = null, goal = 0, x = 0, v = 0, aim = 0, drawn = NaN, tramAt = NaN, tramDeg = NaN, raf = 0, before = 0, slow = 0, lost = false;
  const glow = links.map((a) => ({ a, slug: a.dataset.slug, v: 0, to: 0, shown: 0, rise: true }));
  const theme = () => { const n = doc.dataset.theme === 'dark'; paint = d.paint[n ? 1 : 0]; lit = n ? 0.94 : 0; drawn = tramDeg = NaN; };

  // ---------- the camera ----------
  /** the whole descent happens while the scene rises to the menu: no pinning, no extra page */
  let room = 300; const reach = () => (t === city.wide ? clamp(room, 240, 400) : clamp(innerHeight * 0.36, 240, 320));
  const progress = () => (calm.matches ? 1 : clamp(scrollY / reach(), 0, 1));
  const tilt = (q) => mix(t.top, t.street, smooth(q));

  const draw = () => {
    const s = Math.sin(deg * RAD), h = Math.cos(deg * RAD), [l, u] = t.pad, K = k * dpr, w = cv.width, H = cv.height;
    const put = (cx, o) => { const [i, ox, row, g, , slug] = o, e = glow.find((b) => b.slug === slug); ink(cx, arts[i], paint, d.names, { s, h, k: K * t.k, sx: (ox + l) * K, sy: (row + u + g * t.k * s) * K, lit, on: e?.shown ?? 0, rise: e?.rise, mood: moods[slug] }); };
    for (const x of [c, uc]) { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, w, H); }
    for (const o of scene) if (o[4]) put(uc, o);
    uc.setTransform(1, 0, 0, 1, 0, 0); uc.globalAlpha = 1; uc.globalCompositeOperation = 'destination-in';
    { const g = uc.createRadialGradient(0.5, 0.5, 0, 0.5, 0.5, 0.5); g.addColorStop(0, '#000'); g.addColorStop(0.55, 'rgba(0,0,0,.86)'); g.addColorStop(0.82, 'rgba(0,0,0,.34)'); g.addColorStop(1, 'transparent'); uc.setTransform(w, 0, 0, H * 1.04, 0, 0); uc.fillStyle = g; uc.fillRect(0, 0, 1, 1); }
    uc.globalCompositeOperation = 'source-over'; c.drawImage(under, 0, 0);
    for (const o of scene) if (!o[4]) put(c, o);
    drawn = deg;
  };
  const drawTram = () => {
    const s = Math.sin(deg * RAD), h = Math.cos(deg * RAD), K = k * dpr * t.k;
    tc.setTransform(1, 0, 0, 1, 0, 0); tc.globalAlpha = 1; tc.clearRect(0, 0, tv.width, tv.height);
    ink(tc, arts[d.tram], paint, d.names, { s, h, k: K, sx: tv.width / 2, sy: tv.height * 0.8, lit, on: 0, mood: moods[''] }); tramDeg = deg;
  };
  const moveTram = () => { tv.style.transform = `translate3d(${(x * k).toFixed(2)}px,0,0)`; tramAt = x; };

  // ---------- the tram ----------
  const stop = (a) => +a.dataset[t === city.wide ? 'x' : 'x2'], ends = () => [size.w * t.k * 0.5 + 8, t.w - size.w * t.k * 0.5 - 8];
  const route = (q) => mix(t.from, t.to, smooth(clamp((q - 0.04) / 0.96, 0, 1)));
  let scrolled = -1e9, pointer = null, held = null, focus = null, exploring = false;
  const steer = (now) => {
    if (calm.matches) { aim = t.to; return; }
    if (now - scrolled < 160) { aim = route(goal); exploring = false; return; }
    if (focus) { aim = stop(focus); exploring = true; return; }
    if (pointer !== null) { aim = clamp(held ? stop(held) : pointer, ...ends()); exploring = true; return; }
    if (exploring) { const q = links.map(stop).reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a)); aim = q; } // the nearest stop
  };

  const frame = (now) => {
    raf = 0; if (!seen || document.hidden || lost) { before = 0; return; }
    const dt = Math.min(0.05, before ? (now - before) / 1000 : 0.016); before = now;
    // the camera
    goal = progress(); const want = tilt(goal);
    deg = calm.matches || deg === null ? want : want + (deg - want) * Math.exp(-dt / 0.045); if (Math.abs(deg - want) < 0.03) deg = want;
    // the tram pulls away gently and arrives without overshooting, whichever way it is sent
    steer(now);
    if (calm.matches) { x = aim; v = 0; } else {
      const w = now - scrolled < 160 ? 9 : 5.2, far = aim - x, ax = w * w * far - 2 * w * v; v += clamp(ax, -2600, 2600) * dt; v = clamp(v, -760, 760); x += v * dt; if ((aim - x) * far < 0) { x = aim; v = 0; } if (Math.abs(aim - x) < 0.15 && Math.abs(v) < 3) { x = aim; v = 0; }
    }
    // the lights
    let lights = false; for (const g of glow) { if (g.v !== g.to) { g.rise = g.to > g.v; g.v = clamp(g.v + Math.sign(g.to - g.v) * (calm.matches ? 1 : dt / (g.to ? 0.62 : 0.34)), 0, 1); g.shown = smooth(g.v); lights = true; } }
    const from = performance.now();
    if (deg !== drawn || lights) draw(); if (deg !== tramDeg) drawTram(); if (x !== tramAt) moveTram();
    // a slower machine gets fewer pixels while things move, and all of them back when they stop
    if (deg !== want) { slow = slow * 0.8 + (performance.now() - from) * 0.2; if (slow > 13 && dpr > 1) { fit(Math.max(1, dpr * 0.75)); } }
    if (!shown) { shown = true; root.classList.add('is-live'); }
    if (deg !== want || x !== aim || v || glow.some((g) => g.v !== g.to) || now - scrolled < 200) raf = requestAnimationFrame(frame);
    else { before = 0; if (dpr < full()) { fit(full()); draw(); drawTram(); } }
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(frame); };

  const full = () => Math.min(2, devicePixelRatio || 1);
  const fit = (r) => {
    dpr = r; const [l, u, rt, b] = t.pad, w = Math.round((t.w + l + rt) * k * dpr), h = Math.round((t.h + u + b) * k * dpr);
    for (const e of [cv, under]) { e.width = w; e.height = h; }
    const tw = (size.w + 24) * t.k * k, th = 62 * t.k * k; tv.width = Math.round(tw * dpr); tv.height = Math.round(th * dpr);
    tv.style.cssText = `width:${tw}px;height:${th}px;left:${-tw / 2}px;top:${t.line * k - th * 0.8}px`; drawn = tramDeg = tramAt = NaN;
  };
  const measure = () => {
    const now = stage.clientWidth; if (!now) return; const next = now < 600 ? city.tall : city.wide;
    if (now === W && next === t) return; const swap = next !== t; W = now; t = next; room = stage.getBoundingClientRect().top + scrollY - (document.querySelector('.nav')?.offsetHeight ?? 84) - 4; scene = d.scenes[t === city.wide ? 'wide' : 'tall']; k = W / t.w; fit(full());
    if (swap) { deg = null; goal = progress(); x = aim = calm.matches ? t.to : route(goal); v = 0; }
    before = 0; if (raf) cancelAnimationFrame(raf); raf = 0; frame(performance.now()); // in the same moment, so a resize never shows an empty scene
  };

  theme(); measure(); new ResizeObserver(measure).observe(stage);
  addEventListener('scroll', () => { if (!seen) return; scrolled = performance.now(); pointer = null; held = null; go(); }, { passive: true });
  addEventListener('themechange', () => { theme(); if (seen && !lost) { draw(); drawTram(); } else go(); });
  calm.addEventListener('change', go); document.addEventListener('visibilitychange', () => { if (!document.hidden) go(); });
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) go(); }, { rootMargin: '80px 0px' }).observe(stage);
  cv.addEventListener('contextlost', () => { lost = true; root.classList.remove('is-live'); shown = false; });
  cv.addEventListener('contextrestored', () => { lost = false; drawn = tramDeg = NaN; go(); });

  // ---------- pointing ----------
  let px = null; // a pointer that sits still while the page moves under it has not asked for anything
  stage.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch' || !near.matches) return;
    if (px === null || Math.abs(e.clientX - px) + Math.abs(e.movementY || 0) < 1) { px = e.clientX; if (pointer === null) return; } px = e.clientX;
    if (performance.now() - scrolled < 160) return;
    const r = stage.getBoundingClientRect(); pointer = (e.clientX - r.left) / k; held = e.target.closest?.('.dx-b') ?? null; go();
  });
  stage.addEventListener('pointerleave', () => { px = null; pointer = null; held = null; go(); });
  const light = (a, on) => { glow.find((g) => g.a === a).to = on ? 1 : 0; go(); };
  links.forEach((a) => {
    a.addEventListener('lights', (e) => light(a, e.detail));
    a.addEventListener('focus', () => { if (a.matches(':focus-visible')) { focus = a; scrolled = -1e9; go(); } });
    a.addEventListener('blur', () => { focus = null; go(); });
  });
}
