/** The scene as finished pictures, one per layout and time of day. This is what everyone sees first, and all that is needed if nothing else loads. */
import { still } from '../../district/district.mjs';
import { alone } from '../../district/paint.mjs';
import { city } from '../../district/numbers.js';
export const getStaticPaths = () => ['wide', 'tall'].flatMap((s) => ['day', 'night'].map((n) => ({ params: { view: `${s}-${n}` } })));
export const GET = ({ params }) => {
  const [size, time] = params.view.split('-'), t = city[size], [l, u, r, b] = t.pad, w = t.w + l + r, h = t.h + u + b;
  const fade = '<radialGradient id="edge" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff" stop-opacity=".86"/><stop offset=".82" stop-color="#fff" stop-opacity=".34"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>';
  const art = still(size), pic = `<mask id="fade" maskUnits="userSpaceOnUse" x="${-l}" y="${-u}" width="${w}" height="${h}"><rect x="${-l}" y="${-u}" width="${w}" height="${h * 1.04}" fill="url(#edge)"/></mask><g mask="url(#fade)">${art.paved}</g>${art.scene}`;
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${-l} ${-u} ${w} ${h}"><defs>${fade}</defs>${alone(pic, time === 'night')}</svg>`, { headers: { 'Content-Type': 'image/svg+xml' } });
};
