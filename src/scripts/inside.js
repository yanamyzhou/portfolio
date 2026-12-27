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

/* six scattered sources, carried over the bridge, become one report */
const claris = () => {
  const papers = [[13.6, 56, -9], [25.6, 56, 6], [30.4, 58.4, -9], [16.4, 76, 14], [30.6, 66.4, 13], [12, 66.4, -4]];
  const walk = [1.3, 1.15], from = 24.6, to = 64.6;
  return [
    ['skin'], ['bg'],
    ...[0, 1, 2, 3].map((i) => { const x = 38.4 + i * 5.1, t = walk[0] + ((x - from) / (to - from)) * walk[1]; return ['pane', x, 65.6, { o: 0 }, [t, 0.3, { o: 1 }]]; }),
    ['board', 62.6, 50],
    ...[0, 1, 2].flatMap((i) => [['bar', 67, 52.6 + i * 2.5, { c: 1 }, [2.45 + i * 0.16, 0.3, { c: 0 }, IO]], ['tick', 65.2, 53 + i * 2.5, { s: 0 }, [2.6 + i * 0.16, 0.28, { s: 1 }, POP]]]),
    ['co', 79, 75.4, {}, [2.95, 0.6, { y: [0, 0.7, 0] }, IO]],
    ['desk'],
    ...papers.map(([x, y, r], i) => ['d' + i, x, y, { r }, [0.22 + i * 0.13, 0.5, { x: from - x, y: 73.4 - y, r: 0, s: 0.45 }, IO], [0.6 + i * 0.13, 0.12, { o: 0 }]]),
    { x: from, y: 78.2, do: [[...walk, { x: to - from }, 'cubic-bezier(.35,.1,.6,.95)']], in: [
      ['eA', 0, 0, { at: [0, -3] }, [...walk, { r: steps(4, 20) }]],
      ['eB', 0, 0, { at: [0, -3] }, [...walk, { r: steps(4, -20) }]],
      { x: 0, y: 0, do: [[...walk, { y: [0, -0.5, 0, -0.5, 0, -0.5, 0, -0.5, 0] }]], in: [
        ['ex', 0, 0],
        ['folder', 0.2, -3.6, { s: 0.62 }, ...[0, 1, 2, 3, 4, 5].map((i) => [0.66 + i * 0.13, 0.13, { s: [0.62, 0.72, 0.62 + i * 0.03] }]), [2.45, 0.26, { x: 8, y: -6.4 }, IO], [2.62, 0.1, { o: 0 }]],
      ] },
    ] },
    ['report', 68.6, 59.9, { s: 0, at: [3.6, 9.2] }, [2.62, 0.42, { s: 1 }, POP]],
    ['rim'],
  ];
};

