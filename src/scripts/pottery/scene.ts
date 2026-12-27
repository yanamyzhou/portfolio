/** Everything you see: the wheel, the clay and glaze surface, studio light, kiln glow and the gallery pedestal. */
import {
  HemisphereLight, BackSide, BoxGeometry, CanvasTexture, Color, DirectionalLight, Group, LatheGeometry, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial,
  NeutralToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, PMREMGenerator, PointLight, RepeatWrapping, Scene, ShadowMaterial, SRGBColorSpace, Vector2, WebGLRenderer,
} from 'three';
import type { Clay } from './clay';
import type { GlazeCoat } from './glaze';

const GLSL = /* glsl */ `
  uniform sampler2D uA, uB;
  uniform float uFinish, uFired, uHeat, uWet, uHover, uHoverA, uTall;
  uniform vec3 uClay, uBisque;
  varying vec3 vPot, vObj;
  float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
  vec3 h33(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.xxy+p.yxx)*p.zyx); }
  float n3(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); i+=57.;
    return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
  float dots(vec3 p,float keep){ vec3 i=floor(p),f=fract(p); vec3 r=h33(i+91.); float s=h31(i+13.); return s<keep ? 1.-smoothstep(.05+.16*r.x,.12+.2*r.x,length(f-.3-.4*r)) : 0.; }
  float cracks(vec3 p){ vec3 i=floor(p),f=fract(p); float a=9.,b=9.;
    for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){ vec3 g=vec3(x,y,z); float d=length(g+h33(i+g+40.)-f); if(d<a){b=a;a=d;}else if(d<b)b=d; }
    return 1.-smoothstep(.0,.05,b-a); }
  vec3 bump(vec3 n,float h){ vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,n),r2=cross(n,sx); float d=dot(sx,r1);
    return normalize(abs(d)*n-sign(d)*(dFdx(h)*r1+dFdy(h)*r2)); }
  float gCov,gRough,gCoat,gBump;
`;
// the surface, worked out once per pixel and then handed to the physical material
const SURFACE = /* glsl */ `
  {
    float v = vPot.z > .5 ? .985 : vPot.y;
    vec4 A = texture2D(uA, vec2(vPot.x, v)), B = texture2D(uB, vec2(vPot.x, v));
    vec3 p = vObj;
    float ring = n3(vec3(p.x*1.4, p.y*30.+.8*sin(vPot.x*6.2832), p.z*1.4)), fine = n3(p*46.), grit = n3(p*120.), cloud = n3(vec3(p.x*2.6,p.y*1.5,p.z*2.6))*.6+n3(vec3(p.x*7.,p.y*3.4,p.z*7.))*.4;
    // the foot stays bare, like a real pot that has to stand in a kiln
    float foot = smoothstep(.035,.06, p.y + (n3(p*3.)-.5)*.035);
    gCov = smoothstep(.3,.62, A.a + (fine-.5)*.16) * foot;
    vec3 clay = mix(uClay, uBisque, uFired);
    clay *= mix(1., .84, uWet) * (.94 + .1*ring) * (.96 + .08*grit);
    clay = mix(clay, clay*.62, dots(p*34.,.16)*.5*uFired);
    vec3 g = A.rgb;
    float lum = dot(g, vec3(.3,.59,.11));
    g *= 1. + (cloud-.5)*(.16+.75*B.g);                               // clouding
    g = mix(g, g*g*1.1, (1.-ring)*(.1+.35*B.b)*uFired);              // pools darker in the grooves
    g = mix(g, lum>.12 ? vec3(.15,.075,.035) : vec3(.42,.25,.12), max(dots(p*21.,.34), dots(p*43.+7.,.2)*.8)*B.r*.8);  // iron speckle
    g = mix(g, g*.5, B.b*uFired*cracks(p*vec3(12.5,11.,12.5)+cloud*.5)*.5);       // crackle
    g *= 1. - B.a*(grit*.22);
    float lip = smoothstep(.972,1.,vPot.y)*(1.-vPot.z);
    g = mix(g, mix(g, clay, .5), lip*.55*uFired);                     // breaks thin over the lip
    g = mix(mix(vec3(lum), g, .74)*1.06+.02, g, .35+.65*uFired);      // raw glaze is chalky until it is fired
    diffuseColor.rgb = mix(clay, g, gCov);
    diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.45,.17,.28), uHoverA*.2*exp(-pow((vPot.y-uHover)*uTall/.05,2.))*(1.-vPot.z));
    diffuseColor.rgb *= mix(1., mix(.34, 1., smoothstep(-.1, 1., 1.-(uTall-p.y)/max(.5,uTall))), step(.75, vPot.z));   // it is darker down inside
    diffuseColor.rgb *= 1. - .3*exp(-p.y*16.)*(1.-vPot.z);                                    // and where it meets the wheel
    float fr = mix(mix(.86,.44,smoothstep(0.,.5,uFinish)), .13, smoothstep(.5,1.,uFinish));
    fr = min(1., mix(max(fr,.3), fr, uFired) + B.a*.24 + (fine-.5)*.06);
    gRough = mix(mix(.84,.4,uWet) + (grit-.5)*.1, fr, gCov);
    gCoat = mix(uWet*.3, smoothstep(.2,1.,uFinish)*(1.-.75*B.a)*(.55+.45*uFired), gCov);
    gBump = (ring*.0105 + fine*.0012 + grit*.00035)*(1.-gCov*.45*uFinish) + gCov*.007 - B.b*gCov*.001 + B.a*gCov*grit*.002;
  }
`;

