/** The last stop. The street arrives when you get close. When you see it, the tram pulls in once, opens its doors and waits. */
import { tram, view } from '../district/numbers.js';
const STOP = 840, LANE = -13.4; // one pair of doors behind the glass and one just past it, and the track, in page units of the drawing

export function lastStop(root) {
  const art = root.querySelector('.dx-ft__art'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let el = null, near = false, done = false;
  const load = async () => {
    let d; try { const r = await fetch('/district/street.json'); if (!r.ok) return; d = await r.json(); } catch { return; }
    const box = `viewBox="${view.x} ${view.y} ${view.w} ${view.h}" focusable="false"`, pct = (v, t) => (v / t) * 100 + '%';
    art.innerHTML = `<svg class="dx-ft__far" ${box}><g class="across">${d.back}</g>${d.road}</svg>`
      + `<svg class="dx-ft__line" ${box}><g transform="translate(${STOP} ${LANE}) scale(${tram.big})"><g class="dx-ft__tram">${d.tram}</g></g></svg>`
      + `<svg class="dx-ft__near" ${box}><g class="stop">${d.stop}</g>${d.front}</svg>`;
    el = art.querySelector('.dx-ft__line'); el.style.visibility = 'hidden'; root.classList.add('is-drawn'); arrive();
  };
  const arrive = () => {
    if (!el || done || (!near && !calm.matches)) return; done = true; el.style.visibility = '';
    const open = () => root.classList.add('is-open');
    if (calm.matches) return open();
    // from just outside the window, slowing all the way to the shelter
    const k = art.offsetWidth / view.w, far = root.clientWidth / 2 + ((STOP - view.w / 2) + (tram.w / 2 + 10) * tram.big) * k;
    el.animate([{ transform: `translate3d(${-far}px,0,0)` }, { transform: 'none' }], { duration: 2050, easing: 'cubic-bezier(.2,.55,.3,1)' }).finished.then(() => setTimeout(open, 120), open);
  };
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); load(); } }, { rootMargin: '600px 0px' }).observe(root);
  new IntersectionObserver((e) => { near = e[e.length - 1].intersectionRatio >= 0.4; arrive(); }, { threshold: [0, 0.4, 0.7] }).observe(art.parentElement);
}
