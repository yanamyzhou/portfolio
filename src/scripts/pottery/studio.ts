/** Runs the pottery studio: which step you are on, what your hand does at each one, undo, and the picture at the end. */
import { Raycaster, Vector2, Vector3 } from 'three';
import { Clay, H_MAX, H_MIN, type Shape } from './clay';
import { GlazeCoat, type Coat } from './glaze';
import { GLAZES, type Glaze } from './glazes-list';
import { Stage, type View } from './scene';

type Step = 'idle' | 'sculpt' | 'glaze' | 'fire' | 'reveal';
type Mode = 'dip' | 'paint';
const HINTS = {
  sculpt: 'Drag the clay to shape your vase.',
  tall: 'Pull the rim to change the height.',
  still: 'Wheel stopped. Press in uneven shapes.',
  dip: 'Pick a glaze to dip your vase.',
  paint: 'Brush it on. Use the Turn arrows to paint every side.',
};
const ease = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

class History<T> {
  past: T[] = []; next: T[] = [];
  constructor(private take: () => T, private give: (x: T) => void) {}
  mark() { this.past.push(this.take()); if (this.past.length > 24) this.past.shift(); this.next = []; }
  drop() { this.past.pop(); }
  undo() { const x = this.past.pop(); if (x) { this.next.push(this.take()); this.give(x); } }
  redo() { const x = this.next.pop(); if (x) { this.past.push(this.take()); this.give(x); } }
  clear() { this.past = []; this.next = []; }
}

