/**
 * What there is to do in each world. All of it is optional, all of it can be undone, and none of it hides the case study.
 * Each story returns { action, act, say }: the words on the card's second button, what it does, and what changed.
 */
const POP = 'cubic-bezier(.3,1.5,.5,1)';

/** Six scattered sources, one shared board. The names are the six already on the public home page. */
export function claris(a) {
  const say = (t) => a.onsay?.(t);
  const NAMES = ['DDE/Intralinks', 'ICE', 'ACE', 'Loan IQ', 'Aurora', 'Microsoft 365'];
  /* a phone shows the middle of the room, so everything starts a little closer together */
  const loose = a.narrow || a.short ? [[122, 54, -8], [150, 42, 6], [180, 40, -5], [181, 74, 7], [190, 114, -7], [214, 133, 9]] : [[106, 29, -9], [149, 31, 7], [86, 66, -6], [179, 68, 6], [190, 113, -8], [214, 133, 9]];
  const seat = (i) => [210 + (i % 3) * 21, 51.4 + Math.floor(i / 3) * 27];
  a.add('board');
  const ex = a.add('ex', 112, 152), pl = a.add('pl', 162, 150), co = a.add('co', 256, 152);
  a.add('table');
  const on = NAMES.map(() => false), docs = [];
  const ok = a.add('ok', 262, 94, { s: 0, z: 3 });
  const place = (i, ms = 620, wait = 0) => {
    const [x, y, r] = loose[i], [u, v] = seat(i), d = docs[i];
    a.to(d.btn, on[i] ? { x: u - x, y: v - y } : { x: 0, y: 0 }, ms, wait);
    a.to(d.img, on[i] ? { r: 0, s: 1.02 } : { r, s: 1.2 }, ms, wait);
    d.btn.setAttribute('aria-pressed', on[i]);
    d.btn.classList.toggle('is-set', on[i]);
  };
  const done = () => {
    const n = on.filter(Boolean).length, all = n === 6;
    a.to(ok, { s: all ? 1 : 0 }, 320, all ? 480 : 0, all ? POP : undefined);
    story.action = all ? 'Scatter them again' : 'Connect all six';
    say(all ? 'Six systems, one connected workspace.' : n ? `Connected ${n} of 6: ${NAMES.filter((_, i) => on[i]).join(', ')}.` : 'Six separate systems.');
    if (all) [ex, pl, co].forEach((p, i) => a.hop(p, 560 + i * 110));
  };
  NAMES.forEach((n, i) => {
    const [x, y] = loose[i], btn = a.button(`Connect ${n}`, x - 9, y - 9.5, 18, 19, 2), img = a.add(`d${i}`, 9, 9.5, { into: btn });
    const tag = document.createElement('span'); tag.className = 'wd-tag'; tag.textContent = n; tag.setAttribute('aria-hidden', 'true'); btn.append(tag);
    docs.push({ btn, img }); place(i, 0);
    btn.addEventListener('click', () => { on[i] = !on[i]; place(i); done(); }, { signal: a.signal });
  });
  const story = {
    action: 'Connect all six',
    act() { const all = on.every(Boolean); on.forEach((_, i) => { on[i] = !all; place(i, 620, i * 90); }); done(); },
    hello() { [ex, pl, co].forEach((p, i) => a.hop(p, i * 120)); },
  };
  return story;
}

