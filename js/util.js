'use strict';
// Chhote helper functions aur geometry builder. Baaki sab files inhe use karti hain.
const PI = Math.PI, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const wrapA = a => { a = (a + PI) % TAU; if (a < 0) a += TAU; return a - PI; };
const hyp = (ax, az, bx, bz) => Math.hypot(ax - bx, az - bz);
const R = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];

// Seeded random: city har baar same bane
let _s = 80085;
const sr = () => { _s |= 0; _s = _s + 0x6D2B79F5 | 0; let t = Math.imul(_s ^ _s >>> 15, 1 | _s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const rr = (a, b) => a + sr() * (b - a);
const spick = a => a[sr() * a.length | 0];

const lin = hex => { const c = new THREE.Color(hex).convertSRGBToLinear(); return [c.r, c.g, c.b]; };
const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k], mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');

// Poore game ka shared state
const G = { vehicles: [], peds: [], time: 0, hour: 16.6, night: 0, stars: 0, heat: 0, money: 500, state: 'menu', cam: null };

// Frame: kisi tukde ka apna local naksha. Jab tak FR laga ho, sab cheezein ghoom kar asli jagah par banti hain
let FR = null;
const frame = (cx, cz, deg = 0, ox = 0, oz = 0) => { const a = deg * PI / 180; return { cx, cz, ox, oz, a, c: Math.cos(a), s: Math.sin(a) }; };
// f.w = [shuru ka tirchhapan, ant ka, lambai]: mudti sadak ke tukde aapas mein bina daraar judte hain
const warp = (f, dx, dz) => { const w = f.w, t = dx < 0 ? 0 : dx > w[2] ? 1 : dx / w[2]; return dx + dz * (w[0] + (w[1] - w[0]) * t); };
const toW = (f, x, z) => { if (!f) return [x, z]; let dx = x - f.ox; const dz = z - f.oz; if (f.w) dx = warp(f, dx, dz); return [f.cx + dx * f.c - dz * f.s, f.cz + dx * f.s + dz * f.c]; };
const toL = (f, x, z) => { if (!f) return [x, z]; const dx = x - f.cx, dz = z - f.cz; let X = dx * f.c + dz * f.s; const Z = dz * f.c - dx * f.s, w = f.w; if (w) { const q = (X - Z * w[0]) / Math.max(.05, 1 + Z * (w[1] - w[0]) / w[2]); X = q < 0 ? X - Z * w[0] : q > w[2] ? X - Z * w[1] : q; } return [f.ox + X, f.oz + Z]; };
const inFrame = (f, fn) => { const o = FR; FR = f; try { return fn(); } finally { FR = o; } };

const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v1 = new THREE.Vector3(), _v2 = new THREE.Vector3(), _v3 = new THREE.Vector3(), _n3 = new THREE.Matrix3();
const mat4 = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

// Bahut saare shapes ko ek mesh mein jodta hai, taaki draw calls kam rahein
// Badhne wali typed list: sheher banate waqt phone ki memory na bhare
class Buf {
  constructor(T) { this.a = new T(48); this.length = 0; }
  push(...v) { const n = this.length, m = n + v.length; if (m > this.a.length) { const b = new this.a.constructor(Math.max(m, Math.ceil(this.a.length * 1.6))); b.set(this.a); this.a = b; } for (let i = 0; i < v.length; i++) this.a[n + i] = v[i]; return this.length = m; }
  out(T) { return T ? new T(this.a.subarray(0, this.length)) : this.a.slice(0, this.length); }
}
class Geo {
  constructor(wuv) { this.p = new Buf(Float32Array); this.n = new Buf(Float32Array); this.u = new Buf(Float32Array); this.c = new Buf(Float32Array); this.i = new Buf(Uint32Array); this.w = wuv || null; this.sk = null; }
  v(x, y, z, nx, ny, nz, u, v, c) {
    if (FR) { const f = FR, dz = z - f.oz; let dx = x - f.ox; if (f.w) dx = warp(f, dx, dz); x = f.cx + dx * f.c - dz * f.s; z = f.cz + dx * f.s + dz * f.c; const n = nx * f.c - nz * f.s; nz = nx * f.s + nz * f.c; nx = n; }
    this.p.push(x, y, z); this.n.push(nx, ny, nz);
    if (this.w && u !== null) this.u.push(this.w[0], this.w[1]); else this.u.push(u || 0, v || 0);
    this.c.push(c[0], c[1], c[2]);
    return this.p.length / 3 - 1;
  }
  quad(a, b, c, d, n, col, uv, top, raw) {
    const [u0, v0, u1, v1] = uv || [0, 0, 1, 1], t = top || col, w = this.w;
    if (raw) this.w = null;
    const k = this.v(a[0], a[1], a[2], n[0], n[1], n[2], u0, v0, col);
    this.v(b[0], b[1], b[2], n[0], n[1], n[2], u1, v0, col);
    this.v(c[0], c[1], c[2], n[0], n[1], n[2], u1, v1, t);
    this.v(d[0], d[1], d[2], n[0], n[1], n[2], u0, v1, t);
    this.w = w;
    this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  box(cx, cy, cz, sx, sy, sz, col, o = {}) {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2, yaw = o.yaw || 0, c = Math.cos(yaw), s = Math.sin(yaw);
    const P = (x, y, z) => [cx + x * c + z * s, cy + y, cz - x * s + z * c], N = (x, z) => [x * c + z * s, 0, -x * s + z * c];
    const su = o.su || 1, sv = o.sv || su, lo = o.ao ? mul(col, o.ao) : col, skip = o.skip || '';
    if (!skip.includes('s')) this.quad(P(-hx, -hy, hz), P(hx, -hy, hz), P(hx, hy, hz), P(-hx, hy, hz), N(0, 1), lo, [0, 0, sx * su, sy * sv], col);
    if (!skip.includes('n')) this.quad(P(hx, -hy, -hz), P(-hx, -hy, -hz), P(-hx, hy, -hz), P(hx, hy, -hz), N(0, -1), lo, [0, 0, sx * su, sy * sv], col);
    if (!skip.includes('e')) this.quad(P(hx, -hy, hz), P(hx, -hy, -hz), P(hx, hy, -hz), P(hx, hy, hz), N(1, 0), lo, [0, 0, sz * su, sy * sv], col);
    if (!skip.includes('w')) this.quad(P(-hx, -hy, -hz), P(-hx, -hy, hz), P(-hx, hy, hz), P(-hx, hy, -hz), N(-1, 0), lo, [0, 0, sz * su, sy * sv], col);
    if (!skip.includes('t')) this.quad(P(-hx, hy, hz), P(hx, hy, hz), P(hx, hy, -hz), P(-hx, hy, -hz), [0, 1, 0], o.top || col, [0, 0, sx * su, sz * su]);
    if (o.bottom) this.quad(P(-hx, -hy, -hz), P(hx, -hy, -hz), P(hx, -hy, hz), P(-hx, -hy, hz), [0, -1, 0], lo, [0, 0, sx * su, sz * su]);
  }
  prim(g, m, col) {
    const P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, k = this.p.length / 3;
    _n3.getNormalMatrix(m);
    for (let i = 0; i < P.count; i++) {
      _v1.fromBufferAttribute(P, i).applyMatrix4(m); _v2.fromBufferAttribute(N, i).applyMatrix3(_n3).normalize();
      this.v(_v1.x, _v1.y, _v1.z, _v2.x, _v2.y, _v2.z, U.getX(i), U.getY(i), col);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) this.i.push(k + g.index.getX(i)); else for (let i = 0; i < P.count; i++) this.i.push(k + i);
  }
  cyl(x, y, z, r, h, col, r2) { this.prim(r2 === undefined ? U_CYL : new THREE.CylinderGeometry(r2 / r, 1, 1, 12), mat4(x, y + h / 2, z, r, h, r), col); }
  ball(x, y, z, rx, ry, rz, col) { this.prim(U_SPH, mat4(x, y, z, rx, ry, rz), col); }
  beam(a, b, t, col, t2) {
    const d = _v3.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(); if (L < 1e-4) return;
    _q.setFromUnitVectors(_v1.set(0, 0, 1), d.divideScalar(L));
    const m = new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), _q.clone(), new THREE.Vector3(t, t2 || t, L));
    this.prim(U_BOX, m, col);
  }
  // Points ke grid se smooth surface. put(i,j) batata hai quad kis Geo mein jaaye
  static surface(P, put, closed) {
    const I = P.length, J = P[0].length, N = [];
    let cx = 0, cy = 0, cz = 0, n = 0; for (const r of P) for (const q of r) { cx += q[0]; cy += q[1]; cz += q[2]; n++; } cx /= n; cy /= n; cz /= n;
    let sgn = 0;
    for (let i = 0; i < I; i++) {
      N[i] = [];
      for (let j = 0; j < J; j++) {
        const jm = closed ? (j + J - 1) % J : Math.max(j - 1, 0), jp = closed ? (j + 1) % J : Math.min(j + 1, J - 1), a = P[Math.max(i - 1, 0)][j], b = P[Math.min(i + 1, I - 1)][j], c = P[i][jm], d = P[i][jp];
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2];
        let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
        N[i][j] = [x, y, z]; sgn += x * (P[i][j][0] - cx) + y * (P[i][j][1] - cy) + z * (P[i][j][2] - cz) * .3;
      }
    }
    const f = sgn < 0 ? -1 : 1;
    for (let i = 0; i < I - 1; i++) for (let j = 0; j < (closed ? J : J - 1); j++) {
      const r = put(i, j); if (!r) continue; const [g, col] = r, j2 = (j + 1) % J, q = [[i, j], [i + 1, j], [i + 1, j2], [i, j2]];
      const k = g.p.length / 3;
      for (const [a, b] of q) { const p = P[a][b], m = N[a][b]; g.v(p[0], p[1], p[2], m[0] * f, m[1] * f, m[2] * f, 0, 0, col); }
      if (f > 0) g.i.push(k, k + 1, k + 2, k, k + 2, k + 3); else g.i.push(k, k + 2, k + 1, k, k + 3, k + 2);
    }
  }
  get empty() { return !this.i.length; }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.p.out(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.n.out(), 3));
    g.setAttribute('uv', new THREE.BufferAttribute(this.u.out(), 2));
    g.setAttribute('color', new THREE.BufferAttribute(this.c.out(), 3));
    g.setIndex(new THREE.BufferAttribute(this.i.out(this.p.length / 3 > 65535 ? 0 : Uint16Array), 1));
    g.computeBoundingSphere();
    return g;
  }
}
const U_CYL = new THREE.CylinderGeometry(1, 1, 1, 12), U_SPH = new THREE.SphereGeometry(1, 14, 10), U_BOX = new THREE.BoxGeometry(1, 1, 1);
// Asli patthar: tarasha hua gola, halki chapti sataiyan
const U_ROCK = (() => { const g = new THREE.IcosahedronGeometry(1, 2), p = g.attributes.position, C = []; for (let i = 0; i < 9; i++) { const a = i * 2.4, y = 1 - (i + .5) / 4.5, r = Math.sqrt(1 - y * y); C.push([Math.cos(a) * r, y, Math.sin(a) * r, .74 + (i * 37 % 11) / 50]); } for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1; for (const c of C) { const d = x * c[0] + y * c[1] + z * c[2]; if (d > c[3]) k = Math.min(k, c[3] / d + (d - c[3]) * .22); } k *= 1 + .05 * Math.sin(x * 7 + z * 5) * Math.cos(y * 6); p.setXYZ(i, x * k, y * k, z * k); } g.computeVertexNormals(); return g; })();
