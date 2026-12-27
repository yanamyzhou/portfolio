/**
 * A look inside. Point at a building on my little street and its front wall washes away, like a dollhouse, to show the
 * story of that project. The rooms are painted on the same grid as the houses (104 x 140 units, ground at 126), so they
 * always line up. Every story runs once, in about three seconds, and rests on its last picture.
 *
 *   actor   [picture, x, y, { how it starts }, [when, how long, { where it goes }, easing] ...]
 *           x, y in painted units. o opacity, x y move, r turn, s size, c wipe, w clock wedge. An array is a path.
 */
import SHEET from './inside.json';

const OUT = 'cubic-bezier(.22,1,.36,1)', IO = 'cubic-bezier(.45,.05,.4,1)', POP = 'cubic-bezier(.3,1.5,.5,1)', IN = 'cubic-bezier(.5,0,.8,.5)';
const steps = (n, a) => [...Array(n * 2 + 1).keys()].map((i) => (i === n * 2 ? 0 : (i % 2 ? -a : a)));

/* six scattered sources cross the bridge in single file and settle on one shared board */
const claris = () => {
  const papers = [[13.4, 56, -13], [23.6, 55.6, 10], [31, 59.6, -15], [15, 75.4, 17], [31.4, 68.6, 15], [22.2, 64.6, -8]];
  const seat = (i) => [68.2 + (i % 3) * 5.8, i < 3 ? 54 : 59.3];
  const walk = [1.35, 1.1], from = 24.6, to = 65.2;
  return [
    ['skin'], ['bg'],
    ...[0, 1, 2, 3].map((i) => ['pane', 38.4 + i * 5.1, 65.6, { o: 0 }, [0.62 + i * 0.14, 0.35, { o: 1 }]]),
    ['wall'],
    ['co', 79.4, 75.7, {}, [2.65, 0.6, { y: [0, 0.8, 0] }, IO]],
    ['desk'],
    { x: from, y: 78.2, do: [[...walk, { x: to - from }, 'cubic-bezier(.35,.1,.6,.95)']], in: [
      ['eA', 0, 0, { at: [0, -3] }, [...walk, { r: steps(4, 20) }]],
      ['eB', 0, 0, { at: [0, -3] }, [...walk, { r: steps(4, -20) }]],
      { x: 0, y: 0, do: [[...walk, { y: [0, -0.5, 0, -0.5, 0, -0.5, 0, -0.5, 0] }]], in: [['ex'], ['folder', 0.2, -3.6, { s: 0.62 }]] },
    ] },
    ...papers.map(([x, y, r], i) => ['d' + i, x, y, { r, s: 1.12 }, [0.25 + i * 0.16, 1.35, { x: [0, 35 - x, 62 - x, seat(i)[0] - x], y: [0, 69 - y, 69 - y, seat(i)[1] - y], r: [r, 0, 0, 0], s: [1.12, 0.82, 0.82, 0.7] }, 'cubic-bezier(.45,.1,.45,.95)']]),
    ['ok', 84, 62.6, { s: 0 }, [2.45, 0.38, { s: 1 }, POP]],
    ['rim'],
  ];
};

