/** The last stop. Loads the street when you are close, then runs the bus once: it pulls in, opens its doors, and carries on. */
import { bus, view } from '../district/numbers.js';
const STOP = 788, LANE = -13; // where the bus stands, in page units of the drawing
const ease = (s) => s - (s * s * s - (s * s * s * s) / 2); // distance covered while slowing smoothly from full speed (0.5 of what full speed would cover)

export function lastStop(root) {
  const art = root.querySelector('.dx-ft__art'), btn = root.querySelector('.dx-ft__play'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let ready = false, near = false;

  const load = async () => {
    let d; try { const r = await fetch('/district/street.json'); if (!r.ok) return; d = await r.json(); } catch { return; }
    const box = `viewBox="${view.x} ${view.y} ${view.w} ${view.h}" focusable="false"`, pct = (v, t) => (v / t) * 100 + '%';
    art.innerHTML = `<svg class="dx-ft__far" ${box}><g class="across">${d.back}</g>${d.road}</svg>`
      + `<div class="dx-ft__bus" style="width:${pct(bus.w, view.w)};top:${pct(LANE - view.y, view.h)}"><svg viewBox="0 0 ${bus.w} 1" focusable="false">${d.bus.beam}${d.bus.shadow}${d.bus.body}${d.bus.wheels}</svg></div>`
      + `<svg class="dx-ft__near" ${box}><g class="stop">${d.stop}</g>${d.front}</svg>`;
    ready = true; root.classList.add('is-drawn'); drive();
  };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '600px 0px' }).observe(root);

  // ---------- the drive ----------
  let el, body, wheels, t = 0, last = 0, raf = 0, plan, state = 'idle';
  const put = (x) => { const k = art.offsetWidth / view.w; el.style.transform = `translate3d(${(x * k).toFixed(2)}px,0,0)`; const a = ((x - STOP) / bus.wheel) * 57.2958; wheels.forEach((w) => { w.style.transform = `rotate(${a.toFixed(1)}deg)`; }); };
  /** times come from distances, so the bus keeps one believable speed on every screen */
  const route = () => {
    const k = art.offsetWidth / view.w, half = root.clientWidth / 2 / k, from = view.w / 2 - half - bus.w - 100, to = view.w / 2 + half + 30, v = Math.min(330, Math.max(230, half * 0.42)), slow = 2.3, go = 2.7;
    const a = 0.4, cruise = Math.max(0, (STOP - from - (v * slow) / 2) / v), stop = a + cruise + slow, away = Math.max(0, (to - STOP - (v * go) / 2) / v), leave = stop + 3;
    return { from, to, v, slow, go, a, cruise, stop, leave, end: leave + go + away, start: STOP - (v * slow) / 2 - cruise * v };
  };
  const where = (s) => {
    const { a, cruise, stop, leave, v, slow, go, start, end } = plan;
    if (s < a) return start;
    if (s < a + cruise) return start + (s - a) * v;
    if (s < stop) return STOP - (v * slow) / 2 + v * slow * ease((s - a - cruise) / slow);
    if (s < leave) return STOP;
    if (s < leave + go) { const q = 1 - (s - leave) / go; return STOP + v * go * (0.5 - ease(q)); }
    return STOP + (v * go) / 2 + (Math.min(s, end) - leave - go) * v;
  };
  const frame = (now) => {
    raf = 0; if (state !== 'on') return;
    t += Math.min(0.05, (now - last) / 1000); last = now; put(where(t));
    root.classList.toggle('is-open', t > plan.stop + 0.35 && t < plan.leave - 0.8);
    root.classList.toggle('is-braking', t > plan.a + plan.cruise && t < plan.leave);
    if (t >= plan.end) return set('done');
    raf = requestAnimationFrame(frame);
  };
  const set = (s) => {
    state = s; root.dataset.bus = s;
    const word = { on: 'Pause the bus', held: 'Play the bus', done: 'Replay the bus' }[s]; if (word) { btn.hidden = false; btn.setAttribute('aria-label', word); btn.title = word; }
    if (s === 'on' && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
  };
  const visible = () => near && !document.hidden;
  let byHand = false;
  const drive = () => {
    if (!ready) return;
    if (!el) { el = art.querySelector('.dx-ft__bus'); wheels = [...el.querySelectorAll('.wh')]; }
    if (calm.matches) { state = 'still'; root.dataset.bus = 'still'; btn.hidden = true; root.classList.remove('is-open', 'is-braking'); put(STOP); return; }
    if (state === 'idle' || state === 'still') { plan = route(); t = 0; put(plan.start); state = 'idle'; if (visible()) set('on'); }
    else if (state === 'held' && !byHand && visible()) set('on');
    else if (state === 'on' && !visible()) { byHand = false; set('held'); }
  };
  btn.addEventListener('click', () => { if (state === 'on') { byHand = true; set('held'); } else if (state === 'held') { byHand = false; set('on'); } else { plan = route(); t = 0; set('on'); } });
  new IntersectionObserver((e) => { near = e[e.length - 1].intersectionRatio >= (near ? 0.02 : 0.35); drive(); }, { threshold: [0, 0.02, 0.35, 0.6] }).observe(art.parentElement);
  document.addEventListener('visibilitychange', drive); calm.addEventListener('change', drive);
  new ResizeObserver(() => { if (!el) return; if (state === 'still') return put(STOP); if (state === 'on' || state === 'held') { const before = plan; plan = route(); if (t > before.leave) t = plan.leave + (t - before.leave); else if (t > before.stop) t = plan.stop + (t - before.stop); put(where(t)); } else { plan = route(); put(state === 'done' ? plan.to : plan.start); } }).observe(root);
}