/** Paper, phone and email become one request; the amounts line up; sixty minutes becomes ten. */
export function loan(a) {
  const say = (t) => a.onsay?.(t);
  a.add('clock');
  const hour = a.add('hour'), hand = a.add('hand'); a.add('hand0');
  hour.classList.add('wd-wedge'); hand.style.transformOrigin = '50% 50%';
  const word = a.text('wd-plaque', 166, 87.5, '60 minutes');
  const bk = a.add('bk', 113, 140); a.add('counter');
  a.add('term');
  const track = a.add('track', 207, 90, { o: 0 }), bar = document.createElement('div');
  bar.className = 'wd-bar'; a.stage.append(bar);
  const fill = a.add('fill', 207, 90, { into: bar });
  const B = [['b1', 207, 74, 0, 0], ['b2', 224.4, 72, 7, 1], ['b3', 238, 77, -9, 2]].map(([k, x, y, r]) => [a.add(k, x, y, { s: 0, r }), k, x, y, r]);
  const ok = a.add('ok', 225, 105, { s: 0 });
  const paper = a.button('Turn the paperwork into one digital request', 108, 84, 32, 24, 2);
  const P = [[14, 13, -10, 'p0'], [22, 14, 9, 'p1'], [18, 11, -1, 'p2']].map(([x, y, r, k]) => [a.add(k, x, y, { into: paper, r, s: 1.15 }), x, y, r]);
  const env = a.add('env', 86, 84, { s: 1.35, r: -5 });
  const cu = a.add('cu', 174, 164), cu2 = a.add('cu2', 174, 164, { o: 0 }), slip = a.add('slip', 225, 112, { s: 0, z: 3 });
  const clock = a.button('Clock: compare the submission time', 140, 30, 52, 52, 2);
  let sent = false, t1 = 0, t2 = 0;
  const show = () => {
    a.cancel(t1); a.cancel(t2);
    P.forEach(([p, x, y, r], i) => a.to(p, sent ? { x: 225 - 108 - x, y: 90 - 84 - y, r: 0, s: 0.4, o: 0 } : { x: 0, y: 0, r, s: 1.15, o: 1 }, sent ? 640 : 420, sent ? i * 90 : 0));
    a.to(env, sent ? { y: -5, o: 0 } : { y: 0, o: 1 }, 360);
    a.to(track, { o: sent ? 1 : 0 }, 260, sent ? 520 : 0);
    a.to(fill, { o: 1 }); bar.classList.toggle('is-full', sent);
    const home = [[0, 0], [-2.4, 2], [-4, -3]];
    B.forEach(([b, , , , r], i) => { a.to(b, sent ? { s: 1 } : { s: 0, x: 0, y: 0, r }, 300, sent ? 560 + i * 90 : 0, sent ? POP : undefined); });
    if (sent) t1 = a.later(() => B.forEach(([b], i) => a.to(b, { x: home[i][0], y: home[i][1], r: 0 }, 420)), 1000);
    a.to(ok, { s: sent ? 1 : 0 }, 320, sent ? 1500 : 0, sent ? POP : undefined);
    a.to(slip, sent ? { x: -34, y: 27, s: 1.2, r: -6 } : { x: 0, y: 0, s: 0, r: 0 }, sent ? 480 : 240, sent ? 1620 : 0);
    a.to(cu, { o: sent ? 0 : 1 }, 160, sent ? 1800 : 0); a.to(cu2, { o: sent ? 1 : 0 }, 160, sent ? 1760 : 0);
    hour.classList.toggle('is-ten', sent); hand.classList.toggle('is-ten', sent);
    t2 = a.later(() => { word.textContent = sent ? '10 minutes' : '60 minutes'; }, sent ? 1100 : 0);
    [clock, paper].forEach((b) => b.setAttribute('aria-pressed', sent));
    story.action = sent ? 'Start over' : 'Submit the request';
    say(sent ? 'Submission time: from 60 minutes to 10 minutes.' : 'The manual way: paper, phone and email. About 60 minutes.');
  };
  const flip = () => { sent = !sent; show(); };
  hand.classList.add('wd-hand');
  [clock, paper].forEach((b) => { b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', flip, { signal: a.signal }); });
  const story = { action: 'Submit the request', act: flip, hello() { a.hop(bk); a.hop(cu, 140); } };
  return story;
}

/** Pick groceries, see them land on the list you share with Mom, and find the lowest total nearby. */
export function markit(a) {
  const say = (t) => a.onsay?.(t);
  const FOOD = [['bok', 'Baby bok choy'], ['mush', 'Shiitake mushrooms'], ['noodle', 'Kal guk soo noodles'], ['beef', 'Sliced beef'], ['orange', 'Oranges'], ['apple', 'Apples']];
  const SHOPS = [['shop-red', 122, 'H', '$25.76'], ['shop-green', 160, 'C', '$22.36'], ['shop-orange', 198, 'Z', '$28.46']];
  const shops = SHOPS.map(([k, x]) => a.add(k, x, 56)), price = SHOPS.map(([, x, , p]) => a.text('wd-price', x, 58.4, p));
  const best = a.add('ok', 171, 35, { s: 0, z: 2 });
  a.add('stand'); if (!a.narrow) a.add('list');
  const [bx, by] = a.narrow ? [208, 157] : [220, 154];
  const me = a.narrow ? a.add('me', 231, 165) : a.add('me', 240, 164), mo = a.narrow ? a.add('mo', 109, 175, { s: 0.88 }) : a.add('mo', 274, 168); a.add('bask0', bx, by);
  const list = [], btns = {};
  const spot = [[-6, -9], [5, -10], [0, -15], [-4, -4], [6, -4], [0, -7]];
  const rows = document.createElement('ol'); rows.className = 'wd-list'; rows.setAttribute('aria-hidden', 'true'); if (!a.narrow) a.stage.append(rows);
  const draw = () => {
    rows.replaceChildren(...list.map((k) => { const li = document.createElement('li'), i = new Image(); i.src = window.nightArt(`/images/worlds/markit/g-${k}.webp`); i.alt = ''; li.append(i, FOOD.find((f) => f[0] === k)[1].replace(' mushrooms', '').replace('Baby b', 'B').replace(' noodles', '')); return li; }));
    const hot = ['bok', 'mush', 'noodle', 'beef'].every((k) => list.includes(k));
    price.forEach((p) => p.classList.toggle('is-on', hot)); shops.forEach((s, i) => a.to(s, { s: hot && i === 1 ? 1.16 : 1, o: hot && i !== 1 ? 0.55 : 1 }, 320, hot ? 420 : 0));
    a.to(best, { s: hot ? 1 : 0 }, 320, hot ? 640 : 0, hot ? POP : undefined);
    if (hot && !story.hot) { a.hop(me, 700); a.hop(mo, 820); }
    story.hot = hot;
    story.action = list.length === FOOD.length || hot ? 'Clear the list' : 'Shop for hot pot';
    const names = list.map((k) => FOOD.find((f) => f[0] === k)[1]).join(', ');
    say(!list.length ? 'The list is empty.' : hot ? `Everything for hot pot is on the list. Lowest total nearby: $22.36.` : `On the list: ${names}.`);
  };
  const put = (k, yes, wait = 0) => {
    const i = FOOD.findIndex((f) => f[0] === k), { btn, img } = btns[k], x = 107 + i * 19.4, n = list.indexOf(k);
    if (yes === n > -1) return;
    yes ? list.push(k) : list.splice(n, 1);
    btn.setAttribute('aria-pressed', yes); btn.classList.toggle('is-set', yes);
    if (yes) { const [dx, dy] = spot[i]; a.to(img, { x: bx + dx - x, y: by - 4 + dy - 122, s: 0.72 }, 560, wait, 'cubic-bezier(.45,-.25,.55,1)'); } else a.to(img, { x: 0, y: 0, s: 1 }, 420, wait);
  };
  FOOD.forEach(([k, name], i) => {
    const x = 107 + i * 19.4, btn = a.button(`${name}: add to the list`, x - 9.6, 112, 19.2, 20, 2), img = a.add(`g-${k}`, 9.6, 10, { into: btn });
    btns[k] = { btn, img }; btn.setAttribute('aria-pressed', 'false');
    btn.addEventListener('click', () => { put(k, !list.includes(k)); draw(); }, { signal: a.signal });
  });
  a.add('bask', bx, by, { z: 3 });
  const story = {
    hot: false, action: 'Shop for hot pot',
    act() { const clear = story.hot || list.length === FOOD.length; if (clear) [...list].forEach((k, i) => put(k, false, i * 40)); else ['bok', 'mush', 'noodle', 'beef'].forEach((k, i) => put(k, true, i * 110)); draw(); },
    hello() { a.hop(me); a.hop(mo, 140); },
  };
  return story;
}

/** Turn the telescope to find three constellations, one for each part of the work. */
export function design(a) {
  const say = (t) => a.onsay?.(t);
  const SKY = [
    ['Creativity', 'creative direction for the whole event', 5, [[118, 66], [150, 34], [159, 43], [127, 75], [112, 81]], 'M118 66L150 34L159 43L127 75L112 81ZM118 66L127 75M142 42L151 51'],
    ['Collaboration', 'a team of five designers', -5, [[136, 26], [163, 44], [153, 74], [119, 74], [109, 44]], 'M136 26L163 44L153 74L119 74L109 44Z'],
    ['Design', 'one brand, from the mascots to the website', 13, [[108, 36], [108, 76], [164, 76], [164, 36], [136, 56]], 'M108 36V76H164V36ZM108 76Q136 20 164 76'],
  ];
  const turtle = a.add('turtle', 206, 50); a.add('tripod', 166, 108);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 320 180'); svg.setAttribute('class', 'wd-sky'); svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = SKY.map(([, , , , d], i) => `<path data-i="${i}" pathLength="1" d="${d}"/>`).join('');
  a.stage.append(svg);
  const stars = SKY.map(([, , , pts]) => pts.map(([x, y]) => a.add('star', x, y, { s: 0 })));
  const word = a.text('wd-star', 121, 87.5, '');
  const bird = a.add('bird', 289, 33.4), scope = a.add('scope', 166, 104);
  a.add('desk1', -8); const bunny = a.add('bunny', 96, 127.4), fox = a.add('fox', 207, 128.4), lion = a.add('lion', a.narrow ? 247 : 256, 128.6); a.add('desk2');
  const hit = a.button('Turn the telescope', 122, 58, 94, 66, 2);
  let at = -1;
  const turn = () => {
    at = (at + 1) % SKY.length;
    const [name, what, r] = SKY[at];
    a.to(scope, { r }, 700);
    svg.querySelectorAll('path').forEach((p, i) => p.classList.toggle('is-on', i === at));
    stars.forEach((g, i) => g.forEach((s, j) => a.to(s, { s: i === at ? 0.62 : 0, o: i === at ? 1 : 0 }, i === at ? 360 : 200, i === at ? 260 + j * 90 : 0, i === at ? POP : undefined)));
    word.classList.remove('is-on'); a.cancel(turn.t); turn.t = a.later(() => { word.textContent = name; word.classList.add('is-on'); }, 420);
    a.hop(bunny, 300);
    story.action = 'Turn it again';
    say(`${name}: ${what}. ${at + 1} of 3.`);
  };
  hit.addEventListener('click', turn, { signal: a.signal });
  const story = { action: 'Turn the telescope', act: turn, hello() { a.to(turtle, { x: -7, y: -3 }, 5200, 0, 'ease-out'); [bunny, fox, lion, bird].forEach((p, i) => a.hop(p, i * 110)); } };
  return story;
}
