/** Day and evening colors for everything the pen draws. Each material has a lit front (f), a shaded side (s) and a roof (t). */
const solid = {
  //        front      side       top
  lime: ['#FAEBCF', '#C5AA88', '#FFFAE9'], // limestone
  conc: ['#D6D6D1', '#A5A9A9', '#E6E6E2'], // polished concrete
  alum: ['#CCD4D8', '#8E9BA3', '#E9EDEF'], // brushed aluminum
  grap: ['#4C555A', '#353D42', '#6B767C'], // graphite steel
  mist: ['#B4C4CF', '#7F95A4', '#D3DEE5'], // blue-gray panels
  fros: ['#E6EAEC', '#AEBAC1', '#F6F8F8'], // frosted white
  oak: ['#C39E76', '#8C6C4C', '#DBC1A2'], // natural oak
  sage: ['#8AA38A', '#5F7663', '#ABBFA8'],
  crem: ['#EFE7D8', '#C4B7A3', '#FAF6ED'],
  lave: ['#BDB7CB', '#8D88A0', '#D8D4E1'],
  rose: ['#D8B0AE', '#A67B80', '#EACFCB'],
  peac: ['#E2BFA8', '#B98F7A', '#F0D9C9'],
  terr: ['#BB8D79', '#936755', '#CFA997'],
  petr: ['#3E6A72', '#27474E', '#7FA0A5'], // the accent of the site, in enamel
  pear: ['#F1EDE6', '#D2CDC3', '#FCFBF8'], // the tram
  soil: ['#7A6A5C', '#5E5147', '#857465'],
};
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const css = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
/** blue hour: the sun is gone, so everything takes the color of the sky and roofs, which face it, stay brightest */
const dusk = (h, k) => { const c = hex(h), l = (c[0] + c[1] + c[2]) / 3; return css(c.map((v, i) => Math.max(0, l + (v - l) * 1.7) * [0.32, 0.338, 0.36][i] * k + [13, 17, 21][i])); };

