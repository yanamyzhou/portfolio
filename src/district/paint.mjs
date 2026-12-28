/** The same day and evening colors as materials.mjs, as plain values: for the moving scene, and for pictures that stand on their own. */
import { css2, defs } from './materials.mjs';
const rules = [...css2().matchAll(/(\[data-theme="dark"\] )?([^{}]+)\{([^}]*)\}/g)], table = {}, stops = {};
for (const [, dark, sel, body] of rules) for (const s of sel.split(',')) {
  const c = s.trim().match(/^\.dx \.([\w]+)$/)?.[1]; if (!c) continue;
  const o = Object.fromEntries(body.split(';').filter(Boolean).map((d) => d.split(':'))), t = ((o['stop-color'] ? stops : table)[c] ??= [{}, {}]);
  if (dark) Object.assign(t[1], o); else { Object.assign(t[0], o); t[1] = { ...o, ...t[1] }; }
}
const grad = { gf: 'kf', gs: 'ks', lw: 'kw', lh: 'kw', tl: 'kw' };
/** [kind, color, opacity, width]. Kinds: 0 nothing, 1 fill, 2 line, 3 glass or lit window (three color stops, top to bottom), 4 light falling in a pool, 5 light falling through a door */
export function palette(names, night) {
  const k = night ? 1 : 0;
  return names.map((c) => {
    if (grad[c]) return [3, [0, 1, 2].map((i) => stops[grad[c] + i][k]['stop-color']), 1, grad[c] === 'kw' ? 0 : 0.35];
    if (c === 'pool') return [4]; if (c === 'spill') return [5]; if (c === 'lr') return [1, '#F3CF95', 1]; if (c === 'glide') return [2, night ? '#FFE3BC' : '#FFFFFF', 0, 6];
    const o = table[c]?.[k]; if (!o) throw new Error('no paint for ' + c);
    if (o.stroke) return [2, o.stroke, +(o['stroke-opacity'] ?? 1), +o['stroke-width']];
    return !o.fill || o.fill === 'none' ? [0] : [1, o.fill, +(o['fill-opacity'] ?? 1)];
  });
}
/** a finished drawing as a file of its own, carrying only the colors it uses */
export function alone(art, night) {
  const k = night ? 1 : 0, lit = night ? 0.94 : 0, used = [...new Set([...art.matchAll(/class="([\w ]+)"/g)].flatMap((m) => m[1].split(' ')))];
  const css = used.filter((c) => table[c] && !grad[c]).map((c) => `.${c}{${Object.entries(table[c][k]).map((d) => d.join(':')).join(';')}}`).join('')
    + `.gf{fill:url(#dx-gf)}.gs{fill:url(#dx-gs)}.lw,.lh,.tl{fill:url(#dx-lw)}.lw{opacity:${lit}}.tl{opacity:${lit * 0.8}}.lh,.kn,.glide{display:none}.lr{fill:#F3CF95;opacity:${lit * 0.2}}.pool{fill:url(#dx-pl);opacity:${lit * 0.34}}.spill{fill:url(#dx-sp);opacity:${lit * 0.3}}`
    + Object.entries(stops).map(([c, s]) => `.${c}{stop-color:${s[k]['stop-color']}}`).join('');
  return `<style>${css}</style><defs>${defs}</defs>${art}`;
}
