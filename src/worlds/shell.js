/**
 * Stepping into a building and back out again.
 *   the page is never replaced: it stays exactly where it was, and the camera moves
 *   Back to portfolio, Escape, the browser's Back button, the logo and Work all leave in one step, at any moment
 *   one history entry per visit, however many worlds someone walks through
 */
import { WORLDS } from './worlds.js';
import { buildScene, NARROW } from './scene.js';

const IN = 800, OUT = 520, calm = () => window.isStill();
const $ = (s, r = document) => r.querySelector(s);
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const page = () => [$('main'), $('footer')];
const byId = (id) => WORLDS.find((w) => w.id === id);
const TITLE = document.title;

let ui, world = null, scene = null, cam = [], state = 'out', kept = 0, opener = null, popping = false, queued = null;

function shell() {
  if (ui) return ui;
  const root = el(`<section class="wd" role="main" aria-labelledby="wd-title" tabindex="-1" hidden>
    <button type="button" class="wd-back"><span aria-hidden="true">←</span> Back to portfolio</button>
    <div class="wd-card">
      <h1 class="wd-title" id="wd-title"></h1>
      <p class="wd-blurb"></p>
      <a class="wd-go" href="/">View case study</a>
      <p class="wd-lock">Password protected</p>
      <button type="button" class="wd-do"></button>
      <p class="wd-say" role="status"></p>
    </div>
    <div class="wd-scene"></div>
    <nav class="wd-town" aria-label="Worlds"><ul>${WORLDS.map((w) => `<li><a href="/#${w.id}" data-id="${w.id}"><i style="--i:${w.cell}" class="wd-house"></i><span>${w.name}</span></a></li>`).join('')}</ul></nav>
  </section>`);
  $('main').before(root);
  root.querySelectorAll('.wd-house').forEach((h) => (h.style.backgroundImage = 'url(/images/play/street-s.webp)'));
  ui = { root, scene: $('.wd-scene', root), back: $('.wd-back', root), title: $('.wd-title', root), blurb: $('.wd-blurb', root), go: $('.wd-go', root), lock: $('.wd-lock', root), act: $('.wd-do', root), say: $('.wd-say', root), town: $('.wd-town', root) };
  ui.back.addEventListener('click', leave);
  ui.act.addEventListener('click', () => { scene?.story.act(); label(); });
  ui.town.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-id]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    if (a.dataset.id !== world?.id) { history.replaceState({ ...history.state, world: a.dataset.id }, '', `/#${a.dataset.id}`); walk(byId(a.dataset.id)); }
  });
  /* the logo and Work are ways out too, and the skip link goes to what is actually on screen */
  document.addEventListener('click', (e) => {
    if (state === 'out' || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if (e.target.closest?.('header a[href="/"]')) { e.preventDefault(); leave(); }
    if (e.target.closest?.('.skip-link')) { e.preventDefault(); root.focus({ preventScroll: true }); }
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && state !== 'out' && !e.defaultPrevented) leave(); });
  return ui;
}

