/**
 * Private case studies. This runs on Vercel's server before anything is sent, so without the right password the
 * browser never receives the page, its screenshots or its recording.
 *
 *   GET  /work/claris/   no pass: the password screen.  With a pass: the case study.
 *   POST /work/claris/   checks the password, and lets this visit in (one password opens both).
 *
 * A visit ends on a reload, or on arriving again from outside the site: the password is asked for again. Moving around
 * the site, including Back and in again, does not ask. Two cookies do this, neither kept after the browser closes:
 *   pass   HttpOnly, so the server can send the private pictures and recordings to the page that was unlocked
 *   visit  cleared by the page (see Base.astro) when a new visit starts; a private page needs both
 *
 * Only a fingerprint (SHA-256) of each password is kept here, never the password.
 */
import { next, rewrite } from '@vercel/functions/middleware';

// either one opens both case studies; to retire one, delete its line
const HASHES = [
  'c2cd7e0abe1c5cea21a361042b779f565409dcd98e562e5bb5720c5e4d607ea7',
  'bebcc463e3d7ac6fb21da1bbdaebd47ecc63d3d7d302f24dabdce213b29a6f81', // for friends
];

export const config = {
  matcher: [
    '/work/claris/:path*', '/work/jpmorganchase/:path*',
    '/images/work/claris/:path*', '/images/work/jpmorganchase/:path*',
    '/images/night/work/claris/:path*', '/images/night/work/jpmorganchase/:path*',
    '/videos/:file(claris-.*)', '/videos/:file(jp-.*)',
  ],
};

const OPEN = /\/claris-(icon|wordmark)\.(svg|webp)$/; // the logo is on the public home page
const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, '0')).join('');
const same = (a, b) => { let d = a.length ^ b.length; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i % b.length); return d === 0; };
const known = async (s) => { const h = await sha(s); return HASHES.map((x) => same(h, x)).includes(true); };
const owner = (path) => (/^\/(images\/(night\/)?)?work\/claris(\/|$)|^\/videos\/claris-/.test(path) ? 'claris' : 'jpmorganchase');

const PRIVATE = { 'Cache-Control': 'private, no-cache', 'X-Robots-Tag': 'noindex' };

export default async function middleware(request) {
  const url = new URL(request.url), path = url.pathname;
  if (OPEN.test(path)) return next();
  const slug = owner(path), page = path.startsWith('/work/');

  if (page && request.method === 'POST') {
    const said = String((await request.formData().catch(() => new FormData())).get('password') ?? '').slice(0, 200);
    const ok = await known(said), quiet = request.headers.get('x-quiet') === '1';
    await new Promise((r) => setTimeout(r, ok ? 0 : 500)); // slows down guessing
    const headers = new Headers({ 'Cache-Control': 'no-store' });
    if (ok) {
      headers.append('Set-Cookie', `pass=${encodeURIComponent(said)}; Path=/; HttpOnly; Secure; SameSite=Lax`);
      headers.append('Set-Cookie', 'visit=1; Path=/; Secure; SameSite=Lax');
    }
    if (quiet) return new Response(null, { status: ok ? 204 : 401, headers });
    headers.set('Location', `/work/${slug}/${ok ? '' : '?again'}`);
    return new Response(null, { status: 303, headers });
  }

  const jar = (request.headers.get('cookie') ?? '').split(/;\s*/), cookie = jar.find((c) => c.startsWith('pass='));
  // a page typed in, bookmarked or followed from somewhere else is a new visit (older browsers say nothing; the page catches those)
  const from = request.headers.get('sec-fetch-site'), arriving = page && (from === 'none' || from === 'cross-site');
  const inVisit = !page || (jar.includes('visit=1') && !arriving);
  let pass = '';
  try { pass = decodeURIComponent(cookie?.slice(5) ?? ''); } catch {}
  if (pass && inVisit && await known(pass)) return next({ headers: PRIVATE });
  if (!page) return new Response('This picture is part of a private case study.', { status: 401, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' } });
  return rewrite(new URL(`/locked/${slug}/`, url), { headers: PRIVATE });
}
