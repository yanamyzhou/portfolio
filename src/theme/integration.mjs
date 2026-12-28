/**
 * Dark mode, build step. The daytime CSS and HTML are never edited: after the site is built, each color gets a
 * nighttime partner that only applies under [data-theme="dark"].
 *   CSS files      a twin rule right after the original, wrapped in :where() so the cascade is exactly the same
 *   inline styles  color:#4a4a4a  becomes  color:var(--t-4a4a4a, #4a4a4a), and only the dark theme defines --t-4a4a4a
 *   icons          small UI icons get a night copy in /images/night
 */
import { createHash } from 'node:crypto';
import { readFile, writeFile, readdir, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import postcss from 'postcss';
import { nightValue, nightInk } from './night-colors.mjs';

// recreations of real products, and the painted card animations, keep their original colors
const KEEP_CSS = /\.(dx\b|dx-|st-|cs-mock|cs-phone|bm\b|bm-|slotimg|al-shot|tt-shot|pal-|ty-sample|me-face|me-photo|pt-|me-cap|cursor|card__media|card__intro|zt\b|zfade|scene|browser|ph\b|ph--|ph__|dz-proto|cs-proto|fb\b|fb-|ns-|hs-road|pot__sw|dz-s2)|data-theme/;
const KEEP_HTML = /(^|\s)(cs-mock|cs-phone|bm|bm-trio|al-shot|tt-shot|pal-row|ty-sample|card__media|browser|me-photo|ko-svg)(\s|$)/;
const THIN = /(?:^|;)\s*(?:height|width):\s*[12](?:\.\d+)?px|(?:^|;)\s*width:\s*([5-9]|10)px;\s*height:\s*\1px/; // a 1 or 2px box is a connecting line and a tiny square or dot is a marker, not a surface
const VOID = new Set('area base br col embed hr img input link meta source track wbr path circle rect line ellipse polygon polyline use stop'.split(' '));

export function nightCss(css) {
  const root = postcss.parse(css);
  root.walkRules((rule) => {
    if (rule.parent.type === 'atrule' && /keyframes/.test(rule.parent.name)) return;
    // ":not(.cs-mock *)" means everything except the mockup, so only the positive part of a selector counts
    if (KEEP_CSS.test(rule.selector.replace(/:not\((?:[^()]|\([^()]*\))*\)/g, ''))) return;
    const twin = [];
    rule.each((d) => {
      if (d.type !== 'decl') return;
      const v = nightValue(d.prop.startsWith('--') ? '' : d.prop, d.value);
      if (v !== null) twin.push(d.clone({ value: v }));
    });
    if (!twin.length) return;
    const sel = rule.selectors.map((s) => (/^(:root|html)\b/.test(s) ? `${s}:where([data-theme="dark"])` : `:where([data-theme="dark"]) ${s}`));
    rule.after(postcss.rule({ selectors: sel, nodes: twin }));
  });
  return root.toString();
}

export function nightHtml(html, page) {
  const defs = new Map(), stack = [];
  const name = (day, dark, role) => { const k = `--${role[0]}-${day.replace(/[^0-9a-zA-Z]+/g, '')}`; defs.set(k, dark); return `var(${k},${day})`; };
  const swatches = page.includes('designathon'); // color chips there are the actual palettes that were explored
  const out = html.replace(/<!--[\s\S]*?-->|<script[\s\S]*?<\/script>|(<style[^>]*>)([\s\S]*?)(<\/style>)|<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|'[^']*'|[^'">])*)>/g, (all, so, sc, se, close, tag, attrs, at) => {
    const skip = stack.length && stack[stack.length - 1].skip;
    if (so) return skip ? all : so + nightCss(sc) + se;
    if (!tag) return all;
    if (close) { for (let i = stack.length - 1; i >= 0; i--) if (stack[i].tag === tag) { stack.length = i; break; } return all; }
    const cls = /\sclass="([^"]*)"/.exec(attrs)?.[1] ?? '', keep = skip || KEEP_HTML.test(cls) || /\sdata-loop=|\sdata-keep/.test(attrs);
    if (!VOID.has(tag) && !/\/\s*$/.test(attrs)) stack.push({ tag, skip: keep });
    if (keep) return all;
    const empty = swatches && html.startsWith('</', at + all.length);
    let a = attrs.replace(/(\sstyle=")([^"]*)"/, (m, p, css) => p + css.split(/;(?![^(]*\))/).map((d) => {
      const i = d.indexOf(':'); if (i < 0) return d;
      const prop = d.slice(0, i).trim().toLowerCase();
      if (empty && prop.startsWith('background')) return d;
      const v = nightValue(prop, d.slice(i + 1), name, /^background/.test(prop) && THIN.test(css) ? 'wire' : null);
      return v === null ? d : d.slice(0, i + 1) + v;
    }).join(';') + '"');
    a = a.replace(/(\s(fill|stroke)=")(#[0-9a-fA-F]{3,8})"/g, (m, p, kind, c) => { const n = nightInk(c, kind); return n === c ? m : `${p}${name(c, n, kind === 'fill' ? 'f' : 'k')}"`; });
    return a === attrs ? all : `<${tag}${a}>`;
  });
  if (!defs.size) return out;
  const style = `<style>[data-theme="dark"]{${[...defs].map(([k, v]) => `${k}:${v}`).join(';')}}</style>`;
  return out.replace('</head>', style + '</head>');
}

const walk = async (dir) => (await Promise.all((await readdir(dir, { withFileTypes: true })).map((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)])))).flat();

export default function nightTheme() {
  return {
    name: 'night-theme',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        const root = fileURLToPath(dir), files = await walk(root), stamp = new Map();
        // icons used by the case studies
        for (const f of files.filter((f) => /images\/(icons|work\/(jpmorganchase|markit|claris))\/[^/]+\.svg$|type-\w+\.svg$|jpmc-wordmark\.svg$|made-with-love\.svg$/.test(f))) {
          const s = await readFile(f, 'utf8');
          const n = s.replace(/((?:fill|stroke)=["']|(?:fill|stroke|stop-color):\s*)(#[0-9a-fA-F]{3,8}|black)/g, (m, p, c) => p + nightInk(c === 'black' ? '#000000' : c, /stroke/.test(p) ? 'stroke' : 'fill'))
            .replace(/fill="var\(--fill-0, (#?\w+)\)"/g, (m, c) => `fill="${nightInk(c === 'black' ? '#000000' : c, 'fill')}"`).replace(/stroke="var\(--stroke-0, (#?\w+)\)"/g, (m, c) => `stroke="${nightInk(c === 'black' ? '#000000' : c, 'stroke')}"`);
          if (n === s) continue;
          const to = join(root, 'images/night', f.slice(join(root, 'images').length)); await mkdir(dirname(to), { recursive: true }); await writeFile(to, n);
        }
        const list = (await walk(join(root, 'images/night')).catch(() => [])).map((f) => f.slice(join(root, 'images/night').length + 1).replace(/\\/g, '/')).sort();
        for (const f of files.filter((f) => f.endsWith('.css'))) {
          const css = nightCss(await readFile(f, 'utf8')); await writeFile(f, css);
          stamp.set(f.slice(root.length - 1), createHash('sha1').update(css).digest('hex').slice(0, 8));
        }
        for (const f of files.filter((f) => f.endsWith('.html'))) {
          let h = nightHtml(await readFile(f, 'utf8'), f);
          for (const [k, v] of stamp) h = h.replaceAll(`${k}"`, `${k}?n=${v}"`);
          await writeFile(f, h.replace('/*night-art*/""', JSON.stringify(list.join(' '))));
        }
      },
    },
  };
}