/* paper, phone and email become one request; the amounts line up; an hour becomes ten minutes */
const loan = () => [
  ['bg'], ['counter'],
  ...[[30.6, 93.2, -9], [32.4, 93.4, 3], [34, 93, 12]].map(([x, y, r], i) => ['p' + i, x, y, { r }, [0.35 + i * 0.16, 0.6, { x: [0, (61 - x) * 0.45, 61 - x], y: [0, -13, 87 - y], r: 0, s: 0.4 }, IO], [0.84 + i * 0.16, 0.1, { o: 0 }]]),
  ['term', -1.4],
  ['env', 26.6, 85.6, { r: -6 }, [0.1, 0.4, { r: [-6, 7, -6, 4, 0] }], [0.8, 0.6, { x: [0, 17, 35.8], y: [0, -7, 1.4], s: 0.5 }, IO], [1.3, 0.1, { o: 0 }]],
  ['track', 55.3, 82.2, { o: 0 }, [1.2, 0.25, { o: 1 }]],
  ['b1', 55.3, 82.2, { s: 0 }, [1.25, 0.3, { s: 1 }, POP]],
  ['b2', 61.5, 80.7, { s: 0, r: 7 }, [1.36, 0.3, { s: 1 }, POP], [1.85, 0.4, { x: -1.25, y: 1.5, r: 0 }, IO]],
  ['b3', 65, 84.4, { s: 0, r: -9 }, [1.47, 0.3, { s: 1 }, POP], [1.95, 0.4, { x: -1.05, y: -2.2, r: 0 }, IO]],
  ['ok', 61, 90.6, { s: 0 }, [2.38, 0.36, { s: 1 }, POP]],
  ['clk'], ['hour', 0, 0, { w: 360 }, [0.7, 1.7, { w: 60 }, IO]], ['hand', 0, 0, { r: 360, at: [46, 42.4] }, [0.7, 1.7, { r: 60 }, IO]], ['hand0'],
  ['arm', 45.4, 112.2, {}, [2.5, 0.12, { o: 0 }]],
  ['cu', 45.4, 112.2, {}, [2.86, 0.14, { o: 0 }]],
  ['cu2', 45.4, 112.2, { o: 0 }, [2.8, 0.14, { o: 1 }], [2.94, 0.5, { y: [0, -0.8, 0] }, IO]],
  ['arm2', 45.4, 112.2, { o: 0 }, [2.46, 0.14, { o: 1 }], [2.94, 0.5, { y: [0, -0.8, 0] }, IO]],
  ['slip', 58.8, 98, { s: 0, r: 0 }, [2.5, 0.45, { x: -8, y: 1.8, s: 0.92, r: -6 }, OUT], [2.94, 0.5, { y: [1.8, 1, 1.8] }, IO]],
  ['rim'],
];

/* one list with Mom, one stop, then hot pot together */
const markit = () => {
  const goods = [['bok', 14.4, 99.5, 41.6, 95.6], ['mush', 20.4, 100.5, 47.2, 96.8], ['noodle', 27.4, 99.5, 45, 94.8], ['beef', 33, 101.8, 43.4, 98.6]];
  const list = [['bok', 41.2, 48.6], ['mush', 47.6, 49.1], ['noodle', 41.4, 54.4], ['beef', 47.4, 55.4]];
  return [
    ['bg'],
    ['me-b', 32, 76.4], { x: 32, y: 76.4, at: [0, -13], do: [[2.75, 0.5, { r: 4 }, IO]], in: [['me-h']] },
    ['mo-b', 62, 77.4], { x: 62, y: 77.4, at: [0, -13], do: [[2.75, 0.5, { r: -4 }, IO]], in: [['mo-h']] },
    { x: 0, y: 0, at: [46.6, 44.6], do: [[2.15, 0.45, { s: 0.6 }, IO]], in: [
      ['list', 39.2, 46.4],
      ...list.map(([n, x, y], i) => ['s-' + n, x, y, { s: 0 }, [0.36 + i * 0.2, 0.32, { s: 1 }, POP]]),
      ['done', 53.8, 47.2, { s: 0 }, [2.85, 0.36, { s: 1.15 }, POP]],
    ] },
    ['table'],
    ['me-a', 32, 76.4, {}, [0.26, 0.3, { r: [0, -14, 0], y: [0, -1, 0] }, IO], [0.66, 0.3, { r: [0, -14, 0], y: [0, -1, 0] }, IO]],
    ['mo-a', 62, 77.4, {}, [0.46, 0.3, { r: [0, 14, 0], y: [0, -1, 0] }, IO], [0.86, 0.3, { r: [0, 14, 0], y: [0, -1, 0] }, IO]],
    ...[0, 1].map((i) => [`st${i}`, 41.2 + i * 9.6, 57.4, { o: 0 }, [2.55 + i * 0.12, 0.9, { y: [2.4, 0], o: [0, 0.95] }, OUT]]),
    ['pot', 39.6, 56.4, { s: 0, at: [6.4, 9] }, [2.2, 0.42, { s: 1 }, POP]],
    ...[16, 23.4, 30.8].map((x, i) => [`t${i}`, x, 92, { s: 0.72, at: [0, 0] }, [0.95, 0.4, { r: [0, 7, -5, 0] }, IO], i === 1 ? [1.12, 0.34, { s: 0.94 }, POP] : [1.12, 0.3, { o: 0.5 }]]),
    ['bask0', 47, 104],
    ...goods.map(([n, x, y, u, v], i) => ['s-' + n, x, y, {}, [1.35 + i * 0.17, 0.46, { x: [0, (u - x) * 0.55, u - x], y: [0, Math.min(v, y) - y - 4, v - y], s: 1.18 }, 'cubic-bezier(.4,.1,.7,.9)']]),
    ['bask', 47, 104],
    ['rim'],
  ];
};