function noiseTex(size: number, draw: (c: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d')!);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

export type View = { span: number; wide: number; look: number; tilt: number };

export class Stage {
  renderer: WebGLRenderer;
  scene = new Scene();
  camera = new PerspectiveCamera(24, 1, 0.1, 40);
  pot = new Group();
  wheel = new Group();
  pedestal = new Group();
  key: DirectionalLight;
  kiln = new PointLight('#FF8A3D', 0, 6, 1.6);
  fill = new HemisphereLight('#FFF6F0', '#EBCFC4', 0.75);
  shift = 0; // where the piece sits: 0 middle, positive moves it right (share of the width)
  view: View = { span: 2.7, wide: 3, look: 0.5, tilt: 0.24 };
  u = {
    uA: { value: null as any }, uB: { value: null as any }, uFinish: { value: 0.5 }, uFired: { value: 0 }, uHeat: { value: 0 }, uWet: { value: 1 },
    uHover: { value: 0 }, uHoverA: { value: 0 }, uTall: { value: 1 }, uClay: { value: new Color('#CDBAB0') }, uBisque: { value: new Color('#E2D3C6') },
  };
  private w = 1; private h = 1;
  private contact: Mesh;
  private floor: Mesh;
  private foot: Mesh;

  constructor(canvas: HTMLCanvasElement, clay: Clay, coat: GlazeCoat, dpr: number) {
    const r = (this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' }));
    r.setPixelRatio(dpr); r.setClearColor(0, 0);
    r.toneMapping = NeutralToneMapping; r.toneMappingExposure = 0.88;
    r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap;
    this.u.uA.value = coat.texA; this.u.uB.value = coat.texB;

    // a small photo studio, only used for reflections: one tall window, one soft fill, a warm floor
    const room = new Scene(), pane = (color: string, k: number, w: number, h: number, x: number, y: number, z: number) => {
      const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(color).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0.6, 0); room.add(m);
    };
    room.add(new Mesh(new BoxGeometry(14, 10, 14), new MeshBasicMaterial({ color: new Color('#EFE6E2').multiplyScalar(0.42), side: BackSide })));
    pane('#FFFFFF', 26, 1, 4.4, -4.5, 2.7, 2.7); pane('#FFFFFF', 26, 1, 4.4, -3.3, 2.7, 4);
    pane('#FFE9E4', 2.2, 3, 4, 5.4, 1.8, 1.5); pane('#FFFFFF', 3, 5, 5, 0, 4.9, 0); pane('#E9D6CC', 1.5, 14, 14, 0, -4.8, 0);
    const pm = new PMREMGenerator(r); this.scene.environment = pm.fromScene(room, 0.025).texture; this.scene.environmentIntensity = 0.46; pm.dispose();

    this.key = new DirectionalLight('#FFF4EA', 1.75);
    this.key.position.set(-3.9, 5.1, 2.9); this.key.target.position.set(0, 0.5, 0);
    this.key.castShadow = true; this.key.shadow.mapSize.set(1024, 1024); this.key.shadow.radius = 5; this.key.shadow.bias = -0.0006; this.key.shadow.normalBias = 0.03;
    const c = this.key.shadow.camera; c.left = -2.8; c.right = 2.8; c.top = 3.4; c.bottom = -2.6; c.near = 1; c.far = 14;
    this.kiln.position.set(0, 0.9, 2.7);
    this.scene.add(this.key, this.key.target, this.kiln, this.fill, this.pot, this.wheel, this.pedestal);

    const mat = new MeshPhysicalMaterial({ color: '#fff', roughness: 1, clearcoat: 1, clearcoatRoughness: 0.08, ior: 1.5 });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, this.u);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aPot;\nvarying vec3 vPot, vObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPot = aPot; vObj = position;');
      s.fragmentShader = s.fragmentShader
        .replace('#include <clipping_planes_pars_fragment>', '#include <clipping_planes_pars_fragment>\n' + GLSL)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + SURFACE)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = gRough;')
        .replace('#include <normal_fragment_maps>', 'normal = bump(normal, gBump);')
        .replace('#include <clearcoat_normal_fragment_begin>', '#include <clearcoat_normal_fragment_begin>\n clearcoatNormal = normalize(mix(nonPerturbedNormal, normal, .28));')
        .replace('#include <emissivemap_fragment>', `
          float rim = 1. - abs(dot(normalize(vViewPosition), normal));
          totalEmissiveRadiance += uHeat * mix(vec3(1.,.34,.08), vec3(.62,.06,.01), smoothstep(.1,.95,rim)) * (.35 + .65*vPot.y) * (.7 + .6*n3(vObj*2.6)) * 1.15;`)
        .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.clearcoat = saturate(gCoat); material.clearcoatRoughness = mix(.3,.05,uFinish);');
    };
    const vase = new Mesh(clay.geometry, mat); vase.castShadow = vase.receiveShadow = true; vase.frustumCulled = false; this.pot.add(vase);

    // the wheel: a plaster bat with finger grooves, on a dusty rose head
    const grooves = noiseTex(512, (g) => {
      g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 46; i++) { const k = Math.round(128 + 40 * Math.sin(i * 1.7)); g.strokeStyle = `rgb(${k},${k},${k})`; g.lineWidth = 2; g.beginPath(); g.arc(256, 256, 12 + i * 5.2, 0, 7); g.stroke(); }
      for (let i = 0; i < 2600; i++) { const k = 110 + Math.random() * 40; g.fillStyle = `rgba(${k},${k},${k},.6)`; g.fillRect(Math.random() * 512, Math.random() * 512, 1.6, 1.6); }
    });
    const lathe = (pts: number[][]) => new LatheGeometry(pts.map(([x, y]) => new Vector2(x, y)), 96);
    const plaster = new MeshStandardMaterial({ color: '#E9DFDA', roughness: 0.86 });
    const disc = lathe([[0, -0.075], [1.17, -0.075], [1.2, -0.062], [1.205, -0.02], [1.19, -0.004], [1.17, 0], [0, 0]]);
    // lay the groove picture flat on the bat
    const dp = disc.attributes.position, du = disc.attributes.uv;
    for (let i = 0; i < dp.count; i++) du.setXY(i, 0.5 + dp.getX(i) / 2.42, 0.5 + dp.getZ(i) / 2.42);
    plaster.bumpMap = grooves; plaster.bumpScale = 1.6;
    const bat = new Mesh(disc, plaster); bat.receiveShadow = bat.castShadow = true;
    // a few dried drips so you can see it turning
    const slip = new MeshStandardMaterial({ color: '#C6B2A7', roughness: 0.9 });
    for (const [a, d, s] of [[0.4, 0.98, 0.05], [0.55, 1.05, 0.026], [2.5, 0.92, 0.038], [4.3, 1.04, 0.045], [4.42, 0.95, 0.02]]) {
      const m = new Mesh(lathe([[s, 0], [s * 0.8, 0.008], [s * 0.4, 0.012], [0, 0.013]]), slip); m.position.set(Math.cos(a) * d, 0, Math.sin(a) * d); m.scale.x = 1.5; m.rotation.y = -a; m.receiveShadow = true; bat.add(m);
    }
    const head = new Mesh(lathe([[0, -0.2], [1.24, -0.2], [1.285, -0.185], [1.3, -0.15], [1.3, -0.11], [1.285, -0.085], [1.25, -0.075], [0, -0.075]]), new MeshPhysicalMaterial({ color: '#B98391', roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.35 }));
    const shaft = new Mesh(lathe([[0.62, -0.5], [0.58, -0.48], [0.4, -0.42], [0.34, -0.34], [0.35, -0.2]]), new MeshStandardMaterial({ color: '#9E6F7D', roughness: 0.5 }));
    const spin = new Group(); spin.name = 'spin'; spin.add(bat); head.castShadow = shaft.castShadow = head.receiveShadow = shaft.receiveShadow = true; this.wheel.add(spin, head, shaft);

    // the gallery pedestal: pale limestone
    const stone = noiseTex(512, (g) => {
      g.fillStyle = '#E9E2DB'; g.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 5200; i++) { const k = Math.random(); g.fillStyle = k > 0.5 ? `rgba(255,252,248,${Math.random() * 0.4})` : `rgba(150,132,122,${Math.random() * 0.24})`; g.beginPath(); g.ellipse(Math.random() * 512, Math.random() * 512, Math.random() * 3.4, Math.random() * 1.3, 0, 0, 7); g.fill(); }
    });
    stone.wrapS = stone.wrapT = RepeatWrapping; stone.repeat.set(4, 1);
    const ped = new Mesh(lathe([[0, -0.92], [1, -0.92], [1, -0.05], [0.994, -0.022], [0.978, -0.006], [0.955, 0], [0, 0]]), new MeshStandardMaterial({ map: stone, bumpMap: stone, bumpScale: 1.2, roughness: 0.93 }));
    ped.castShadow = ped.receiveShadow = true; this.pedestal.add(ped); this.pedestal.visible = false;

    this.floor = new Mesh(new PlaneGeometry(9, 7), new ShadowMaterial({ opacity: 0.13, color: '#5A2F45' })); this.floor.rotation.x = -Math.PI / 2; this.floor.receiveShadow = true;
    const soft = noiseTex(256, (g) => { g.clearRect(0, 0, 256, 256); const q = g.createRadialGradient(128, 128, 0, 128, 128, 128); q.addColorStop(0, 'rgba(90,47,69,.5)'); q.addColorStop(0.45, 'rgba(90,47,69,.24)'); q.addColorStop(1, 'rgba(90,47,69,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
    this.contact = new Mesh(new PlaneGeometry(3.3, 3.3), new MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, toneMapped: false })); this.contact.rotation.x = -Math.PI / 2;
    // the soft dark line right where the clay sits
    this.foot = new Mesh(new PlaneGeometry(1, 1), new MeshBasicMaterial({ map: soft, transparent: true, depthWrite: false, toneMapped: false })); this.foot.rotation.x = -Math.PI / 2; this.foot.position.y = 0.006;
    this.scene.add(this.floor, this.contact, this.foot);
    this.ground(-0.5);
  }
  /** on a dark page a shadow has to be darker than the page, or it glows */
  night(on: boolean) {
    (this.floor.material as ShadowMaterial).color.set(on ? '#0B070E' : '#5A2F45');
    for (const m of [this.contact, this.foot]) (m.material as MeshBasicMaterial).color.set(on ? '#1C1820' : '#fff');
  }
  ground(y: number) { this.floor.position.y = y; this.contact.position.y = y + 0.004; }
  gallery(on: boolean, foot = 0.6) {
    this.wheel.visible = !on; this.pedestal.visible = on;
    const s = Math.max(0.8, foot + 0.26); this.pedestal.scale.set(s, 1, s);
    this.contact.scale.setScalar(on ? s * 0.92 : 1); this.ground(on ? -0.92 : -0.5);
  }
  /** 0 is daylight, 1 is a dark room with the kiln going */
  mood(dim: number, heat: number) {
    this.key.intensity = 1.75 * (1 - dim * 0.93); this.fill.intensity = 0.75 * (1 - dim * 0.88); this.scene.environmentIntensity = 0.46 * (1 - dim * 0.86);
    this.kiln.intensity = heat * 11; this.u.uHeat.value = heat;
    (this.floor.material as ShadowMaterial).opacity = 0.13 * (1 - dim); (this.contact.material as MeshBasicMaterial).opacity = 1 - dim * 0.5;
  }
  size(w: number, h: number) { this.w = w; this.h = h; this.renderer.setSize(w, h, false); this.aim(); }
  aim(w = this.w, h = this.h, shift = this.shift) {
    const { camera: c, view: v } = this, k = 2 * Math.tan((c.fov * Math.PI) / 360), free = w * (1 - 2 * Math.abs(shift));
    const d = Math.max(v.span / k, (v.wide * h) / free / k);
    c.aspect = w / h;
    c.position.set(0, v.look + Math.sin(v.tilt) * d, Math.cos(v.tilt) * d); c.lookAt(0, v.look, 0);
    c.setViewOffset(w, h, -shift * w, 0, w, h); // also refreshes the projection
    c.updateMatrixWorld();
  }
  sit(foot: number) { this.foot.scale.setScalar(Math.min(foot * 3.5, this.pedestal.visible ? this.pedestal.scale.x * 1.88 : 2.32)); }
  render() { this.renderer.render(this.scene, this.camera); }

  /** A clean picture of the piece, with nothing from the page in it */
  photo(name: string, view: View): HTMLCanvasElement {
    const W = 2400, H = 3000, r = this.renderer, dpr = r.getPixelRatio(), was = this.view, hover = this.u.uHoverA.value, dark = document.documentElement.dataset.theme === 'dark';
    this.night(false); // the saved card always has a light backdrop
    this.u.uHoverA.value = 0; this.view = view; r.setPixelRatio(1); r.setSize(W, H, false); this.aim(W, H, 0); this.render(); this.night(dark);
    const out = document.createElement('canvas'); out.width = W; out.height = H;
    const g = out.getContext('2d')!, wall = g.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, '#FBF9F7'); wall.addColorStop(0.62, '#F7F1EE'); wall.addColorStop(1, '#F1E7E4'); g.fillStyle = wall; g.fillRect(0, 0, W, H);
    const lamp = g.createRadialGradient(W * 0.36, H * 0.3, 0, W * 0.36, H * 0.3, W * 0.75); lamp.addColorStop(0, 'rgba(255,255,255,.85)'); lamp.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = lamp; g.fillRect(0, 0, W, H);
    g.drawImage(r.domElement, 0, 0);
    this.view = was; this.u.uHoverA.value = hover; r.setPixelRatio(dpr); r.setSize(this.w, this.h, false); this.aim(); this.render();
    const font = (px: number, wt: number) => `${wt} ${px}px "Figtree Variable", Figtree, system-ui, sans-serif`;
    g.textAlign = 'center'; g.fillStyle = '#733559'; let px = 92; g.font = font(px, 500);
    const title = name || 'One of a kind.'; while (g.measureText(title).width > W * 0.8 && px > 40) g.font = font((px -= 4), 500);
    g.fillText(title, W / 2, H - 262); g.fillStyle = '#836A79'; g.font = font(50, 400); g.fillText(name ? 'One of a kind. Made by you.' : 'Made by you.', W / 2, H - 168);
    return out;
  }
}
