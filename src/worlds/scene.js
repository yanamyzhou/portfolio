/** Turns a world's painted layers into a stage. Everything is placed in painted units (320 x 180), so it fits any screen. */
import ART from './art.json';
export const NARROW = '(max-width: 899.9px) and (min-height: 500px)';
const U = (n) => `calc(var(--u) * ${+n.toFixed(2)})`;

export function buildScene(world) {
  const art = ART[world.art], stage = document.createElement('div'), off = new AbortController(), timers = new Set();
  stage.className = 'wd-stage';
  stage.style.setProperty('--f', world.focus);
  const room = new Image();
  room.className = 'wd-room'; room.alt = ''; room.decoding = 'async'; room.fetchPriority = 'high';
  room.src = window.nightArt(`/images/worlds/${world.art}/room.webp`);
  /* already here: no fade. Still on its way: it washes in over the room's own wall color */
  if (room.complete) room.classList.add('is-in'); else room.addEventListener('load', () => room.classList.add('is-in'), { once: true });
  room.addEventListener('error', () => room.remove(), { once: true, signal: off.signal }); // the painted color behind it stays
  stage.append(room);

  const api = {
    stage,
    signal: off.signal,
    narrow: matchMedia(NARROW).matches,
    short: matchMedia('(max-height: 499.9px)').matches,
    /* one painted layer. It keeps its place and only ever moves by translate, rotate, scale and opacity */
    add(name, x = 0, y = 0, { s = 1, r = 0, o = 1, into = stage, z } = {}) {
      const [ux, uy, w, h] = art[name], i = new Image();
      i.className = 'wd-art'; i.alt = ''; i.decoding = 'async'; i.draggable = false;
      i.src = window.nightArt(`/images/worlds/${world.art}/${name}.webp`);
      i.addEventListener('error', () => (i.style.visibility = 'hidden'), { once: true, signal: off.signal });
      i.style.cssText = `left:${U(x + ux)};top:${U(y + uy)};width:${U(w)};height:${U(h)};transform-origin:${U(-ux)} ${U(-uy)}`;
      if (z) i.style.zIndex = z;
      into.append(i);
      api.to(i, { s, r, o });
      return i;
    },
    /* a real button around one or more layers, never smaller than a fingertip */
    button(label, x, y, w, h, z) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'wd-hit'; b.setAttribute('aria-label', label);
      b.style.cssText = `left:${U(x)};top:${U(y)};width:${U(w)};height:${U(h)}`;
      if (z) b.style.zIndex = z;
      stage.append(b);
      return b;
    },
    text(cls, x, y, words) {
      const t = document.createElement('span');
      t.className = `wd-word ${cls}`; t.textContent = words; t.setAttribute('aria-hidden', 'true');
      t.style.cssText = `left:${U(x)};top:${U(y)}`;
      stage.append(t);
      return t;
    },
    to(el, { x, y, r, s, o }, ms = 0, wait = 0, ease = 'cubic-bezier(.4,.05,.3,1)') {
      el.style.transition = ms ? ['translate', 'rotate', 'scale', 'opacity'].map((p) => `${p} ${ms}ms ${ease} ${wait}ms`).join() : 'none';
      if (x !== undefined || y !== undefined) el.style.translate = `${U(x ?? 0)} ${U(y ?? 0)}`;
      if (r !== undefined) el.style.rotate = `${r}deg`;
      if (s !== undefined) el.style.scale = s;
      if (o !== undefined) el.style.opacity = o;
    },
    hop(el, wait = 0) {
      if (window.isStill()) return;
      el.animate({ translate: ['0 0', `0 ${U(-3)}`, '0 0'] }, { duration: 460, delay: wait, easing: 'ease-in-out', composite: 'add' });
    },
    later(fn, ms) { const t = setTimeout(() => { timers.delete(t); fn(); }, window.isStill() ? 0 : ms); timers.add(t); return t; },
    cancel(t) { clearTimeout(t); timers.delete(t); },
  };
  const story = world.story(api);
  return { stage, story, settle: () => story.hello?.(), destroy: () => { off.abort(); timers.forEach(clearTimeout); stage.remove(); } };
}
