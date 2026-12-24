/** The portrait flips over. On the back: a bunny, three carrots. Tap or drag a carrot to feed it. */
const el = (h) => {
    const t = document.createElement('template');
    t.innerHTML = h.trim();
    return t.content.firstElementChild;
  },
  $ = (s, r = document) => r.querySelector(s),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function bunny(n) {
  const F = $('.me-flip', n),
    fr = $('.me-front', n),
    bk = $('.bn', n),
    bun = $('.bn-b', n),
    live = $('.sr-only', n),
    C = [...n.querySelectorAll('.bn-c')];
  let ate = 0,
    busy = false;
  const flip = (v) => {
    F.classList.toggle('on', v);
    fr.inert = v;
    bk.inert = !v;
  };
  fr.onclick = () => flip(true);
  $('.bn-x', n).onclick = () => flip(false);
  const run = (e, k, o) =>
      e
        .animate(k, { fill: 'forwards', easing: 'ease-in-out', ...o, duration: still ? 1 : o.duration })
        .finished.catch(() => {}),
    wait = (t) => new Promise((y) => setTimeout(y, still ? 0 : t));
  /* the mouth, in card coordinates */
  const mouth = () => [bun.offsetLeft + bun.offsetWidth * 0.272, bun.offsetTop + bun.offsetHeight * 0.452];
  const bit = (c, x, y, dx, dy, w, t) => {
    if (still) return;
    const e = el(`<i class="${c}" style="left:${x}px;top:${y}px;--w:${w}px"></i>`);
    bk.append(e);
    e.animate(
      [
        { transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 },
        { opacity: 1, offset: 0.2 },
        { transform: `translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1)`, opacity: 0 },
      ],
      { duration: t, easing: 'cubic-bezier(.2,.7,.4,1)' },
    ).onfinish = () => e.remove();
  };
  const munch = () =>
    run(
      bun,
      [
        { transform: 'none' },
        { transform: 'scale(1.035,.965)' },
        { transform: 'scale(.985,1.02)' },
        { transform: 'none' },
      ],
      { duration: 250, fill: 'none' },
    );
  const eat = async (c, from) => {
    if (busy || c.classList.contains('gone')) return;
    busy = true;
    bk.classList.add('fed');
    c.classList.add('go');
    const [mx, my] = mouth(),
      w = c.offsetWidth,
      h = c.offsetHeight,
      cx = c.offsetLeft + w / 2,
      cy = c.offsetTop + h / 2,
      U = [0.5, -0.866],
      im = c.firstChild,
      at = (q) => {
        const k = h * (0.5 - q);
        return `translate(${mx - U[0] * k - cx}px,${my - U[1] * k - cy}px) rotate(-150deg)`;
      };
    await run(c, [{ transform: from || getComputedStyle(c).transform }, { transform: at(0) }], {
      duration: from ? 230 : 480,
      easing: 'cubic-bezier(.3,.9,.3,1)',
    });
    for (let b = 1; b <= 4; b++) {
      const q = b * 0.25,
        p = (b - 1) * 0.25;
      munch();
      for (let i = 0; i < 4; i++)
        bit('bn-k', mx, my, (Math.random() - 0.7) * 38, 10 + Math.random() * 24, 3 + Math.random() * 3, 520);
      run(im, [{ clipPath: `inset(0 0 ${p * 100}% 0)` }, { clipPath: `inset(0 0 ${q * 100}% 0)` }], { duration: 90 });
      await run(c, [{ transform: at(p) }, { transform: at(q) }], { duration: 170 });
      await wait(150);
    }
    c.classList.add('gone');
    ate++;
    live.textContent = 'The bunny ate a carrot';
    const hx = bun.offsetLeft + bun.offsetWidth * 0.5,
      hy = bun.offsetTop + 4;
    bit('bn-h', hx, hy, 0, -34, 20, 1100);
    if (ate === 3) {
      live.textContent = 'The bunny is full and happy';
      for (let i = 0; i < 7; i++)
        setTimeout(
          () =>
            bit(
              'bn-h',
              hx + (Math.random() - 0.5) * 90,
              hy + Math.random() * 30,
              (Math.random() - 0.5) * 50,
              -36 - Math.random() * 34,
              12 + Math.random() * 12,
              1300,
            ),
          i * 90,
        );
      for (let i = 0; i < 2; i++)
        await run(
          bun,
          [
            { transform: 'none' },
            { transform: 'scale(1.05,.94)', offset: 0.18 },
            { transform: 'translateY(-26px) rotate(-4deg)', offset: 0.52 },
            { transform: 'scale(1.05,.95)', offset: 0.84 },
            { transform: 'none' },
          ],
          { duration: 620, fill: 'none' },
        );
      await wait(1100);
      ate = 0;
      C.forEach((q, i) => {
        [q, q.firstChild].forEach((e) => e.getAnimations().forEach((a) => a.cancel()));
        q.classList.remove('gone', 'go');
        q.animate(
          [
            { transform: 'translateY(30px) scale(.3)', opacity: 0 },
            { transform: getComputedStyle(q).transform, opacity: 1 },
          ],
          {
            duration: still ? 1 : 480,
            delay: still ? 0 : i * 110,
            fill: 'backwards',
            easing: 'cubic-bezier(.3,1.5,.5,1)',
          },
        );
      });
    }
    busy = false;
  };
  C.forEach((c) => {
    let drag = false;
    c.onclick = () => {
      if (drag) {
        drag = false;
        return;
      }
      eat(c);
    };
    c.addEventListener('pointerdown', (e) => {
      drag = false;
      if (e.button || busy || c.classList.contains('gone')) return;
      const x = e.clientX,
        y = e.clientY,
        ra = getComputedStyle(c).getPropertyValue('--r');
      let dx = 0,
        dy = 0;
      try {
        c.setPointerCapture(e.pointerId);
      } catch (_) {}
      const T = () => `translate(${dx}px,${dy}px) rotate(${ra}) scale(1.12)`,
        off = () => {
          c.removeEventListener('pointermove', mv);
          c.removeEventListener('pointerup', up);
          c.removeEventListener('pointercancel', up);
          c.classList.remove('hold');
          bun.classList.remove('want');
        },
        near = () => {
          const [mx, my] = mouth();
          return Math.hypot(c.offsetLeft + c.offsetWidth / 2 + dx - mx, c.offsetTop + c.offsetHeight / 2 + dy - my);
        },
        feed = () => {
          off();
          const t = T();
          c.style.transform = '';
          eat(c, t);
        },
        mv = (m) => {
          dx = m.clientX - x;
          dy = m.clientY - y;
          if (!drag && Math.hypot(dx, dy) < 4) return;
          drag = true;
          c.classList.add('hold');
          c.style.transform = T();
          const d = near();
          bun.classList.toggle('want', d < 130);
          if (d < 46) feed();
        },
        up = () => {
          off();
          if (!drag) return;
          setTimeout(() => {
            drag = false;
          }, 0);
          const t = T();
          c.style.transform = '';
          if (near() < 75) {
            eat(c, t);
            return;
          }
          c.animate([{ transform: t }, { transform: getComputedStyle(c).transform }], {
            duration: still ? 1 : 360,
            easing: 'cubic-bezier(.3,1.3,.5,1)',
          });
        };
      c.addEventListener('pointermove', mv);
      c.addEventListener('pointerup', up);
      c.addEventListener('pointercancel', up);
    });
  });
}