const fills = {
  hl: null,
  // glass, plain colors where a gradient would be wasted
  gd: ['#75868F', '#1D262B'], inn: ['#DDD8CD', '#8A6E4B'], inb: ['#EAE6DD', '#B08F62'], inc: ['#C3CDD3', '#7E7058'], fl: ['#CDBFA9', '#7A5F42'], pv: ['#FCF8EF', '#1A1F22'], pv2: ['#EFECE4', '#1F2529'],
  lf1: ['#315A55', '#25413E'], lf2: ['#7F9D78', '#465A4F'], lf3: ['#C6CD89', '#5B7063'],
  mp1: ['#945F4C', '#503B35'], mp2: ['#CD7650', '#654A41'], mp3: ['#EEAF6B', '#7B5C50'],
  blf: ['#E4E0D7', '#3A4147'], bls: ['#B9B8B4', '#2A3035'], cb: ['#D5D0C4', '#A98A60'], cb2: ['#AEBBC2', '#6E6552'],
  lgf: ['#99A1B4', '#36404F'], lgs: ['#747C91', '#28303C'],
  way: ['#D5D0C7', '#1E252B'], way2: ['#E6E1D8', '#2A3239'], way3: ['#C9C3B8', '#343D45'], curb: ['#F3EFE7', '#3E4850'],
  // the tram: window frames, glass, seats, the number of the line. The track it runs on
  tfr: ['#414747', '#14191C'], tg: ['#85999D', '#33444A'], seat: ['#4C6A70', '#2E4247'], inside: ['#5B625F', '#2B3338'], display: ['#23292B', '#0F1315'], sign: ['#456150', '#FFE6BC'],
  kerb: ['#EFEBE3', '#3A444B'],
  tyre: ['#33393D', '#0D1114'], busg: ['#3B474F', '#2B3338'], tail: ['#A8635B', '#D9685C'], head: ['#FBF1DA', '#FFE9BE'],
  pe1: ['#4A5358', '#0F1315'], pe2: ['#8C6F62', '#2A2322'], pe3: ['#E9E2D6', '#6F7275'], skin: ['#C9A088', '#6B5850'],
  r1: ['#F0D5C6', '#6B5650'], r2: ['#E7C3B6', '#5D4A49'], r3: ['#D3A7A2', '#4B3C40'], r4: ['#BDB6CC', '#474A5C'], r5: ['#A29BB5', '#383C4C'], ltf: ['#FFF3D9', '#FFE2AE'],
  fr1: ['#C4694F', '#8E5440'], fr2: ['#D9A441', '#A67E3E'], fr3: ['#7E9A5B', '#55694A'], fr4: ['#E3C87C', '#B2995F'], fr5: ['#9C5A6B', '#6E4350'],
};
const alpha = {
  //     day                      evening
  sh: ['#33343A', 0.25, '#04070A', 0.4], sh2: ['#33343A', 0.16, '#04070A', 0.28], sh3: ['#3B3A3A', 0.07, '#04070A', 0.16],
  trf: ['#FFFFFF', 0.2, '#B9D2E2', 0.06], bed: ['#CFC9BD', 0.3, '#3A454C', 0.34],
  rf: ['#FFFFFF', 0.26, '#B9D2E2', 0.07], rf2: ['#FFFFFF', 0.13, '#B9D2E2', 0.04],
  dk: ['#2E4857', 0.15, '#04070A', 0.2], wh: ['#FFFFFF', 0.4, '#FFFFFF', 0.03],
  tintf: ['#C9DAE1', 0.2, '#1B2830', 0.14], tints: ['#8FA6B2', 0.36, '#141E25', 0.36],
  v0: ['#FFFFFF', 0.2, '#B9D2E2', 0.03], v1: ['#5B3F49', 0.06, '#04070A', 0.08], v2: ['#5B3F49', 0.15, '#04070A', 0.2], v3: ['#5B3F49', 0.25, '#04070A', 0.32], v4: ['#5B3F49', 0.36, '#04070A', 0.44],
  gd1: ['#45413D', 0.125, '#000408', 0.32], gd2: ['#45413D', 0.06, '#000408', 0.18], gc: ['#35322E', 0.26, '#000206', 0.5],
};
const strokes = {
  nib: [1.16, '#263F43', .94, '#89A5A9', .6],
  etch: [.72, '#344F50', .76, '#91ACB1', .44],
  hatch: [.62, '#273F41', .55, '#0B1417', .8],
  chalk: [.86, '#FFF9E4', .92, '#F2CF93', .65],
  //     width  day        op    evening    op
  hl: [0.78, '#294648', 0.72, '#A9BCC8', 0.22],
  mu: [0.75, '#6E7C84', 0.9, '#0E1417', 0.9],
  ml: [0.6, '#F7FAFB', 0.75, '#5E7280', 0.5],
  se: [0.5, '#A79F92', 0.5, '#0B0F12', 0.45],
  dl: [0.55, '#5B6469', 0.6, '#0A0E11', 0.7],
  wd: [0.55, '#8B6D4D', 0.55, '#0E0D0C', 0.55],
  dl2: [0.5, '#9A6F75', 0.42, '#0B0D11', 0.5],
  kn: [1, '#3E5C6C', 0, '#CFE3EE', 0],
  gm: [0.5, '#B9B4A9', 0.55, '#4A545A', 0.5],
  gg: [0.5, '#A9A499', 0.14, '#55606A', 0.3],
  fine: [0.45, '#8B8880', 0.4, '#0D1216', 0.5],
  tr: [1.5, '#8B7B6B', 1, '#3A3733', 1], tw: [0.7, '#8B7B6B', 1, '#3A3733', 1],
  gr: [0.6, '#93A488', 0.95, '#44564C', 1],
  gr2: [0.6, '#C2B58F', 0.9, '#5A5546', 1],
  br: [1.3, '#7F8890', 1, '#59646D', 1],
  rail: [1.05, '#959C9D', 0.95, '#7A8890', 0.8], pole: [0.8, '#C9A55E', 1, '#D9B66C', 1], led: [0.34, '#F3C06A', 1, '#F3C06A', 1],
  rl: [0.6, '#7D8A91', 0.8, '#6B7C87', 0.6],
  po: [1.2, '#59646A', 1, '#0D1215', 1],
  po3: [2.2, '#525D63', 1, '#4A555D', 1],
  lt: [1.1, '#FBE9C8', 0.95, '#FFE2AE', 1],
};

