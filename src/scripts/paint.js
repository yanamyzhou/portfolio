/** The portrait flips over. On the back: a blank canvas. Pick a paint, then tap any part of the picture. */
const S = 1.1; // canvas units to px
const D = '/images/paint/';
export function paint(root) {
  const $ = (s) => root.querySelector(s),
    $$ = (s) => [...root.querySelectorAll(s)],
    still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const card = $('.me-flip'), front = $('.me-front'), back = $('.pt'), art = $('.pt-art'), brush = $('.pt-b'), sign = $('.pt-sign'), live = $('.sr-only');
  const paths = $$('.pt-art path'), dabs = $$('.pt-d'), done = new Set(), files = {};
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

  const rest = () => { brush.style.transform = `translate(${+dabs[cur].dataset.x + 12}px,${+dabs[cur].dataset.y - 42}px)`; };
  dabs.forEach((b, i) => {
    b.onclick = () => {
      cur = i;
      dabs.forEach((q, j) => q.setAttribute('aria-pressed', String(i === j)));
      rest();
    };
  });

  const fill = async (path, x, y) => {
    const k = path.dataset.k, color = cur, mine = round, box = $(`[data-r="${k}"]`);
    brush.style.transform = `translate(${art.offsetLeft + x * S - 4}px,${art.offsetTop + y * S - 52}px)`;
    clearTimeout(timer);
    timer = setTimeout(rest, 620);
    const img = await strip(k);
    if (mine !== round) return; // a new canvas was started meanwhile
    const n = document.createElement('i');
    n.style.backgroundImage = `url(${img.src})`;
    n.style.backgroundPosition = `${((color + 1) / 6) * 100}% 0`;
    box.append(n);
    back.classList.add('any');
    n.animate(
      [{ clipPath: `circle(0 at ${x * S}px ${y * S}px)` }, { clipPath: `circle(245px at ${x * S}px ${y * S}px)` }],
      { duration: still ? 1 : k === 'sky' ? 760 : 560, easing: 'cubic-bezier(.3,.5,.5,1)' },
    ).onfinish = () => { while (n.isConnected && box.firstElementChild !== n) box.firstElementChild.remove(); };
    done.add(k);
    if (done.size === paths.length && !sign.classList.contains('on')) {
      setTimeout(() => {
        if (mine !== round) return;
        sign.classList.add('on');
        live.textContent = 'Finished, by you and Amy';
      }, still ? 0 : 700);
    }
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

  $('.pt-new').onclick = () => {
    round++;
    done.clear();
    back.classList.remove('any');
    sign.classList.remove('on');
    live.textContent = 'New canvas';
    $$('.pt-p').forEach((b) => b.replaceChildren());
    $('.pt-flip').focus({ preventScroll: true });
  };
}