/* two friends finish a drawing downstairs; upstairs the sky answers */
const design = () => [
  ['bg'],
  { x: 0, y: 0, dome: 1, in: [
    ['cloud', 58.6, 50.6, { o: 0 }, [1.5, 2.2, { x: -6.4, o: [0, 1, 1, 1] }, OUT]],
    ...[['star0', 57.6, 36.4, 1.35], ['star2', 50.6, 32, 1.6], ['star1', 34.4, 38.4, 1.75], ['star2', 42.2, 33.6, 1.9], ['star2', 62.4, 45.4, 2.02], ['star2', 26.6, 42.6, 2.14]].map(([k, x, y, t]) => [k, x, y, { o: 0, s: 0.3 }, [t, 0.45, { o: 1, s: [0.3, 1.25, 1] }, OUT]]),
    ['tripod', 44, 47.6], ['scope', 44, 47.6, { r: 9 }, [0.95, 0.55, { r: 0 }, IO]],
    ['bunny', 22.4, 46.2, {}, [1, 0.5, { y: [0, -0.9, 0] }, IO]],
  ] },
  ['easel', 35.4, 91.8], ['mini', 59.8, 93.8, { r: 4 }],
  ['pcloud', 38.2, 97.8, { c: 1 }, [0.35, 0.75, { c: 0 }, IO]],
  ['pstar', 45.6, 93.4, { s: 0, r: -30 }, [1.1, 0.4, { s: 1, r: 0 }, POP]],
  ['fox', 19, 99.4, {}, [2.2, 0.55, { y: [0, -1.3, 0] }, IO]],
  ['lion', 49.4, 98.6, {}, [2.32, 0.55, { y: [0, -1.3, 0] }, IO]],
  ['table'], ['book', 43.6, 110.4],
  ['brush', 39.4, 103.4, {}, [0.35, 0.75, { x: 11, y: [0, -2.4, 0.6, -2.8, -1] }, IO], [1.15, 0.35, { x: 15, y: 6.4, r: 72 }, IO]],
  ['rim'],
];
const STORY = { claris, jpmorganchase: loan, markit, 'orange-county-designathon': design };
const FILE = { claris: 'claris', jpmorganchase: 'loan', markit: 'markit', 'orange-county-designathon': 'design' };

try { CSS.registerProperty({ name: '--wedge', syntax: '<number>', inherits: false, initialValue: '360' }); } catch { /* older browsers show the last frame */ }

/** Fetches the rooms for the current theme. Nothing opens until its picture is ready, so a slow or failed one just leaves the house closed. */
const ready = new Map();
export function fetchRoom(slug) {
  const url = window.nightArt(`/images/inside/${FILE[slug]}.webp`);
  if (!ready.has(url)) {
    const i = new Image(); i.src = url;
    ready.set(url, i.decode().then(() => true, () => { ready.delete(url); return false; }));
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
    /* still: no travel and no story, just the finished picture */
    open(still) {
      clearTimeout(end);
      wash.classList.add('is-open');
      if (!plays.length) { plays = make.map((f) => f()); if (still) plays.forEach((p) => p.finish()); }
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
