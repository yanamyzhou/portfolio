/**
 * Make your own tea: tap or drag pearls, tea, milk and foam into the cup, in any order (foam goes on last).
 * The drink is drawn on a canvas from hand painted layers.
 */
const el = (h) => {
    const t = document.createElement('template');
    t.innerHTML = h.trim();
    return t.content.firstElementChild;
  },
  $ = (s, r = document) => r.querySelector(s),
  still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const AT = new Image(),
  PE = new Image();
const COL = {
    back: 0,
    body: 1,
    rimb: 2,
    rim: 3,
    foam: 4,
    straw: 5,
    pot: 6,
    carton: 7,
    bowl: 8,
    wall: 9,
    tea: 10,
    milk: 11,
    pitch: 12,
  },
  cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  io = (t) => t * t * (3 - 2 * t),
  ou = (t) => 1 - (1 - t) ** 3;
/* The drink. Units match the painted art: cup rim at y 30, base at y 119, ground at y 122 */
const SL = [
  [32.5, 111],
  [44, 112],
  [55.5, 111],
  [30, 102],
  [39.4, 102.6],
  [49, 102.6],
  [58.2, 102],
  [33.2, 93],
  [44, 93.4],
  [54.8, 93],
];
class Tea {
  constructor(host, o = {}) {
    this.o = o;
    this.x0 = o.x0 ?? -74;
    this.x1 = o.x1 ?? 176;
    this.y0 = -62;
    this.y1 = o.y1 ?? 130;
    this.cv = el('<canvas class="tea-cv" aria-hidden="true"></canvas>');
    host.prepend(this.cv);
    this.x = this.cv.getContext('2d');
    this.home = o.home?.() || {};
    this.clear();
    this.on = false;
    this.busy = false;
    this.dead = false;
    this.jobs = new Set();
    this.host = host;
    this.ro = new ResizeObserver(() => this.fit());
    this.ro.observe(host);
    this.fit();
    this.ob = new IntersectionObserver((e) => {
      const v = e[0].isIntersecting;
      if (v && !this.on) {
        this.on = true;
        this.t0 = 0;
        requestAnimationFrame((t) => this.tick(t));
        this.o.seen?.();
      } else if (!v) this.on = false;
    });
    this.ob.observe(host);
  }
  clear() {
    this.L = 0;
    this.tL = 0;
    this.mix = 0;
    this.tea = 0;
    this.mlk = 0;
    this.w = 0;
    this.wp = 0;
    this.foam = 0;
    this.straw = 0;
    this.xr = 0;
    this.sq = 0;
    this.sv = 0;
    this.p = [];
    this.fl = [];
    this.cloud = [];
    this.st = null;
    this.pr = {};
    this.has = {};
  }
  fit() {
    this.home = this.busy ? this.home : this.o.home?.() || {};
    const u = (this.u = parseFloat(getComputedStyle(this.host).getPropertyValue('--u')) || 1.2),
      d = Math.min(2.5, (devicePixelRatio || 1) * 1.2),
      W = (this.x1 - this.x0) * u,
      H = (this.y1 - this.y0) * u;
    this.cv.width = W * d;
    this.cv.height = H * d;
    Object.assign(this.cv.style, {
      width: W + 'px',
      height: H + 'px',
      left: this.x0 * u + 'px',
      top: this.y0 * u + 'px',
    });
    this.k = u * d;
    this.draw(performance.now());
  }
  run(ms, f) {
    return new Promise((r) => {
      const j = { s: null, ms: still ? 1 : ms, f, r };
      this.jobs.add(j);
      if (!this.on) ((this.on = true), requestAnimationFrame((t) => this.tick(t)));
    });
  }
  tick(t) {
    if (this.dead || !this.on) return;
    const dt = Math.min(32, this.t0 ? t - this.t0 : 16) / 16.7;
    this.t0 = t;
    for (const j of [...this.jobs]) {
      j.s ??= t;
      const k = cl((t - j.s) / j.ms);
      j.f(k);
      if (k >= 1) {
        this.jobs.delete(j);
        j.r();
      }
    }
    this.L += (this.tL - this.L) * Math.min(1, 0.07 * dt);
    this.wp += 0.17 * dt;
    this.w *= 0.975 ** dt;
    this.sv += (-this.sq * 0.13 - this.sv * 0.17) * dt;
    this.sq += this.sv * dt;
    for (const p of this.p) {
      if (p.go) {
        continue;
      }
      if (!p.in) {
        p.v += 0.52 * dt;
        p.y += p.v * dt;
        p.x += (p.tx - p.x) * 0.07 * dt;
        const wt = this.sy() < p.y;
        if (wt) p.v *= 0.9;
        if (p.y >= p.ty) {
          p.y = p.ty;
          if (p.v > 1.3) {
            p.v *= -0.34;
          } else {
            p.in = true;
            p.v = 0;
          }
        }
      }
    }
    for (const f of this.fl) {
      if (!f.in) {
        f.v = Math.min(1.6, f.v + 0.06 * dt);
        f.y += f.v * dt;
        f.a += 0.03 * dt;
        f.x += Math.sin(f.y * 0.12 + f.s) * 0.28 * dt;
        const s = this.sy();
        if (this.L > 0.06 && f.y > s - 1) {
          f.in = true;
          this.w = Math.max(this.w, 1);
        } else if (f.y >= f.ty) {
          f.y = f.ty;
          f.in = true;
        }
      } else if (this.L > 0.06) {
        f.y += (Math.min(f.ty, this.sy() - 1 + Math.sin(this.wp * 0.4 + f.s) * 0.6) - f.y) * 0.14 * dt;
      }
    }
    for (const c of this.cloud) {
      c.l += 0.0125 * dt;
      c.y += c.v * dt;
      c.v *= 0.985;
      c.x += c.h * dt;
    }
    this.cloud = this.cloud.filter((c) => c.l < 1);
    this.draw(t);
    requestAnimationFrame((q) => this.tick(q));
  }
  sy() {
    return 118.5 - this.L * 78;
  }
  im(n, x, y, a = 1, s = 1, r = 0, cx = 52, cy = 70) {
    const c = this.x,
      f = this.fr;
    if (a <= 0) return;
    c.save();
    c.globalAlpha *= a;
    c.translate(x + cx, y + cy);
    c.rotate(r);
    c.scale(s, s);
    c.drawImage(AT, COL[n] * 312, f * 420, 312, 420, -cx, -cy, 104, 140);
    c.restore();
  }
  draw(t) {
    const c = this.x,
      k = this.k;
    if (!AT.complete || !AT.naturalWidth) return;
    this.fr = still ? 0 : Math.floor(t / 290) % 2;
    c.setTransform(k, 0, 0, k, -this.x0 * k, -this.y0 * k);
    c.clearRect(this.x0, this.y0, this.x1 - this.x0, this.y1 - this.y0);
    const sh = (x, w, a) => {
      c.save();
      c.globalAlpha = a;
      c.fillStyle = '#6B4A48';
      c.beginPath();
      c.ellipse(x, 121.6, w, 2.1, 0, 0, 7);
      c.fill();
      c.restore();
    };
    for (const n in this.home) {
      const h = this.home[n],
        v = this.pr[n],
        q = this.hide === n ? 1 : v ? (v.dx || v.dy ? 1 : v.k) : 0;
      c.save();
      c.translate(0, (h[3] || 122) - 122);
      sh(h[0], 15 * h[2], 0.12 * (1 - q));
      c.restore();
    }
    sh(44, 23, 0.14);
    const SF = typeof this.o.shelf === 'function' ? this.o.shelf() : [12, this.o.shelf, 124];
    if (SF && SF[1] && Object.keys(this.home).length) {
      c.lineCap = 'round';
      c.strokeStyle = '#EBCBD6';
      c.lineWidth = 2.6;
      c.beginPath();
      c.moveTo(SF[0], SF[2]);
      c.lineTo(SF[1], SF[2]);
      c.stroke();
      c.strokeStyle = '#D9A9BA';
      c.lineWidth = 0.7;
      c.beginPath();
      c.moveTo(SF[0], SF[2] + 1.2);
      c.lineTo(SF[1], SF[2] + 1.2);
      c.stroke();
    }
    c.save();
    c.translate(44, 121);
    c.scale(1 + this.sq * 0.5, 1 - this.sq);
    c.rotate(this.rock || 0);
    c.translate(-44, -121);
    this.im('back', -10, -8);
    this.im('rimb', -10, -8);
    if (this.straw > 0) {
      const o = (1 - ou(this.straw)) * -66;
      this.im('straw', -10, -8 + o, cl(this.straw * 4));
    }
    const y = this.sy(),
      lf = (yy) => 18.6 + ((yy - 33) / 78) * 7.4,
      rt = (yy) => 69.4 - ((yy - 33) / 78) * 7.4;
    if (this.L > 0.012) {
      c.save();
      c.beginPath();
      const a = this.w * 1.9,
        n = 14,
        l = lf(y),
        r = rt(y);
      for (let i = 0; i <= n; i++) {
        const X = l + ((r - l) * i) / n,
          Y = y + Math.sin(this.wp + i * 0.55) * a * 0.5 + (i / n - 0.5) * Math.sin(this.wp * 0.6) * a;
        i ? c.lineTo(X, Y) : c.moveTo(X, Y);
      }
      c.lineTo(rt(118), 118);
      c.quadraticCurveTo(44, 124, lf(118), 118);
      c.closePath();
      c.clip();
      if (this.tea <= 0 && this.mlk > 0) {
        c.fillStyle = '#FFFBF3';
        c.fillRect(10, 30, 70, 95);
      } else {
        c.save();
        c.translate(44, 119);
        c.scale(1.09, 1.3);
        c.translate(-44, -119);
        this.im('tea', -10, -8, 1);
        this.im('milk', -10, -8, this.mix);
        c.restore();
      }
      for (const q of this.cloud) {
        const g = c.createRadialGradient(q.x, q.y, 0, q.x, q.y, q.r * (1 + q.l * 1.7)),
          A = (1 - q.l) * 0.75;
        g.addColorStop(0, `rgba(255,252,244,${A})`);
        g.addColorStop(1, 'rgba(255,252,244,0)');
        c.fillStyle = g;
        c.fillRect(10, 30, 70, 95);
      }
      c.restore();
      c.save();
      c.globalAlpha = 0.9;
      c.fillStyle = this.tea <= 0 ? '#FFFFFF' : this.mix > 0.5 ? '#F9E8D2' : '#FAEFC6';
      c.beginPath();
      c.ellipse(
        44,
        y + 0.6,
        (rt(y) - lf(y)) / 2 - 0.6,
        2.5 + this.w * 0.5,
        Math.sin(this.wp * 0.6) * this.w * 0.05,
        0,
        7,
      );
      c.fill();
      c.restore();
    }
    for (const p of this.p)
      if (!p.go) {
        c.save();
        c.translate(p.x, p.y);
        c.rotate(p.a + p.y * 0.02);
        c.drawImage(PE, -5, -5, 10, 10);
        c.restore();
      }
    if (this.xr < 1) this.im('body', -10, -8, 1 - 0.87 * this.xr);
    else this.im('body', -10, -8, 0.13);
    this.im('wall', -10, -8, this.xr);
    this.im('rim', -10, -8);
    if (this.foam > 0) {
      const q = this.foam;
      this.im('foam', -10, -8 - (1 - q) * 5, cl(q * 2.5), 0.7 + 0.3 * q, 0, 54, 38);
    }
    for (const p of this.p)
      if (p.go) {
        c.save();
        c.globalAlpha = p.go < 1 ? 1 : 0;
        const q = p.go,
          X = 47.4 + q * 9,
          Y = 100 - q * 106;
        c.drawImage(PE, X - 3.4, Y - 3.4, 6.8, 6.8);
        c.restore();
      }
    if (this.sp) {
      for (const s of this.sp) {
        c.save();
        c.translate(s.x, s.y);
        c.rotate(s.q);
        c.globalAlpha = s.a;
        c.fillStyle = s.c;
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          const r = i % 2 ? s.r * 0.36 : s.r,
            A = (i * Math.PI) / 4;
          c.lineTo(Math.cos(A) * r, Math.sin(A) * r);
        }
        c.closePath();
        c.fill();
        c.restore();
      }
    }
    c.restore();
    if (this.st) {
      const s = this.st,
        e = Math.min(s.b, s.stop ?? (this.L > 0.02 ? this.sy() + 1 : 117));
      if (s.b > s.a) {
        c.save();
        c.lineCap = 'round';
        c.strokeStyle = s.e;
        c.lineWidth = s.w + 1.1;
        const pa = () => {
          c.beginPath();
          c.moveTo(s.x, s.a);
          c.quadraticCurveTo(s.x - 3, s.a + 4, s.x - 3.4, Math.max(s.a + 4, (s.a + e) / 2));
          c.lineTo(s.x - 3.4, Math.max(s.a + 4, e));
        };
        pa();
        c.stroke();
        c.strokeStyle = s.c;
        c.lineWidth = s.w;
        pa();
        c.stroke();
        c.restore();
      }
    }
    for (const n of ['bowl', 'pitch', 'carton', 'pot']) {
      if (this.hide === n) continue;
      const h = this.home[n],
        p = this.pr[n];
      if (!h && !p) continue;
      const q = p ? p.k : 0,
        T = this.pose[n],
        H = h || [T.fx, T.fy, 0.8],
        a = h ? 1 : cl(q * 2.4),
        x = H[0] + (T.x - H[0]) * q + (p?.dx || 0) * (1 - q),
        hp = (h && !p && this.hop?.(n, t)) || 0,
        y0 = h ? (h[3] || 122) - T.b * H[2] - hp : H[1],
        DX = (p?.dx || 0) * (1 - q),
        DY = (p?.dy || 0) * (1 - q),
        yy = y0 + (T.y - y0) * q + DY - Math.sin(Math.PI * q) * (h && !p?.dx ? 16 : 0),
        s = H[2] + (T.s - H[2]) * q;
      this.im(n, x - T.cx - 10 + 10, yy - T.cy, a, s, p ? p.r : 0, T.cx, T.cy);
    }
  }
  get pose() {
    return {
      pot: { x: 80, y: 1, s: 0.72, cx: 52, cy: 80, b: 27.5, fx: 120, fy: -6 },
      carton: { x: 76, y: 1, s: 0.6, cx: 52, cy: 84, b: 42, fx: 116, fy: -6 },
      pitch: { x: 75, y: 8, s: 0.6, cx: 52, cy: 88, b: 38, fx: 116, fy: -6 },
      bowl: { x: 17, y: 8, s: 0.7, cx: 52, cy: 98, b: 18, fx: -20, fy: 0 },
    };
  }
  async bring(n, r, mid) {
    this.pr[n] = { k: 0, r: 0, dx: this.pr[n]?.dx || 0, dy: this.pr[n]?.dy || 0 };
    await this.run(this.home[n] ? 520 : 430, (k) => {
      this.pr[n].k = io(k);
    });
    await this.run(230, (k) => {
      this.pr[n].r = r * io(k);
    });
    await mid();
    this.pr[n].dx = this.pr[n].dy = 0;
    await this.run(230, (k) => {
      this.pr[n].r = r * (1 - io(k));
    });
    this.run(this.home[n] ? 520 : 380, (k) => {
      this.pr[n] && (this.pr[n].k = 1 - io(k));
    }).then(() => delete this.pr[n]);
  }
  async stream(x, a, c, e, w, ms, f) {
    const s = (this.st = { x, a, b: a, c, e, w });
    await this.run(150, (k) => {
      s.b = a + (120 - a) * k * k;
    });
    this.w = Math.max(this.w, 1.5);
    f();
    await this.run(ms, () => {
      this.w = Math.max(this.w, 0.9);
    });
    await this.run(170, (k) => {
      s.a = a + (this.sy() - a) * k * k;
    });
    this.st = null;
  }
  async pearls() {
    this.has.pearls = 1;
    await this.bring('bowl', 0.95, async () => {
      SL.forEach((q, i) =>
        setTimeout(
          () => {
            if (this.dead) return;
            this.p.push({ x: 31 + Math.random() * 10, y: 19, v: 0.6, tx: q[0], ty: q[1], a: Math.random() * 6 });
            this.sv += 0.006;
          },
          still ? 0 : i * 62,
        ),
      );
      await this.run(760, () => {});
    });
  }
  async pourTea() {
    this.has.tea = 1;
    await this.bring('pot', -0.5, () =>
      this.stream(50.5, 13, '#F1DB92', '#D9BE68', 3.4, 1000, () => {
        this.tea = 1;
        if (this.mlk)
          this.run(1100, (k) => {
            this.mix = 1 - (1 - k) * 0.0;
          });
        this.tL = cl(this.tL + 0.62);
      }),
    );
  }
  async pourMilk() {
    this.has.milk = 1;
    await this.bring('carton', -0.72, () =>
      this.stream(50.5, 10, '#FFFDF8', '#EBD6C8', 3, 720, () => {
        this.mlk = 1;
        if (this.tea) {
          for (let i = 0; i < 9; i++)
            setTimeout(
              () =>
                this.cloud.push({
                  x: 44 + (Math.random() - 0.5) * 14,
                  y: this.sy() + 3,
                  v: 0.55 + Math.random() * 0.75,
                  h: (Math.random() - 0.5) * 0.42,
                  r: 6 + Math.random() * 5,
                  l: 0,
                }),
              still ? 0 : i * 85,
            );
          this.run(1900, (k) => {
            this.mix = io(k);
          });
        } else this.mix = 1;
        this.tL = cl(this.tL + 0.32);
      }),
    );
  }
  async look(v, ms = 420) {
    const a = this.xr;
    await this.run(ms, (k) => {
      this.xr = a + (v - a) * io(k);
    });
  }
  async seal() {
    await this.look(0, 560);
    await this.run(420, (k) => {
      const q = k - 1;
      this.foam = 1 + 2.2 * q * q * q + 1.2 * q * q;
    });
    this.foam = 1;
    this.sv += 0.02;
    await this.run(180, () => {});
    await this.strawIn();
  }
  async pourFoam() {
    this.has.foam = 1;
    await this.look(0, 420);
    await this.bring('pitch', -0.62, async () => {
      const s = (this.st = { x: 51, a: 11, b: 11, c: '#FFFDF8', e: '#E9D2CC', w: 5, stop: 29 });
      await this.run(170, (k) => {
        s.b = 11 + 18 * k * k;
      });
      await this.run(950, (k) => {
        this.foam = ou(k);
        s.stop = 29 - 9 * k;
      });
      this.sv += 0.02;
      await this.run(170, (k) => {
        s.a = 11 + 9 * k * k;
      });
      this.st = null;
    });
    await this.run(260, () => {});
    await this.strawIn();
  }
  async strawIn() {
    await this.run(280, (k) => {
      this.straw = k;
    });
    this.sv += 0.026;
    await this.run(120, () => {});
    this.run(620, (k) => {
      this.rock = Math.sin(k * Math.PI * 3) * 0.07 * (1 - k);
    }).then(() => {
      this.rock = 0;
    });
    this.sparkle();
    await this.run(620, () => {});
  }
  sparkle() {
    if (still) return;
    const S = [
      [8, 20, 4.4],
      [80, 16, 5],
      [4, 58, 3.4],
      [84, 52, 4],
      [76, 84, 3.2],
    ].map(([x, y, r], i) => ({ X: x, Y: y, R: r, x, y, r: 0, q: 0, a: 1, c: i % 2 ? '#F2C66D' : '#F287AB' }));
    this.sp = S;
    this.run(1100, (k) => {
      S.forEach((s, i) => {
        const t = cl(k * 1.35 - i * 0.07),
          b = Math.sin(Math.PI * t);
        s.r = s.R * b;
        s.q = t * 1.4;
        s.x = 44 + (s.X - 44) * (0.72 + 0.34 * ou(t));
        s.y = s.Y - t * 3;
      });
    }).then(() => {
      this.sp = null;
    });
  }
  async drink() {
    this.has = {};
    this.sv += 0.02;
    await this.look(1);
    this.tL = 0;
    this.p.forEach((p, i) => {
      setTimeout(
        () =>
          this.run(420, (k) => {
            p.go = Math.max(0.001, k);
          }),
        still ? 0 : 200 + i * 85,
      );
    });
    await this.run(1450, () => {
      this.w = Math.max(this.w, 0.4);
    });
    this.L = 0;
    await this.run(260, (k) => {
      this.straw = 1 - k;
      this.foam = 1 - k;
    });
    this.p = [];
    this.mix = this.tea = this.mlk = 0;
  }
  async nope() {
    await this.run(380, (k) => {
      this.rock = Math.sin(k * Math.PI * 4) * 0.05 * (1 - k);
    });
    this.rock = 0;
  }
  end() {
    this.dead = true;
    this.on = false;
    this.ro.disconnect();
    this.ob.disconnect();
    this.jobs.clear();
    this.cv.remove();
  }
}
const NARROW = matchMedia('(max-width:720px)');
export function tea(n) {
  const IT = [
      ['bowl', 'pearls', 'Pearls'],
      ['pot', 'pourTea', 'Tea'],
      ['carton', 'pourMilk', 'Milk'],
      ['pitch', 'pourFoam', 'Foam'],
    ],
    touch = matchMedia('(hover:none)').matches,
    ASK = touch ? 'Tap to add' : 'Tap or drag to the cup',
    sr = $('.sr-only', n);
  $('.tea-ask', n).textContent = ASK;
  AT.src = '/images/play/tea.webp';
  PE.src = '/images/play/pearl.webp';
  const h = $('.tea-h', n),
    ask = $('.tea-ask', n),
    go = $('.tea-go', n),
    nm = $('.tea-name', n),
    B = [...n.querySelectorAll('.tea-it')],
    cup = $('.tea-cup', n);
  const WD = { bowl: [122, 0, 0.52], pot: [156, 0, 0.46], carton: [188.5, 0, 0.43], pitch: [219.5, 0, 0.43] },
    MB = { bowl: [-18, 0, 0.5, 186], pot: [22, 0, 0.44, 186], carton: [59, 0, 0.42, 186], pitch: [97, 0, 0.42, 186] },
    HM = () => (NARROW.matches ? MB : WD);
  const T = new Tea(cup, {
    x0: -90,
    x1: 266,
    y1: 200,
    shelf: () => (NARROW.matches ? [-35, 114, 188] : [12, 236, 124]),
    home: HM,
  });
  AT.onload = () => T.draw(performance.now());
  const spot = () => {
    const u = T.u,
      o = cup.offsetLeft,
      t = cup.offsetTop;
    IT.forEach((q, i) => {
      const p = HM()[q[0]],
        w = [31, 39, 27, 31][i] * u;
      Object.assign(B[i].style, {
        left: o + p[0] * u - w / 2 + 'px',
        top: t + ((p[3] || 122) - 46) * u + 'px',
        width: w + 'px',
        height: 46 * u + 'px',
      });
    });
    Object.assign(nm.style, {
      left: o + (NARROW.matches ? -30 : 12) * u + 'px',
      width: (NARROW.matches ? 150 : 224) * u + 'px',
      top: t + ((NARROW.matches ? 186 : 122) + 7) * u + 'px',
    });
  };
  const ro = new ResizeObserver(() => {
    T.fit();
    spot();
  });
  ro.observe(n);
  ro.observe(cup);
  spot();
  let used = [],
    q = [],
    busy = false,
    full = false,
    fresh = true;
  T.hop = (k, t) => {
    if (still || !fresh) return 0;
    const i = IT.findIndex((v) => v[0] === k),
      a = ((t - i * 190) % 3000) / 420;
    return a > 0 && a < 1 ? Math.sin(Math.PI * a) * 7 : 0;
  };
  const say = (t, b) => {
    ask.hidden = !t;
    go.hidden = !b;
    if (t) ask.textContent = t;
    if (b) go.textContent = b;
  };
  const NAME = () => {
    const [p, t, m] = [0, 1, 2].map((i) => used.includes(i));
    return t && m
      ? 'Jasmine milk tea' + (p ? ' with pearls' : '')
      : t
        ? 'Jasmine tea' + (p ? ' with pearls' : '')
        : m
          ? p
            ? 'Milk with pearls'
            : 'A cup of milk'
          : 'Just pearls. Bold choice.';
  };
  const work = async () => {
    if (busy) return;
    busy = T.busy = true;
    while (q.length) {
      if (T.dead) return;
      const i = q.shift();
      if (i < 3 && T.xr < 1) await T.look(1, 300);
      if (i === 3 && used.includes(1) && used.includes(2)) await T.run(700, () => {});
      await T[IT[i][1]]();
      sr.textContent = IT[i][2] + ' added';
    }
    busy = T.busy = false;
  };
  const finish = () => {
    full = true;
    h.textContent = 'Cheers!';
    nm.textContent = NAME();
    sr.textContent = 'You made: ' + NAME();
    n.classList.add('done');
    say('', 'Make another');
  };
  const add = (i) => {
    if (full || closing) return;
    if (used.includes(i) || (i === 3 && !used.length)) {
      if (i === 3) say('Fill the cup first');
      if (!busy) T.nope();
      return;
    }
    fresh = false;
    B[i].classList.add('in');
    if (i === 3) {
      closing = true;
      ask.classList.add('dim');
    } else {
      used.push(i);
      say(used.length === 3 ? 'Now top it with foam' : 'Foam goes on last');
      n.classList.toggle('ready', true);
    }
    q.push(i);
    work().then(() => {
      if (i === 3 && !T.dead && !full) {
        const w = () => {
          if (T.dead) return;
          if (busy) setTimeout(w, 60);
          else {
            closing = false;
            ask.classList.remove('dim');
            n.classList.remove('ready');
            finish();
          }
        };
        w();
      }
    });
  };
  let closing = false;
  go.onclick = async () => {
    if (closing || !full) return;
    closing = true;
    n.classList.remove('done');
    say(ASK);
    h.textContent = 'Make your own tea';
    used = [];
    await T.drink();
    if (T.dead) return;
    await T.look(0, 300);
    B.forEach((b) => b.classList.remove('in'));
    full = false;
    fresh = true;
    closing = false;
  };
  /* Dragging: the thing you pick up is lifted out of the drawing, so it can go anywhere on the page. It pours as soon as it reaches the top of the cup */
  let drop = null;
  B.forEach((b, i) => {
    const k = IT[i][0];
    let moved = false;
    b.onclick = () => {
      if (moved) {
        moved = false;
        return;
      }
      add(i);
    };
    b.addEventListener('pointerdown', (e) => {
      moved = false;
      if (e.button || full || closing || drop || used.includes(i) || T.pr[k]) return;
      const x = e.clientX,
        y = e.clientY,
        O = T.pose[k];
      let g = null,
        px = x,
        py = y,
        gx = 0,
        gy = 0,
        r = 0,
        z = 1,
        raf = 0,
        told = false;
      try {
        b.setPointerCapture(e.pointerId);
      } catch (_) {}
      const base = () => {
        const H = HM()[k],
          c = T.cv.getBoundingClientRect();
        return {
          H,
          X: c.left + (H[0] - T.x0) * T.u,
          Y: c.top + ((H[3] || 122) - O.b * H[2] - T.y0) * T.u,
          s: H[2] * T.u,
        };
      };
      const lift = () => {
        moved = true;
        fresh = false;
        n.classList.add('drag');
        document.documentElement.classList.add('tea-grab');
        const q = base();
        g = el(
          `<i class="tea-gh" aria-hidden="true" style="width:${104 * q.s}px;height:${140 * q.s}px;margin:${-O.cy * q.s}px 0 0 ${-O.cx * q.s}px;transform-origin:${O.cx * q.s}px ${O.cy * q.s}px;background-position:${(COL[k] / 12) * 100}% 0"></i>`,
        );
        document.body.append(g);
        T.hide = k;
        const f = () => {
          const q = base(),
            tx = px - x,
            ty = py - y,
            vx = tx - gx;
          gx += (tx - gx) * 0.42;
          gy += (ty - gy) * 0.42;
          r += (Math.max(-16, Math.min(16, vx * 0.5)) - r) * 0.2;
          z += (1.16 - z) * 0.2;
          g.style.transform = `translate(${(q.X + gx).toFixed(1)}px,${(q.Y + gy).toFixed(1)}px) rotate(${r.toFixed(1)}deg) scale(${z.toFixed(3)})`;
          if (over()) {
            if (i === 3 && !used.length) {
              if (!told) {
                told = true;
                say('Fill the cup first');
              }
            } else {
              pour();
              return;
            }
          }
          raf = requestAnimationFrame(f);
        };
        f();
      };
      const at = () => {
          const c = T.cv.getBoundingClientRect(),
            q = base();
          return [(q.X + gx - c.left) / T.u + T.x0, (q.Y + gy - c.top) / T.u + T.y0];
        },
        over = () => {
          const [a, c] = at();
          return Math.abs(a - 44) < 40 && c < 58 && c > -70;
        };
      const clean = () => {
        cancelAnimationFrame(raf);
        b.removeEventListener('pointermove', mv);
        b.removeEventListener('pointerup', up);
        b.removeEventListener('pointercancel', up);
        n.classList.remove('drag');
        document.documentElement.classList.remove('tea-grab');
        drop = null;
      };
      const pour = () => {
        clean();
        T.pr[k] = { k: 0, r: 0, dx: gx / T.u, dy: gy / T.u };
        T.hide = null;
        T.draw(performance.now());
        g.remove();
        add(i);
      };
      const up = () => {
        clean();
        if (!g) return;
        const [a, c] = at();
        if (Math.abs(a - 44) < 46 && c < 140 && (i < 3 || used.length)) {
          pour();
          setTimeout(() => {
            moved = false;
          }, 0);
          return;
        }
        setTimeout(() => {
          moved = false;
        }, 0);
        const q = base(),
          A = [gx, gy, r, z];
        T.run(340, (v) => {
          const w = 1 - ou(v);
          g.style.transform = `translate(${q.X + A[0] * w}px,${q.Y + A[1] * w}px) rotate(${A[2] * w}deg) scale(${1 + (A[3] - 1) * w})`;
        }).then(() => {
          T.hide = null;
          T.draw(performance.now());
          g.remove();
        });
      };
      const mv = (m) => {
        px = m.clientX;
        py = m.clientY;
        if (!g && Math.hypot(px - x, py - y) > 4) lift();
      };
      drop = () => {
        clean();
        g?.remove();
        T.hide = null;
      };
      b.addEventListener('pointermove', mv);
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
    });
  });
}
