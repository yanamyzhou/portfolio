/** Day and evening colors for everything the pen draws. Each material has a lit front (f), a shaded side (s) and a roof (t). */
const solid = {
  //        front      side       top
  lime: ['#EFEAE0', '#CDC5B8', '#F9F6EF'], // limestone
  conc: ['#E2E2DE', '#BABDBC', '#F0F0ED'], // polished concrete
  alum: ['#D6DCDF', '#A3AEB5', '#EDF0F1'], // brushed aluminum
  grap: ['#4C555A', '#353D42', '#6B767C'], // graphite steel
  mist: ['#C4D1DA', '#94A7B4', '#DEE7EC'], // blue-gray panels
  fros: ['#F0F3F4', '#C6CFD4', '#FBFCFC'], // frosted white
  oak: ['#C8AA88', '#9A7C5C', '#DEC8AD'], // natural oak
  sage: ['#9AAF99', '#708573', '#B7C8B4'],
  crem: ['#F4EEE3', '#D3C8B7', '#FCF9F2'],
  lave: ['#C6C1D0', '#9994A8', '#DCD9E3'],
  rose: ['#DDBDBB', '#B28C90', '#ECD8D5'],
  peac: ['#E2BFA8', '#B98F7A', '#F0D9C9'],
  terr: ['#BB8D79', '#936755', '#CFA997'],
  soil: ['#7A6A5C', '#5E5147', '#857465'],
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const css = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** blue hour: the sun is gone, so everything takes the color of the sky and roofs, which face it, stay brightest */
const dusk = (h, k) => { const c = hex(h), l = (c[0] + c[1] + c[2]) / 3; return css(c.map((v, i) => Math.max(0, l + (v - l) * 1.7) * [0.29, 0.305, 0.325][i] * k + [9, 12, 15][i])); };

const fills = {
  hl: null,
  // glass, plain colors where a gradient would be wasted
  gd: ['#75868F', '#1D262B'], inn: ['#DDD8CD', '#8A6E4B'], inb: ['#EAE6DD', '#B08F62'], inc: ['#C3CDD3', '#7E7058'], fl: ['#CDBFA9', '#7A5F42'], pv: ['#F4F2EC', '#1A1F22'], pv2: ['#EFECE4', '#1F2529'],
  lf1: ['#6F836C', '#2E3D36'], lf2: ['#8FA38A', '#3B4C43'], lf3: ['#B4C2AA', '#4C5E53'],
  mp1: ['#A06F5C', '#46342F'], mp2: ['#BE8D77', '#594139'], mp3: ['#D6AE98', '#6B5046'],
  pe1: ['#4A5358', '#0F1315'], pe2: ['#8C6F62', '#2A2322'], pe3: ['#E9E2D6', '#6F7275'], skin: ['#C9A088', '#6B5850'],
  r1: ['#F0D5C6', '#6B5650'], r2: ['#E7C3B6', '#5D4A49'], r3: ['#D3A7A2', '#4B3C40'], r4: ['#BDB6CC', '#474A5C'], r5: ['#A29BB5', '#383C4C'], ltf: ['#FFF3D9', '#FFE2AE'],
  fr1: ['#C4694F', '#8E5440'], fr2: ['#D9A441', '#A67E3E'], fr3: ['#7E9A5B', '#55694A'], fr4: ['#E3C87C', '#B2995F'], fr5: ['#9C5A6B', '#6E4350'],
};
const alpha = {
  //     day                      evening
  sh: ['#3B3A3A', 0.2, '#04070A', 0.4], sh2: ['#3B3A3A', 0.13, '#04070A', 0.28], sh3: ['#3B3A3A', 0.07, '#04070A', 0.16],
  rf: ['#FFFFFF', 0.26, '#B9D2E2', 0.07], rf2: ['#FFFFFF', 0.13, '#B9D2E2', 0.04],
  dk: ['#36505E', 0.1, '#04070A', 0.2], wh: ['#FFFFFF', 0.4, '#FFFFFF', 0.03],
  tintf: ['#C9DAE1', 0.2, '#1B2830', 0.14], tints: ['#8FA6B2', 0.36, '#141E25', 0.36],
  v0: ['#FFFFFF', 0.2, '#B9D2E2', 0.03], v1: ['#5B3F49', 0.06, '#04070A', 0.08], v2: ['#5B3F49', 0.15, '#04070A', 0.2], v3: ['#5B3F49', 0.25, '#04070A', 0.32], v4: ['#5B3F49', 0.36, '#04070A', 0.44],
  gd1: ['#4A4540', 0.1, '#000408', 0.34], gd2: ['#4A4540', 0.055, '#000408', 0.2], gc: ['#3A3631', 0.2, '#000206', 0.5],
};
const strokes = {
  //     width  day        op    evening    op
  hl: [0.7, '#FFFFFF', 0.75, '#A9BCC8', 0.22],
  mu: [0.75, '#6E7C84', 0.9, '#0E1417', 0.9],
  ml: [0.6, '#F7FAFB', 0.75, '#5E7280', 0.5],
  se: [0.5, '#A79F92', 0.5, '#0B0F12', 0.45],
  dl: [0.55, '#5B6469', 0.6, '#0A0E11', 0.7],
  wd: [0.55, '#8B6D4D', 0.55, '#0E0D0C', 0.55],
  dl2: [0.5, '#9A6F75', 0.42, '#0B0D11', 0.5],
  kn: [1, '#3E5C6C', 0, '#CFE3EE', 0],
  gm: [0.5, '#B9B4A9', 0.55, '#4A545A', 0.5],
  tr: [1.5, '#8B7B6B', 1, '#3A3733', 1], tw: [0.7, '#8B7B6B', 1, '#3A3733', 1],
  gr: [0.6, '#93A488', 0.95, '#44564C', 1],
  gr2: [0.6, '#C2B58F', 0.9, '#5A5546', 1],
  rl: [0.6, '#7D8A91', 0.8, '#6B7C87', 0.6],
  po: [1.2, '#59646A', 1, '#0D1215', 1],
  lt: [1.1, '#FBE9C8', 0.95, '#FFE2AE', 1],
};

export function css2() {
  const day = [], night = [];
  const rule = (c, d, e) => { day.push(`.dx .${c}{${d}}`); night.push(`[data-theme="dark"] .dx .${c}{${e}}`); };
  for (const [m, [f, s, t]] of Object.entries(solid)) {
    rule(m + 'f', `fill:${f}`, `fill:${dusk(f, 1)}`); rule(m + 's', `fill:${s}`, `fill:${dusk(s, 0.82)}`); rule(m + 't', `fill:${t}`, `fill:${dusk(t, 1.22)}`);
    rule(m + 'd', `fill:${css(mix(hex(s), hex(t), 0.45))}`, `fill:${dusk(s, 1.05)}`);
  }
  day.push('.dx .none,.dx .nonef,.dx .nones{fill:none}');
  for (const [c, v] of Object.entries(fills)) if (v) rule(c, `fill:${v[0]}`, `fill:${v[1]}`);
  for (const [c, [d, o, e, q]] of Object.entries(alpha)) rule(c, `fill:${d};fill-opacity:${o}`, `fill:${e};fill-opacity:${q}`);
  for (const [c, [w, d, o, e, q]] of Object.entries(strokes)) { day.push(`.dx .${c}{fill:none;stroke:${d};stroke-width:${w};stroke-opacity:${o};stroke-linecap:round;stroke-linejoin:round}`); night.push(`[data-theme="dark"] .dx .${c}{stroke:${e};stroke-opacity:${q}}`); }
  const stop = (id, ds, ns) => ds.forEach((d, i) => { rule(`${id}${i}`, `stop-color:${d}`, `stop-color:${ns[i]}`); });
  stop('kf', ['#EAF1F4', '#BFD0D9', '#97ADB9'], ['#4F6675', '#33454F', '#222E36']);
  stop('ks', ['#A9BDC8', '#839AA7', '#6B818E'], ['#33454F', '#25323A', '#1A242A']);
  stop('kw', ['#FFF0CF', '#F4DDB5', '#E9C99D'], ['#FFE9BF', '#EFCB93', '#C99A62']);
  day.push('.dx .gf{fill:url(#dx-gf)}.dx .gs{fill:url(#dx-gs)}.dx .lw,.dx .lh{fill:url(#dx-lw)}');
  return day.join('') + night.join('');
}
const glow = '<radialGradient id="dx-pl"><stop offset="0" stop-color="#FFD9A0"/><stop offset=".45" stop-color="#FFD9A0" stop-opacity=".45"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></radialGradient><linearGradient id="dx-sp" x1=".42" y1=".1" x2=".3" y2="1"><stop offset="0" stop-color="#FFD9A0"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></linearGradient>';
export const defs = glow + ['gf:kf', 'gs:ks', 'lw:kw'].map((q) => { const [id, k] = q.split(':'); return `<linearGradient id="dx-${id}" x1="0" y1="0" x2="${id === 'lw' ? 0 : 0.35}" y2="1">${[0, 0.45, 1].map((o, i) => `<stop class="${k}${i}" offset="${o}"/>`).join('')}</linearGradient>`; }).join('');