export function css2() {
  const day = [], night = [];
  const rule = (c, d, e) => { day.push(`.dx .${c}{${d}}`); night.push(`[data-theme="dark"] .dx .${c}{${e}}`); };
  for (const [m, [f, s, t]] of Object.entries(solid)) {
    rule(m + 'f', `fill:${f}`, `fill:${dusk(f, 1)}`); rule(m + 's', `fill:${s}`, `fill:${dusk(s, 0.82)}`); rule(m + 't', `fill:${t}`, `fill:${dusk(t, 1.22)}`);
    rule(m + 'd', `fill:${css(mix(hex(s), hex(t), 0.45))}`, `fill:${dusk(s, 1.05)}`);
  }
  // the ribbon: eight steps around the curve, so it reads as one bent sheet
  for (let i = 0; i < 8; i++) { const o = css(mix(hex('#D6CEE2'), hex('#7F7499'), i / 7)), n = css(mix(hex('#E2B9B4'), hex('#9A686E'), i / 7)); rule('q' + i, `fill:${o}`, `fill:${dusk(o, 1.3)}`); rule('i' + i, `fill:${n}`, `fill:${dusk(n, 1.2)}`); }
  day.push('.dx .none,.dx .nonef,.dx .nones{fill:none}');
  for (const [c, v] of Object.entries(fills)) if (v) rule(c, `fill:${v[0]}`, `fill:${v[1]}`);
  for (const [c, [d, o, e, q]] of Object.entries(alpha)) rule(c, `fill:${d};fill-opacity:${o}`, `fill:${e};fill-opacity:${q}`);
  for (const [c, [w, d, o, e, q]] of Object.entries(strokes)) { day.push(`.dx .${c}{fill:none;stroke:${d};stroke-width:${w};stroke-opacity:${o};stroke-linecap:round;stroke-linejoin:round}`); night.push(`[data-theme="dark"] .dx .${c}{stroke:${e};stroke-opacity:${q}}`); }
  const stop = (id, ds, ns) => ds.forEach((d, i) => { rule(`${id}${i}`, `stop-color:${d}`, `stop-color:${ns[i]}`); });
  stop('kf', ['#D3E5DF', '#B6D2CF', '#ACCCC9'], ['#5A7384', '#3C505C', '#293740']);
  stop('ks', ['#8AACA9', '#789B9B', '#698C90'], ['#3C505C', '#2C3B44', '#202B32']);
  stop('kw', ['#FFF0CF', '#F4DDB5', '#E9C99D'], ['#FFE9BF', '#EFCB93', '#C99A62']);
  day.push('.dx .gf{fill:url(#dx-gf)}.dx .gs{fill:url(#dx-gs)}.dx .lw,.dx .lh{fill:url(#dx-lw)}');
  return day.join('') + night.join('');
}
const glow = '<linearGradient id="dx-bm"><stop offset="0" stop-color="#FFE9BE" stop-opacity=".7"/><stop offset="1" stop-color="#FFE9BE" stop-opacity="0"/></linearGradient><radialGradient id="dx-pl"><stop offset="0" stop-color="#FFD9A0"/><stop offset=".45" stop-color="#FFD9A0" stop-opacity=".45"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></radialGradient><linearGradient id="dx-sp" x1=".42" y1=".1" x2=".3" y2="1"><stop offset="0" stop-color="#FFD9A0"/><stop offset="1" stop-color="#FFD9A0" stop-opacity="0"/></linearGradient>';
export const defs = glow + ['gf:kf', 'gs:ks', 'lw:kw'].map((q) => { const [id, k] = q.split(':'); return `<linearGradient id="dx-${id}" x1="0" y1="0" x2="${id === 'lw' ? 0 : 0.35}" y2="1">${[0, 0.45, 1].map((o, i) => `<stop class="${k}${i}" offset="${o}"/>`).join('')}</linearGradient>`; }).join('');
