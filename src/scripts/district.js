/** The district's small behaviors. Every link works without any of this. */
export function district(root) {
  const links = [...root.querySelectorAll('.dx-b')], calm = matchMedia('(prefers-reduced-motion: reduce)'), fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const still = () => calm.matches;

  links.forEach((a) => {
    let raf = 0, x = 0, y = 0;
    const art = a.querySelector('.dx-art');
    const lens = () => { raf = 0; const b = art.getBoundingClientRect(); a.style.setProperty('--mx', x - b.left + 'px'); a.style.setProperty('--my', y - b.top + 'px'); };
    a.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      a.classList.remove('is-glint'); a.classList.add('is-on');
      if (fine && !still()) { x = e.clientX; y = e.clientY; lens(); a.classList.add('is-lens'); }
    });
    a.addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; if (!raf && a.classList.contains('is-lens')) raf = requestAnimationFrame(lens); });
    // the mask goes away only after the circle has closed
    a.addEventListener('pointerleave', () => { a.classList.remove('is-on'); setTimeout(() => a.classList.contains('is-on') || a.classList.remove('is-lens'), 240); });
    // a finger gets its answer on the way down, and the first tap opens the project
    a.addEventListener('touchstart', () => a.classList.add('is-on'), { passive: true });
    ['touchend', 'touchcancel'].forEach((n) => a.addEventListener(n, () => setTimeout(() => a.classList.remove('is-on'), 260), { passive: true }));
    a.addEventListener('animationend', (e) => { if (e.animationName === 'dxSheen') a.classList.remove('is-glint'); });
  });
  // previews are fetched the first time anyone comes near the district. Escape puts one away until you leave
  const fetchCards = () => root.querySelectorAll('img[data-src]').forEach((i) => { i.src = i.dataset.src; i.removeAttribute('data-src'); });
  ['pointerover', 'focusin'].forEach((n) => root.addEventListener(n, fetchCards, { once: true }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') links.forEach((a) => a.matches('.is-on, :focus') && a.classList.add('no-card')); });
  links.forEach((a) => ['pointerleave', 'blur'].forEach((n) => a.addEventListener(n, () => a.classList.remove('no-card'))));
  addEventListener('pageshow', () => links.forEach((a) => a.classList.remove('is-on', 'is-lens', 'is-glint')));

  let seen = false;
  const awake = () => seen && !document.hidden && !still();

  // a few pixels of depth between the ground, the buildings and the planting in front
  if (fine) {
    const layers = [...root.querySelectorAll('[data-depth]')].map((e) => [e, +e.dataset.depth]);
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const step = () => {
      cx += (tx - cx) * 0.07; cy += (ty - cy) * 0.07;
      layers.forEach(([e, d]) => { e.style.transform = `translate3d(${(-cx * d).toFixed(2)}px,${(-cy * d * 0.5).toFixed(2)}px,0)`; });
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.004 && awake() ? requestAnimationFrame(step) : 0;
    };
    addEventListener('pointermove', (e) => { if (!awake() || e.pointerType === 'touch') return; tx = (e.clientX / innerWidth) * 2 - 1; ty = (e.clientY / innerHeight) * 2 - 1; if (!raf) raf = requestAnimationFrame(step); }, { passive: true });
  }

  // quiet life: a breeze through the trees, or light crossing one facade. One at a time, far apart, never on a loop
  let timer = 0, turn = 0;
  const wait = (a, b) => (a + Math.random() * (b - a)) * 1000;
  const next = (ms) => { clearTimeout(timer); timer = setTimeout(live, ms); };
  const live = () => {
    if (!awake()) return;
    if (turn % 3 === 2 && document.documentElement.dataset.theme === 'dark') { // someone turns a light off, and later on again
      turn++; const rooms = [...root.querySelectorAll('.dx-m > .lw')], w = rooms[Math.floor(Math.random() * rooms.length)]; if (w) { w.style.transitionDuration = '1.2s'; w.style.opacity = 0.12; setTimeout(() => { w.style.opacity = ''; setTimeout(() => { w.style.transitionDuration = ''; }, 1300); }, 9000); }
    } else if (turn++ % 2) { const free = links.filter((a) => !a.classList.contains('is-on')); free[Math.floor(Math.random() * free.length)]?.classList.add('is-glint'); }
    else { root.classList.add('is-breeze'); setTimeout(() => root.classList.remove('is-breeze'), 4800); }
    next(wait(11, 21));
  };
  const wake = () => (awake() ? next(wait(4, 8)) : clearTimeout(timer));
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; wake(); }).observe(root);
  document.addEventListener('visibilitychange', wake); calm.addEventListener('change', wake);
}