export function pottery(root: HTMLElement) {
  const $ = <T extends HTMLElement = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const all = <T extends HTMLElement = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  const cv = $<HTMLCanvasElement>('.pot__cv'), view = $('.pot__view'), room = $('.pot__room'), dark = $('.pot__dark'), hintEl = $('.pot__hint'), cur = $('.pot__cur'), sliders = $('.pot__sliders');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, narrow = matchMedia('(max-width: 860px)');
  const clay = new Clay(), coat = new GlazeCoat();
  let stage: Stage;
  let dpr = Math.min(devicePixelRatio || 1, 2);
  try { stage = new Stage(cv, clay, coat, dpr); } catch { root.classList.add('is-off'); $('.pot__none').hidden = false; return; }
  stage.night(document.documentElement.dataset.theme === 'dark');
  addEventListener('themechange', (e) => { stage.night((e as CustomEvent).detail === 'dark'); stage.render(); });

  let step: Step = 'idle', mode: Mode = 'dip', glaze: Glaze | null = null, finish = 0.5;
  let speed = calm ? 0.15 : 0.4, vel = calm ? 0 : 0.5, turn = 0, brush = 0.1, touched = false, busy = false;
  const want = { finish, fired: 0, wet: 1, hover: 0, shift: 0 };

  const shapes = new History<Shape>(() => clay.save(), (s) => { clay.load(s); sync(); });
  const coats = new History<{ c: Coat; f: number }>(() => { coat.finish(); return { c: coat.save(), f: finish }; }, (s) => { coat.load(s.c); setFinish(s.f); });

  /* ---------- camera ---------- */
  const framing = (): View => {
    const H = clay.h, W = clay.widest() * 2, low = ease((1.35 - H) / 0.6); // look down a little into bowls
    if (step === 'idle') return { span: narrow.matches ? 2.45 : 2.6, wide: 2.85, look: 0.3, tilt: 0.24 };
    if (step === 'sculpt') return { span: 3.5, wide: 2.9, look: narrow.matches ? 0.86 : 0.68, tilt: 0.22 };
    if (step === 'glaze') return { span: Math.max(2.5, H + 1.45), wide: Math.max(2.8, W + 0.5), look: H / 2 - (narrow.matches ? 0.08 : 0.2), tilt: 0.2 };
    return { span: H + 2, wide: Math.max(2.3, W + 0.6), look: H / 2 - 0.42, tilt: 0.13 + 0.19 * low };
  };
  const goShift = () => { want.shift = narrow.matches || (step !== 'idle' && step !== 'reveal') ? 0 : 0.175; };
  goShift(); stage.view = framing(); stage.shift = want.shift;
  narrow.addEventListener('change', goShift);

  /* ---------- small helpers ---------- */
  let hintTimer = 0;
  const hint = (t: string, forMs = 0) => { clearTimeout(hintTimer); hintEl.textContent = t; hintEl.classList.toggle('on', !!t); if (forMs) hintTimer = window.setTimeout(() => hintEl.classList.remove('on'), forMs); };
  const hideHint = () => { clearTimeout(hintTimer); hintEl.classList.remove('on'); };
  function sync() {
    const h = step === 'glaze' ? coats : shapes;
    all<HTMLButtonElement>('[data-do="undo"]').forEach((b) => (b.disabled = !h.past.length));
    all<HTMLButtonElement>('[data-do="redo"]').forEach((b) => (b.disabled = !h.next.length));
    if (!sliders.hidden) {
      all<HTMLInputElement>('[data-part]').forEach((i) => { if (i !== document.activeElement || !sliding) i.value = String(clay.mean(+i.dataset.part!)); });
      $<HTMLInputElement>('[data-in="tall"]').value = String(clay.h);
    }
  }
  const press = (sel: string, on: (b: HTMLElement) => boolean) => all(sel).forEach((b) => b.setAttribute('aria-pressed', String(on(b))));
  function setFinish(f: number) { finish = want.finish = f; press('[data-finish]', (b) => +b.dataset.finish! === f); }
  function setMode(m: Mode) {
    mode = m; press('[data-mode]', (b) => b.dataset.mode === m);
    $('[data-brush]').hidden = m === 'dip';
    if (m !== 'dip' && !glaze) pick(GLAZES[2]);
    hint(HINTS[m]);
  }
  function pick(g: Glaze) { glaze = g; press('[data-glaze]', (b) => b.dataset.glaze === g.id); $('.pot__name').textContent = g.name; }
  function pour() { if (!glaze) return; coats.mark(); coat.start(glaze); if (calm) coat.finish(); hideHint(); sync(); }

  /* ---------- steps ---------- */
  function go(s: Step) {
    step = s; root.dataset.stage = s; goShift();
    all('.pot__steps li').forEach((l) => (l.dataset.step === s ? l.setAttribute('aria-current', 'step') : l.removeAttribute('aria-current')));
    cv.setAttribute('aria-label', { idle: 'Clay on a pottery wheel', sculpt: 'Your clay on the wheel. Use the sliders button to shape it with a keyboard.', glaze: 'Your vase, ready to glaze', fire: 'Your vase in the kiln', reveal: 'Your finished vase on a stone pedestal' }[s]);
    want.wet = s === 'idle' || s === 'sculpt' ? 1 : 0; want.hover = 0; cur.classList.remove('on');
    if (s !== 'idle') $('[data-say]').textContent = { sculpt: 'Step 1 of 4, sculpt.', glaze: 'Step 2 of 4, glaze.', fire: 'Step 3 of 4. Your vase is in the kiln.', reveal: 'Step 4 of 4. Your vase is finished.' }[s];
    if (s === 'sculpt') hint(HINTS.sculpt); else if (s === 'glaze') hint(HINTS[mode]); else hideHint();
    sync();
  }
  // the next step's controls fade in, and nothing can hold focus until they are visible, so try until it sticks
  const focus = (sel: string, tries = 16) => { const el = $(sel); setTimeout(() => { el.focus({ preventScroll: true }); if (document.activeElement !== el && tries) focus(sel, tries - 1); }, tries === 16 ? 420 : 80); };
  const inView = () => setTimeout(() => {
    const r = root.getBoundingClientRect(), nav = document.querySelector('[data-nav]')?.getBoundingClientRect().height ?? 80;
    scrollTo({ top: scrollY + r.top - nav + 6, behavior: calm ? 'auto' : 'smooth' });
  }, 60);

  async function swap(f: () => void) { // a quick dip to clear while the set changes
    if (!calm) { cv.style.transition = 'opacity .25s'; cv.style.opacity = '0'; await new Promise((r) => setTimeout(r, 260)); }
    f(); stage.view = framing(); goShift(); stage.shift = want.shift;
    cv.style.opacity = ''; setTimeout(() => (cv.style.transition = ''), 300);
  }

  let fire = -1;
  function kiln() {
    coat.finish(); room.style.minHeight = `${room.offsetHeight}px`; go('fire'); inView();
    if (calm) { want.fired = stage.u.uFired.value = 1; stage.gallery(true, clay.mean(0)); room.style.minHeight = ''; go('reveal'); stage.view = framing(); stage.shift = want.shift; focus('[data-do="save"]'); return; }
    root.tabIndex = -1; root.style.outline = 'none'; root.focus({ preventScroll: true }); // the button that was pressed is gone, so keep the place
    fire = 0;
  }
  function firing(dt: number) {
    const was = fire; fire += dt / 2.3;
    const f = Math.min(1, fire), dim = ease(f / 0.2) * (1 - ease((f - 0.7) / 0.3)), heat = ease((f - 0.1) / 0.3) * (1 - ease((f - 0.56) / 0.32));
    stage.mood(dim, heat); dark.style.opacity = String(dim); dark.style.setProperty('--heat', String(heat));
    want.fired = stage.u.uFired.value = ease((f - 0.3) / 0.3);
    if (was < 0.42 && fire >= 0.42) stage.gallery(true, clay.mean(0));
    if (was < 0.72 && fire >= 0.72) { room.style.minHeight = ''; go('reveal'); focus('[data-do="save"]'); }
    if (fire >= 1) { fire = -1; stage.mood(0, 0); dark.style.opacity = '0'; }
  }

  const acts: Record<string, () => void> = {
    start: () => { go('sculpt'); inView(); focus('.pot__bar[data-for="sculpt"] [data-do="sliders"]'); },
    undo: () => { (step === 'glaze' ? coats : shapes).undo(); sync(); },
    redo: () => { (step === 'glaze' ? coats : shapes).redo(); sync(); },
    reset: () => { shapes.mark(); clay.reset(); sync(); },
    wash: () => { if (coat.bare) return; coats.mark(); coat.clear(); sync(); },
    sliders: () => { sliders.hidden = !sliders.hidden; const b = $('[data-do="sliders"]'); b.setAttribute('aria-expanded', String(!sliders.hidden)); b.textContent = sliders.hidden ? 'Use sliders' : 'Hide sliders'; sync(); },
    sculpt: () => { coat.finish(); go('sculpt'); focus('.pot__bar[data-for="sculpt"] [data-do="glaze"]'); },
    glaze: () => {
      sliders.hidden = true; $('[data-do="sliders"]').setAttribute('aria-expanded', 'false'); $('[data-do="sliders"]').textContent = 'Use sliders';
      if (step === 'reveal') { busy = true; swap(() => { stage.gallery(false); want.fired = stage.u.uFired.value = 0; go('glaze'); busy = false; }); } else go('glaze');
      focus('[data-glaze]');
    },
    fire: kiln,
    again: () => { busy = true; swap(() => { clay.reset(); coat.clear(); shapes.clear(); coats.clear(); glaze = null; touched = false; press('[data-glaze]', () => false); $('.pot__name').textContent = 'Pick a glaze'; $<HTMLInputElement>('[data-in="name"]').value = ''; setFinish(0.5); setMode('dip'); stage.gallery(false); want.fired = stage.u.uFired.value = 0; go('sculpt'); busy = false; }); inView(); },
    save: () => {
      const name = $<HTMLInputElement>('[data-in="name"]').value.trim(), H = clay.h, W = clay.widest() * 2;
      const wide = Math.max(2.6, W + 0.9), span = Math.max(3.3, (H + 1.5) / 0.79, wide * 1.25); // the pedestal always stands on the same line
      const shot = stage.photo(name, { span, wide, look: span * 0.29 - 1.1, tilt: 0.12 + 0.19 * ease((1.35 - H) / 0.6) });
      shot.toBlob((b) => {
        if (!b) return;
        const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `${name.replace(/[^\p{L}\p{N} _-]/gu, '').trim() || 'My vase'}.png`;
        document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
      }, 'image/png');
    },
  };
  root.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('button'); if (!b || busy || (step === 'fire')) return;
    const d = b.dataset;
    if (d.do) acts[d.do]?.();
    else if (d.glaze) { pick(GLAZES.find((g) => g.id === d.glaze)!); if (mode === 'dip') pour(); }
    else if (d.finish) { if (+d.finish !== finish) { coats.mark(); setFinish(+d.finish); sync(); } }
    else if (d.mode) setMode(d.mode as Mode);
    else if (b.classList.contains('pot__fold')) b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'));
  });

  /* ---------- sliders ---------- */
  let sliding = false;
  root.addEventListener('input', (e) => {
    const i = e.target as HTMLInputElement, v = +i.value;
    if (i.dataset.part || i.dataset.in === 'tall') {
      if (!sliding) { sliding = true; shapes.mark(); }
      if (i.dataset.part) clay.widen(+i.dataset.part, v); else { clay.lift(v); clay.build(); }
      hideHint(); touched = true; sync();
    }
    if (i.dataset.in === 'speed') { speed = v; if (!v && step === 'sculpt') hint(HINTS.still, 4200); }
    if (i.dataset.in === 'brush') brush = v;
  });
  root.addEventListener('change', () => { sliding = false; sync(); });

  /* ---------- hands ---------- */
  const ray = new Raycaster(), ndc = new Vector2();
  type Spot = { x: number; y: number; hit: ReturnType<Clay['hit']>; near: boolean; t: number };
  let last = { x: 0, y: 0 };
  function spot(cx: number, cy: number): Spot {
    const r = cv.getBoundingClientRect();
    ndc.set(((cx - r.left) / r.width) * 2 - 1, 1 - ((cy - r.top) / r.height) * 2);
    ray.setFromCamera(ndc, stage.camera);
    const { origin: o, direction: d } = ray.ray, k = -o.z / d.z, x = o.x + d.x * k, y = o.y + d.y * k;
    stage.pot.updateMatrixWorld();
    const lo = stage.pot.worldToLocal(o.clone()), ld = stage.pot.worldToLocal(o.clone().add(d)).sub(lo).normalize();
    const hit = clay.hit(lo, ld), t = hit ? hit.t : y / clay.h;
    const near = !!hit || (t > -0.05 && t < 1.16 && Math.abs(x) < clay.mean(Math.min(1, Math.max(0, t))) + 0.16);
    return { x, y, hit, near, t: Math.min(1, Math.max(0, t)) };
  }
  type Grab = { x: number; y: number; t: number; r: number; h: number; side: number; rim: boolean; px: number; py: number };
  let grab: Grab | null = null, spinning: { x: number; id: number } | null = null, painting: { u: number; v: number } | null = null;

  /* ---------- turning: tap an arrow for a step, hold it to keep going; the arrow keys do the same, even mid-stroke ---------- */
  let queued = 0, holding = 0, holdTimer = 0;
  const release = () => { clearTimeout(holdTimer); holding = 0; };
  all<HTMLButtonElement>('[data-turn]').forEach((b) => {
    const dir = +b.dataset.turn!;
    b.addEventListener('pointerdown', (e) => { if (e.button) return; queued += dir * 0.5; vel = 0; hideHint(); release(); holdTimer = window.setTimeout(() => (holding = dir), 280); });
    ['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach((t) => b.addEventListener(t, release));
    b.addEventListener('click', (e) => { if (!e.detail) { queued += dir * 0.5; vel = 0; } }); // keyboard
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });
  addEventListener('keydown', (e) => {
    if (step !== 'glaze' || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    const at = document.activeElement;
    if (!painting && !(at && root.contains(at) && !at.matches('input'))) return;
    e.preventDefault(); queued += e.key === 'ArrowLeft' ? -0.2 : 0.2; vel = 0;
  });
  const works = () => step === 'sculpt' || (step === 'glaze' && mode !== 'dip');

  // a finger on the clay shapes it; a finger anywhere else still scrolls the page
  cv.addEventListener('touchstart', (e) => { if (e.touches.length === 1 && works() && spot(e.touches[0].clientX, e.touches[0].clientY).near) e.preventDefault(); }, { passive: false });
  cv.addEventListener('contextmenu', (e) => { if (works()) e.preventDefault(); });

  cv.addEventListener('pointerdown', (e) => {
    if (e.button || !e.isPrimary || busy || fire >= 0) return;
    const s = spot(e.clientX, e.clientY); last = { x: e.clientX, y: e.clientY };
    if (step === 'sculpt' && s.near) {
      shapes.mark();
      const side = s.x < 0 ? -1 : 1, rim = s.t > 0.88;
      grab = { x: s.x, y: s.y, t: rim ? 1 : s.t, r: speed ? clay.mean(s.t) : clay.at((side > 0 ? 0 : Math.PI) + turn, s.t), h: clay.h, side, rim, px: s.x, py: s.y };
      cur.classList.add('down'); hideHint();
    } else if (step === 'glaze' && mode === 'paint' && s.hit && glaze) { coats.mark(); painting = { u: s.hit.angle, v: s.hit.t }; stroke(s.hit.angle, s.hit.t); hideHint(); }
    else if (step === 'glaze' || step === 'reveal') spinning = { x: e.clientX, id: e.pointerId };
    else return;
    cv.setPointerCapture(e.pointerId); sync();
  });
  function stroke(angle: number, v: number) {
    if (!painting || !glaze) return;
    const from = painting, du = Math.atan2(Math.sin(angle - from.u), Math.cos(angle - from.u)), dv = v - from.v, rad = clay.at(angle, v);
    const ru = brush / (Math.PI * 2 * rad), rv = brush / clay.h, n = Math.max(1, Math.ceil(Math.max(Math.abs(du) / (Math.PI * 2) / ru, Math.abs(dv) / rv) / 0.3));
    for (let i = 1; i <= n; i++) coat.dab((from.u + (du * i) / n) / (Math.PI * 2), from.v + (dv * i) / n, ru, rv, glaze);
    painting = { u: angle, v };
  }
  cv.addEventListener('pointermove', (e) => {
    last = { x: e.clientX, y: e.clientY };
    const r = room.getBoundingClientRect(); cur.style.transform = `translate(${e.clientX - r.left}px, ${e.clientY - r.top}px)`;
    if (spinning) { const d = (e.clientX - spinning.x) * 0.011; turn += d; vel = Math.max(-7, Math.min(7, d * 34)); spinning.x = e.clientX; return; }
    const s = spot(e.clientX, e.clientY);
    if (grab) { grab.px = s.x; grab.py = s.y; return; }
    if (painting) { if (s.hit) stroke(s.hit.angle, s.hit.t); return; }
    if (e.pointerType !== 'mouse') return;
    const on = works() && (step === 'sculpt' ? s.near : !!s.hit);
    cur.className = `pot__cur${on ? ' on' : ''}${step === 'glaze' ? ' brush' : s.t > 0.88 ? ' rim' : ''}`;
    cur.style.setProperty('--d', `${Math.max(12, brush * 2 * perUnit())}px`);
    cv.style.cursor = on ? (step === 'glaze' ? 'crosshair' : s.t > 0.88 ? 'move' : 'ew-resize') : step === 'glaze' || step === 'reveal' ? 'grab' : '';
    want.hover = on && step === 'sculpt' ? 1 : 0; stage.u.uHover.value = s.t > 0.88 ? 1 : s.t;
  });
  const perUnit = () => cv.clientHeight / (2 * Math.tan((stage.camera.fov * Math.PI) / 360) * stage.camera.position.distanceTo(new Vector3(0, stage.view.look, 0)));
  const let_go = () => {
    if (grab) {
      const moved = Math.abs(grab.px - grab.x) + Math.abs(grab.py - grab.y) > 0.012;
      if (!moved) shapes.drop(); else if (!touched) { touched = true; hint(HINTS.tall, 4200); }
      grab = null; cur.classList.remove('down');
    }
    painting = null; spinning = null; sync();
  };
  cv.addEventListener('pointerup', let_go); cv.addEventListener('pointercancel', let_go); cv.addEventListener('lostpointercapture', let_go);
  cv.addEventListener('pointerleave', () => { if (!grab) { cur.classList.remove('on'); want.hover = 0; } });

  /* ---------- every frame ---------- */
  const near = (a: number, b: number, dt: number, k: number) => a + (b - a) * (1 - Math.exp(-dt * k));
  let then = 0, on = false, slow = 0, seen = 0;
  function frame(now: number) {
    if (!on) return;
    requestAnimationFrame(frame);
    const gap = (now - then) / 1000, dt = Math.min(0.05, Math.max(0.001, gap)); then = now;
    // if a device can't keep up, soften the picture before the motion suffers
    if (gap < 0.5) { seen++; slow += gap; if (seen === 45) { if (slow / seen > 0.026 && dpr > 1) { dpr = Math.max(1, dpr * 0.75); stage.renderer.setPixelRatio(dpr); fit(); } seen = 0; slow = 0; } }

    const resting = (window as any).isStill(); // no turning on its own for people who ask for less motion
    const goal = step === 'idle' ? (resting ? 0 : 0.5) : step === 'sculpt' ? speed * 5.5 : step === 'glaze' ? (mode === 'dip' && !resting ? 0.45 : 0) : step === 'fire' ? 0.5 : resting ? 0 : 0.22;
    if (!spinning && !holding) { vel = near(vel, goal, dt, 1.8); turn += vel * dt; }
    const stepped = queued * (1 - Math.exp(-dt * 10)), swung = stepped + holding * dt * 2.2;
    queued -= stepped; turn += swung;
    stage.pot.rotation.y = turn; stage.wheel.getObjectByName('spin')!.rotation.y = turn;

    if (grab) {
      const g = grab, dy = g.py - g.y;
      clay.press({ t: g.rim ? 1 : Math.min(0.97, Math.max(0.02, g.t + dy / clay.h)), side: g.side, angle: (g.side > 0 ? 0 : Math.PI) + turn, target: g.r + (g.px - g.x) * g.side, from: g.r, height: g.rim ? Math.min(H_MAX, Math.max(H_MIN, g.h + dy)) : null, still: speed === 0, rim: g.rim }, dt);
      stage.u.uHover.value = g.rim ? 1 : Math.min(1, Math.max(0, g.t + dy / clay.h));
      if (!sliders.hidden) sync();
    }
    // a brush held still while the vase turns under it keeps painting
    if (painting && Math.abs(swung) > 1e-4) { stage.pot.updateMatrixWorld(); const p = spot(last.x, last.y); if (p.hit) stroke(p.hit.angle, p.hit.t); }
    coat.step(dt);
    if (fire >= 0) firing(dt);

    const u = stage.u;
    u.uFinish.value = near(u.uFinish.value, want.finish, dt, 6); u.uWet.value = near(u.uWet.value, want.wet, dt, 3); u.uFired.value = near(u.uFired.value, want.fired, dt, 3);
    u.uHoverA.value = near(u.uHoverA.value, grab ? 1.2 : want.hover, dt, 9); u.uTall.value = clay.h;
    const f = framing(), k = calm ? 40 : 3.6, w = stage.view;
    stage.view = { span: near(w.span, f.span, dt, k), wide: near(w.wide, f.wide, dt, k), look: near(w.look, f.look, dt, k), tilt: near(w.tilt, f.tilt, dt, k) };
    stage.shift = near(stage.shift, want.shift, dt, k);
    stage.sit(clay.mean(0)); stage.aim(); stage.render();
  }
  const fit = () => { if (view.clientWidth && view.clientHeight) { stage.size(view.clientWidth, view.clientHeight); stage.render(); } };
  fit(); new ResizeObserver(fit).observe(view);
  new IntersectionObserver((e) => {
    const was = on; on = e[e.length - 1].isIntersecting;
    if (on && !was) { then = performance.now(); seen = slow = 0; requestAnimationFrame(frame); }
  }, { rootMargin: '80px 0px' }).observe(view);
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); on = false; root.classList.remove('is-on'); });
  cv.addEventListener('webglcontextrestored', () => { root.classList.add('is-on'); on = true; then = performance.now(); requestAnimationFrame(frame); });
  setFinish(0.5); go('idle'); root.classList.add('is-on');
}
