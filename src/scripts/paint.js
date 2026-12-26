/** The portrait flips over. On the back: a blank canvas. Pick a paint, then tap any part of the picture. */
const D = '/images/paint/';
export function paint(root) {
  const $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)],
    still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const card = $('.me-flip'), front = $('.me-front'), back = $('.pt'), art = $('.pt-art'), brush = $('.pt-b'), live = $('.sr-only');
  const paths = $$('.pt-hit path'), dabs = $$('.pt-d'), files = {}, now = {}, steps = [];
  const S = art.offsetWidth / 176; // canvas units to px
  let cur = 0, timer, round = 0;

  // nothing on the back is downloaded until someone reaches for the card
  let asked = false;
  const load = () => {
    if (asked) return;
    asked = true;
    $$('.pt img[data-src]').forEach((i) => { i.src = i.dataset.src; });
    paths.forEach((p) => strip(p.dataset.k));
  };
  const strip = (k) => {
    if (!files[k]) {
      const i = new Image();
      i.src = `${D}market-${k}.webp`;
      files[k] = i.decode().then(() => i, () => i);
    }
    return files[k];
  };
  ['pointerenter', 'touchstart', 'focus'].forEach((e) => front.addEventListener(e, load, { once: true, passive: true }));

  const flip = (v) => {
    load();
    card.classList.toggle('on', v);
    front.inert = v;
    back.inert = !v;
    (v ? $('.pt-flip') : front).focus({ preventScroll: true });
  };
  front.onclick = () => flip(true);
  $('.pt-flip').onclick = () => flip(false);

  const rest = () => { brush.style.transform = `translate(${dabs[cur].offsetLeft + dabs[cur].offsetWidth / 2 - 4}px,${dabs[cur].offsetTop + dabs[cur].offsetHeight / 2 - 55}px)`; };
  rest();
  dabs.forEach((b, i) => {
    b.onclick = () => {
      cur = i;
      dabs.forEach((q, j) => q.setAttribute('aria-pressed', String(i === j)));
      rest();
    };
  });

  const layer = (img, color) => {
    const n = document.createElement('i');
    n.style.backgroundImage = `url(${img.src})`;
    n.style.backgroundPosition = `${(color / 7) * 100}% 0`;
    return n;
  };
  const fill = async (path, x, y) => {
    const k = path.dataset.k, color = cur, mine = round, box = $(`[data-r="${k}"]`);
    brush.style.transform = `translate(${art.offsetLeft + x * S - 4}px,${art.offsetTop + y * S - 52}px)`;
    clearTimeout(timer);
    timer = setTimeout(rest, 620);
    const img = await strip(k);
    if (mine !== round) return; // it was started over meanwhile
    steps.push([k, now[k]]); // what this part looked like before, for undo
    now[k] = color;
    const n = layer(img, color);
    box.append(n);
    back.classList.add('any');
    n.animate(
      [{ clipPath: `circle(0 at ${x * S}px ${y * S}px)` }, { clipPath: `circle(${art.offsetWidth * 1.27}px at ${x * S}px ${y * S}px)` }],
      { duration: still ? 1 : k === 'sky' ? 760 : 560, easing: 'cubic-bezier(.3,.5,.5,1)' },
    ).onfinish = () => { if (!n.isConnected || n.gone) return; box.classList.add('dry'); for (const o of [...box.querySelectorAll('i')]) { if (o === n) break; o.remove(); } };
    live.textContent = `${path.getAttribute('aria-label').replace('Paint', 'Painted')}`;
  };
  paths.forEach((p) => {
    const mid = () => {
      const b = p.getBBox();
      return [Math.max(6, Math.min(170, b.x + b.width / 2)), Math.max(6, Math.min(126, b.y + b.height / 2))];
    };
    p.addEventListener('click', (e) => {
      const m = p.getScreenCTM();
      if (!e.detail || !m) return fill(p, ...mid());
      const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      if (q.x >= 0 && q.x <= 176 && q.y >= 0 && q.y <= 132) fill(p, q.x, q.y);
      else fill(p, ...mid());
    });
    p.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      fill(p, ...mid());
    });
  });

  // take back one color: the part goes back to the color it had before, or to bare paper
  $('.pt-undo').onclick = async () => {
    const step = steps.pop();
    if (!step) return;
    const [k, was] = step, mine = round, box = $(`[data-r="${k}"]`), old = [...box.querySelectorAll('i')].filter((i) => !i.gone);
    now[k] = was;
    old.forEach((i) => { i.gone = true; });
    if (!steps.length) {
      back.classList.remove('any');
      $('.pt-flip').focus({ preventScroll: true });
    }
    live.textContent = 'Undone';
    if (was === undefined) box.classList.remove('dry');
    else {
      const img = await strip(k); // already loaded
      if (mine !== round) return;
      if (now[k] === was) box.insertBefore(layer(img, was), old[0] || null);
    }
    old.forEach((i) => { i.animate([{ opacity: 1 }, { opacity: 0 }], { duration: still ? 1 : 220, fill: 'forwards' }).onfinish = () => i.remove(); });
  };

  $('.pt-new').onclick = () => {
    round++;
    steps.length = 0;
    Object.keys(now).forEach((k) => delete now[k]);
    back.classList.remove('any');
    live.textContent = 'Blank canvas';
    $$('.pt-p').forEach((b) => { b.classList.remove('dry'); b.querySelectorAll('i').forEach((i) => i.remove()); });
    $('.pt-flip').focus({ preventScroll: true });
  };
}
