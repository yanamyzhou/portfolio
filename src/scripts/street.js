/**
 * My little street: one painted building per project, and a small bus that drives to the one you point at.
 * Everything is laid out once at a fixed size (wide or narrow), then scaled to the column.
 */
import { room, fetchRoom, roomReady } from './inside.js';
const still = () => window.isStill();
const el = (h) => {
  const t = document.createElement('template');
  t.innerHTML = h.trim();
  return t.content.firstElementChild;
};
/* one cell of a painted sprite sheet: k is pixels per painted unit, b is the ground line */
const sprite = (sheet, n, i, k, x, b) =>
  el(
    `<i class="spr" style="--n:${n};--i:${i};background-image:url(/images/play/${sheet}.webp);left:${x}px;top:${b - 134 * k}px;width:${104 * k}px;height:${140 * k}px"></i>`,
  );
export function street(root, PJ) {
  const box = root.firstElementChild;
  const sc = {
    n: root,
    w: () => root.clientWidth,
    size(L) {
      const k = root.clientWidth / L.w;
      box.style.width = L.w + 'px';
      box.style.height = L.h + 'px';
      box.style.transform = `scale(${k})`;
      box.style.setProperty('--z', Math.max(1, 1 / k));
      root.style.height = L.h * k + 'px';
    },
  };
  /* each project: [building, slug, label] */

  const AC = [
    [12, 90],
    [0, 92],
    [2, 90],
    [-6, 94],
  ];
  const big = {
      w: 1080,
      b: 258,
      h: 322,
      k: 1.95,
      x: [0, 262, 530, 834],
      bus: 1.2,
      ex: [
        [0, 1.15, 176],
        [1, 1.1, 449],
        [0, 1, 730],
        [1, 1.1, 1006],
      ],
      cl: [
        [0.9, 120, -26],
        [0.7, 640, -14],
        [1, 860, -34],
      ],
    },
    sm = {
      w: 560,
      b: 176,
      h: 246,
      k: 1.32,
      x: [-6, 136, 278, 419],
      bus: 0.98,
      ex: [],
      cl: [
        [0.8, 60, -30],
        [0.7, 330, -36],
      ],
    };
  let L,
    on = false,
    x = -160,
    tx = 0,
    v = 0,
    dir = 1,
    face = 1,
    raf = 0,
    cur = -1,
    tour = 0,
    held = false,
    t0 = 0,
    dragging = false,
    idle = 0;
  const stop = (i) => {
    const a = AC[i],
      m = L.x[i] + ((a[0] + a[1]) / 2 + 10) * L.k;
    /* while someone looks inside, the bus waits just before the building so it never hides the story */
    if (inside === i && i) return L.x[i] + (a[0] + 10) * L.k - 106 * L.bus;
    return Math.max(8 * L.bus, m - (L === big ? 118 : 70) * L.bus);
  };
  /* ---- looking inside. One building at a time, only when someone means to; the bus passing by never opens one. */
  let away = false;
  const worlds = () => import('../worlds/shell.js');
  let inside = -1,
    intent = 0,
    over = -1;
  const rooms = [];
  const leave = (now) => {
    clearTimeout(intent);
    if (inside < 0) return;
    const i = inside;
    inside = -1;
    rooms[i]?.close(now);
  };
  const enter = (i, calm, wait) => {
    clearTimeout(intent);
    seen();
    unpeek();
    if (inside >= 0) leave(inside === i);
    over = i;
    root.classList.add('is-visited'); // the bus can't slide under the pointer and steal it
    const got = fetchRoom(PJ[i][1]);
    intent = setTimeout(async () => {
      if (!(await got) || over !== i || !on) return;
      rooms[i] ||= room(PJ[i][1], box.querySelectorAll('.hs-bd')[i], L.k);
      inside = i;
      if (cur === i && !dragging) go(i);
      rooms[i].open(calm || still());
    }, wait);
  };
  /* once per visitor: the windows light up along the street, one front wall washes away for a moment, and it closes again.
     Only where hovering works, only while nobody is touching the street, and never for people who ask for less motion. */
  const PEEK = 2;
  let peeking = [];
  const unpeek = () => {
    peeking.forEach(clearTimeout);
    peeking = [];
    box.querySelectorAll('.hs-wink').forEach((b) => b.classList.remove('hs-wink'));
  };
  const seen = () => {
    try { localStorage.setItem('peeked', '1'); } catch { /* private window: it may show again next time */ }
  };
  const peek = async () => {
    try { if (localStorage.getItem('peeked')) return; } catch { return; }
    if (still() || !matchMedia('(hover: hover) and (pointer: fine)').matches || !(await fetchRoom(PJ[PEEK][1])) || over >= 0) return;
    const go = () => {
      if (over >= 0 || !on || away || document.hidden) return;
      const B = [...box.querySelectorAll('.hs-b')], at = (ms, f) => peeking.push(setTimeout(f, ms));
      seen();
      B.forEach((b, i) => { at(i * 170, () => b.classList.add('hs-wink')); i !== PEEK && at(i * 170 + 520, () => b.classList.remove('hs-wink')); });
      at(980, () => { rooms[PEEK] ||= room(PJ[PEEK][1], B[PEEK].querySelector('.hs-bd'), L.k); inside = PEEK; rooms[PEEK].open(false, true); });
      at(2700, () => { leave(); B[PEEK].classList.remove('hs-wink'); });
    };
    peeking.push(setTimeout(go, 1600));
  };
  const out = (now) => {
    over = -1;
    root.classList.remove('is-visited');
    leave(now);
  };
  const go = (i, user) => {
    cur = i;
    tx = stop(i);
    box.querySelectorAll('.hs-b').forEach((b, j) => b.classList.toggle('on', i === j));
    if (user) {
      held = true;
      clearTimeout(tour);
    }
    kick();
  };
  /* after someone drags the bus the tour waits a while, then carries on */
  const rest = () => {
    clearTimeout(idle);
    idle = setTimeout(() => {
      held = false;
      next();
    }, 9000);
  };
  const pick = (i) => {
    go(i, true);
    rest();
  };
  /* drag the bus along the road; it parks at the closest building when you let go */
  const grab = (h) => {
    let id = null,
      sx = 0,
      moved = false;
    const at = (e) => {
      const r = root.getBoundingClientRect(),
        u = (e.clientX - r.left) / (r.width / L.w);
      return Math.max(8 * L.bus, Math.min(L.w - 112 * L.bus, u - 55 * L.bus));
    };
    const near = (px) => [0, 1, 2, 3].reduce((a, i) => (Math.abs(stop(i) - px) < Math.abs(stop(a) - px) ? i : a), 0);
    h.addEventListener('pointerdown', (e) => {
      id = e.pointerId;
      sx = e.clientX;
      moved = false;
      dragging = true;
      held = true;
      clearTimeout(tour);
      clearTimeout(idle);
      h.setPointerCapture(id);
    });
    h.addEventListener('pointermove', (e) => {
      if (e.pointerId !== id) return;
      if (!moved && Math.abs(e.clientX - sx) < 6) return;
      moved = true;
      tx = at(e);
      const n = near(tx);
      box.querySelectorAll('.hs-b').forEach((b, j) => b.classList.toggle('on', n === j));
      kick();
    });
    const end = (e) => {
      if (e.pointerId !== id) return;
      id = null;
      dragging = false;
      pick(near(moved ? tx : x));
    };
    h.addEventListener('pointerup', end);
    h.addEventListener('pointercancel', end);
    /* the bus parks in front of a building: a press that never became a drag was meant for the building behind it.
       This waits for the click itself, so the same tap can never also land on whatever appears next */
    h.addEventListener('click', (e) => {
      if (!moved) document.elementsFromPoint(e.clientX, e.clientY).find((n) => n.closest('.hs-b'))?.closest('.hs-b').click();
    });
  };
  const next = () => {
    clearTimeout(tour);
    tour = setTimeout(
      () => {
        if (on && !held && !dragging && !away && !still()) {
          go((cur + 1) % 4);
          next();
        }
      },
      cur < 0 ? 500 : 4600,
    );
  };
  const kick = () => {
    if (still()) {
      x = tx;
      pose();
      return;
    }
    if (!raf) {
      t0 = 0;
      raf = requestAnimationFrame(tick);
    }
  };
  const pose = () => {
    const k = L.bus;
    L.car.style.transform = `translateX(${x.toFixed(2)}px)`;
    L.turn.style.transform = `scaleX(${face.toFixed(3)}) translateY(${(Math.abs(v) > 0.15 ? Math.sin(x * 0.16) * 1.1 : 0).toFixed(2)}px)`;
    L.wh.forEach((w) => {
      w.style.transform = `rotate(${((x / (8 * k)) * 57.3 * dir).toFixed(1)}deg)`;
    });
  };
  const tick = (t) => {
    if (!on) {
      raf = 0;
      return;
    }
    const dt = Math.min(32, t0 ? t - t0 : 16) / 16.7;
    t0 = t;
    const d = tx - x,
      want = Math.max(-6.4, Math.min(6.4, d * 0.045));
    v += (want - v) * 0.09 * dt;
    x += v * dt;
    if (Math.abs(d) > 6) dir = d > 0 ? 1 : -1;
    face += (dir - face) * 0.16 * dt;
    pose();
    if (Math.abs(d) < 0.3 && Math.abs(v) < 0.04 && Math.abs(face - dir) < 0.01) {
      raf = 0;
      return;
    }
    raf = requestAnimationFrame(tick);
  };
  const build = () => {
    L = sc.w() < 640 ? sm : big;
    out(true);
    rooms.length = 0;
    box.innerHTML = '';
    sc.size(L);
    const R = L.b;
    /* after dark only: a small moon and a few stars between the rooftops (hidden by day in night.css) */
    const sky = L === big
      ? { m: [772, 6, 46], s: [[222, 22, 3], [246, 74, 2], [484, 30, 2.4], [506, 92, 1.8], [748, 92, 2], [812, 72, 1.8], [842, 18, 2.6], [1052, 34, 2.6], [1066, 86, 1.8], [10, 18, 2.2], [206, 118, 1.6], [470, 128, 1.6]] }
      : { m: [402, 4, 27], s: [[124, 14, 2], [140, 48, 1.5], [262, 16, 1.7], [274, 56, 1.4], [394, 50, 1.5], [540, 22, 1.8], [552, 58, 1.4]] };
    box.append(el(`<div class="hs-night" aria-hidden="true"><i class="hs-moon" style="left:${sky.m[0]}px;top:${sky.m[1]}px;width:${sky.m[2]}px;height:${sky.m[2]}px"></i>${sky.s.map(([sx, sy, r], j) => `<i class="hs-star" style="left:${sx - r}px;top:${sy - r}px;width:${2 * r}px;height:${2 * r}px;--d:${-j * 0.9}s"></i>`).join('')}</div>`));
    for (const [k, cx, y] of L.cl) {
      const e = sprite('town', 5, 4, k, cx, 0);
      e.style.top = y + 'px';
      e.classList.add('hs-cloud');
      box.append(e);
    }
    box.append(el(`<u class="hs-road" style="top:${R - 2}px;height:${L === big ? 30 : 24}px"></u>`));
    for (const [i, k, ex] of L.ex) box.append(sprite('town', 5, i, k, ex, R));
    PJ.forEach(([i, , t, door], j) => {
      const k = L.k,
        a = AC[j],
        h = `/#${door}`,
        b = el(
          `<a class="hs-b" href="${h}" data-id="${door}" aria-label="Step inside ${t}" style="left:${L.x[j]}px;top:${R - 134 * k}px;width:${104 * k}px;height:${140 * k + 62}px"><span class="hs-bd"></span><b style="top:${134 * k + (L === big ? 40 : 32)}px;left:${(a[0] + 10) * k}px;width:${(a[1] - a[0]) * k}px"><q>${t}</q></b></a>`,
        ),
        d = b.firstChild;
      const art = L === big ? 'street' : 'street-s';
      const m = sprite(art, 8, i, k, 0, 134 * k),
        n = sprite(art, 8, i + 4, k, 0, 134 * k);
      n.classList.add('hs-lit');
      d.append(m, n);
      box.append(b);
      b.addEventListener('pointerenter', (e) => {
        if (e.pointerType === 'touch') return;
        go(j, true);
        enter(j, false, 170);
      });
      b.addEventListener('focus', () => {
        if (!b.matches(':focus-visible')) return;
        go(j, true);
        enter(j, true, 0);
      });
      b.addEventListener('blur', () => out(still()));
      /* a click or a tap steps inside. The room is fetched from the first touch, so it is there when the camera arrives */
      const near = () => worlds().then((w) => w.warmWorld(door));
      b.addEventListener('pointerenter', near, { once: true });
      b.addEventListener('pointerdown', near, { once: true });
      b.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
        e.preventDefault();
        go(j, true);
        worlds().then((w) => w.visit(door, b)).catch(() => (location.href = `/work/${PJ[j][1]}/`));
      });
      b.addEventListener('pointerleave', (e) => {
        if (e.pointerType === 'touch') return;
        if (document.activeElement !== b || !b.matches(':focus-visible')) out();
        held = false;
        next();
      });
    });
    const k = L.bus,
      G = R + (L === big ? 20 : 16);
    L.car = el('<div class="hs-car" aria-hidden="true"><div></div></div>');
    L.turn = L.car.firstChild;
    const bs = sprite('town', 5, 2, k, 0, G + 2 * k);
    L.turn.style.transformOrigin = `${54 * k}px ${G}px`;
    L.turn.append(bs);
    L.wh = [18, 66].map((wx) => {
      const q = k * 0.27,
        w = sprite('town', 5, 3, q, (wx + 10) * k - 52 * q, 0);
      w.style.top = G - 6.6 * k - 70 * q + 'px';
      w.style.transformOrigin = `${52 * q}px ${70 * q}px`;
      L.turn.append(w);
      return w;
    });
    const h = el(
      `<span class="hs-grab" style="left:${8 * k}px;top:${G - 70 * k}px;width:${100 * k}px;height:${84 * k}px"></span>`,
    );
    L.car.append(h);
    grab(h);
    box.append(L.car);
    pose();
  };
  build();
  root.classList.add('hs-wait');
  Promise.all(
    ['town', L === big ? 'street' : 'street-s'].map((n) => {
      const i = new Image();
      i.src = (window.nightArt || String)(`/images/play/${n}.webp`);
      return i.decode().catch(() => {});
    }),
  ).then(() => root.classList.remove('hs-wait'));
  const o = new IntersectionObserver(
    (e) => {
      on = e[0].isIntersecting;
      if (!on) (unpeek(), out(true));
      if (on) {
        if (still()) go(cur < 0 ? 0 : cur);
        else next();
        kick();
      }
    },
    { threshold: 0.15 },
  );
  o.observe(sc.n);
  let lw = sc.w();
  const rs = () => {
    const w = sc.w();
    if (w === lw) return;
    lw = w;
    const m = w < 640 ? sm : big;
    if (m !== L) {
      build();
      if (cur >= 0) {
        x = stop(cur);
        go(cur);
      }
    } else sc.size(L);
  };
  addEventListener('resize', rs);
  /* coming back with the browser's back button: every front wall is closed again */
  addEventListener('pageshow', (e) => e.persisted && out(true));
  /* a new theme repaints the rooms. If one is open, it closes and comes back finished once the new picture is here */
  addEventListener('themechange', () => {
    const i = over;
    unpeek();
    /* the switch waits for the open room's new picture, so it can stay open. Otherwise it closes until it's ready */
    if (i < 0 || !roomReady(PJ[i][1])) {
      out(true);
      if (i >= 0) enter(i, true, 0);
    }
    warm();
  });
  /* the rooms wait until the page itself is done, and only for people with a pointer that can hover */
  const warm = () => {
    if (!matchMedia('(any-hover: hover)').matches) return;
    const run = () => (PJ.forEach((p) => fetchRoom(p[1])), peek());
    'requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 3000 }) : setTimeout(run, 600);
  };
  document.readyState === 'complete' ? warm() : addEventListener('load', warm, { once: true });
  /* the small script for the worlds arrives once the page has settled; their pictures wait until someone reaches for a house */
  addEventListener('load', () => (window.requestIdleCallback || setTimeout)(() => worlds().catch(() => {}), { timeout: 4000 }), { once: true });
  /* a shared link, a refresh, or Back from a case study lands inside; while someone is inside, the street rests */
  if (PJ.some((p) => location.hash === `#${p[3]}`)) worlds().then((w) => w.arriveAt(location.hash.slice(1)));
  addEventListener('worldchange', (e) => {
    away = !!e.detail;
    unpeek();
    clearTimeout(tour);
    if (away) return out(false);
    held = false;
    if (on) next();
  });
  addEventListener('motionchange', () => {
    if (still()) clearTimeout(tour);
    else if (on) next();
  });
}
