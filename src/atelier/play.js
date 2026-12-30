/**
 * Brings the desk to life on the home page. The still picture is always there first; this swaps in the live scene when it is ready.
 * Nothing is drawn while nothing moves, or while the desk is off screen. Less motion, no WebGL or a slow device all simply keep the picture.
 */
import { travel } from './settings.js';

const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover: hover) and (pointer: fine)');
const clamp = (x, a, b) => Math.min(b, Math.max(a, x)), night = () => (root.dataset.theme === 'dark' ? 1 : 0), layoutNow = () => (innerWidth < 768 ? 'small' : innerWidth < 1100 ? 'mid' : 'wide');

export async function desk(hero, foot) {
  const canvas = document.createElement('canvas'); canvas.className = 'at-canvas'; canvas.setAttribute('aria-hidden', 'true');
  const { atelier, press } = await import('./scene.js');
  try { await Promise.all([document.fonts.load('600 20px "Instrument Sans Variable"'), document.fonts.load('450 20px "Instrument Sans Variable"')]); } catch { /* the screens fall back to another typeface */ }
  let gl; try { gl = press(canvas); } catch { return; }
  const phone = !fine.matches && Math.min(screen.width, screen.height) < 700, taps = phone ? 9 : 16;
  let sharp = Math.min(devicePixelRatio || 1, 2), home = null, end = null, layout = '', on = null, W = 0, H = 0, reach = 400, top = 0, off = false;
  const seen = { hero: false, foot: false }, dpr = () => sharp;

  /* ---------- what is moving ---------- */
  const lamp = { from: night(), to: night(), t: 1 }, eye = { x: 0, y: 0, tx: 0, ty: 0 }, ear = { t: 1, side: 1, near: false }, sip = { t: 1, near: false }, mouse = { x: -999, y: -999, in: false };
  let goal = 0, raf = 0, last = 0, slow = 0, quick = 0;
  const wake = () => { if (!raf && !off && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); } };

  const measure = () => {
    const b = hero.getBoundingClientRect(), nav = document.querySelector('.nav')?.offsetHeight ?? 76, small = layout === 'small'; W = b.width; H = b.height; top = b.top + scrollY;
    // the story ends while the monitor is still fully in view under the menu
    reach = clamp(top - nav + H * (small ? .05 : .07), small ? travel.smallMin : travel.min, small ? travel.smallMax : travel.max);
  };
  const p = () => clamp(scrollY / reach, 0, 1);

  /** moves the one canvas to whichever scene is on screen */
  const show = (host, scene) => {
    if (on === host) return; on?.classList.remove('is-live'); host.append(canvas); on = host; const b = host.getBoundingClientRect();
    gl.setPixelRatio(dpr()); gl.setSize(b.width, b.height, false); scene.size(b.width, b.height, dpr()); scene.setLight(lamp.to); lamp.t = 1; lamp.from = lamp.to;
    if (scene === home) { goal = home.now.p = p(); } scene.redraw(); scene.render(gl); host.classList.add('is-live');
  };
  const build = async () => {
    const l = layoutNow(); if (l !== layout) {
      if (on === hero) { hero.classList.remove('is-live'); on = null; } home?.dispose(); home = null; layout = l;
      const made = await atelier({ layout: l, night: lamp.to, taps, crisp: phone ? .8 : 1 }); if (off || layout !== l) return made.dispose(); await made.ready(gl).catch(() => {}); if (off || layout !== l) return made.dispose(); home = made;
    }
    if (!home) return; measure(); if (seen.hero) { on = null; hero.classList.remove('is-live'); show(hero, home); }
  };

  function stems(dt, push) {
    let moving = false; const list = home.live.flowers.userData.stems;
    for (const s of list) {
      let fx = push * .9 / s.stiff, fz = 0;
      if (mouse.in) { const [x, y] = home.spot(s.node, s.head.x, s.head.y, s.head.z), dx = x - mouse.x, dy = y - mouse.y, d = Math.hypot(dx, dy), k = clamp(1 - d / 92, 0, 1); if (k > 0) { fx += (dx >= 0 ? 1 : -1) * k * 1.25 / s.stiff; fz += (dy >= 0 ? .5 : -.5) * k / s.stiff; } }
      const n = Math.max(1, Math.ceil(dt / 9)), h = dt / n / 1000; for (let i = 0; i < n; i++) { s.vx += ((fx - s.x) * 95 * s.stiff - s.vx * 9.5) * h; s.vz += ((fz - s.z) * 95 * s.stiff - s.vz * 9.5) * h; s.x += s.vx * h; s.z += s.vz * h; }
      if (Math.abs(s.x - fx) + Math.abs(s.z - fz) + (Math.abs(s.vx) + Math.abs(s.vz)) * .2 > .006) moving = true; else { s.x = fx; s.z = fz; s.vx = s.vz = 0; } s.kit.bend.x = s.x; s.kit.bend.y = s.z;
    }
    if (moving) home.touch(); return moving;
  }
  const ears = (scene, dt) => { if (ear.t >= 1) return false; ear.t = Math.min(1, ear.t + dt / 640); const e = scene.live.bunny.userData.ears, t = ear.t, a = Math.sin(Math.min(1, t * 1.25) * Math.PI) * .34 * (1 - t * .25) - Math.sin(clamp((t - .72) / .28, 0, 1) * Math.PI) * .035; e[ear.side].rotation.z = (ear.side ? 1 : -1) * a; e[ear.side].rotation.x = -a * .25; scene.touch(); return ear.t < 1; };
  const cup = (dt) => { if (sip.t >= 1) return false; sip.t = Math.min(1, sip.t + dt / 500); const d = home.live.tea.userData, a = Math.sin(sip.t * Math.PI) * (1 - sip.t * .4); d.straw.rotation.z = -a * .06; d.straw.rotation.x = a * .025; d.ice.position.y = -a * .16; d.ice.rotation.y = a * .10; home.touch(); return sip.t < 1; };

  function tick(now) {
    raf = 0; const dt = last ? Math.min(60, now - last) : 16; const gap = last ? now - last : 0; last = now; const scene = on === hero ? home : on === foot ? end : null; if (!scene) return;
    let more = false;
    if (lamp.t < 1) { lamp.t = Math.min(1, lamp.t + dt / 560); const t = lamp.t; scene.setLight(lamp.from + (lamp.to - lamp.from) * t * t * (3 - 2 * t)); more = true; }
    if (on === hero) {
      const n = home.now, was = n.p, d = goal - n.p; n.p = Math.abs(d) < .0006 ? goal : n.p + d * (1 - Math.exp(-dt / 48)); if (n.p !== goal) more = true;
      const k = 1 - Math.exp(-dt / 130); for (const a of ['x', 'y']) { const q = eye['t' + a] - eye[a]; eye[a] = Math.abs(q) < .002 ? eye['t' + a] : eye[a] + q * k; if (eye[a] !== eye['t' + a]) more = true; } n.sx = eye.x; n.sy = eye.y;
      if (stems(dt, clamp((n.p - was) * -14, -.8, .8))) more = true; if (cup(dt)) more = true;
    }
    if (ears(scene, dt)) more = true;
    scene.render(gl);
    // a device that cannot keep up gets a slightly softer picture, never a jerky one
    if (gap) { if (gap > 34) slow++; else quick++; if (slow + quick > 40) { if (slow > 24 && sharp > 1) { sharp = Math.max(1, sharp - .5); const b = on.getBoundingClientRect(); gl.setPixelRatio(sharp); gl.setSize(b.width, b.height, false); scene.size(b.width, b.height, sharp); } slow = quick = 0; } }
    if (more) raf = requestAnimationFrame(tick); else last = 0;
  }

  /* ---------- listening ---------- */
  addEventListener('scroll', () => { if (!seen.hero || on !== hero) return; const g = p(); if (g !== goal) { goal = g; wake(); } }, { passive: true });
  const near = (scene, o, x, y, r, y0) => { const [a, b] = scene.spot(o, 0, y0, 0); return Math.hypot(a - x, b - y) < r; };
  const point = (e, host) => {
    if (e.pointerType !== 'mouse' || !fine.matches || on !== host || ear.busy) return; const b = host.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, k = b.width / 980, scene = host === hero ? home : end;
    const hop = near(scene, scene.live.bunny, x, y, (host === hero ? 38 : 62) * Math.max(.8, host === hero ? k : 1), 8); if (hop && !ear.near && ear.t >= 1) { ear.side = 1 - ear.side; ear.t = 0; wake(); } if (hop !== ear.near && (hop || !near(scene, scene.live.bunny, x, y, 70, 8))) ear.near = hop;
    if (host !== hero) return; mouse.x = x; mouse.y = y; mouse.in = true; eye.tx = -(x / b.width - .5) * 3; eye.ty = (y / b.height - .5) * 1.6;
    const by = near(home, home.live.tea, x, y, 46 * k, 9); if (by && !sip.near && sip.t >= 1) { sip.t = 0; } sip.near = by; wake();
  };
  const leave = () => { mouse.in = false; ear.near = sip.near = false; eye.tx = eye.ty = 0; wake(); };
  hero.addEventListener('pointermove', (e) => point(e, hero), { passive: true }); hero.addEventListener('pointerleave', leave); addEventListener('blur', leave); foot?.addEventListener('pointermove', (e) => point(e, foot), { passive: true }); foot?.addEventListener('pointerleave', () => { ear.near = false; });
  addEventListener('themechange', () => { const to = night(); if (to === lamp.to) return; const scene = on === hero ? home : end; lamp.from = scene?.dusk ?? 1 - to; lamp.to = to; lamp.t = 0; (on === hero ? end : home)?.setLight(to); if (on) wake(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { cancelAnimationFrame(raf); raf = 0; } else { goal = p(); wake(); } });
  let wait = 0, lastW = innerWidth; addEventListener('resize', () => { if (innerWidth === lastW) { measure(); return; } lastW = innerWidth; clearTimeout(wait); wait = setTimeout(async () => { if (off) return; await build(); if (seen.foot && !seen.hero && end) { on = null; foot.classList.remove('is-live'); show(foot, end); } }, 120); });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); stop(); });
  const stop = () => { off = true; cancelAnimationFrame(raf); raf = 0; hero.classList.remove('is-live'); foot?.classList.remove('is-live'); canvas.remove(); on = null; };
  calm.addEventListener('change', () => { if (calm.matches) stop(); });

  let making = false;
  const choose = () => {
    if (off) return; if (seen.hero) { if (layoutNow() !== layout) build(); else if (home) { show(hero, home); goal = p(); wake(); } }
    else if (seen.foot) { if (end) show(foot, end); else if (!making) { making = true; atelier({ kind: 'footer', night: lamp.to, taps }).then(async (s) => { await s.ready(gl).catch(() => {}); end = s; choose(); }); } }
  };
  let greeted = false;
  new IntersectionObserver(([e]) => { seen.hero = e.isIntersecting; choose(); }, { rootMargin: '80px 0px' }).observe(hero);
  if (foot) new IntersectionObserver(([e]) => { seen.foot = e.isIntersecting; choose(); }, { rootMargin: '260px 0px' }).observe(foot);
  // the one small movement at the end of the page: an ear settles
  if (foot) new IntersectionObserver(([e], o) => { if (!e.isIntersecting || on !== foot || greeted) return; greeted = true; o.disconnect(); setTimeout(() => { if (on === foot) { ear.side = 1; ear.t = 0; wake(); } }, 380); }, { threshold: .7 }).observe(foot);
}

/** starts once the page itself is done, so the words and the projects never wait for it */
export function begin(hero, foot) {
  if (!hero || calm.matches || navigator.connection?.saveData || !window.WebGL2RenderingContext) return;
  const go = () => (window.requestIdleCallback ? requestIdleCallback(() => desk(hero, foot).catch(() => {}), { timeout: 1200 }) : setTimeout(() => desk(hero, foot).catch(() => {}), 200));
  document.readyState === 'complete' ? go() : addEventListener('load', go, { once: true });
}
