/** The home page scene with its real depth, for the moving camera. Fetched after the page is readable. */
import { measured } from '../../district/district.mjs';
import { palette } from '../../district/paint.mjs';
export const GET = () => { const d = measured(); return new Response(JSON.stringify({ ...d, paint: [palette(d.names, false), palette(d.names, true)] }), { headers: { 'Content-Type': 'application/json' } }); };