/* paperwork turns into a digital request in the air; the amounts line up and the bar completes; an hour becomes ten minutes */
const loan = () => {
  const sheets = [[29.2, 93.6, -16], [33.6, 93.8, 13], [30.6, 92.6, -5], [32.4, 93, 6], [31.6, 91.8, -2]], X = 59.7, Y = 84;
  return [
    ['bg'], ['counter'], ['term'],
    ...sheets.map(([x, y, r], i) => { const t = 0.28 + (4 - i) * 0.12; return { x, y, do: [[t, 0.72, { x: [0, (X - x) * 0.5, X - x], y: [0, -17, Y - y], s: [1, 1, 0.55] }, IO]], in: [
      ['p' + (i % 3), 0, 0, { r, s: 1.1 }, [t, 0.36, { r: 0 }], [t + 0.24, 0.16, { o: 0 }]],
      ['dg', 0, 0, { o: 0 }, [t + 0.24, 0.16, { o: 1 }], [t + 0.66, 0.1, { o: 0 }]],
    ] }; }),
    ['env', 26.6, 86, { r: -6, s: 1.15 }, [0.1, 0.4, { r: [-6, 7, -6, 4, 0] }], [0.75, 0.35, { o: 0, y: -3 }]],
    ['track', 53, 84.2, { o: 0 }, [1.36, 0.2, { o: 1 }]],
    ['fill', 53, 84.2, { c: 1 }, [1.5, 0.5, { c: [1, 0.62, 0.4, 0.22] }, IO], [2.05, 0.4, { c: 0 }, IO]],
    ['b1', 53, 77.4, { s: 0 }, [1.4, 0.3, { s: 1 }, POP]],
    ['b2', 59.8, 75.6, { s: 0, r: 8 }, [1.5, 0.3, { s: 1 }, POP], [2, 0.4, { x: -1.1, y: 1.8, r: 0 }, IO]],
    ['b3', 64.6, 79.2, { s: 0, r: -10 }, [1.6, 0.3, { s: 1 }, POP], [2.06, 0.4, { x: -1.4, y: -1.8, r: 0 }, IO]],
    ['ok', X, 90.6, { s: 0 }, [2.42, 0.36, { s: 1 }, POP]],
    { x: 0, y: 0, at: [46, 42.4], do: [[0.35, 0.45, { s: 1.17 }, IO], [2.75, 0.45, { s: 1 }, IO]], in: [
      ['clk'], ['hour', 0, 0, { w: 360 }, [0.8, 1.7, { w: 60 }, IO]], ['hand', 0, 0, { r: 360, at: [46, 42.4] }, [0.8, 1.7, { r: 60 }, IO]], ['hand0'],
    ] },
    ['arm', 40.8, 112.2, {}, [2.5, 0.12, { o: 0 }]],
    ['cu', 40.8, 112.2, {}, [2.86, 0.14, { o: 0 }]],
    ['cu2', 40.8, 112.2, { o: 0 }, [2.8, 0.14, { o: 1 }], [2.94, 0.5, { y: [0, -0.8, 0] }, IO]],
    ['arm2', 40.8, 112.2, { o: 0 }, [2.46, 0.14, { o: 1 }], [2.94, 0.5, { y: [0, -0.8, 0] }, IO]],
    ['slip', 56, 97.4, { s: 0 }, [2.5, 0.45, { x: -9.6, y: 2.2, s: 1, r: -6 }, OUT], [2.94, 0.5, { y: [2.2, 1.4, 2.2] }, IO]],
    ['rim'],
  ];
};

