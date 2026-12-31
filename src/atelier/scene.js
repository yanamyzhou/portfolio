/** Puts the desk together, points the camera, keeps the light, and draws only when something has changed. */
import { Color, DepthTexture, Group, Matrix4, Mesh, NearestFilter, OrthographicCamera, PerspectiveCamera, PlaneGeometry, Scene, UnsignedIntType, Vector3, WebGLRenderTarget, WebGLRenderer } from 'three';
import { lamp, later, layouts, light, rest, view } from './settings.js';
import { ease, lerp, rad } from './shapes.js';
import { foot, studio } from './paint.js';
import * as make from './objects.js';
import { drawLaptop, drawMonitor, drawTablet, sizes } from './screens.js';

const sheet = ([w, h], k) => Object.assign(document.createElement('canvas'), { width: Math.round(w * k), height: Math.round(h * k) });
const v3 = (a) => new Vector3(...a);

/** one renderer for the page: it moves from the hero to the footer instead of starting a second one */
export function press(canvas) {
  const r = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power', stencil: false });
  r.setClearColor(new Color(0), 0); r.outputColorSpace = 'srgb-linear'; r.autoClear = false; r.sortObjects = true; return r;
}

/** between objects the browser gets a turn, so building the desk never holds up a scroll or a tap */
const breathe = () => (globalThis.scheduler?.yield ? scheduler.yield() : new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }));

