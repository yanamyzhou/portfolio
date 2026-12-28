/** The street in the footer, as one small file. It is fetched only when a visitor gets near the bottom of the page. */
import { scene, tramAtStop } from '../../district/street.mjs';
export const GET = () => new Response(JSON.stringify({ ...scene(), tram: tramAtStop() }), { headers: { 'Content-Type': 'application/json' } });