/* what they add to the list is what lands in the basket is what goes in the pot */
const markit = () => {
  const goods = [['bok', 14.4, 99.5, 41.6, 95.6], ['mush', 20.4, 100.5, 47.2, 96.8], ['noodle', 27.4, 99.5, 45, 94.8], ['beef', 33, 101.8, 43.4, 98.6]];
  const list = [['bok', 41.2, 48.6], ['mush', 47.6, 49.1], ['noodle', 41.4, 54.4], ['beef', 47.4, 55.4]];
  const hop = (i) => 1.15 + i * 0.17, up = (i) => 2.12 + i * 0.12;
  return [
    ['bg'],
    ['me-b', 32, 76.8], { x: 32, y: 76.8, at: [0, -13], do: [[2.95, 0.5, { r: 4 }, IO]], in: [['me-h']] },
    ['mo-b', 62, 77.8], { x: 62, y: 77.8, at: [0, -13], do: [[2.95, 0.5, { r: -4 }, IO]], in: [['mo-h']] },
    { x: 0, y: 0, at: [46.6, 44.6], do: [[1.72, 0.42, { s: 0.62 }, IO]], in: [
      ['list', 39.2, 46.4],
      ...list.map(([n, x, y], i) => ['s-' + n, x, y, { s: 0 }, [0.3 + i * 0.17, 0.3, { s: 1.1 }, POP], [hop(i) + 0.3, 0.3, { s: [1.1, 1.5, 1.1] }, IO]]),
      ['done', 53.8, 47.2, { s: 0 }, [2.95, 0.36, { s: 1.25 }, POP]],
    ] },
    ['table'],
    ['me-a', 32, 76.8, {}, [0.22, 0.3, { r: [0, -14, 0], y: [0, -1, 0] }, IO], [0.56, 0.3, { r: [0, -14, 0], y: [0, -1, 0] }, IO]],
    ['mo-a', 62, 77.8, {}, [0.39, 0.3, { r: [0, 14, 0], y: [0, -1, 0] }, IO], [0.73, 0.3, { r: [0, 14, 0], y: [0, -1, 0] }, IO]],
    ...[0, 1].map((i) => [`st${i}`, 41.2 + i * 9.6, 57.4, { o: 0 }, [2.8 + i * 0.12, 0.8, { y: [2.4, 0], o: [0, 0.95] }, OUT]]),
    { x: 0, y: 0, at: [46, 65], do: [[2.62, 0.36, { s: [1, 1.12, 1] }, IO]], in: [['pot', 39.6, 56.4, { s: 0, at: [6.4, 9] }, [1.82, 0.36, { s: 1 }, POP]]] },
    ...[16, 23.4, 30.8].map((x, i) => [`t${i}`, x, 92, { s: 0.72, at: [0, 0] }, i === 1 ? [0.92, 0.32, { s: 0.96 }, POP] : [0.92, 0.3, { o: 0.4 }]]),
    ['bask0', 47, 104],
    ...goods.map(([n, x, y, u, v], i) => ['s-' + n, x, y, { s: 1.1 }, [hop(i), 0.4, { x: [0, (u - x) * 0.55, u - x], y: [0, Math.min(v, y) - y - 4, v - y], s: 1.22 }, 'cubic-bezier(.4,.1,.7,.9)']]),
    ['bask', 47, 104],
    ['rim'],
    ...goods.map(([n, , , u, v], i) => ['s-' + n, u, v, { o: 0, s: 1.22 }, [up(i) - 0.02, 0.02, { o: 1 }], [up(i), 0.56, { x: [0, 4.4 - (u - 41), 44 - u], y: [0, -30, 57 - v], s: [1.22, 1.3, 0.8] }, 'cubic-bezier(.35,.1,.6,.9)'], [up(i) + 0.5, 0.08, { o: 0 }]]),
  ];
};

/* the fox paints the cloud, the lion adds the star; upstairs the sky answers */
const design = () => [
  ['bg'],
  { x: 0, y: 0, dome: 1, in: [
    ['cloud', 58.6, 50.6, { o: 0 }, [1.7, 1.9, { x: -6.4, o: [0, 1, 1, 1] }, OUT]],
    ...[['star0', 57.6, 36.4, 1.6], ['star2', 50.6, 32, 1.8], ['star1', 34.4, 38.4, 1.92], ['star2', 42.2, 33.6, 2.04], ['star2', 62.4, 45.4, 2.14], ['star2', 26.6, 42.6, 2.24]].map(([k, x, y, t]) => [k, x, y, { o: 0, s: 0.3 }, [t, 0.45, { o: 1, s: [0.3, 1.25, 1] }, OUT]]),
    ['tripod', 44, 47.6], ['scope', 44, 47.6, { r: 9 }, [1.05, 0.55, { r: 0 }, IO]],
    ['bunny', 22.4, 46.2, {}, [1.1, 0.5, { y: [0, -0.9, 0] }, IO]],
  ] },
  ['easel'],
  ['pcloud', 36.6, 98, { c: 1 }, [0.35, 0.75, { c: 0 }, IO]],
  ['pstar', 45, 92.6, { s: 0, r: -40 }, [1.2, 0.42, { s: 1, r: 0 }, POP]],
  ['star2', 40, 95.6, { s: 0 }, [1.95, 0.4, { s: [0, 1.4, 1] }, OUT]],
  ['fox', 18.2, 101.2, {}, [0.35, 0.75, { r: [0, 3, -1, 3, 0] }, IO], [2.3, 0.55, { y: [0, -1.8, 0] }, IO]],
  ['lion', 49.4, 99.4, {}, [1.05, 0.5, { r: [0, -3, 0] }, IO], [2.42, 0.55, { y: [0, -1.8, 0] }, IO]],
  ['brush', 38.6, 104.6, {}, [0.35, 0.75, { x: 9.6, y: [0, -3, 0.4, -3.4, -1.4] }, IO], [1.12, 0.25, { x: -1, y: 3, o: 0 }, IO]],
  ['brushb', 52.4, 103, {}, [0.95, 0.3, { x: -3.6, y: -5 }, IO], [1.6, 0.25, { x: 1, y: 2, o: 0 }, IO]],
  ['rim'],
];
const STORY = { claris, jpmorganchase: loan, markit, 'orange-county-designathon': design };
const FILE = { claris: 'claris', jpmorganchase: 'loan', markit: 'markit', 'orange-county-designathon': 'design' };

