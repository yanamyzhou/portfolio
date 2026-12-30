/** Draws one frame of the desk at any size. Used to make the still pictures in public/images/atelier (see stills.py). */
import { atelier, press } from '../../src/atelier/scene.js';
let r, scenes = {};
window.frame = async ({ kind = 'hero', layout = 'wide', night = 0, p = 0, w = 1100, h = 450, dpr = 2, taps = 20, lid = 0, zoom = null }) => {
  await document.fonts.load('600 20px "Instrument Sans Variable"'); await document.fonts.load('450 20px "Instrument Sans Variable"');
  const c = document.querySelector('canvas'); r ??= press(c); const key = kind + layout; const s = scenes[key] ??= await atelier({ kind, layout, night, crisp: 1.5, taps });
  s.cam.clearViewOffset(); r.setPixelRatio(dpr); r.setSize(w, h); s.size(w, h, dpr); s.setLight(night); s.now.p = p; if (s.live.lap) { s.live.lap.userData.lid.rotation.x = -lid * Math.PI / 180; s.touch(); }
  if (zoom) s.cam.setViewOffset(w, h, ...zoom); else s.cam.clearViewOffset();
  s.redraw(); s.render(r); return [r.info.render.calls, r.info.render.triangles, c.toDataURL('image/png').length];
};
window.ready = true;