export async function atelier({ kind = 'hero', layout = 'wide', night = 0, crisp = 1, taps = 16 } = {}) {
  const hero = kind === 'hero', L = hero ? layouts[layout] : null, scene = new Scene(), at = (o, [x, z, turn = 0], y = 0) => { o.position.set(x, y, z); o.rotation.y = rad(turn); scene.add(o); return o; };
  const small = layout === 'small';
  const feet = hero ? [L.monitor && foot(L.monitor[0], L.monitor[1] - 1, 20.5, 17, L.monitor[2], 1.3), L.laptop && foot(...L.laptop.slice(0, 2), 31.3, 22.1, L.laptop[2], 1.5), L.keyboard && foot(...L.keyboard.slice(0, 2), 27.9, 11.5, L.keyboard[2], 1.1, .9), L.mouse && foot(...L.mouse.slice(0, 2), 7.8, 12.2, L.mouse[2], 3.6, 1), L.tablet && foot(...L.tablet.slice(0, 2), 29.4, 23, L.tablet[2], 1.3, .95), L.pencil && foot(...L.pencil.slice(0, 2), .9, 16.6, L.pencil[2], .4, .7), L.flowers && foot(...L.flowers.slice(0, 2), 6.6, 6.6, 0, 3.3, 1.05), L.tea && foot(...L.tea.slice(0, 2), 11, 11, 0, 5.5, .9), L.bunny && foot(...L.bunny.slice(0, 2), 8.4, 8.6, L.bunny[2], 3.6, 1), L.petal && foot(...L.petal.slice(0, 2), 3, 3, 0, 1.5, .55)].filter(Boolean)
    : [foot(...rest.laptop.slice(0, 2), 31.3, 22.1, rest.laptop[2], 1.5), foot(...rest.petal.slice(0, 2), 3, 3, 0, 1.5, .5), foot(...rest.tea.slice(0, 2), 11, 11, 0, 5.5, .9), foot(...rest.bunny.slice(0, 2), 8.4, 8.6, rest.bunny[2], 3.6, 1), rest.camera && foot(...rest.camera.slice(0, 2), 10, 3, rest.camera[2], .6, 1)].filter(Boolean);
  const paint = studio({ feet, taps, edge: hero ? null : [-35.5, -29, 999, 999, 14] }), { u } = paint, kit = paint.kit(), pics = [], live = {};
  if (hero) {
    await breathe(); at(make.desk(kit, L.desk), [0, 0]); { const [W, D] = L.desk, g = new PlaneGeometry(W + 60, D + 60); g.rotateX(-Math.PI / 2); const m = new Mesh(g, paint.ground(W / 2 - 1, D / 2 - 1)); m.position.set(3.2, -7.5, 2.6); m.renderOrder = -5; scene.add(m); } await breathe();
    const k = crisp, m = sheet(sizes.monitor, k * (small ? .8 : 1.1)), t = sheet(sizes.tablet, k * (small ? .8 : 1)); pics.push([drawMonitor, m], [drawTablet, t]);
    const mon = at(make.monitor(kit, paint, m), L.monitor); pics[0].push(mon.children.at(-1).userData.pic); const tab = at(make.tablet(kit, paint, t), L.tablet); pics[1].push(tab.children.at(-1).userData.pic);
    await breathe(); u.uGlowAt.value.set(L.monitor[0], 29, L.monitor[1] + 3); u.uGlowDir.value.set(Math.sin(rad(L.monitor[2])), -.05, Math.cos(rad(L.monitor[2]))).normalize();
    if (L.laptop) { const s = sheet(sizes.laptop, k * .9), o = at(make.laptop(kit, paint, s), L.laptop); pics.push([drawLaptop, s, o.userData.pic]); await breathe(); }
    if (L.keyboard) { at(make.keyboard(kit), L.keyboard); await breathe(); } if (L.mouse) at(make.mouse(kit), L.mouse); if (L.pencil) at(make.pencil(kit), L.pencil);
    await breathe(); live.flowers = at(make.flowers(paint), L.flowers); await breathe(); at(make.fallen(paint), L.petal, .02); await breathe(); live.tea = at(make.tea(paint, .84), L.tea); await breathe(); live.bunny = at(make.bunny(paint), L.bunny);
  } else {
    at(make.desk(kit, [130, 90], { cut: (x, z) => ease(-34, -22, x - 26) * ease(-26, -17, z - 14) }), [-26, -14]); u.uGlowAt.value.set(0, -200, 0);
    await breathe(); live.lap = at(make.laptop(kit, paint, null, 0), rest.laptop); await breathe(); live.tea = at(make.tea(paint, .11), rest.tea); await breathe(); live.bunny = at(make.bunny(paint), rest.bunny); await breathe(); if (rest.camera) at(make.camera(kit), rest.camera); live.peony = at(make.cutPeony(paint), rest.peony, 1.72); at(make.fallen(paint, 9), rest.petal, .02);
  }

  // ---------- light ----------
  const sun = new OrthographicCamera(-112, 112, 74, -74, 1, 420), S = small ? 1024 : 2048, map = new WebGLRenderTarget(S, S, { depthTexture: new DepthTexture(S, S, UnsignedIntType), minFilter: NearestFilter, magFilter: NearestFilter });
  map.depthTexture.minFilter = map.depthTexture.magFilter = NearestFilter; u.uShadow.value = map.depthTexture; u.uSun.value = new Matrix4(); u.uTexel.value = 1 / S;
  const reach = hero ? 1 : .5; sun.left *= reach; sun.right *= reach; sun.top *= reach; sun.bottom *= reach; sun.updateProjectionMatrix();
  let dusk = -1, stale = true;
  const setLight = (t) => {
    if (t === dusk) return; dusk = t; const a = light.day, b = light.night, m = (x, k) => x.value.set(...a[k].map((q, i) => lerp(q, b[k][i], t)));
    m(u.uTo, 'to'); u.uTo.value.normalize(); m(u.uKey, 'key'); m(u.uFill, 'fill'); m(u.uBounce, 'bounce'); m(u.uGlow, 'glow'); u.uFall.value = lerp(a.falloff, b.falloff, t); u.uSheen.value = lerp(a.sheen, b.sheen, t); u.uVeil.value = lerp(a.veil, b.veil, t); u.uGround.value.set(...a.ground.map((q, i) => lerp(q, b.ground[i], t))); if (!hero) { u.uKey.value.set(...later.key.map((q, i) => lerp(q, b.key[i], t))); u.uFill.value.set(...later.fill.map((q, i) => lerp(q, b.fill[i], t))); } u.uBright.value = lerp(a.screen, b.screen, t); u.uReach.value = lamp.reach * (hero ? 1 : .8); u.uLamp.value.set(...(hero ? lamp.at : [-34, 40, 2])); if (small) u.uLamp.value.x = -50; paint.inks(ease(0, 1, t)); stale = true;
  };
  setLight(night);
  const shadows = (r) => {
    sun.position.copy(u.uTo.value).multiplyScalar(210); sun.up.set(0, 0, -1); sun.lookAt(0, 0, 0); sun.updateMatrixWorld(); u.uSun.value.multiplyMatrices(sun.projectionMatrix, sun.matrixWorldInverse);
    const swap = []; scene.traverse((o) => { if (!o.isMesh) return; swap.push([o, o.material, o.visible]); if (o.userData.casts) { let g = o.parent; while (g && !g.userData.kit) g = g.parent; o.material = g.userData.kit.depth; } else o.visible = false; });
    r.setRenderTarget(map); r.clear(); r.render(scene, sun); r.setRenderTarget(null); swap.forEach(([o, m, s]) => { o.material = m; o.visible = s; }); stale = false;
  };

  // ---------- camera ----------
  const cam = new PerspectiveCamera(hero ? view.fov : rest.fov, 2, 10, 2000), marks = [];
  if (hero) { const [W, D] = L.desk; for (const x of [-W / 2, 0, W / 2]) for (const z of [-D / 2, D / 2 + (x ? 0 : 1.2)]) marks.push([x * (z > 0 && x ? 1.01 : 1), z > 0 ? -5.5 : 0, z + (z > 0 ? 3 : 0)]); const f = L.flowers, m = L.monitor; marks.push([f[0] - 23.5, 45, f[1]], [f[0] - 8, 46, f[1]], [m[0] - 31, 49, m[1] - 3], [m[0] + 31, 49, m[1] - 3]); }
  else marks.push([-36, 0, -10], [-24, 17, 0], [25, 22, 7], [39, -3, 31], [-37, -3, 32], [39, 0, -12], [-36, 0, 24]);
  const pts = marks.map(v3), path = []; let box = [2, 1];
  const aim = (up, round, d, x, y, sx = 0, sy = 0) => { const e = rad(up + sy), a = rad(round + sx); cam.position.set(x + Math.sin(a) * Math.cos(e) * d, y + Math.sin(e) * d, Math.cos(a) * Math.cos(e) * d); cam.lookAt(x, y, 0); cam.updateMatrixWorld(); };
  const q = new Vector3();
  /** the distance and center that keep the whole desk in the picture, for a given height of the camera */
  const frame = (up, round) => { let d = 420, x = 0, y = 6, b; for (let i = 0; i < 14; i++) { aim(up, round, d, x, y); b = [9, -9, 9, -9]; for (const p of pts) { q.copy(p).project(cam); b[0] = Math.min(b[0], q.x); b[1] = Math.max(b[1], q.x); b[2] = Math.min(b[2], q.y); b[3] = Math.max(b[3], q.y); } const half = Math.tan(rad(cam.fov / 2)) * d; x += (b[0] + b[1]) / 2 * half * cam.aspect; y += (b[2] + b[3]) / 2 * half / Math.max(.4, Math.cos(rad(up))); d *= lerp(1, Math.max((b[1] - b[0]) / 2, (b[3] - b[2]) / 2) / .955, .8); } return [d, x, y]; };
  const turn = (p) => { const s = view.small, f = small ? { up: s.up, round: s.round } : view.from, t = small ? { up: s.toUp, round: s.toRound } : view.to, k = p * p * (3 - 2 * p) * .55 + p * .45; return [lerp(f.up, t.up, k), lerp(f.round, t.round, k)]; };
  const size = (w, h, dpr) => {
    cam.aspect = w / h; cam.updateProjectionMatrix(); path.length = 0; if (hero) for (let i = 0; i <= 10; i++) path.push(frame(...turn(i / 10))); else path.push(frame(rest.up, rest.round)); box = [w, h];
    u.uPx.value.set(2 / w, 2 / h); u.uScale.value = dpr; u.uLine.value = hero ? L.line * Math.min(1.12, Math.max(.72, w / (small ? 390 : 1060))) : Math.min(1.1, w / 420);
  };

  // ---------- state ----------
  const now = { p: 0, sx: 0, sy: 0 }; let drawn = [-9, -9];
  const look = () => { if (!path.length) return; const i = now.p * (path.length - 1), a = Math.min(path.length - 1, Math.floor(i)), b = Math.min(path.length - 1, a + 1), t = i - a, f = path[a].map((x, j) => lerp(x, path[b][j], t)); aim(...(hero ? turn(now.p) : [rest.up, rest.round]), f[0], f[1], f[2], now.sx, now.sy); u.uEye.value.copy(cam.position); cam.near = f[0] * .55; cam.far = f[0] * 1.6; cam.updateProjectionMatrix(); };
  const screens = (force) => { if (!pics.length || (!force && Math.abs(drawn[0] - now.p) < .0004 && drawn[1] === dusk)) return; for (const [f, c, t] of pics) { f(c, now.p, dusk); t.needsUpdate = true; } drawn = [now.p, dusk]; };
  return {
    scene, cam, live, now, size, setLight, get dusk() { return dusk; }, sweep: (x) => { u.uSweep.value = x; }, touch: () => { stale = true; }, redraw: () => { drawn = [-9, -9]; },
    /** where an object is in the picture, in css px */
    spot: (o, x = 0, y = 0, z = 0) => { q.set(x, y, z); o.localToWorld(q); q.project(cam); return [(q.x * .5 + .5) * box[0], (.5 - q.y * .5) * box[1]]; },
    /** gets everything the first frame needs, a piece at a time */
    ready: async (r) => { look(); scene.updateMatrixWorld(); await r.compileAsync(scene, cam); for (const one of [...r.info.programs]) { await breathe(); one.getUniforms(); } await breathe(); shadows(r); for (const pic of pics) { await breathe(); pic[0](pic[1], now.p, dusk); pic[2].needsUpdate = true; r.initTexture(pic[2]); } drawn = [now.p, dusk]; await breathe(); },
    render: (r) => { look(); screens(); scene.updateMatrixWorld(); if (stale) shadows(r); r.setRenderTarget(null); r.clear(); r.render(scene, cam); },
    dispose: () => { map.dispose(); map.depthTexture.dispose(); u.uPaper.value.dispose(); scene.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); o.userData.pic?.dispose(); }); },
  };
}
