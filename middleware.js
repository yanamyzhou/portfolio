/**
 * Private case studies. This runs on Vercel's server before anything is sent, so without the right password the
 * browser never receives the page, its screenshots or its recording.
 *
 *   GET  /work/claris/   no pass: the password screen.  With a pass: the case study.
 *   POST /work/claris/   checks the password, and gives this browser a pass until it is closed (one pass opens both, as before).
 *
 * Only a fingerprint (SHA-256) of each password is kept here, never the password.
 */
import { next, rewrite } from '@vercel/functions/middleware';

const HASH = {
  claris: 'c2cd7e0abe1c5cea21a361042b779f565409dcd98e562e5bb5720c5e4d607ea7',
  jpmorganchase: 'c2cd7e0abe1c5cea21a361042b779f565409dcd98e562e5bb5720c5e4d607ea7',
};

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
const owner = (path) => (/^\/(images\/(night\/)?)?work\/claris(\/|$)|^\/videos\/claris-/.test(path) ? 'claris' : 'jpmorganchase');

const PRIVATE = { 'Cache-Control': 'private, no-cache', 'X-Robots-Tag': 'noindex' };

export default async function middleware(request) {
  const url = new URL(request.url), path = url.pathname;
  if (OPEN.test(path)) return next();
  const slug = owner(path), page = path.startsWith('/work/');

  if (page && request.method === 'POST') {
    const said = String((await request.formData().catch(() => new FormData())).get('password') ?? '').slice(0, 200);
    const ok = same(await sha(said), HASH[slug]), quiet = request.headers.get('x-quiet') === '1';
    await new Promise((r) => setTimeout(r, ok ? 0 : 500)); // slows down guessing
    const headers = new Headers({ 'Cache-Control': 'no-store' });
    if (ok) headers.append('Set-Cookie', `pass=${encodeURIComponent(said)}; Path=/; HttpOnly; Secure; SameSite=Lax`);
    if (quiet) return new Response(null, { status: ok ? 204 : 401, headers });
    headers.set('Location', `/work/${slug}/${ok ? '' : '?again'}`);
    return new Response(null, { status: 303, headers });
  }

  const cookie = (request.headers.get('cookie') ?? '').split(/;\s*/).find((c) => c.startsWith('pass='));
  let pass = '';
  try { pass = decodeURIComponent(cookie?.slice(5) ?? ''); } catch {}
  if (pass && same(await sha(pass), HASH[slug])) return next({ headers: PRIVATE });
  if (!page) return new Response('This picture is part of a private case study.', { status: 401, headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain' } });
  return rewrite(new URL(`/locked/${slug}/`, url), { headers: PRIVATE });
}