const label = () => { if (scene) ui.act.textContent = scene.story.action; };
function fill(w, first) {
  world = w;
  ui.root.style.setProperty('--day', w.color[0]); ui.root.style.setProperty('--night', w.color[1]);
  ui.title.textContent = w.title; ui.blurb.textContent = w.blurb; ui.go.href = `/work/${w.slug}/`; ui.lock.hidden = !w.locked; ui.say.textContent = '';
  ui.go.setAttribute('aria-label', `View case study: ${w.title}${w.locked ? ', password protected' : ''}`);
  ui.town.querySelectorAll('a').forEach((a) => (a.dataset.id === w.id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  document.title = `Inside ${w.title} · Amy Zhou`;
  const api = stageFor(w);
  scene = api; ui.scene.append(api.stage); label();
  if (!first) return api;
}
const stageFor = (w) => buildScene({ ...w, story: (a) => { a.onsay = (t) => { ui.say.textContent = t; label(); }; return w.story(a); } });
/* turned the phone, or resized across the breakpoint: the room is laid out again for the new shape */
matchMedia(NARROW).addEventListener('change', () => { if (state !== 'in') return; scene.destroy(); scene = stageFor(world); ui.scene.append(scene.stage); ui.say.textContent = ''; label(); });

/* the camera: the page grows around the building's front wall while the room behind it grows by the same amount */
function track() {
  const spot = document.querySelector(`.hs-b[data-id="${world.id}"]`), box = ui.scene.getBoundingClientRect(), [main] = page(), m = main.getBoundingClientRect();
  const r = spot?.getBoundingClientRect(), u = r ? r.width / 104 : 1, [cx, cy, w] = world.room;
  const x = r ? r.left + (cx + 10) * u : innerWidth / 2, y = r ? r.top + (cy + 8) * u : innerHeight / 2;
  const tx = box.left + box.width / 2, ty = box.top + box.height / 2, S = Math.min(9, Math.max(3, box.width / (w * u)));
  main.style.transformOrigin = `${x - m.left}px ${y - m.top}px`;
  const o = { duration: IN, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'both' };
  return [
    main.animate({ transform: ['none', `translate(${tx - x}px, ${ty - y}px) scale(${S})`] }, o),
    main.animate({ opacity: [1, 1, 0], offset: [0, 0.45, 0.8] }, { duration: IN, fill: 'both' }),
    ui.scene.animate({ transform: [`translate(${x - tx}px, ${y - ty}px) scale(${1 / S})`, 'none'] }, o),
    ui.scene.animate({ opacity: [0, 0, 1, 1], offset: [0, 0.14, 0.42, 1] }, { duration: IN, fill: 'both' }),
    ui.scene.animate({ '--open': ['50%', '50%', '95%', '165%'], offset: [0, 0.14, 0.55, 1] }, { duration: IN, fill: 'both' }), // the edges bleed outward like wet paint, never a hard frame
  ];
}
const fade = () => [ui.scene.animate({ opacity: [0, 1] }, { duration: 160, fill: 'both' })];
const drop = () => { cam.forEach((a) => a.cancel()); cam = []; };

function enter(w, { instant = false, from = null } = {}) {
  shell();
  if (popping) { queued = [w, { instant, from }]; return; }   // still on the way out: finish that first, then come back in
  if (state !== 'out') { if (state === 'leaving') { opener = from || opener; if (w === world) return resume(); } return walk(w); }
  opener = from; kept = scrollY; state = 'entering';
  document.documentElement.classList.toggle('has-gutter', innerWidth > document.documentElement.clientWidth);
  ui.root.hidden = false;
  document.documentElement.classList.add('is-inside');
  dispatchEvent(new CustomEvent('worldchange', { detail: w.id }));
  fill(w, true);
  page().forEach((n) => (n.inert = true));
  ui.root.focus({ preventScroll: true });
  drop();
  if (instant) return arrive();
  cam = calm() ? fade() : track();
  ui.root.classList.toggle('is-opening', !calm());
  cam[0].onfinish = () => state === 'entering' && arrive();
}
function resume() { state = 'entering'; page().forEach((n) => (n.inert = true)); cam.forEach((a) => { a.updatePlaybackRate(1); a.play(); }); cam[0].onfinish = () => state === 'entering' && arrive(); ui.root.classList.remove('is-leaving'); }
function arrive() {
  state = 'in'; drop(); ui.root.classList.remove('is-opening');
  page().forEach((n) => (n.style.visibility = 'hidden'));
  scene?.settle();
}

/* along the street, from one building to the next */
function walk(w) {
  const old = scene, dir = Math.sign(WORLDS.indexOf(w) - WORLDS.indexOf(world)) || 1;
  if (state === 'entering') { drop(); arrive(); }
  ui.scene.querySelectorAll('.wd-stage.is-old').forEach((s) => s.remove());
  fill(w); dispatchEvent(new CustomEvent('worldchange', { detail: w.id }));
  const now = scene; old?.stage.classList.add('is-old');
  if (calm()) { old?.destroy(); now.settle(); } else {
    const o = { duration: 460, easing: 'cubic-bezier(.45,.05,.2,1)' };
    now.stage.animate({ transform: [`translateX(${dir * 34}%)`, 'none'], opacity: [0, 1] }, o);
    const a = old?.stage.animate({ transform: ['none', `translateX(${dir * -34}%)`], opacity: [1, 0] }, { ...o, fill: 'forwards' });
    if (a) a.onfinish = () => { old.destroy(); if (scene === now && state === 'in') now.settle(); };
  }
  opener = document.querySelector(`.hs-b[data-id="${w.id}"]`) || opener;
}

/* one step out, from anywhere, at any moment */
export function leave() {
  if (state === 'out' || state === 'leaving') return;
  out();
  if (history.state?.pushed) { popping = true; history.back(); } else history.replaceState(null, '', '/');
}
function out() {
  const midway = state === 'entering';
  state = 'leaving';
  page().forEach((n) => { n.style.visibility = ''; n.inert = false; });
  document.documentElement.classList.remove('is-inside');
  scrollTo({ top: kept, behavior: 'instant' });
  ui.root.classList.add('is-leaving');
  if (!midway) { cam = calm() ? fade() : track(); cam.forEach((a) => a.finish()); }
  cam.forEach((a) => { a.playbackRate = -IN / OUT; a.play(); });
  cam[0].onfinish = home;
  dispatchEvent(new CustomEvent('worldchange', { detail: null }));
  document.title = TITLE;
  const spot = document.querySelector(`.hs-b[data-id="${world.id}"]`) || opener;
  spot?.focus({ preventScroll: true });
}
function home() {
  if (state !== 'leaving') return;
  state = 'out'; drop();
  $('main').style.transformOrigin = '';
  scene?.destroy(); scene = null; world = null;
  ui.scene.replaceChildren(); ui.root.hidden = true; ui.root.classList.remove('is-leaving', 'is-opening');
  document.documentElement.classList.remove('has-gutter');
  if (!popping) setTimeout(() => state === 'out' && (history.scrollRestoration = 'auto'), 300);
}

addEventListener('popstate', (e) => {
  popping = false;
  if (state === 'leaving') scrollTo({ top: kept, behavior: 'instant' });
  const w = byId(e.state?.world);
  if (queued) { const q = queued; queued = null; if (state === 'leaving') home(); return visit(q[0].id, q[1].from); }
  if (w && w !== world) enter(w); else if (w && state === 'leaving') resume(); else if (!w && state !== 'out' && state !== 'leaving') out();
});

/** From the street: a new entry in history, so the browser's Back button leads straight home. */
export function visit(id, from) {
  const w = byId(id);
  if (!w) return;
  shell();
  if (popping) { queued = [w, { from }]; return; }
  if (state === 'out' || state === 'leaving') { history.scrollRestoration = 'manual'; history.pushState({ world: id, pushed: true }, '', `/#${id}`); }
  enter(w, { from });
}
/** A shared link, a refresh, or coming back from a case study: already inside. */
export function arriveAt(id) { const w = byId(id); if (w && state === 'out') { history.replaceState({ ...history.state, world: id }, '', `/#${id}`); enter(w, { instant: true }); } }
export function warmWorld(id) { const w = byId(id); if (w) new Image().src = window.nightArt(`/images/worlds/${w.art}/room.webp`); }