try { CSS.registerProperty({ name: '--wedge', syntax: '<number>', inherits: false, initialValue: '360' }); } catch { /* older browsers show the last frame */ }

/** Fetches the rooms for the current theme. Nothing opens until its picture is ready, so a slow or failed one just leaves the house closed. */
const ready = new Map(), done = new Set();
export const roomReady = (slug) => done.has(window.nightArt(`/images/inside/${FILE[slug]}.webp`));
export function fetchRoom(slug) {
  const url = window.nightArt(`/images/inside/${FILE[slug]}.webp`);
  if (!ready.has(url)) {
    const i = new Image(); i.src = url;
    ready.set(url, i.decode().then(() => (done.add(url), true), () => { ready.delete(url); return false; }));
  }
  return ready.get(url);
}

/** One building's inside, built the first time someone looks. k is pixels per painted unit. */
export function room(slug, host, k) {
  const file = FILE[slug], [W, H, F] = SHEET[file];
  const wash = document.createElement('span'), stage = document.createElement('span');
  wash.className = 'hs-in-wash'; stage.className = 'hs-in-stage'; wash.setAttribute('aria-hidden', 'true'); wash.append(stage);
  let plays = [];
  const css = (s) => ({ translate: `${(s.x * k).toFixed(2)}px ${(s.y * k).toFixed(2)}px`, rotate: `${s.r}deg`, scale: String(s.s), opacity: s.o, clipPath: s.c ? `inset(0 ${s.c * 100}% 0 0)` : 'inset(0 -5% 0 0)', '--wedge': s.w });
  const KEY = { x: 'translate', y: 'translate', r: 'rotate', s: 'scale', o: 'opacity', c: 'clipPath', w: '--wedge' };
  const make = [];
  const put = (el, start, moves) => {
    const now = { x: 0, y: 0, r: 0, s: 1, o: 1, c: 0, w: 60, ...start }, used = new Set(Object.keys(start).filter((q) => KEY[q]));
    moves.forEach((m) => Object.keys(m[2]).forEach((q) => used.add(q)));
    const first = css(now), props = new Set([...used].map((q) => KEY[q]));
    props.forEach((p) => (p[0] === '-' ? el.style.setProperty(p, first[p]) : (el.style[p] = first[p])));
    moves.forEach(([t, d, goal, easing = 'linear']) => {
      const paths = Object.entries(goal).map(([q, v]) => [q, Array.isArray(v) ? v : [now[q], v]]), n = Math.max(...paths.map(([, v]) => v.length));
      const at = (v, j) => { const f = (j / (n - 1)) * (v.length - 1), a = Math.floor(f), b = Math.min(v.length - 1, a + 1); return v[a] + (v[b] - v[a]) * (f - a); };
      const names = new Set(paths.map(([q]) => KEY[q])), frames = [];
      for (let j = 0; j < n; j++) { const s = { ...now }; paths.forEach(([q, v]) => (s[q] = at(v, j))); const all = css(s), fr = {}; names.forEach((p) => (fr[p] = all[p])); frames.push(fr); }
      paths.forEach(([q, v]) => (now[q] = v[v.length - 1]));
      make.push(() => el.animate(frames, { delay: t * 1000 + 140, duration: d * 1000, easing, fill: 'forwards' }));
    });
  };
  const add = (into, list, ox = 0, oy = 0) => list.forEach((a) => {
    const i = document.createElement('i');
    if (!Array.isArray(a)) {   // a group that moves together
      const [px, py] = a.at || [0, 0];
      i.className = a.dome ? 'hs-in-dome' : 'hs-in-g';
      if (a.dome) { i.style.cssText = `left:${28.8 * k}px;top:${34 * k}px;width:${50.6 * k}px;height:${33.4 * k}px`; add(i, a.in, -28.8 * k, -34 * k); } else {
        i.style.cssText = `left:${(a.x + 10) * k + ox}px;top:${(a.y + 8) * k + oy}px;transform-origin:${px * k}px ${py * k}px`; add(i, a.in, -10 * k, -8 * k);
        put(i, {}, a.do || []);
      }
      into.append(i); return;
    }
    const [n, x = 0, y = 0, start = {}, ...moves] = a, [fx, fy, w, h, ux, uy] = F[n], u = k / 4, { at, ...st } = start;
    i.style.cssText = `left:${((x + ux + 10) * k + ox).toFixed(2)}px;top:${((y + uy + 8) * k + oy).toFixed(2)}px;width:${(w * u).toFixed(2)}px;height:${(h * u).toFixed(2)}px;background-image:url(/images/inside/${file}.webp);background-size:${(W * u).toFixed(2)}px ${(H * u).toFixed(2)}px;background-position:${(-fx * u).toFixed(2)}px ${(-fy * u).toFixed(2)}px`;
    if (at) i.style.transformOrigin = `${((at[0] - ux) * k).toFixed(2)}px ${((at[1] - uy) * k).toFixed(2)}px`;
    if ('w' in st) i.style.setProperty('--at', `${((46 - ux) * k).toFixed(2)}px ${((42.4 - uy) * k).toFixed(2)}px`), i.classList.add('hs-in-wedge');
    put(i, st, moves); into.append(i);
  });
  add(stage, STORY[slug]());
  host.append(wash);
  let wipe = null, end = 0;
  const clear = () => { plays.forEach((p) => p.cancel()); plays = []; };
  return {
    /* still: no travel and no story, just the finished picture. glance: the wall opens, the story waits */
    open(still, glance) {
      clearTimeout(end);
      wash.classList.add('is-open');
      if (!plays.length) { plays = glance ? [] : make.map((f) => f()); if (still) plays.forEach((p) => p.finish()); }
      if (still) { wipe?.cancel(); wipe = null; wash.classList.add('is-still'); return; }
      wash.classList.remove('is-still');
      if (wipe) { wipe.playbackRate = Math.abs(wipe.playbackRate); wipe.play(); return; }
      wipe = wash.animate({ webkitMaskPosition: ['0 100%', '0 0'], maskPosition: ['0 100%', '0 0'] }, { duration: 400, easing: 'cubic-bezier(.3,.3,.6,.8)', fill: 'both' });
    },
    close(now) {
      if (now || !wipe) { shut(); return; }
      wipe.playbackRate = -1.25; wipe.play();
      clearTimeout(end); end = setTimeout(shut, 340);
    },
    remove() { shut(); wash.remove(); },
  };
  function shut() { clearTimeout(end); wipe?.cancel(); wipe = null; wash.classList.remove('is-open', 'is-still'); clear(); }
}
