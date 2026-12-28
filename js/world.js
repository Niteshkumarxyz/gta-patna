'use strict';
// Asli Patna ke nakshe (mapdata.js) se sheher banta hai. x = purab, z = dakshin.
// ---------- Zameen ka naksha: har meter ka hisaab ----------
// 0 mitti, 1 uncha chabutra, 2 sadak, 3 footpath, 4 park, 5 paani, +16 pul/flyover
const LX = -2400, LZ = -1780, LW = 4020, LH = 2900, LAND = new Uint8Array(LW * LH);
const landAt = (x, z) => { if (x > 5000) return Far.H ? Far.land(x, z) : 0; const a = x - LX | 0, b = z - LZ | 0; return x < LX || z < LZ || a >= LW || b >= LH ? 0 : LAND[b * LW + a]; };
function fillPoly(P, f) { let z0 = 1e9, z1 = -1e9; for (const p of P) { z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } const n = P.length; for (let b = Math.max(0, Math.floor(z0 - LZ)); b <= Math.min(LH - 1, Math.ceil(z1 - LZ)); b++) { const z = b + LZ + .5, X = []; for (let i = 0; i < n; i++) { const p = P[i], q = P[(i + 1) % n]; if (p[1] <= z !== q[1] <= z) X.push(p[0] + (z - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); } X.sort((p, q) => p - q); for (let i = 0; i + 1 < X.length; i += 2) for (let a = Math.max(0, Math.ceil(X[i] - LX - .5)); a <= Math.min(LW - 1, Math.floor(X[i + 1] - LX - .5)); a++) { const k = b * LW + a; LAND[k] = typeof f === 'function' ? f(LAND[k]) : f; } } }
const rectP = (f, x0, z0, x1, z1) => [toW(f, x0, z0), toW(f, x1, z0), toW(f, x1, z1), toW(f, x0, z1)];
// Kisi rekha ko d meter baayein (nadi ki taraf) khiskana
const offLine = (L, d) => L.map((p, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], n = q => { const l = hyp(q[0][0], q[0][1], q[1][0], q[1][1]) || 1; return [(q[1][1] - q[0][1]) / l, -(q[1][0] - q[0][0]) / l]; }, n1 = n(i ? [a, p] : [p, b]), n2 = n(i < L.length - 1 ? [p, b] : [a, p]), mx = n1[0] + n2[0], mz = n1[1] + n2[1], l = Math.hypot(mx, mz), k = d / Math.max(.5, (n1[0] * mx + n1[1] * mz) / l); return [p[0] + mx / l * k, p[1] + mz / l * k]; });
// Ganga Path aur Ganga ka kinara
const GPL = pathN(GPK.slice(4).join(' ')).map(i => [nodes[i].x, nodes[i].z]), GPN = GPL.length - 1, SHORE_D = 19, S_S = [[-3400, -430], [-2400, -470], [-2200, -485], [-2000, -510], [-1850, -560], [-1740, -650], [-1640, -700], [-1540, -716], [-1490, -738], [-1430, -742], [-1360, -728], [-1300, -722], [-1252, -718], [-1212, -704], [-1182, -668], ...offLine(GPL, SHORE_D), [1490, 480], [1660, 800], [2000, 1700]];
const RIV = [...S_S, ...[...N_E].reverse(), ...[...GAN_E].reverse(), ...[...GAN_W].reverse(), ...[...N_W].reverse()];
const zOn = (L, x) => { for (let i = 1; i < L.length; i++) if (x <= L[i][0] || i === L.length - 1) { const a = L[i - 1], b = L[i]; return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0]), 0, 1)); } };
const shoreZ = x => zOn(S_S, x), northZ = x => x > 618 && x < 706 ? -1420 : zOn(x <= 618 ? N_W : N_E, x);
const segD = (x, z, a, b) => { const vx = b[0] - a[0], vz = b[1] - a[1], t = clamp(((x - a[0]) * vx + (z - a[1]) * vz) / (vx * vx + vz * vz), 0, 1); return Math.hypot(x - a[0] - vx * t, z - a[1] - vz * t); };
const lineD = (L, x, z) => { let m = 1e9; for (let i = 1; i < L.length; i++) m = Math.min(m, segD(x, z, L[i - 1], L[i])); return m; };
const bankD = (x, z) => Math.min(lineD(S_S, x, z), lineD(N_W, x, z), lineD(GAN_W, x, z), lineD(GAN_E, x, z), lineD(N_E, x, z));
const IF = ISL.map(i => frame(i[0], i[1], i[4])), islT = (x, z) => { let m = 9; for (let k = 0; k < ISL.length; k++) { const [a, b] = toL(IF[k], x, z), t = Math.hypot(a / ISL[k][2], b / ISL[k][3]); if (t < m) { m = t; islT.k = k; } } return m; };
const inWater = (x, z) => (landAt(x, z) & 15) === 5;
// Ganga Path par s meter chal kar, nadi ki taraf d meter: [x, z, sadak ki disha]
const GPS = [0]; for (let i = 1; i <= GPN; i++) GPS.push(GPS[i - 1] + hyp(...GPL[i - 1], ...GPL[i]));
const gpAt = (s, d = 0) => { let i = 1; while (i < GPN && GPS[i] < s) i++; const a = GPL[i - 1], b = GPL[i], L = GPS[i] - GPS[i - 1], t = (s - GPS[i - 1]) / L, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; return [a[0] + (b[0] - a[0]) * t + uz * d, a[1] + (b[1] - a[1]) * t - ux * d, Math.atan2(ux, uz)]; };
const gpS = x => { let i = 1; while (i < GPN && GPL[i][0] < x) i++; return lerp(GPS[i - 1], GPS[i], (x - GPL[i - 1][0]) / (GPL[i][0] - GPL[i - 1][0])); }, prom = (x, d = 12) => gpAt(gpS(x), d);
// Sadak ke kinare ek jagah: naam wale do mod ke beech, t (0..1), baju (+1 dayein, -1 baayein), kinare se doori
const roadSide = (a, b, t, s = 1, d = 1.6) => { const A = ND0[a], B = ND0[b], L = hyp(...A, ...B), ux = (B[0] - A[0]) / L, uz = (B[1] - A[1]) / L, o = (WD[a + ' ' + b] || 12) / 2 + d; return [A[0] + ux * L * t - uz * o * s, A[1] + uz * L * t + ux * o * s]; };

// ---------- Pul aur flyover: kis unchai par kaun si manzil ----------
const decks = edges.filter(e => e.kind), dgrid = new Map(); for (const e of decks) { const A = nodes[e.a], B = nodes[e.b], m = e.w / 2 + 2, S = 24; for (let a = Math.floor((Math.min(A.x, B.x) - m) / S); a <= Math.floor((Math.max(A.x, B.x) + m) / S); a++) for (let b = Math.floor((Math.min(A.z, B.z) - m) / S); b <= Math.floor((Math.max(A.z, B.z) + m) / S); b++) { const k = (a + 200) * 1000 + b + 200; if (!dgrid.has(k)) dgrid.set(k, []); dgrid.get(k).push(e); } }
// y diya ho to wahi manzil jis par y khada ho sake, warna sabse upar wali
const deckAt = (x, z, y = 1e3) => { const L = dgrid.get((Math.floor(x / 24) + 200) * 1000 + Math.floor(z / 24) + 200); let h = null; if (L) for (const e of L) { const [t, o] = toL(edgeF(e), x, z); if (t < -.6 || t > e.len + .6 || Math.abs(o) > e.w / 2 + (y === 1e3 ? 1.2 : .5)) continue; const q = e.up(clamp(t, 0, e.len)); if (q < y + 1.7 && (h === null || q > h)) h = q; } return h; };
const roadY = (x, z) => landAt(x, z) & 16 ? Math.max(0, deckAt(x, z) || 0) : 0;

// ---------- Colliders ----------
const grid = new Map(), CS = 24, allCol = [];
const gk = (a, b) => (a + 200) * 1000 + b + 200;
const cells = (g, c, x0, x1, z0, z1) => { for (let a = Math.floor(x0 / CS); a <= Math.floor(x1 / CS); a++) for (let b = Math.floor(z0 / CS); b <= Math.floor(z1 / CS); b++) { const k = gk(a, b); if (!g.has(k)) g.set(k, []); g.get(k).push(c); } return c; };
const boxCells = (g, c) => { if (!c.f) return cells(g, c, c.x0, c.x1, c.z0, c.z1); const P = rectP(c.f, c.x0, c.z0, c.x1, c.z1), X = P.map(p => p[0]), Z = P.map(p => p[1]); return cells(g, c, Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)); };
function addCol(c) { allCol.push(c); return c.t ? cells(grid, c, c.x - c.r, c.x + c.r, c.z - c.r, c.z + c.r) : boxCells(grid, c); }
// Mudte hue frame (f.w) ka seedha tukda: beech wahi, konay chaukor. Imarat aur deewar ki takkar isi mein hoti hai
const flatF = (f, x, z) => { if (!f || !f.w) return f; const p = toW(f, x, z); return frame(p[0], p[1], f.a * 180 / PI, x, z); };
const boxCol = (x0, z0, x1, z1, h, o) => { const c = { t: 0, x0, z0, x1, z1, h, ...o }; c.f = flatF(FR, (c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2); return addCol(c); };
const cylCol = (x, z, r, h, o) => { [x, z] = toW(FR, x, z); return addCol({ t: 1, x, z, r, h, ...o }); };
// Gola (x,z,r) ko deewaron se bahar nikalta hai. hit(nx,nz,depth,collider) har takkar par
function pushOut(p, r, y, hit) {
  const a0 = Math.floor((p.x - r) / CS), a1 = Math.floor((p.x + r) / CS), b0 = Math.floor((p.z - r) / CS), b1 = Math.floor((p.z + r) / CS);
  for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) {
    const L = grid.get(gk(a, b)); if (!L) continue;
    for (const c of L) {
      if (c.off || c.cam || y > c.h - .05 || c.lo !== undefined && y < c.lo) continue; let nx, nz, d;
      if (c.t) { let R0 = c.r; if (c.dome) R0 = domeR(y + .7); const dx = p.x - c.x, dz = p.z - c.z, l = Math.hypot(dx, dz) || 1e-4; d = R0 + r - l; if (d <= 0) continue; nx = dx / l; nz = dz / l; }
      else {
        const f = c.f; let px = p.x, pz = p.z; if (f) { const ex = px - f.cx, ez = pz - f.cz; px = f.ox + ex * f.c + ez * f.s; pz = f.oz - ex * f.s + ez * f.c; }
        const qx = clamp(px, c.x0, c.x1), qz = clamp(pz, c.z0, c.z1); let dx = px - qx, dz = pz - qz, l = Math.hypot(dx, dz);
        if (l > r) continue;
        if (l < 1e-5) { const e = [px - c.x0, c.x1 - px, pz - c.z0, c.z1 - pz], m = Math.min(...e), k = e.indexOf(m); nx = k === 0 ? -1 : k === 1 ? 1 : 0; nz = k === 2 ? -1 : k === 3 ? 1 : 0; d = m + r; }
        else { nx = dx / l; nz = dz / l; d = r - l; }
        if (f) { const n = nx * f.c - nz * f.s; nz = nx * f.s + nz * f.c; nx = n; }
      }
      if (hit && hit(nx, nz, d, c) === false) continue;
      p.x += nx * d; p.z += nz * d;
    }
  }
}
const inBox = (c, x, z) => { if (c.f) [x, z] = toL(c.f, x, z); return x > c.x0 && x < c.x1 && z > c.z0 && z < c.z1; };
function solidAt(x, z, y) { const L = grid.get(gk(Math.floor(x / CS), Math.floor(z / CS))); if (L) for (const c of L) { if (c.off || c.thin || y > c.h || c.lo !== undefined && y < c.lo) continue; if (c.t ? hyp(x, z, c.x, c.z) < (c.dome ? domeR(y) : c.r) : inBox(c, x, z)) return c; } return null; }
// Do points ke beech deewar hai ya nahi. Doori deta hai (saaf ho to poori lambai)
function ray(ax, ay, az, bx, by, bz, step = .6) { const L = Math.hypot(bx - ax, by - ay, bz - az), n = Math.max(1, Math.ceil(L / step)); for (let i = 1; i <= n; i++) { const t = i / n; if (solidAt(lerp(ax, bx, t), lerp(az, bz, t), lerp(ay, by, t))) return L * (i - 1) / n; } return L; }
const clearLOS = (ax, az, bx, bz, y = 1.4) => { const L = hyp(ax, az, bx, bz); return ray(ax, y, az, bx, y, bz, 1.6) >= L - .01; };

// ---------- Zameen ki unchai ----------
const domeR = y => y >= GH ? 0 : y <= 0 ? GR : GR * Math.pow(1 - Math.pow(y / GH, 1.7), .62);
const domeY = r => r >= GR ? 0 : GH * Math.pow(1 - Math.pow(r / GR, 1 / .62), 1 / 1.7);
const ST_R = 8.5, ST_H = domeY(ST_R), ST_A = [PI / 2, -PI / 2]; // do seedhiyan
const stairAt = (ang, k) => { let t = ang - ST_A[k]; t = ((t % TAU) + TAU) % TAU; return t / PI; };
const inBlock = (x, z) => { const v = landAt(x, z) & 15; return v === 1 || v === 3; };
// Chhat aur seedhiyan: chadhne layak unchi jagah
const hgrid = new Map();
function addHigh(c) { if (FR && !c.f) c.f = FR; return boxCells(hgrid, c); }
function highG(x, z, y) { const L = hgrid.get(gk(Math.floor(x / CS), Math.floor(z / CS))); let g = -99; if (L) for (const c of L) { if (c.off) continue; const [X, Z] = c.f ? toL(c.f, x, z) : [x, z]; if (X < c.x0 || X > c.x1 || Z < c.z0 || Z > c.z1) continue; const h = c.b === undefined ? c.h : lerp(c.a, c.b, c.ax ? (X - c.x0) / (c.x1 - c.x0) : (Z - c.z0) / (c.z1 - c.z0)); if (h < y + (c.deck ? 1.3 : .75) && h > g) g = h; } return g; }
// Basement jaise gaddhe: andar ki zameen neeche hai par paani nahi
const pitAt = (x, z) => { for (const q of W.pits) { if (Math.abs(x - q.f.cx) + Math.abs(z - q.f.cz) > 110) continue; const [a, b] = toL(q.f, x, z); if (a > q.x0 && a < q.x1 && b > q.z0 && b < q.z1) return q; } return null; };
const groundH = (x, z, y = 0) => Math.max(ground0(x, z, y), highG(x, z, y));
const WATER = -1.9;
function ground0(x, z, y = 0) {
  if (x > 5000) return Far.h(x, z); if (z > INZ) return 0; if (W.pits.length) { const q = pitAt(x, z); if (q) return q.y; } let v = landAt(x, z);
  if (v & 16) { const h = deckAt(x, z, y); if (h !== null) return Math.max(h, 0); v &= 15; }
  if (v === 5) { let g = -Math.min(5, bankD(x, z) / 16 * 5); const t = islT(x, z); if (t < 1.25) g = Math.max(g, t < .8 ? .3 : .3 - (t - .8) / .45 * 5.3); return g; }
  if (Math.abs(x - GX) < GR + 3 && Math.abs(z - GZ) < GR + 3) {
    const r = hyp(x, z, GX, GZ); if (r < GR + 3) { const a = Math.atan2(z - GZ, x - GX); let g = .12;
      if (r < ST_R + .8 && y > ST_H - 1.4) g = domeY(Math.min(r, ST_R + .7));
      else for (let k = 0; k < 2; k++) { const t = stairAt(a, k); if (t >= 0 && t <= 1.02) { const h = ST_H * Math.min(t, 1), rs = domeR(h) + 1; if (Math.abs(r - rs) < 1.45 && h < y + .75 && h > g) g = h; } }
      return g; }
  }
  return v === 1 || v === 3 || v === 4 ? .12 : v === 6 ? .22 : 0;
}
const galiAt = (x, z) => { const g = galiOf(x, z); return g ? toL(g.f, x, z)[0] < (g.x0 + g.x1) / 2 ? g.n[0] : g.n[1] : ''; };
const areaName = (x, z) => {
  if (x > 5000) return Far.name(x, z); if (z > INZ) return G.indoor === 2 ? 'Patliputra Bank' : 'Khemnichak Metro'; const gl = galiAt(x, z); if (gl) return gl; { const [a, b] = toL(TF.jail, x, z); if (a > -294 && a < -186 && b > 356 && b < 480) return 'Beur Central Jail'; }
  if ((landAt(x, z) & 16) && deckAt(x, z) !== null) { const r = roadName(x, z); if (r) return r; } if (inWater(x, z)) { const t = islT(x, z); return t < 1.05 ? ['Raghopur Diara', 'Digha Diara', 'Nakta Diara', 'Digha Char'][islT.k] : 'Ganga River'; }
  if (z > northZ(x)) { if (lineD(GPL, x, z) < 22) return 'JP Ganga Path'; } return nearArea(x, z);
};
const nearArea = (x, z) => { let b = '', bd = 1e9; for (const a of AREA) { const d = hyp(x, z, a[0], a[1]); if (d < bd) { bd = d; b = a[2]; } } return b; };
const roadName = (x, z) => { const r = nearRoad(x, z); return r && r.d < r.e.w / 2 + 7 ? r.e.name : null; };

// ---------- Sheher banana ----------
// Mission ke log jahan khade hote hain, wahan ped ya thela nahi. KEEP purane (local) naksha mein, KEEPW naye sheher mein
const KEEP = [], KEEPW = [];
const okSpot = (x, z, r = 6) => { if (!KEEP.length) return true; if (FR) { if (FR.r && KEEP.some(k => hyp(k[0], k[1], x, z) < r)) return false; [x, z] = toW(FR, x, z); } return !KEEPW.some(k => hyp(k[0], k[1], x, z) < r); };
const W = { pits: [], pitU: [], mats: {}, chunks: [], lights: [], trees: [], palms: [], lamps: [], parked: [], blockLoops: [], rects: [], stalls: [], props: [], galis: [], gl: [], wires: [], spots: new Proxy({}, { set(t, k, v) { t[k] = FR && v && v.x !== undefined ? xo(v, FR) : v; return true; } }), wheel: null };
const PAINT = ['#f2e3c2', '#e6b39a', '#c6dcd2', '#efd074', '#e9e4dc', '#aecbd6', '#e39c94', '#d2c0dc', '#f7f2e6', '#c9b28f', '#93bfa8', '#e8c49e', '#f0e0d0'].map(lin);
const ACC = ['#a3402e', '#2f6d6a', '#d59a2a', '#5b3a6b', '#e9e4dc', '#36577c', '#7b2a35'].map(lin);
const K = { conc: lin('#a9a39a'), concD: lin('#77726b'), white: lin('#efece4'), black: lin('#17181a'), steel: lin('#8c9296'), dark: lin('#2a2c2f'), wood: lin('#6a4527'), red: lin('#b3261e'), yellow: lin('#f0b323'), blue: lin('#1d4f96'), green: lin('#2c6b3f'), brick: lin('#a4553a'), sand: lin('#c9b48c'), bronze: lin('#6b4a26'), rust: lin('#8a4a2b'), tarp: ['#1f6fb2', '#d9552b', '#e0b13a', '#2f8a57', '#b82f4f'].map(lin) };

class Chunk { constructor(x, z) { this.x = x; this.z = z; this.g = {}; } get(m) { return this.g[m] || (this.g[m] = new Geo()); }
  finish(scene) { const grp = new THREE.Group(); for (const k in this.g) { if (this.g[k].empty) continue; const m = new THREE.Mesh(this.g[k].build(), W.mats[k]); if (k === 'plain') this.plainG = m.geometry; m.receiveShadow = true; m.castShadow = k !== 'paver' && k !== 'grass'; m.matrixAutoUpdate = false; grp.add(m); } scene.add(grp); this.grp = grp; this.g = null; W.chunks.push(this); } }

// Basement ke upar se ghaas aur paani hatao
function pitCut(s) { const n = W.pitU.length; if (!n) return; s.uniforms.uPit = { value: W.pitU }; s.vertexShader = 'varying vec2 vPt;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPt=(modelMatrix*vec4(position,1.)).xz;'); s.fragmentShader = `varying vec2 vPt;uniform vec4 uPit[${n}];\n` + s.fragmentShader.replace('void main() {', `void main() {\nfor(int i=0;i<${n};i+=2){vec2 d=vPt-uPit[i].xy;vec2 q=vec2(d.x*uPit[i+1].x+d.y*uPit[i+1].y,d.y*uPit[i+1].x-d.x*uPit[i+1].y);if(abs(q.x)<uPit[i].z&&abs(q.y)<uPit[i].w)discard;}`); }
function macro(mat, pit) { if (pit) mat.customProgramCacheKey = () => 'macPit';  mat.onBeforeCompile = s => { if (pit) pitCut(s); s.uniforms.tMac = { value: W.macroTex }; s.vertexShader = 'varying vec2 vMac;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMac=(modelMatrix*vec4(position,1.)).xz;'); s.fragmentShader = 'varying vec2 vMac;uniform sampler2D tMac;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\nvec4 mc=texture2D(tMac,(vMac+vec2('+(-LX)+'.,'+(-LZ)+'.))/vec2('+LW+'.,'+LH+'.));diffuseColor.rgb*=mc.rgb*2.;'); }; return mat; }

function makeMats() {
  const S = o => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, metalness: 0, ...o }), M = W.mats;
  [W.macro, W.mx] = mkCanvas(2048, 2048); W.mx.fillStyle = 'rgb(128,128,128)'; W.mx.fillRect(0, 0, 2048, 2048); blots(W.mx, 2048, 2048, 160, 50, 260, '96,90,84', .5); blots(W.mx, 2048, 2048, 130, 40, 200, '156,150,140', .5);
  W.mx.setTransform(2048 / LW, 0, 0, 2048 / LH, -LX * 2048 / LW, -LZ * 2048 / LH); W.macroTex = mkTex(W.macro, false, false); W.macroTex.flipY = false; W.macroTex.wrapS = W.macroTex.wrapT = THREE.ClampToEdgeWrapping;
  const fac = (t, o) => S({ map: t.map, emissiveMap: t.emissiveMap, roughnessMap: t.roughnessMap, roughness: 1, emissive: 0xffffff, emissiveIntensity: 0, ...o });
  M.res = fac(Tex.res); M.office = fac(Tex.office, { envMapIntensity: 1.3 }); M.brick = fac(Tex.brick); M.govt = fac(Tex.govt); M.shop = fac(Tex.shop, { roughnessMap: null, roughness: .7 });
  M.sign = S({ map: Tex.sign, emissiveMap: Tex.sign, emissive: 0xffffff, emissiveIntensity: 0, roughness: .5 }); M.sign3 = S({ map: Tex.sign3, emissiveMap: Tex.sign3, emissive: 0xffffff, emissiveIntensity: 0, roughness: .5 }); M.ads = S({ map: Tex.ads, emissiveMap: Tex.ads, emissive: 0xffffff, emissiveIntensity: 0, roughness: .6 });
  M.plain = S({ map: Tex.plaster }); M.metal = S({ roughness: .42, metalness: .55 }); M.asphalt = macro(S({ map: Tex.asphalt, roughness: .93 })); M.paver = macro(S({ map: Tex.paver, roughness: .9 })); M.grass = macro(S({ map: Tex.grass, roughness: 1 })); M.ground = macro(S({ map: Tex.grass, roughness: 1, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 3 }), 1); M.pane = new THREE.MeshStandardMaterial({ color: 0xa9c8d6, transparent: true, opacity: .16, roughness: .05, metalness: .2, envMapIntensity: 1.6, depthWrite: false });
  M.mark = S({ roughness: .8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  M.glass = S({ roughness: .08, metalness: .3, envMapIntensity: 1.5 });
}

const FACES = (x0, z0, x1, z1) => ({ s: [[x0, z1], [x1, z1], [0, 1]], n: [[x1, z0], [x0, z0], [0, -1]], e: [[x1, z1], [x1, z0], [1, 0]], w: [[x0, z0], [x0, z1], [-1, 0]] });
const wall = (g, f, y0, y1, col, uv, lo) => { const [a, b, n] = f; g.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], [n[0], 0, n[1]], lo || col, uv, col); };
function signBox(ch, f, t0, t1, y0, y1, k, off = .22, mat, uv) {
  if (!mat) { mat = k >= 128 ? 'sign3' : 'sign'; if (k >= 128) uv = signUV3(k - 128); }
  const [a, b, n] = f, L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, P = (t, y, o) => [a[0] + ux * t + n[0] * o, y, a[1] + uz * t + n[1] * o];
  ch.get(mat).quad(P(t0, y0, off), P(t1, y0, off), P(t1, y1, off), P(t0, y1, off), [n[0], 0, n[1]], [1, 1, 1], uv || signUV(k));
  const g = ch.get('metal'); g.quad(P(t0, y1, off), P(t1, y1, off), P(t1, y1, 0), P(t0, y1, 0), [0, 1, 0], K.dark); g.quad(P(t0, y0, 0), P(t1, y0, 0), P(t1, y0, off), P(t0, y0, off), [0, -1, 0], K.dark);
  g.quad(P(t0, y0, 0), P(t0, y0, off), P(t0, y1, off), P(t0, y1, 0), [-ux, 0, -uz], K.dark); g.quad(P(t1, y0, off), P(t1, y0, 0), P(t1, y1, 0), P(t1, y1, off), [ux, 0, uz], K.dark);
}
let signN = 0;
function building(ch, x0, z0, x1, z1, o) {
  const fl = o.floors, FH = 3.2, base = o.shops ? 3.7 : 0, y0 = .12, y1 = y0 + base, top = y1 + fl * FH, tint = o.tint || spick(PAINT), acc = o.acc || spick(ACC), type = o.type || 'res', g = ch.get(type), pl = ch.get('plain'), F = FACES(x0, z0, x1, z1), uo = (sr() * 4 | 0) / 4, vo = (sr() * 4 | 0) / 4, front = o.front || '';
  for (const k in F) {
    const f = F[k], [a, b, n] = f, len = Math.hypot(b[0] - a[0], b[1] - a[1]), bays = Math.max(1, Math.round(len / 3.2)), fr = front.includes(k);
    wall(g, f, y1, top, tint, [uo, vo, uo + bays / 4, vo + fl / 4], mul(tint, base ? .9 : .7));
    if (base) {
      if (fr) { const ns = Math.max(1, Math.round(len / 4.2)); for (let i = 0; i < ns; i++) { const c = sr() < .3 ? sr() * 3 | 0 : 3 + (sr() * 5 | 0), P = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)]; wall(ch.get('shop'), [P(i / ns), P((i + 1) / ns), n], y0, y1, [1, 1, 1], [c / 8 + .003, .02, (c + 1) / 8 - .003, .98], [.75, .75, .75]); signBox(ch, f, i * len / ns + .15, (i + 1) * len / ns - .15, 2.95, 3.95, signN++ * 7 % 36, .3); if (sr() < .35 && !o.nar) { const t = (i + .5) / ns, q = P(t), al = Math.abs(n[0]); ch.get('plain').prim(U_BOX, mat4(q[0] + n[0] * .95, 2.72, q[1] + n[1] * .95, al ? 1.8 : len / ns - .4, .05, al ? len / ns - .4 : 1.8, n[1] * .22, 0, -n[0] * .22), spick(K.tarp)); } } }
      else wall(pl, f, y0, y1, tint, [0, 0, len / 6, .6], mul(tint, .65));
    }
    if (fr && !o.bare) {
      const bw = len / bays, ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, bal = sr() < .55, step = 1 + (sr() * 2 | 0), ph = sr() * 2 | 0, yaw = n[0] ? PI / 2 : 0;
      for (let j = 0; j < fl; j++) for (let i = 0; i < bays; i++) {
        const t = (i + .5) * bw, X = a[0] + ux * t, Z = a[1] + uz * t, Y = y1 + j * FH;
        if (o.lite && (j > 1 || (i + j) % 2)) continue; if (type === 'res' && bal && (i + ph) % (step + 1) === 0) pl.box(X + n[0] * (o.nar ? .36 : .55), Y + .42, Z + n[1] * (o.nar ? .36 : .55), bw * .92, 1, o.nar ? .72 : 1.1, j % 2 ? acc : mul(acc, .9), { yaw, bottom: 1, su: .2, ao: .8 });
        else if (type !== 'office') pl.box(X + n[0] * .28, Y + 2.5, Z + n[1] * .28, 2, .09, .56, tint, { yaw, bottom: 1, su: .2 });
      }
      if (type === 'res' && fl >= 2 && !o.nar && sr() < .5) { const w = Math.min(len - 1, 8), t = (len - w) * sr(), j = 1 + (sr() * (fl - 1) | 0); signBox(ch, f, t, t + w, y1 + j * FH - .75, y1 + j * FH + 1.05, signN++ * 5 % 36, 1.25); }
    }
  }
  // Chhat
  ch.get('plain').quad([x0, top, z1], [x1, top, z1], [x1, top, z0], [x0, top, z0], [0, 1, 0], K.conc, [0, 0, (x1 - x0) / 6, (z1 - z0) / 6]);
  const ph = o.flat ? .16 : .95, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, pc = type === 'office' ? K.concD : tint; for (const [X, Z, a, b] of [[cx, z0 + .1, x1 - x0, .2], [cx, z1 - .1, x1 - x0, .2], [x0 + .1, cz, .2, z1 - z0], [x1 - .1, cz, .2, z1 - z0]]) pl.box(X, top + ph / 2, Z, a, ph, b, pc, { su: .2 });
  if (!o.noRoof && !(o.lite && sr() < .4)) {
    const rx = () => lerp(x0 + 1.6, x1 - 1.6, sr()), rz = () => lerp(z0 + 1.6, z1 - 1.6, sr()), n = 1 + (sr() * 2.4 | 0);
    for (let i = 0; i < n; i++) { const X = rx(), Z = rz(); ch.get('metal').box(X, top + .3, Z, 1.3, .6, 1.3, K.brick); ch.get('plain').cyl(X, top + .6, Z, .62, 1.25, sr() < .75 ? K.black : K.white); ch.get('plain').cyl(X, top + 1.85, Z, .3, .16, K.black); }
    if (x1 - x0 > 7 && z1 - z0 > 7 && sr() < .7) pl.box(lerp(x0 + 2.4, x1 - 2.4, sr()), top + 1.25, lerp(z0 + 2.4, z1 - 2.4, sr()), 3.4, 2.5, 3.2, tint, { su: .2 });
    if (type === 'brick') for (let i = 0; i < 10; i++) { const X = rx(), Z = rz(); ch.get('metal').box(X, top + .8, Z, .05, 1.6, .05, K.rust); }
  }
  boxCol(x0, z0, x1, z1, o.flat ? top - .6 : top + .9); if (o.flat) addHigh({ x0, z0, x1, z1, h: top }); { const P = rectP(FR, x0, z0, x1, z1), x = W.mx; W.rects.push(P); x.save(); x.shadowColor = 'rgba(0,0,0,.75)'; x.shadowBlur = 5; x.fillStyle = 'rgba(40,38,36,1)'; x.beginPath(); P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.fill(); x.restore(); }
  return top;
}
function hoarding(ch, x, z, yaw, y = 6, w = 9) { const h = w / 2, c = Math.cos(yaw), s = Math.sin(yaw), k = sr() * 4 | 0, u = k % 2 / 2, v = 1 - (k / 2 | 0) / 2 - .5, P = (a, b, o) => [x + a * c + o * s, y + b, z - a * s + o * c]; ch.get('ads').quad(P(-w / 2, 0, .16), P(w / 2, 0, .16), P(w / 2, h, .16), P(-w / 2, h, .16), [s, 0, c], [1, 1, 1], [u + .002, v + .003, u + .498, v + .497]); const g = ch.get('metal'); g.box(x, y + h / 2, z, w, h, .22, K.dark, { yaw, bottom: 1 }); for (const a of [-w * .32, w * .32]) g.cyl(x + a * c, 0, z - a * s, .14, y, K.steel); cylCol(x, z, .5, y); }
const COLT = () => ({ type: spick(['res', 'res', 'res', 'res', 'brick', 'govt', 'office']), floors: 2 + (sr() * 4 | 0) });
function fillBlock(ch, x0, z0, x1, z1, o = {}) { // imaratein sadak ki taraf, beech mein aangan
  const s = 3.4, a = x0 + s, b = z0 + s, c = x1 - s, d = z1 - s, tall = o.tall || 0, sides = o.sides || 'nsew';
  const row = (from, to, fn) => { let t = from; while (t < to - 7) { let w = rr(8.5, 17); if (to - t - w < 8) w = to - t; fn(t, Math.min(t + w - (sr() < .3 ? 1.4 : .05), to)); t += w; } };
  const dn = 13 + sr() * 5, ds = 13 + sr() * 5, mk = f => { const k = COLT(); k.floors += sr() < tall ? 3 + (sr() * 4 | 0) : 0; return { ...k, type: k.floors > 6 && sr() < .6 ? 'office' : k.type, shops: sr() < .84, front: f }; };
  if (sides.includes('n')) row(a, c, (p, q) => building(ch, p, b, q, b + dn - sr() * 2.5, mk('n' + (p === a ? 'w' : '') + (q >= c - .1 ? 'e' : ''))));
  if (sides.includes('s')) row(a, c, (p, q) => building(ch, p, d - ds + sr() * 2.5, q, d, mk('s' + (p === a ? 'w' : '') + (q >= c - .1 ? 'e' : ''))));
  const e0 = b + (sides.includes('n') ? dn + 1.5 : 0), e1 = d - (sides.includes('s') ? ds + 1.5 : 0);
  if (sides.includes('w')) row(e0, e1, (p, q) => building(ch, a, p, a + rr(11, 15), q, mk('w'))); if (sides.includes('e')) row(e0, e1, (p, q) => building(ch, c - rr(11, 15), p, c, q, mk('e')));
  if (o.inner !== false) for (let X = a + 20; X < c - 30; X += 19) for (let Z = e0 + 5; Z < e1 - 13; Z += 21) if (sr() < .72) building(ch, X, Z, X + rr(9, 13), Z + rr(8, 12), { ...COLT(), floors: 1 + (sr() * 3 | 0), bare: 1 }); else W.trees.push([X + 5, Z + 5, rr(.9, 1.5)]);
}

const SPECIAL = {
  '2,1'(ch, x0, z0, x1, z1) { // Golghar
    ch.get('grass').quad([x0 + 4, .15, z1 - 4], [x1 - 4, .15, z1 - 4], [x1 - 4, .15, z0 + 4], [x0 + 4, .15, z0 + 4], [0, 1, 0], [1, 1, 1], [0, 0, 14, 13]);
    const N = 40, S = 64, cr = lin('#a87a60'), hi = lin('#6f665e'), bs = lin('#b8694c'), P = []; for (let i = 0; i <= N; i++) { const y = GH * Math.sin(i / N * PI / 2), r = Math.max(domeR(y), .01), q = []; for (let j = 0; j <= S; j++) { const a = -j / S * TAU; q.push([GX0 + Math.cos(a) * r, .1 + y, GZ0 + Math.sin(a) * r]); } P.push(q); }
    const g = ch.get('plain'); let k0 = g.p.length / 3; for (let i = 0; i <= N; i++) for (let j = 0; j <= S; j++) { const p = P[i][j], y = GH * Math.sin(i / N * PI / 2), e = .2, sl = (domeR(y - e) - domeR(y + e)) / (2 * e), a = -j / S * TAU, l = Math.hypot(1, sl), sh = i < 4 ? .72 + i * .07 : 1; g.v(p[0], p[1], p[2], Math.cos(a) / l, sl / l, Math.sin(a) / l, j / 8, i / 10, mul(mix3(mix3(bs, cr, smooth(0, .3, i / N)), hi, smooth(.12, .8, i / N) * (.7 + .3 * Math.sin(j * 1.7 + Math.sin(j * .9) * 2))), sh)); }
    for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = k0 + i * (S + 1) + j; g.i.push(a, a + 1, a + S + 2, a, a + S + 2, a + S + 1); }
    for (let k = 0; k < 2; k++) for (let i = 0; i < 150; i++) { const t = i / 149, h = ST_H * t, r = domeR(h) + 1, a = ST_A[k] + t * PI, X = GX0 + Math.cos(a) * r, Z = GZ0 + Math.sin(a) * r; g.box(X, h - .35, Z, 2.4, .9, .62, i % 2 ? K.conc : mul(K.conc, .9), { yaw: -a, su: .3 }); const X2 = GX0 + Math.cos(a) * (r + 1.15), Z2 = GZ0 + Math.sin(a) * (r + 1.15); g.box(X2, h + .25, Z2, .22, 1.9, .66, cr, { yaw: -a, su: .3 }); if (i % 6 === 0) g.box(X2, h / 2, Z2, .5, h, .5, mul(cr, .9), { yaw: -a, su: .3 }); }
    g.cyl(GX0, GH - .3, GZ0, 1.5, .5, K.conc); for (let k = 0; k < 4; k++) { const a = k * PI / 2; g.box(GX0 + Math.cos(a) * (GR + .2), 1.6, GZ0 + Math.sin(a) * (GR + .2), .5, 3.2, 2, K.wood, { yaw: -a }); }
    cylCol(GX0, GZ0, GR, GH + 1, { dome: 1 });
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU, r = rr(31, 40); W.trees.push([GX0 + Math.cos(a) * r * 1.12, GZ0 + Math.sin(a) * r, rr(.8, 1.4)]); }
    fenceRect(ch, x0 + 4, z0 + 4, x1 - 4, z1 - 4, 14); signPost(ch, GX0 + 11, z1 - 2, 25); { const p = ch.get('plain'), rk = lin('#9c3f33'); ch.get('paver').quad([GX0 - 5, .17, z1 - 4], [GX0 + 5, .17, z1 - 4], [GX0 + 5, .17, GZ0 + GR + 1], [GX0 - 5, .17, GZ0 + GR + 1], [0, 1, 0], [1, 1, 1], [0, 0, 2.5, 6]); for (const s of [-1, 1]) { const n = 9, a = GZ0 + GR + 3, b = z1 - 5; for (let i = 0; i < n; i++) { const Z = lerp(a, b, (i + .5) / n); p.box(GX0 + s * 5.4, .45, Z, .5, .7, (b - a) / n + .02, rk, { su: .3 }); p.ball(GX0 + s * 6.5, .75, Z, .9, .62, (b - a) / n * .62, lin(i % 2 ? '#4c8a38' : '#5a9a3c')); } boxCol(GX0 + s * 5.4 - .25, a, GX0 + s * 5.4 + .25, b, .8, { thin: 1 }); for (const Z of [a + 2, b - 2]) { ch.get('metal').cyl(GX0 + s * 7.6, 0, Z, .1, 4.2, K.black); p.ball(GX0 + s * 7.6, 4.5, Z, .3, .4, .3, lin('#fff1cf')); W.gl.push([GX0 + s * 7.6, 4.5, Z]); } } }
  },
  '3,1'(ch, x0, z0, x1, z1) { // Gandhi Maidan
    ch.get('grass').quad([x0 + 4, .15, z1 - 4], [x1 - 4, .15, z1 - 4], [x1 - 4, .15, z0 + 4], [x0 + 4, .15, z0 + 4], [0, 1, 0], [1, 1, 1], [0, 0, 28, 13]);
    for (let x = x0 + 9; x < x1 - 6; x += rr(9, 13)) { W.trees.push([x, z0 + 9 + rr(-1, 1), rr(1, 1.7)]); W.trees.push([x + 3, z1 - 9 + rr(-1, 1), rr(1, 1.7)]); } for (let z = z0 + 18; z < z1 - 14; z += rr(9, 13)) { W.trees.push([x0 + 9, z, rr(1, 1.6)]); W.trees.push([x1 - 9, z, rr(1, 1.6)]); }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, p = ch.get('plain'); ch.get('paver').box(cx, .1, cz, 26, .3, 26, [1, 1, 1], { su: .25 }); p.box(cx, .7, cz, 9, 1.2, 9, K.sand, { su: .2 }); p.box(cx, 2.4, cz, 5, 2.4, 5, lin('#d8c6a4'), { su: .2 }); boxCol(cx - 4.5, cz - 4.5, cx + 4.5, cz + 4.5, 4);
    { const b = K.bronze, m = ch.get('metal'), y = 3.6, s = 3.1; m.cyl(cx, y, cz, .34 * s, .95 * s, b, .28 * s); m.prim(U_SPH, mat4(cx, y + 1.18 * s, cz, .27 * s, .36 * s, .2 * s), b); m.ball(cx, y + 1.66 * s, cz + .03 * s, .115 * s, .145 * s, .125 * s, b); m.cyl(cx, y + 1.45 * s, cz, .06 * s, .1 * s, b); m.beam([cx - .24 * s, y + 1.35 * s, cz], [cx - .4 * s, y + .95 * s, cz + .22 * s], .09 * s, b); m.beam([cx + .24 * s, y + 1.35 * s, cz], [cx + .32 * s, y + .85 * s, cz + .05 * s], .09 * s, b); m.beam([cx - .42 * s, y, cz + .32 * s], [cx - .4 * s, y + 1.35 * s, cz + .2 * s], .035 * s, b); }
    W.flag = toW(FR, cx + 44, cz); ch.get('metal').cyl(cx + 44, .1, cz, .28, 34, K.steel, .14); p.cyl(cx + 44, .1, cz, 2.4, .7, K.sand); cylCol(cx + 44, cz, 2.4, 40);
    p.box(x0 + 40, .75, cz, 16, 1.3, 11, K.conc, { su: .2 }); p.box(x0 + 34, 4.2, cz, .5, 6.4, 13, lin('#d59a2a'), { su: .2 }); p.box(x0 + 40, 7.6, cz, 17, .4, 13, lin('#a3402e'), { su: .2, bottom: 1 }); boxCol(x0 + 32, cz - 5.5, x0 + 48, cz + 5.5, 1.4);
    fenceRect(ch, x0 + 4, z0 + 4, x1 - 4, z1 - 4, 20);
  },
  '3,4'(ch, x0, z0, x1, z1) { // Patna Junction
    const cx = (x0 + x1) / 2, w = 150, a = cx - w / 2, zf = z0 + 34; ch.get('asphalt').quad([x0 + 4, .14, z0 + 32], [x1 - 4, .14, z0 + 32], [x1 - 4, .14, z0 + 3], [x0 + 4, .14, z0 + 3], [0, 1, 0], [.8, .8, .8], [0, 0, 28, 4]);
    building(ch, a, zf, a + w, zf + 20, { floors: 3, type: 'govt', tint: lin('#f4dcc0'), front: 'n', noRoof: 1 }); const p = ch.get('plain'), tc = lin('#efe2cf');
    for (const X of [cx - 20, cx + 20]) { p.box(X, 10, zf - .5, 9, 20, 9, tc, { su: .2, ao: .7 }); p.prim(U_SPH, mat4(X, 20, zf - .5, 4.6, 4.4, 4.6), lin('#b5502f')); p.cyl(X, 24, zf - .5, .15, 3, K.yellow); boxCol(X - 4.5, zf - 5, X + 4.5, zf + 4, 20); }
    p.box(cx, 13.6, zf + 2, 31, 7, 6, tc, { su: .2 }); signBox(ch, [[cx + 15, zf - 1.05], [cx - 15, zf - 1.05], [0, -1]], 1, 14.6, 11.2, 14.4, 36, .3); signBox(ch, [[cx + 15, zf - 1.05], [cx - 15, zf - 1.05], [0, -1]], 15.4, 29, 11.2, 14.4, 37, .3);
    p.box(cx, 5, zf - 6, 34, .5, 12, lin('#a3402e'), { bottom: 1, su: .2 }); for (let i = -2; i <= 2; i++) p.cyl(cx + i * 7.6, 0, zf - 11, .35, 5, tc);
    { const m = ch.get('metal'); m.cyl(cx, 14.5, zf - 1.3, .01, .01, K.white); m.prim(U_CYL, mat4(cx, 15.7, zf - 1.05, 1.1, .3, 1.1, PI / 2), K.white); m.beam([cx, 15.7, zf - 1.25], [cx, 16.5, zf - 1.25], .1, K.black); m.beam([cx, 15.7, zf - 1.25], [cx - .55, 15.5, zf - 1.25], .1, K.black); }
for (const Z of [zf + 45.6, zf + 50.6]) { ch.get('plain').box(cx, .2, Z, 222, .3, 3.4, lin('#6d6357'), { su: .2 }); for (const s of [-.8, .8]) ch.get('metal').box(cx, .42, Z + s, 222, .14, .08, K.rust); } for (let k = 0; k < 8; k++) train(ch, x0 + 26 + k * 22.8, zf + 45.6, k === 0); boxCol(x0 + 4, zf + 43.6, x1 - 4, zf + 52.4, 5); mahavir(ch, x0 + 15, z0 + 19); for (let i = 0; i < 5; i++) W.parked.push([x0 + 32 + i * 5, z0 + 17, 0, 'auto']); for (let i = 0; i < 6; i++) W.parked.push([x1 - 18 - i * 5.4, z0 + 17, PI, null]);
  },
  '5,1'(ch, x0, z0, x1, z1) { // Biscomaun jaisa tower
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2 - 12; building(ch, cx - 14, cz - 14, cx + 14, cz + 14, { floors: 19, type: 'govt', tint: lin('#efe6d2'), front: 'ns', bare: 1, shops: 1, noRoof: 1 }); const t = 64.5, g = ch.get('plain'), o = ch.get('glass');
    g.cyl(cx, t, cz, 7, 3, K.conc); o.cyl(cx, t + 3, cz, 13, 3.2, lin('#31505c')); g.cyl(cx, t + 2.6, cz, 13.6, .6, lin('#d8c6a4')); g.cyl(cx, t + 6.2, cz, 13.8, .8, lin('#d8c6a4')); g.cyl(cx, t + 7, cz, .2, 12, K.red);
    fillBlock(ch, x0, z0, x1, z0 + 25, { sides: 'n', inner: false }); fillBlock(ch, x0, z1 - 28, x1, z1, { sides: 's', inner: false, tall: .5 }); for (let i = 0; i < 9; i++) W.parked.push([x0 + 14 + i * 3.2, cz + 26, 0, null]); for (let i = 0; i < 10; i++) W.trees.push([x1 - 8 - rr(0, 16), cz + rr(-28, 24), rr(.9, 1.4)]);
  },
  '5,0'(ch, x0, z0, x1, z1) { // PMCH
    const w = lin('#f3efe6'); building(ch, x0 + 12, z1 - 38, x1 - 12, z1 - 20, { floors: 5, type: 'govt', tint: w, front: 's', noRoof: 1 }); building(ch, x0 + 12, z0 + 8, x0 + 30, z1 - 39, { floors: 4, type: 'govt', tint: w, front: 'w' }); building(ch, x1 - 30, z0 + 8, x1 - 12, z1 - 39, { floors: 4, type: 'govt', tint: w, front: 'e' });
    const cx = (x0 + x1) / 2; signBox(ch, [[cx - 14, z1 - 20], [cx + 14, z1 - 20], [0, 1]], 0, 14, 12, 15.5, 40, .4); signBox(ch, [[cx - 14, z1 - 20], [cx + 14, z1 - 20], [0, 1]], 14.4, 28, 12, 15.5, 41, .4); ch.get('plain').box(cx, 4.4, z1 - 16, 16, .5, 9, K.red, { bottom: 1 }); for (const s of [-7, 7]) ch.get('plain').cyl(cx + s, 0, z1 - 12, .3, 4.4, K.white);
    for (let i = 0; i < 12; i++) W.trees.push([lerp(x0 + 34, x1 - 34, sr()), lerp(z0 + 10, z1 - 45, sr()), rr(.9, 1.4)]); G.hospital = wo({ x: cx, z: z1 - 8, yaw: 0 });
  },
  '2,2'(ch, x0, z0, x1, z1) { // Kotwali thana
    fillBlock(ch, x0, z0 + 46, x1, z1, { sides: 'sew' }); const c = lin('#e8c9a4'), cx = (x0 + x1) / 2; building(ch, cx - 24, z0 + 18, cx + 24, z0 + 34, { floors: 2, type: 'govt', tint: c, front: 'n', noRoof: 1 }); signBox(ch, [[cx + 20, z0 + 18], [cx - 20, z0 + 18], [0, -1]], 1, 19.5, 6.4, 8.4, 39, .4); signBox(ch, [[cx + 20, z0 + 18], [cx - 20, z0 + 18], [0, -1]], 20.5, 39, 6.4, 8.4, 38, .4);
    ch.get('plain').box(cx, 3.6, z0 + 15, 12, .4, 6, K.red, { bottom: 1 }); for (const s of [-5, 5]) ch.get('plain').cyl(cx + s, 0, z0 + 12.5, .25, 3.5, K.white); for (let i = 0; i < 4; i++) W.parked.push([cx - 40 + i * 4, z0 + 12, PI, 'police']); G.thana = wo({ x: cx + 9, z: z0 + 8, yaw: PI });
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) W.trees.push([cx + s * (32 + i * 6), z0 + 25 + rr(-8, 8), rr(.9, 1.3)]);
  },
  '1,2'(ch, x0, z0, x1, z1) { // Bihar Museum: corten steel ke dabbe
    ch.get('grass').quad([x0 + 4, .15, z1 - 4], [x1 - 4, .15, z1 - 4], [x1 - 4, .15, z0 + 4], [x0 + 4, .15, z0 + 4], [0, 1, 0], [1, 1, 1], [0, 0, 14, 12]); const g = ch.get('metal'), cor = ['#7a3e22', '#8a4a2b', '#6b3520', '#95522f'].map(lin);
    for (const [X, Z, w, h, d] of [[18, 22, 26, 11, 22], [48, 18, 20, 7, 18], [72, 26, 24, 14, 26], [30, 54, 34, 8, 20], [70, 62, 26, 10, 22], [18, 80, 20, 7, 16], [50, 82, 24, 12, 14]]) { const x = x0 + 4 + X, z = z0 + 2 + Z; if (x + w / 2 > x1 - 4 || z + d / 2 > z1 - 4) continue; g.box(x, h / 2, z, w, h, d, spick(cor), { ao: .7, top: K.conc }); for (let i = 1; i < h; i += 1.6) g.box(x, i, z, w + .06, .05, d + .06, cor[2]); ch.get('glass').box(x, 2, z, w * .6, 3.2, d + .12, lin('#223036')); boxCol(x - w / 2, z - d / 2, x + w / 2, z + d / 2, h); W.rects.push(rectP(FR, x - w / 2, z - d / 2, x + w / 2, z + d / 2)); }
    signBox(ch, [[x0 + 58, z0 + 8], [x0 + 40, z0 + 8], [0, -1]], 0, 18, 1, 4.4, 42, .4); boxCol(x0 + 40, z0 + 7.6, x0 + 58, z0 + 8, 4.4); for (let i = 0; i < 16; i++) W.trees.push([lerp(x0 + 6, x1 - 6, sr()), sr() < .5 ? z0 + 8 : z1 - 7, rr(.8, 1.2)]);
  },
  '0,2'(ch, x0, z0, x1, z1) { // Eco Park
    ch.get('grass').quad([x0 + 4, .15, z1 - 4], [x1 - 4, .15, z1 - 4], [x1 - 4, .15, z0 + 4], [x0 + 4, .15, z0 + 4], [0, 1, 0], [1, 1, 1], [0, 0, 14, 12]); const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; W.ponds.push([...toW(FR, cx, cz), 17]);
    const p = ch.get('plain'); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; p.box(cx + Math.cos(a) * 17.4, .3, cz + Math.sin(a) * 17.4, .8, .5, 2.8, K.sand, { yaw: -a }); } cylCol(cx, cz, 17.8, .55); fountain(ch, cx, .2, cz, 9); { const m = ch.get('metal'); for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, b = (i + 1) / 44 * TAU, q = (a, r, y) => [cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]; m.beam(q(a, 19, .1), q(a, 19, 1.2), .07, K.dark); for (const y of [.65, 1.15]) m.beam(q(a, 19, y), q(b, 19, y), .05, K.dark); if (i % 11 > 1) { p.box(...q(a, 23.2, .45), 1, .7, 3.2, lin(i % 2 ? '#7a8a2f' : '#93a03a'), { yaw: -a, su: .3 }); } if (i % 11 === 6) { const [X, , Z] = q(a, 25.6, 0); sub(X, Z, a * 180 / PI, () => { p.box(0, .55, 0, .6, .12, 2.6, lin('#8d8a84'), { su: .3 }); p.box(.3, .95, 0, .1, .7, 2.6, lin('#8d8a84'), { su: .3 }); for (const s of [-.9, .9]) p.box(0, .3, s, .5, .5, .3, lin('#77736c')); boxCol(-.35, -1.3, .35, 1.3, 1); }); } if (i % 11 === 1) { const [X, , Z] = q(a, 21, 0); m.cyl(X, 0, Z, .07, 4, K.black); p.ball(X, 4.2, Z, .24, .3, .24, lin('#fff1cf')); W.gl.push([X, 4.2, Z]); } } } WUVf(ch.get('paver'), cx - 3, z0, cx + 3, cz - 19.4, .17);
    for (let i = 0; i < 60; i++) { const X = lerp(x0 + 7, x1 - 7, sr()), Z = lerp(z0 + 7, z1 - 7, sr()); if (hyp(X, Z, cx, cz) > 22 && hyp(X, Z, cx + 32, cz) > 10) W.trees.push([X, Z, rr(.8, 1.6)]); }
    p.box(cx + 32, .5, cz, 9, .8, 9, K.conc, { su: .2 }); for (const a of [-3.6, 3.6]) for (const b of [-3.6, 3.6]) p.cyl(cx + 32 + a, .9, cz + b, .2, 3, K.white); p.prim(new THREE.ConeGeometry(1, 1, 4), mat4(cx + 32, 5, cz, 7, 2.4, 7, 0, PI / 4), lin('#a3402e')); boxCol(cx + 27.5, cz - 4.5, cx + 36.5, cz + 4.5, .9); G.park = wo({ x: cx + 20, z: cz + 24 }); fenceRect(ch, x0 + 4, z0 + 4, x1 - 4, z1 - 4, 14);
  },
  '1,0'(ch, x0, z0, x1, z1) { // Mall
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; building(ch, x0 + 14, z0 + 24, x1 - 14, z1 - 10, { floors: 5, type: 'office', tint: [1, 1, 1], shops: 1, front: 's', noRoof: 1 }); ch.get('glass').box(cx, 9, z1 - 9, 26, 18, 4, lin('#2a5a6c')); signBox(ch, [[cx - 16, z1 - 7], [cx + 16, z1 - 7], [0, 1]], 4, 28, 13, 18, 43, .4); boxCol(cx - 13, z1 - 11, cx + 13, z1 - 7, 18); for (let i = 0; i < 14; i++) W.parked.push([x0 + 18 + i * 4.6, z0 + 13, 0, null]);
  },
  '3,2'(ch, x0, z0, x1, z1) { // Patliputra Bank
    fillBlock(ch, x0, z0 + 34, x1, z1, { sides: 'sew', tall: .3 }); for (const [a, b] of [[x0 + 3.4, x0 + 18], [x0 + 18.4, x0 + 33], [x1 - 33, x1 - 18.4], [x1 - 18, x1 - 3.4]]) building(ch, a, z0 + 3.4, b, z0 + 18, { floors: 3 + (sr() * 4 | 0), shops: 1, front: 'n', type: sr() < .4 ? 'office' : 'res' });
    const c = lin('#efe4cc'), p = ch.get('plain'), F = [[17, z0 + 6], [-17, z0 + 6], [0, -1]]; building(ch, -17, z0 + 6, 17, z0 + 26, { floors: 3, type: 'govt', tint: c, front: 'n', noRoof: 1, bare: 1 }); p.box(0, .2, z0 + 4.7, 30, .22, 2.8, K.sand, { su: .2 }); for (let i = -3; i <= 3; i++) if (i) p.cyl(i * 4.4, .2, z0 + 4.2, .42, 7.2, c, .36); p.box(0, 7.9, z0 + 4.7, 33, 1.1, 3.2, c, { bottom: 1, su: .2 }); signBox(ch, [[17, z0 + 3.1], [-17, z0 + 3.1], [0, -1]], 6, 28, 8.5, 11.6, 44, .3); ch.get('glass').box(0, 1.9, z0 + 5.96, 4.2, 3.4, .16, lin('#2a4a55')); ch.get('metal').box(0, 3.75, z0 + 5.9, 4.8, .3, .3, K.yellow);
  },
  '5,2'(ch, x0, z0, x1, z1) { // Magadh Beats studio aur Club
    fillBlock(ch, x0 + 22, z0, x1, z1, { sides: 'nse' }); building(ch, x0 + 3.4, 34, x0 + 20, 64, { floors: 4, type: 'office', tint: lin('#b06a86'), front: 'w', noRoof: 1 }); signBox(ch, [[x0 + 3.4, 34], [x0 + 3.4, 64], [-1, 0]], 3, 27, 7, 10.4, 45, .4); building(ch, x0 + 3.4, 66, x0 + 20, 90, { floors: 2, type: 'brick', shops: 1, front: 'w' }); signBox(ch, [[x0 + 3.4, 66], [x0 + 3.4, 90], [-1, 0]], 3, 21, 5, 8, 46, 1.4); building(ch, x0 + 3.4, 2, x0 + 20, 32, { floors: 4, shops: 1, front: 'w' });
  },
  '6,2'(ch, x0, z0, x1, z1) { // Munna Garage
    fillBlock(ch, x0 + 24, z0, x1, z1, { sides: 'nse' }); const c = (z0 + z1) / 2, p = ch.get('plain'), m = ch.get('metal'); building(ch, x0 + 3.4, z0 + 3.4, x0 + 21, c - 9, { floors: 3, shops: 1, front: 'w' }); building(ch, x0 + 3.4, c + 9, x0 + 21, z1 - 3.4, { floors: 3, shops: 1, front: 'w', type: 'brick' });
    ch.get('asphalt').quad([x0, .135, c + 6], [x0 + 19, .135, c + 6], [x0 + 19, .135, c - 6], [x0, .135, c - 6], [0, 1, 0], [.8, .78, .75], [0, 0, 2.5, 1.5]); for (const s of [-1, 1]) { p.box(x0 + 11.5, 2.6, c + s * 6.4, 16, 5.2, .5, K.concD, { su: .2 }); boxCol(x0 + 3.5, c + s * 6.4 - .3, x0 + 19.5, c + s * 6.4 + .3, 5.4); } p.box(x0 + 19.3, 2.6, c, .5, 5.2, 13, K.concD, { su: .2 }); boxCol(x0 + 19, c - 6.6, x0 + 19.6, c + 6.6, 5.4); m.box(x0 + 11.5, 5.35, c, 16.6, .25, 13.6, K.steel, { bottom: 1 }); signBox(ch, [[x0 + 3.2, c - 6.6], [x0 + 3.2, c + 6.6], [-1, 0]], .8, 12.4, 5.2, 7, 35, .3); for (let i = 0; i < 9; i++) m.prim(new THREE.TorusGeometry(.32, .12, 8, 18), mat4(x0 + 18.2, .3 + (i % 3) * .24, c - 5 + (i / 3 | 0) * .9, 1, 1, 1, PI / 2), K.black); m.box(x0 + 18.4, .7, c + 3, 1, 1.2, 3.4, K.red);
  },
};
function signPost(ch, x, z, k) { signBox(ch, [[x - 3, z], [x + 3, z], [0, 1]], 0, 6, 2, 3.5, k, .1); for (const s of [-2.6, 2.6]) ch.get('metal').cyl(x + s, 0, z, .07, 3.4, K.steel); }
function fenceRect(ch, x0, z0, x1, z1, gap) { // neechi deewar + railing, har taraf beech mein gate
  const p = ch.get('plain'), m = ch.get('metal'), side = (ax, az, bx, bz) => { const L = hyp(ax, az, bx, bz), ux = (bx - ax) / L, uz = (bz - az) / L, yaw = uz ? PI / 2 : 0; for (const [a, b] of gap ? [[0, L / 2 - gap / 2], [L / 2 + gap / 2, L]] : [[0, L]]) { const c = (a + b) / 2, w = b - a; p.box(ax + ux * c, .4, az + uz * c, w, .7, .3, K.sand, { yaw, su: .2 }); m.box(ax + ux * c, 1.65, az + uz * c, w, .06, .06, K.dark, { yaw }); for (let t = a; t <= b; t += 1.1) m.box(ax + ux * t, 1.2, az + uz * t, .05, .95, .05, K.dark); for (const t of [a, b]) p.box(ax + ux * t, 1, az + uz * t, .5, 2, .5, K.sand, { su: .2 }); const X0 = ax + ux * a, X1 = ax + ux * b, Z0 = az + uz * a, Z1 = az + uz * b; boxCol(Math.min(X0, X1) - .2, Math.min(Z0, Z1) - .2, Math.max(X0, X1) + .2, Math.max(Z0, Z1) + .2, 1.1, { thin: 1 }); } };
  side(x0, z0, x1, z0); side(x0, z1, x1, z1); side(x0, z0, x0, z1); side(x1, z0, x1, z1);
}
function train(ch, x, z, eng) { const c = eng ? K.red : lin('#1f4f9c'), g = ch.get('metal'); g.box(x, 2.4, z, 21.8, 2.7, 3, c, { ao: .7 }); g.prim(U_CYL, mat4(x, 3.6, z, 1.5, 21.8, .8, 0, 0, PI / 2), mul(K.steel, .8)); g.box(x, .8, z, 20, .6, 2.4, K.black); ch.get('glass').box(x, 3, z, 19, .8, 3.06, lin('#18242c')); g.box(x, 2.1, z, 21.82, .22, 3.05, eng ? K.yellow : lin('#cfd8e2')); for (let i = -10; i < 10; i += 2.2) g.box(x + i, 3, z, .5, .82, 3.08, c); for (const s of [-7, -5, 5, 7]) g.prim(U_CYL, mat4(x + s, .75, z, .45, 2, .45, PI / 2), K.dark); }
function stall(ch, x, z, yaw, k) { // thela
  const c = Math.cos(yaw), s = Math.sin(yaw), P = (a, b) => [x + a * c + b * s, z - a * s + b * c], g = ch.get('plain'), t = spick(K.tarp), bx = (a, y, b, w, h, d, col) => { const q = P(a, b); g.box(q[0], y, q[1], w, h, d, col, { yaw, bottom: 1, su: .3 }); };
  bx(0, .9, 0, 2.2, .14, 1.1, K.wood); bx(0, .62, 0, 2.1, .4, 1, spick(K.tarp)); for (const a of [-1, 1]) for (const b of [-.5, .5]) bx(a, 1.5, b, .06, 1.4, .06, K.wood); bx(0, 2.3, 0, 2.8, .07, 1.8, t); bx(0, 2.18, .88, 2.8, .26, .04, mul(t, 1.4));
  for (const a of [-.8, .8]) { const q = P(a, .56); ch.get('metal').prim(U_CYL, mat4(q[0], .38, q[1], .38, .06, .38, PI / 2, 0, 0).premultiply(new THREE.Matrix4()), K.black); }
  for (let i = 0; i < 16; i++) { const q = P(rr(-.9, .9), rr(-.4, .4)); g.ball(q[0], 1.03, q[1], .09, .08, .09, k ? lin('#b98244') : spick([lin('#e2761b'), lin('#d8b22a'), lin('#b3261e'), lin('#5d8a2a')])); }
  if (k) { const f = [P(-1.4, .92), P(1.4, .92), [s, c]]; signBox(ch, f, .1, 2.7, 2.3, 2.95, 0, .05); W.stalls.push({ x: P(0, 1.7)[0], z: P(0, 1.7)[1], yaw }); }
  cylCol(x, z, 1.15, 2.2);
}

// Local list: tile ke andar push kiya hua point apne aap asli jagah par pahunch jata hai
function xl(fn) { const a = []; a.push = function (...L) { for (const q of L) Array.prototype.push.call(this, FR ? fn(q, FR) : q); return this.length; }; return a; }
const xz = (q, f) => { const r = [...q]; [r[0], r[1]] = toW(f, q[0], q[1]); return r; }, xzy = (q, f) => { const r = xz(q, f); r[2] -= f.a; return r; }, xo = (q, f) => { const r = { ...q }; [r.x, r.z] = toW(f, q.x, q.z); if (q.yaw !== undefined) r.yaw = q.yaw - f.a; if (q.dx !== undefined) [r.dx, r.dz] = toW(f, q.dx, q.dz); if (q.bx !== undefined) [r.bx, r.bz] = toW(f, q.bx, q.bz); return r; }, wo = q => FR ? xo(q, FR) : q;
Object.assign(W, { trees: xl(xz), palms: xl(xz), lamps: xl(xzy), parked: xl(xzy), stalls: xl(xo), gl: xl((q, f) => { const p = toW(f, q[0], q[2]); return [p[0], q[1], p[1]]; }), pads: [], runs: [], ponds: [], banks: [] });
W.wires.push = function (...q) { for (let i = 0; i < q.length; i += 3) { const p = toW(FR, q[i], q[i + 2]); Array.prototype.push.call(this, p[0], q[i + 1], p[1]); } return this.length; };
const loopP = (P, g) => { const c = [0, 1].map(k => P.reduce((s, p) => s + p[k], 0) / P.length); W.blockLoops.push({ p: P, g, c, len: P.reduce((s, p, i) => s + hyp(...p, ...P[(i + 1) % P.length]), 0), r: Math.max(...P.map(p => hyp(p[0], p[1], c[0], c[1]))) }); }, loopR = (x0, z0, x1, z1, g) => loopP(rectP(FR, x0, z0, x1, z1), g);

// Bade tukde: jitna paas utna bana, door wale chhup jate hain
const cellC = new Map(), cellAt = (x, z) => { const s = 150, a = Math.floor(x / s), b = Math.floor(z / s), k = gk(a, b); if (!cellC.has(k)) cellC.set(k, new Chunk((a + .5) * s, (b + .5) * s)); return cellC.get(k); };
const WUV = (g, P, y, c, s = 8) => { const k = g.p.length / 3; for (const p of P) g.v(p[0], typeof y === 'function' ? y(p) : y, p[1], 0, 1, 0, p[0] / s, -p[1] / s, c || [1, 1, 1]); let A = 0; for (let i = 1; i < P.length - 1; i++) A += (P[i][0] - P[0][0]) * (P[i + 1][1] - P[0][1]) - (P[i][1] - P[0][1]) * (P[i + 1][0] - P[0][0]); for (let i = 1; i < P.length - 1; i++) A > 0 ? g.i.push(k, k + i + 1, k + i) : g.i.push(k, k + i, k + i + 1); };
const zone = (x, z) => { const d = Math.hypot((x + 110) / 1.25, z - 100); return z < -1000 ? { d: .3, tall: 0, lo: 1 } : d < 390 ? { d: 1, tall: .4 } : x < -1440 && x > -2120 && (z < 200 || z > 740) ? { d: .8, tall: .06 } : d < 700 ? { d: .95, tall: .18 } : d < 970 ? { d: .78, tall: .08 } : { d: .5, tall: .02, lo: 1 }; };
const MEET = (e, s) => { const A = nodes[e.a], B = nodes[e.b], ca = A.adj.find(k => k.e === e).cut, cb = B.adj.find(k => k.e === e).cut; return [ca, e.len - cb]; };

function buildCity(scene, step) {
  makeMats(); const M = W.mats, mk = new Geo(), wt = lin('#d9d6cc'), yl = lin('#d6a52a');
  const stroke = (P, w, col) => { const x = W.mx; x.strokeStyle = col; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); P.forEach((p, i) => x[i ? 'lineTo' : 'moveTo'](p[0], p[1])); x.stroke(); };
  // 1. Paani, sadak, pul: pehle zameen ke naksha par
  fillPoly(RIV, 5); for (const e of edges) { const a = nodes[e.a], b = nodes[e.b], f = edgeF(e), P = (t0, t1, w) => rectP(f, t0, -w, t1, w); if (!e.kind) fillPoly(P(0, e.len, e.w / 2), 2); } for (const e of edges) if (e.kind) fillPoly(rectP(edgeF(e), -.6, -e.w / 2 - 1, e.len + .6, e.w / 2 + 1), v => v | 16);
  for (const n of nodes) { if (n.jt || n.dk) { n.polys = []; continue; } const A = [...n.adj].sort((p, q) => Math.atan2(p.uz, p.ux) - Math.atan2(q.uz, q.ux)), polys = [Array.from({ length: 16 }, (_, i) => [n.x + Math.cos(i / 16 * TAU) * n.r, n.z + Math.sin(i / 16 * TAU) * n.r])]; if (A.length > 1) A.forEach((k, i) => { const q = A[(i + 1) % A.length], cr = k.ux * q.uz - k.uz * q.ux; if (A.length > 2 && cr < -.1) return; if (k.e.kind || q.e.kind) return; const w1 = k.e.w / 2, w2 = q.e.w / 2; polys.push([[n.x, n.z], [n.x + k.ux * k.cut - k.uz * w1, n.z + k.uz * k.cut + k.ux * w1], [n.x + q.ux * q.cut + q.uz * w2, n.z + q.uz * q.cut - q.ux * w2]]); }); n.polys = polys; for (const P of polys) fillPoly(P, v => (v & 15) === 5 ? v : v & 16 | 2); }
  for (const e of edges) if (!e.kind) { stroke([[nodes[e.a].x, nodes[e.a].z], [nodes[e.b].x, nodes[e.b].z]], e.w + 44, 'rgba(148,126,104,.34)'); }
  // 2. Sadak ki parat: kinare dhool, tyre ke nishan
  const LAT = w => { const h = w / 2, q = w / 4, d = [1.12, 1.03, .88]; return [[-h, d], [-h + 1, [1, .99, .97]], [-q - .9, [.84, .84, .85]], [-q, [1, 1, 1]], [-q + .9, [.86, .86, .87]], [0, [1.02, 1.01, 1]], [q - .9, [.86, .86, .87]], [q, [1, 1, 1]], [q + .9, [.84, .84, .85]], [h - 1, [1, .99, .97]], [h, d]]; };
  for (const e of edges) {
    const f = edgeF(e), [c0, c1] = MEET(e), w = e.w, y = e.up || 0, sl = (g, t0, t1, L) => { for (let i = 0; i < L.length - 1; i++) { const A = L[i], B = L[i + 1], k = g.p.length / 3; for (const [t, q] of [[t0, B], [t1, B], [t1, A], [t0, A]]) { const p = toW(f, t, q[0]); g.v(p[0], e.up ? e.up(t) : 0, p[1], 0, 1, 0, p[0] / 8, -p[1] / 8, q[1]); } g.i.push(k, k + 1, k + 2, k, k + 2, k + 3); } }, at = t => { const p = toW(f, t, 0); return cellAt(p[0], p[1]).get('asphalt'); }, flat = [[-w / 2, [1, 1, 1]], [w / 2, [1, 1, 1]]];
    sl(at(1), 0, c0, flat); sl(at(e.len - 1), c1, e.len, flat); const n = Math.max(1, Math.round((c1 - c0) / (e.up ? 7 : 60))); for (let i = 0; i < n; i++) sl(at(lerp(c0, c1, (i + .5) / n)), lerp(c0, c1, i / n), lerp(c0, c1, (i + 1) / n), LAT(w));
    // Safed-peeli line, zebra
    const A = nodes[e.a], B = nodes[e.b], Q = (t0, t1, o0, o1, col) => { const k = mk.p.length / 3; for (const [t, o] of [[t0, o1], [t1, o1], [t1, o0], [t0, o0]]) { const p = toW(f, t, o); mk.v(p[0], (e.up ? e.up(t) : 0) + .025, p[1], 0, 1, 0, 0, 0, col); } mk.i.push(k, k + 1, k + 2, k, k + 2, k + 3); };
    const za = A.sig && w > 9 ? 4.6 : 0, zb = B.sig && w > 9 ? 4.6 : 0, s0 = c0 + za + (A.adj.length > 2 ? 1 : -1), s1 = c1 - zb - (B.adj.length > 2 ? 1 : -1); if (e.name.startsWith('Hajipur') || e.name.includes('Sonepur') || e.name.includes('Pahleja') || e.name.includes('Harihar')) continue; for (let t = s0; t < s1 - 3.4; t += 7) Q(t, t + 3.4, -.08, .08, w > 13 ? yl : wt); if (w > 13) for (const s of [-1, 1]) for (let t = s0; t < s1; t += 12) Q(t, Math.min(t + 12, s1), s * (w / 2 - .5) - .07, s * (w / 2 - .5) + .07, wt);
    for (const [z, t, d] of [[za, c0 + .7, 1], [zb, c1 - 3.3, -1]]) if (z) { for (let o = -w / 2 + .9; o < w / 2 - .8; o += 1.1) Q(t, t + 2.6, o, o + .55, wt); d > 0 ? Q(c0 + z - .4, c0 + z, .2, w / 2 - .4, wt) : Q(c1 - z, c1 - z + .4, -w / 2 + .4, -.2, wt); }
  }
  for (const n of nodes) { const g = cellAt(n.x, n.z).get('asphalt'); for (const P of n.polys) WUV(g, P, 0); }
  { const m = new THREE.Mesh(mk.build(), M.mark); m.receiveShadow = true; scene.add(m); }
  step('Building the neighbourhoods');

  // 3. Rail line
  rails(scene); nahar(scene); Rail.build(scene);
  // 4. Khaas jagahein: purane tukde apni asli jagah par
  for (const k in TILE) {
    const f = TF[k], [x0, z0, x1, z1] = f.r, ch = new Chunk(f.cx, f.cz); fillPoly(rectP(f, x0, z0, x1, z1), v => (v & 15) === 2 ? v : v & 16 | 1);
    inFrame(f, () => {
      loopR(x0 + 1.5, z0 + 1.5, x1 - 1.5, z1 - 1.5); WUVf(ch.get('paver'), x0 - 4, z0 - 4, x1 + 4, z1 + 4, -.022); WUVf(ch.get('paver'), x0, z0, x1, z1, .12); const cu = ch.get('plain'); for (const [X, Z, a, b] of [[(x0 + x1) / 2, z0, x1 - x0, .26], [(x0 + x1) / 2, z1, x1 - x0, .26], [x0, (z0 + z1) / 2, .26, z1 - z0], [x1, (z0 + z1) / 2, .26, z1 - z0]]) cu.box(X, .05, Z, a, .2, b, K.conc, { su: .3 });
      SPECIAL[k](ch, x0, z0, x1, z1); for (let x = x0 + 9; x < x1 - 7; x += rr(15, 28)) for (const z of [z0 + 1, z1 - 1]) if (sr() < .4 && okSpot(x, z)) W.trees.push([x, z, rr(.6, 1)]);
      if (k !== '2,1' && k !== '3,1') for (let q = 0; q < 2; q++) { const x = lerp(x0 + 12, x1 - 12, sr()), n = sr() < .5, z = n ? z0 + 1.2 : z1 - 1.2; if (okSpot(x, z, 7)) stall(ch, x, z, n ? PI : 0, sr() < .3); }
      if (k === '6,2') { G.garage = wo({ x: x0 - 1, z: (z0 + z1) / 2, yaw: 0 }); G.garageIn = wo({ x: x0 + 10, z: (z0 + z1) / 2, yaw: 0 }); }
    }); ch.finish(scene);
  }
  step('Colleges, banks and landmarks'); landmarks(scene);
  step('Building the outskirts');
  streets(scene); promenade(scene); for (const c of chains) deckMesh(c); roadWorks(scene);
  // 5. Zameen, kinara, tapu
  { const g = new Geo(), dirt = [1, .93, .82], tri = (P, c) => { const V = P.map(p => new THREE.Vector2(p[0], p[1])), T = THREE.ShapeUtils.triangulateShape(V, []), k = g.p.length / 3; for (const p of P) g.v(p[0], -.05, p[1], 0, 1, 0, p[0] / 9, p[1] / 9, c); for (const t of T) { const [a, b, d] = t, A = P[a], B = P[b], D = P[d], s = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]); s > 0 ? g.i.push(k + a, k + d, k + b) : g.i.push(k + a, k + b, k + d); } };
    for (let i = 0; i < S_S.length - 2; i++) { const a = S_S[i], b = S_S[i + 1]; tri([a, b, [b[0], 1640], [a[0], 1640]], dirt); } tri([...N_W, ...GAN_W, [-2800, -2600]], [.92, 1, .8]); tri([...GAN_E, ...N_E, [2800, -2600]], [.92, 1, .8]); const m = new THREE.Mesh(g.build(), M.ground); m.receiveShadow = true; scene.add(m);
    const b = new Geo(), sand = lin('#e0cfa0'), mud = lin('#8f7d5a'); const bank = (L, d) => { const O = offLine(L, d), Y = -5; for (let i = 0; i < L.length - 1; i++) { const k = b.p.length / 3; for (const [p, y, c] of [[L[i], -.05, sand], [L[i + 1], -.05, sand], [O[i + 1], Y, mud], [O[i], Y, mud]]) b.v(p[0], y, p[1], 0, 1, 0, p[0] / 6, p[1] / 6, c); d > 0 ? b.i.push(k, k + 1, k + 2, k, k + 2, k + 3) : b.i.push(k, k + 2, k + 1, k, k + 3, k + 2); } }; bank(S_S, 16); bank(N_W, -16); bank(GAN_W, -16); bank(GAN_E, -16); bank(N_E, -16); const q = new THREE.Mesh(b.build(), new THREE.MeshStandardMaterial({ map: Tex.grass, vertexColors: true, roughness: 1, side: THREE.DoubleSide })); q.receiveShadow = true; scene.add(q); }
  // Ret ke diara
  ISL.forEach((I, n) => { if (!n) return; const ch = new Chunk(I[0], I[1]), gr = ch.get('grass'); ch.far = 1; inFrame(IF[n], () => { const k = gr.p.length / 3, N = 9, S = 44, o = IF[n]; for (let i = 0; i <= N; i++) for (let j = 0; j <= S; j++) { const t = i / N * 1.25, a = -j / S * TAU, x = Math.cos(a) * t * I[2], z = Math.sin(a) * t * I[3], c = t > .7 ? lin('#dcc99c') : t > .45 ? lin('#cfc592') : I[5] > .4 ? [1, 1, 1] : lin('#d8c692'); gr.v(o.ox + x, t < .8 ? .3 : .3 - (t - .8) / .45 * 5.3, o.oz + z, 0, 1, 0, x / 7, z / 7, c); } for (let i = 0; i < N; i++) for (let j = 0; j < S; j++) { const a = k + i * (S + 1) + j; gr.i.push(a, a + S + 1, a + S + 2, a, a + S + 2, a + 1); } for (let i = 0; i < 40 * I[5]; i++) { const a = rr(0, TAU), t = rr(0, .6); W.trees.push([Math.cos(a) * t * I[2], Math.sin(a) * t * I[3], rr(.6, 1.1)]); } }); ch.finish(scene); });
  // Door ka skyline aur khet
  { const ch = new Chunk(0, 0); ch.far = 1; for (let i = 0; i < 300; i++) { const side = sr() < .55 ? 0 : sr() < .5 ? 1 : 2, x = side === 0 ? rr(-2600, 1900) : side === 1 ? rr(-2900, -2430) : rr(1560, 1950), z = side === 0 ? rr(1190, 1560) : side === 1 ? rr(-300, 1150) : rr(860, 1300), w = rr(12, 26), d = rr(12, 24), f = 2 + (sr() * (sr() < .15 ? 12 : 4) | 0), t = spick(PAINT), F = FACES(x - w / 2, z - d / 2, x + w / 2, z + d / 2); if (z < shoreZ(x) + 40) continue; for (const k in F) wall(ch.get(sr() < .2 ? 'brick' : 'res'), F[k], 0, f * 3.2, t, [0, 0, Math.round(w / 3.2) / 4, f / 4]); ch.get('plain').quad([x - w / 2, f * 3.2, z + d / 2], [x + w / 2, f * 3.2, z + d / 2], [x + w / 2, f * 3.2, z - d / 2], [x - w / 2, f * 3.2, z - d / 2], [0, 1, 0], K.conc); } ch.finish(scene); }
  // Hajipur ke ghar aur uttar kinare ke ped
  inFrame(TF.haji, () => { const ch = new Chunk(...toW(FR, 360, -660)); for (const [a, b, c, d, f] of [[312, -688, 330, -676, 's'], [336, -688, 352, -674, 'n'], [370, -650, 388, -636, 's'], [270, -650, 286, -634, 'e'], [440, -670, 458, -654, 'w'], [320, -728, 340, -714, 's'], [390, -730, 408, -714, 's']]) building(ch, a, b, c, d, { floors: 1 + (sr() * 2 | 0), shops: sr() < .5, front: f }); hoarding(ch, 432, -608, PI, 5, 9); ch.finish(scene); });
  const inReg = (x, z) => ['haji', 'sone'].some(k => { const [a, b] = toL(TF[k], x, z), r = REG[k].r; return a > r[0] && a < r[2] && b > r[1] + 30 && b < r[3]; });
  for (let i = 0; i < 760; i++) { const x = rr(-2300, 1550), z = rr(-1770, -900); if (z > northZ(x) - 6 || x > 600 && x < 724 || inReg(x, z) || landAt(x, z)) continue; (sr() < .5 ? W.palms : W.trees).push([x, z, rr(.6, 1.3)]); }
  for (let i = 0; i < 3700; i++) { const x = rr(-2390, 1560), z = rr(-740, 1110); if (z < shoreZ(x) + 26 || landAt(x, z) || landAt(x + 2, z) || landAt(x, z + 2) || landAt(x - 2, z) || landAt(x, z - 2)) continue; const q = zone(x, z); if (sr() < (q.lo ? .95 : .5) && okSpot(x, z, 4)) (sr() < .12 ? W.palms : W.trees).push([x, z, rr(.7, 1.35)]); }
  extraWorld(scene, step); Fount.init(scene); Rail.ohe();
  for (const c of cellC.values()) c.finish(scene);
  step('Trees, power lines and the Ganga'); instances(scene); W.macroTex.needsUpdate = true;
}
// Local chaukor zameen, lekin texture poore sheher mein ek jaisa
function WUVf(g, x0, z0, x1, z1, y, c, s = 4) { const P = rectP(FR, x0, z0, x1, z1), k = g.p.length / 3, o = FR; FR = null; for (const p of [P[3], P[2], P[1], P[0]]) g.v(p[0], y, p[1], 0, 1, 0, p[0] / s, -p[1] / s, c || [1, 1, 1]); FR = o; g.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }

// ---------- Footpath, dukaanein, khambe ----------
const OLD = /Ashok|Nala|Bari|Govind|Arya|Khazanchi|Boring|Kidwai|Exhibition|Jakkanpur|Chiraiyatand Road|Musallah|Bank Road|Khajekalan|Patna Sahib Road|Kurji/;
const NORTH = e => nodes[e.a].z < -1000 && nodes[e.b].z < -1000;
function streets(scene) {
  // Footpath ke tukde: jahan jagah khaali ho
  for (const e of edges) {
    if (e.kind || e.ow || NORTH(e)) continue; const f = edgeF(e), h = e.w / 2, gp = e.name === 'JP Ganga Path' && nodes[e.b].key !== 'b9';
    for (const s of [-1, 1]) { if (gp && s < 0) continue; let run = null; const end = () => { if (run && run.t1 - run.t0 > 4) W.runs.push(run); run = null; };
      for (let t = .5; t < e.len; t += 2.5) { let ok = 1; for (const a of [.2, 1.25, 2.3]) for (const o of [.9, 1.8, 2.8]) { const p = toW(f, t + a, s * (h + o)); if (landAt(p[0], p[1])) ok = 0; } if (ok) { if (!run) run = { e, f, s, t0: t, t1: t }; run.t1 = t + 2.5; } else end(); } end(); }
  }
  for (const r of W.runs) fillPoly(rectP(r.f, r.t0, r.s * (r.e.w / 2 + .1), r.t1, r.s * (r.e.w / 2 + 3)), v => v === 0 ? 3 : v);
  for (const r of W.runs) {
    const { f, s, t0, t1, e } = r, h = e.w / 2, L = t1 - t0; inFrame(f, () => {
      const lo = s > 0 ? h : -h - 3, hi = lo + 3; for (let t = t0; t < t1; t += 50) { const q = Math.min(t + 50, t1), p = toW(f, (t + q) / 2, s * h), ch = cellAt(p[0], p[1]); WUVf(ch.get('paver'), t, lo, q, hi, .115); ch.get('plain').box((t + q) / 2, .05, s * (h + .12), q - t, .18, .24, K.conc, { su: .3 }); ch.get('plain').box((t + q) / 2, .02, s * (h + 3), q - t, .18, .1, K.concD, { su: .3 }); }
      if (L > 16) loopR(t0 + 1, s * (h + 1.2) - .7, t1 - 1, s * (h + 1.9) + .7);
    });
  }
  lots();
  for (const r of W.runs) {
    const { f, s, t0, t1, e } = r, h = e.w / 2, L = t1 - t0, C = toW(f, (t0 + t1) / 2, 0), z = zone(...C); inFrame(f, () => {
      const at = (t, o) => { const p = toW(f, t, s * o); return cellAt(p[0], p[1]); }, face = s > 0 ? PI : 0;
      if (e.w >= 12 || !z.lo) for (let t = t0 + (s > 0 ? 6 : 20); t < t1 - 3; t += 30) W.lamps.push([t, s * (h + .5), face]);
      for (let t = t0 + 5; t < t1 - 3; t += rr(12, 26)) if (sr() < (z.lo ? .5 : .34) && okSpot(t, s * (h + .9))) W.trees.push([t, s * (h + .95), rr(.6, 1)]);
      if (L > 24) { const n = Math.min(3, L / 40 * (z.lo ? .5 : 1) + sr() | 0); for (let k = 0; k < n; k++) { const t = lerp(t0 + 6, t1 - 6, sr()); if (okSpot(t, s * (h + 1.3), 7)) stall(at(t, h), t, s * (h + 1.3), face, sr() < .3); } }
      if (e.w >= 10 && L > 20) for (let t = t0 + 8; t < t1 - 8; t += rr(14, 34)) if (sr() < (z.lo ? .25 : .55) && okSpot(t, s * h, 9)) W.parked.push([t, s * (h + .1), s > 0 ? -PI / 2 : PI / 2, null]);
      if (L > 40 && sr() < .3) hoarding(at(t0 + 5, h), t0 + 5, s * (h + 2.4), face + (sr() < .5 ? .5 : -.5), 6.5, 8);
    });
  }
  { const g = new Geo(); for (const r of W.runs) { if (r.s < 0 || !OLD.test(r.e.name) || r.t1 - r.t0 < 26) continue; const h = r.e.w / 2 + 2.3; inFrame(r.f, () => { let prev = null; for (let t = r.t0 + 3; t < r.t1 - 1; t += 23) { g.cyl(t, 0, h, .14, 8.4, K.conc, .1); g.box(t, 7.8, h, .1, .1, 1.9, K.dark); g.box(t, 7.1, h, .1, .1, 1.3, K.dark); if (sr() < .33) g.box(t, 5.8, h + .4, .7, 1, .8, K.steel); for (let q = 0; q < 4; q++) g.beam([t, rr(5.4, 6.6), h], [t + rr(-4, 4), rr(4.8, 6), h + rr(3, 5) * (sr() < .5 ? 1 : -.6)], .018, K.black); cylCol(t, h, .18, 8); if (prev !== null) for (const [o, y, sag] of [[-.9, 7.85, .5], [-.3, 7.85, .6], [.3, 7.85, .5], [.9, 7.85, .55], [-.6, 7.15, .8], [.6, 7.15, .7], [0, 6.4, 1.1]]) for (let k = 0; k < 6; k++) for (const q of [k / 6, (k + 1) / 6]) W.wires.push(lerp(prev, t, q), y - sag * 4 * q * (1 - q), h + o); prev = t; } }); } const m = new THREE.Mesh(g.build(), W.mats.metal); m.castShadow = true; scene.add(m); }
}
// Sadak ke dono taraf imaratein
const freeLot = (f, x0, z0, x1, z1) => { for (let a = 0; a <= 1.001; a += 1 / Math.ceil((x1 - x0) / 2.2)) for (let b = 0; b <= 1.001; b += 1 / Math.ceil((z1 - z0) / 2.2)) { const p = toW(f, lerp(x0, x1, a), lerp(z0, z1, b)); if (landAt(p[0], p[1])) return false; } return true; };
function lots() {
  const back = [], LT = []; for (const r of W.runs) {
    const { f, s, e } = r, h = e.w / 2 + 3.15; let t = r.t0 + .3;
    while (t < r.t1 - 7) {
      const z = zone(...toW(f, t, s * h)); let w = Math.min(rr(9, z.lo ? 20 : 16), r.t1 - t); const sk = e.name === 'JP Ganga Path' || e.name.includes('Bypass') ? z.d * .6 : z.d; if (sr() > sk) { t += w * .8 + rr(1, 8); continue; } let d = rr(10.5, 15.5), ok = 0; const Z = d => s > 0 ? [h, h + d] : [-h - d, -h]; for (; d > 6.5; d -= 2.6) if (freeLot(flatF(f, t + w / 2, s * (h + d / 2)), t + .9, s > 0 ? h + .8 : -h - d, t + w - .9, s > 0 ? h + d : -h - .8)) { ok = 1; break; } if (!ok) { t += 3.5; continue; }
      const [z0, z1] = Z(d), F = flatF(f, t + w / 2, (z0 + z1) / 2); fillPoly(rectP(F, t - .1, z0 - .1, t + w + .1, z1 + .3), v => v ? v : 1); LT.push({ f: F, s, e, t, w, d, z0, z1, z, p: toW(f, t + w / 2, (z0 + z1) / 2), first: t < r.t0 + 1, last: t + w > r.t1 - 1 });
      if (z.d > .7 && sr() < .5) back.push([f, s, t, w, h + d + rr(2.5, 6)]); t += w;
    }
  }
  // Bank, thana, cinema: apni asli jagah ke sabse paas wala plot
  for (const [id, kind, x, z] of ROLES) { let b = null, bd = 170; for (const l of LT) { if (l.role || l.w < 9.4 || l.d < 9) continue; const d = hyp(x, z, l.p[0], l.p[1]) - Math.min(l.w, 13); if (d < bd) { bd = d; b = l; } } if (b) { b.role = [id, kind]; (W.roleD || (W.roleD = [])).push([id, bd | 0]); (W.roleP || (W.roleP = [])).push([b.p[0], b.p[1], id]); } else LMFAIL.push('plot ' + id); }
  for (const l of LT) {
    const { f, s, t, w, d, z0, z1, z, p } = l, ch = cellAt(p[0], p[1]); inFrame(f, () => ch.get('plain').box(t + w / 2, .03, (z0 + z1) / 2, w + .1, .18, d + .3, K.conc, { su: .2 }));
    if (l.role) { inFrame(frame(p[0], p[1], f.a * 180 / PI + (s > 0 ? 0 : 180)), () => ROLE_B[l.role[1]](ch, w / 2, d / 2, l.role[0])); continue; }
    const k = COLT(), tall = sr() < z.tall && w > 11; if (z.lo) k.floors = 1 + (sr() * 3 | 0); if (tall) { k.floors += 3 + (sr() * 4 | 0); if (k.floors > 6 && sr() < .6) k.type = 'office'; } const fr = (s > 0 ? 'n' : 's') + (l.first ? 'w' : '') + (l.last ? 'e' : '');
    inFrame(f, () => building(ch, t + .06, z0, t + w - (sr() < .25 ? 1.2 : .06), z1, { ...k, shops: sr() < (z.lo ? .5 : .82), front: fr, lite: z.lo || sr() < .35 }));
  }
  W.nlot = LT.length;
  for (const [f0, s, t, w, h] of back) { const d = rr(9, 13), z0 = s > 0 ? h : -h - d, f = flatF(f0, t + w / 2, z0 + d / 2); if (!freeLot(f, t, z0, t + w, z0 + d)) continue; const p = toW(f, t + w / 2, z0 + d / 2), ch = cellAt(p[0], p[1]); fillPoly(rectP(f, t, z0, t + w, z0 + d), v => v ? v : 1); inFrame(f, () => { ch.get('plain').box(t + w / 2, .03, z0 + d / 2, w, .18, d, K.conc, { su: .2 }); building(ch, t + .2, z0, t + w - .2, z0 + d, { ...COLT(), floors: 1 + (sr() * 4 | 0), bare: 1, lite: 1, front: '' }); }); }
}

// ---------- Rail line ----------
function rails(scene) {
  const ls = K.rust; for (let i = 1; i < RAIL.length; i++) { const a = RAIL[i - 1], b = RAIL[i], L = hyp(...a, ...b), f = frame(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / PI); const X7 = a[0] === -697; if (!X7) fillPoly(rectP(f, -1, -3, L + 1, 7.5), v => v & 16 || (v & 15) === 2 ? v : 1); inFrame(f, () => { for (let t = 0; t < L; t += 60) { const q = Math.min(t + 60, L), c = cellAt(...toW(f, (t + q) / 2, 0)); if (!X7) c.get('plain').box((t + q) / 2, .06, 2.2, q - t + .4, .28, 10, lin('#6d6357'), { su: .25 }); for (const o of X7 ? [0] : [0, 4.6]) for (const s of [-.8, .8]) c.get('metal').box((t + q) / 2, X7 ? .42 : .27, o + s, q - t + .3, .14, .08, ls); } }); }
}

// ---------- JP Ganga Path ka kinara aur ghat ----------
const ghatF = i => { const p = gpAt(gpS(GHAT[i][1]), SHORE_D), q = gpAt(gpS(GHAT[i][1]) + 1, SHORE_D); return frame(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / PI); };
function promenade(scene) {
  const A = offLine(GPL, 8), B = offLine(GPL, SHORE_D), rl = lin('#d8d3c6'), GH_ = GHAT.map((g, i) => ({ f: ghatF(i), n: g[0], s: gpS(g[1]) }));
  for (let i = 0; i < GPN; i++) { fillPoly([A[i], A[i + 1], B[i + 1], B[i]], v => (v & 15) === 2 ? v : (v & 16) | 1); const L = hyp(...B[i], ...B[i + 1]), n = Math.ceil(L / 70); for (let k = 0; k < n; k++) { const q = (P, t) => [lerp(P[i][0], P[i + 1][0], t), lerp(P[i][1], P[i + 1][1], t)], t0 = k / n, t1 = (k + 1) / n, c = cellAt(...q(A, (t0 + t1) / 2)); WUV(c.get('paver'), [q(A, t0), q(A, t1), q(B, t1), q(B, t0)], .12, 0, 4); }
    const f = frame(A[i][0], A[i][1], Math.atan2(A[i + 1][1] - A[i][1], A[i + 1][0] - A[i][0]) * 180 / PI), La = hyp(...A[i], ...A[i + 1]), g = frame(B[i][0], B[i][1], f.a * 180 / PI); inFrame(f, () => cellAt(...toW(f, La / 2, 0)).get('plain').box(La / 2, .05, 0, La, .18, .26, K.conc, { su: .3 }));
    inFrame(g, () => { let run = null; const flush = b => { if (run === null || b - run < 2) { run = null; return; } const a = run, c = cellAt(...toW(g, (a + b) / 2, 0)), p = c.get('plain'), m = c.get('metal'); p.box((a + b) / 2, .5, .4, b - a, .8, .3, rl, { su: .2 }); m.box((a + b) / 2, 1.25, .4, b - a, .07, .07, K.steel); for (let x = a; x <= b; x += 2.6) m.box(x, 1, .4, .07, .6, .07, K.steel); boxCol(a, .2, b, .6, 1, { thin: 1 }); run = null; };
      for (let x = 0; x <= L; x += 2) { const w = toW(g, x, 0), gate = GH_.some(q => { const l = toL(q.f, ...w); return l[0] > -25 && l[0] < 34.5 && Math.abs(l[1]) < 9; }) || (landAt(...toW(g, x, 6)) & 16) || (landAt(...toW(g, x, -3)) & 16); if (gate) flush(x); else if (run === null) run = x; } flush(L); }); }
  for (let s = 14; s < GPS[GPN] - 10; s += 16) { const p = gpAt(s, 9.6), y = p[2]; if (landAt(p[0], p[1]) & 16) continue; if (okSpot(p[0], p[1], 3.5)) W.palms.push([p[0], p[1], rr(.85, 1.25)]); const q = gpAt(s + 8, 15.5), c = cellAt(q[0], q[1]); if (okSpot(q[0], q[1], 2.5) && !GH_.some(g => Math.abs(g.s - s - 8) < 27)) { c.get('plain').box(q[0], .5, q[1], .6, .1, 2, K.wood, { yaw: y, su: .3 }); c.get('plain').box(q[0], .3, q[1], .3, .4, 1.6, K.conc, { yaw: y }); }
    if (((s - 14) / 16 | 0) % 5 === 2) { const t = gpAt(s + 4, 11.3); if (okSpot(t[0], t[1], 6)) stall(cellAt(t[0], t[1]), t[0], t[1], y - PI / 2, sr() < .55); } if (((s - 14) / 16 | 0) % 2 === 0) { const l = gpAt(s + 3, 8.6); W.lamps.push([l[0], l[1], y - PI / 2]); } }
  for (const g of GH_) inFrame(g.f, () => { const c = cellAt(g.f.cx, g.f.cz), p = c.get('plain'); for (let k = 0; k < 16; k++) p.box(0, -.12 - k * .31, -.5 - k, 50, .31, 1.02, k % 2 ? lin('#b98a62') : lin('#c49a72'), { su: .2 }); for (const x of [-25.6, 25.6]) { p.box(x, 0, .2, 1.4, 2.6, 1.4, K.sand, { su: .3 }); boxCol(x - .7, -.5, x + .7, .9, 1.4); } SP[g.n.split(' ')[0].toLowerCase() + 'G'] = { x: 0, z: 4 }; if (SG[g.n]) { signBox(c, [[-3.4, 5], [3.4, 5], [0, 1]], 0, 6.8, 2.6, 4.3, SG[g.n], .1); for (const s of [-3.2, 3.2]) c.get('metal').cyl(s, .1, 5, .08, 4.2, K.steel); } });
  for (const x of [-1000, -440, 320, 870]) { const p = prom(x, 14.5); hoarding(cellAt(p[0], p[1]), p[0], p[1], p[2] - PI / 2, 5, 12); }
}

const DUMMY = new THREE.Object3D();
// Ek jaisi cheezein ilaake ke hisaab se alag alag jhund mein, door wale jhund chhup jate hain
function inst(scene, geo, mat, list, fn, sh = true, o = {}) { const C = new Map(), at = [], s = 240; list.forEach((d, i) => { const k = gk(Math.floor(d[0] / s), Math.floor(d[1] / s)); if (!C.has(k)) C.set(k, []); C.get(k).push(i); }); for (const L of C.values()) { const m = new THREE.InstancedMesh(geo, mat, L.length); let x = 0, z = 0; L.forEach((i, j) => { const d = list[i]; x += d[0] / L.length; z += d[1] / L.length; DUMMY.position.set(0, 0, 0); DUMMY.rotation.set(0, 0, 0); DUMMY.scale.set(1, 1, 1); fn(DUMMY, d, i); DUMMY.updateMatrix(); m.setMatrixAt(j, DUMMY.matrix); if (o.col) m.setColorAt(j, o.col(i)); at[i] = [m, j]; }); m.castShadow = sh; m.receiveShadow = sh; m.frustumCulled = false; if (o.depth) m.customDepthMaterial = o.depth; m.boundingR = 170; scene.add(m); W.inst.push({ m, x, z, on: 1, only: o.only }); } return at; }
W.inst = [];
function foliageMat(tex, sway) { const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: .42, side: THREE.DoubleSide, roughness: .85, vertexColors: true, envMapIntensity: .7 }); m.onBeforeCompile = s => { s.uniforms.uT = W.uT; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat ph=instanceMatrix[3].x*.7+instanceMatrix[3].z;float sw=position.y*${sway};transformed.x+=sin(uT*1.3+ph)*sw;transformed.z+=sin(uT*1.7+ph*1.3)*sw;\n#endif`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection=1.0; vec3 normal=normalize(vNormal); vec3 geometryNormal=normal;'); }; return m; }
W.uT = { value: 0 };
function instances(scene) {
  // Aam ped: patton ke card
  const tk = new Geo(), lf = new Geo(), br = lin('#5a4632'); tk.cyl(0, -.2, 0, .24, 3.4, br, .15); tk.beam([0, 2.6, 0], [1.2, 4.6, .4], .13, br); tk.beam([0, 2.6, 0], [-1, 4.8, -.6], .13, br); tk.beam([0, 2.9, 0], [.1, 5.2, 1], .12, br);
  for (let i = 0; i < 64; i++) { const a = i * 2.4, h = (i + .5) / 64, r = 2.35 * Math.sqrt(1 - Math.pow(h * 1.7 - .75, 2)) * (.6 + .4 * ((i * 7) % 5) / 4), cx = Math.cos(a) * r, cy = 3.5 + h * 3.1, cz = Math.sin(a) * r, s = 1.02 + (i * 5 % 4) * .1, yaw = a + i, t = ((i * 13) % 11) / 11 * 2.2 - 1.1, c = Math.cos(yaw), n = Math.sin(yaw), up = [n * Math.sin(t), Math.cos(t), c * Math.sin(t)], rt = [c, 0, -n], P = (u, v) => [cx + rt[0] * u * s + up[0] * v * s, cy + up[1] * v * s, cz + rt[2] * u * s + up[2] * v * s], nn = q => { const l = Math.hypot(q[0], (q[1] - 4.4) * 1.1, q[2]) || 1; return [q[0] / l, (q[1] - 4.4) * 1.1 / l * .7 + .45, q[2] / l]; }, k = lf.p.length / 3, sh = .55 + h * .5; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = P(u, v), m = nn(q); lf.v(q[0], q[1], q[2], m[0], m[1], m[2], (u + 1) / 2, (v + 1) / 2, [sh, sh, sh]); } lf.i.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const depth = t => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: .42, side: THREE.DoubleSide }), rot = W.trees.map(() => sr() * TAU), T = (o, d, i) => { o.position.set(d[0], .1, d[1]); o.rotation.y = rot[i]; o.scale.set(d[2], d[2] * (.9 + (i % 5) * .06), d[2]); };
  { const off = t => (landAt(t[0], t[1]) & 15) !== 2; W.trees = W.trees.filter(off); W.palms = W.palms.filter(off); }
  inst(scene, tk.build(), W.mats.plain, W.trees, T); const tc = new THREE.Color(); inst(scene, lf.build(), foliageMat(Tex.leaf, '.012'), W.trees, T, true, { depth: depth(Tex.leaf), col: i => tc.setRGB(.8 + (i * 7 % 10) / 22, .85 + (i * 3 % 10) / 30, .7 + (i % 6) / 18) }); for (const t of W.trees) cylCol(t[0], t[1], .28 * t[2], 6);
  // Tad / khajur
  const pt = new Geo(), pf = new Geo(); for (let i = 0; i < 7; i++) pt.cyl(Math.sin(i * .16) * .25, i * 1.05, 0, .2 - i * .012, 1.1, i % 2 ? lin('#7a664c') : lin('#6a5740')); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + (i % 2) * .2, el = [1.05, .3, .7][i % 3], X = .24, S = 5; let p = [X, 7.3, 0], w = .55; for (let k = 0; k < S; k++) { const an = el - k * .32, q = [p[0] + Math.cos(a) * Math.cos(an) * .72, p[1] + Math.sin(an) * .72, p[2] + Math.sin(a) * Math.cos(an) * .72], rx = -Math.sin(a) * w, rz = Math.cos(a) * w, n = [Math.cos(a) * .3, .9, Math.sin(a) * .3], b = pf.p.length / 3; for (const [o, s, v] of [[p, -1, k / S], [p, 1, k / S], [q, 1, (k + 1) / S], [q, -1, (k + 1) / S]]) pf.v(o[0] + rx * s, o[1], o[2] + rz * s, n[0], n[1], n[2], (s + 1) / 2, v, [1, 1, 1]); pf.i.push(b, b + 1, b + 2, b, b + 2, b + 3); p = q; } }
  const TP = (o, d, i) => { o.position.set(d[0], 0, d[1]); o.rotation.y = i * 2.1; o.scale.setScalar(d[2]); }; inst(scene, pt.build(), W.mats.plain, W.palms, TP); inst(scene, pf.build(), foliageMat(Tex.palm, '.008'), W.palms, TP, true, { depth: depth(Tex.palm) }); for (const t of W.palms) cylCol(t[0], t[1], .25, 6);
  // Street light: khamba, bulb, zameen par roshni
  const lp = new Geo(), lh = new Geo(); lp.cyl(0, 0, 0, .1, 7, K.steel, .06); lp.beam([0, 7, 0], [0, 7.5, 1.9], .08, K.steel); lp.box(0, .3, 0, .4, .6, .4, K.conc); lh.box(0, 7.5, 2.1, .3, .1, .8, [1, 1, 1], { bottom: 1 }); const LT = (o, d) => { o.position.set(d[0], d[3] || 0, d[1]); o.rotation.y = d[2]; };
  W.lampHead = new THREE.MeshStandardMaterial({ color: 0x999999, emissive: 0xffc98a, emissiveIntensity: 0 }); const a = inst(scene, lp.build(), W.mats.metal, W.lamps, LT), b = inst(scene, lh.build(), W.lampHead, W.lamps, LT, false);
  const pl = new THREE.PlaneGeometry(17, 17); pl.rotateX(-PI / 2); pl.translate(0, .16, 2.6); W.pool = new THREE.MeshBasicMaterial({ map: Tex.glow, color: lin3('#ff9c45'), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }); const c = inst(scene, pl, W.pool, W.lamps, LT, false, { only: 'night' });
  const gl = new THREE.PlaneGeometry(2.4, 2.4); gl.translate(0, 7.45, 2.1); W.lamps.forEach((d, i) => { const y = d[3] || 0, col = cylCol(d[0], d[1], .16, 7 + y, { thin: 1, ...(y ? { lo: y - 1.5 } : {}) }); col.brk = { ms: [a[i], b[i], c[i]], d }; });
  // Traffic signal
  W.sig = [0, 1, 2, 3].map(() => [0xff2a1a, 0xffb000, 0x20ff60].map(() => new THREE.MeshStandardMaterial({ color: 0x111111, emissive: 0, emissiveIntensity: 2.4 }))); const pole = new Geo(), bulbs = W.sig.map(() => [new Geo(), new Geo(), new Geo()]);
  for (const n of nodes) { if (!n.sig) continue; for (const k of n.adj) { const yaw = Math.atan2(k.ux, k.uz), ax = k.ph, q = k.cut + 1.2, o = k.e.w / 2 + .9, x = n.x + k.ux * q - k.uz * o, z = n.z + k.uz * q + k.ux * o, dx = k.ux, dz = k.uz; if (k.e.kind || (landAt(x, z) & 15) === 2) continue; pole.cyl(x, 0, z, .08, 4.6, K.dark); pole.box(x + dx * .16, 4, z + dz * .16, .36, 1.1, .26, K.black, { yaw }); cylCol(x, z, .14, 4.6, { thin: 1 }); for (let j = 0; j < 3; j++) bulbs[n.grp * 2 + ax][j].prim(U_SPH, mat4(x + dx * .3, 4.36 - j * .35, z + dz * .3, .12, .12, .07, 0, yaw), [1, 1, 1]); } }
  { const m = new THREE.Mesh(pole.build(), W.mats.metal); m.castShadow = true; scene.add(m); bulbs.forEach((s, i) => s.forEach((g, k) => scene.add(new THREE.Mesh(g.build(), W.sig[i][k])))); }
  // Ganga
  W.water = new THREE.MeshStandardMaterial({ color: new THREE.Color('#46563f').convertSRGBToLinear(), roughness: .13, metalness: .05, normalMap: Tex.waterNormal, normalScale: new THREE.Vector2(.34, .34), envMapIntensity: 1.1 }); W.water.onBeforeCompile = s => { pitCut(s); s.uniforms.uT = W.uT; s.fragmentShader = 'uniform float uT;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', 'vec3 mapN=texture2D(normalMap,vUv).xyz+texture2D(normalMap,vUv*vec2(2.7,3.3)+vec2(uT*.013,-uT*.021)).xyz-1.;float fd=clamp(1.-length(vViewPosition)/420.,.12,1.);mapN.xy*=normalScale*fd;normal=perturbNormal2Arb(-vViewPosition,normal,mapN,faceDirection);'); }; const wg = new THREE.PlaneGeometry(4400, 2700); wg.rotateX(-PI / 2); { const u = wg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 300, u.getY(i) * 186); } const w = new THREE.Mesh(wg, W.water); w.position.set(0, WATER, -450); w.receiveShadow = true; scene.add(w); W.waterBig = w;
  for (const o of W.wlate || []) o.material = W.water;
  for (const q of W.ponds) { const p = new THREE.Mesh(new THREE.CircleGeometry(q[2], 40), W.water); p.rotation.x = -PI / 2; p.position.set(q[0], .35, q[1]); scene.add(p); }
  // Naav
  W.boats = []; const bg = new Geo(), wd = [lin('#6d4a2a'), lin('#2c5f8a'), lin('#a33c2a')]; { const P = []; for (let i = 0; i <= 18; i++) { const t = i / 18 * 2 - 1, wdt = 1.05 * Math.pow(Math.max(0, 1 - t * t), .6) + .02, y = .55 + .7 * Math.pow(Math.abs(t), 3); P.push([[wdt, y, t * 4.2], [wdt * .8, .05, t * 4], [0, -.3 + .4 * Math.pow(Math.abs(t), 4), t * 3.8], [-wdt * .8, .05, t * 4], [-wdt, y, t * 4.2]]); } Geo.surface(P, (i, j) => [bg, j === 0 || j === 3 ? wd[1] : wd[0]]); for (const z of [-2, -.6, .8, 2.2]) bg.box(0, .45, z, 1.7, .08, .5, wd[0], { bottom: 1 }); bg.box(0, .15, 0, 1.5, .05, 6, mul(wd[0], .7)); } const bm = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .8 }), bgeo = bg.build(); for (let i = 0; i < 34; i++) { const m = new THREE.Mesh(bgeo, bm), near = i < 22; let x, z, ya = 0; if (near) { const g = GHAT[i % 8], p = gpAt(gpS(g[1]) + R(-24, 24), SHORE_D + R(19, 30)); [x, z] = p; ya = p[2]; } else for (let t = 0; t < 40; t++) { x = R(-900, 800); z = lerp(shoreZ(x), northZ(x), R(.15, .85)); if (bankD(x, z) > 40 && islT(x, z) > 1.7) break; } m.position.set(x, WATER + .15, z); m.rotation.y = near ? ya + PI / 2 + R(-.4, .4) : R(0, TAU); m.castShadow = true; scene.add(m); W.boats.push({ m, v: near ? 0 : R(.8, 2), t: R(0, 9) }); }
  // Tiranga
  { const g = new THREE.PlaneGeometry(9, 6, 18, 8); g.translate(4.5, 0, 0); W.flagMesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: Tex.flag, side: THREE.DoubleSide, roughness: .8 })); W.flagMesh.position.set(W.flag[0] + .15, 31, W.flag[1]); W.flagMesh.castShadow = true; scene.add(W.flagMesh); W.flagBase = g.attributes.position.array.slice(); }
}
const lin3 = h => new THREE.Color(h).convertSRGBToLinear();
function breakProp(c, dx, dz) { if (c.off) return; c.off = 1; const b = c.brk; DUMMY.position.set(b.d[0], .15 + (b.d[3] || 0), b.d[1]); DUMMY.scale.set(1, 1, 1); DUMMY.quaternion.setFromAxisAngle(_v1.set(dz, 0, -dx).normalize(), PI / 2 - .05).multiply(_q.setFromAxisAngle(_v2.set(0, 1, 0), b.d[2])); DUMMY.updateMatrix(); for (const k of [0, 1]) b.ms[k][0].setMatrixAt(b.ms[k][1], DUMMY.matrix); DUMMY.scale.set(0, 0, 0); DUMMY.updateMatrix(); b.ms[2][0].setMatrixAt(b.ms[2][1], DUMMY.matrix); b.ms.forEach(m => m[0].instanceMatrix.needsUpdate = true); }

function updateWorld(dt, cam) {
  W.uT.value = G.time; const n = Tex.waterNormal; n.offset.set(G.time * .004, G.time * .012);
  for (const b of W.boats) { b.t += dt; b.m.position.y = WATER + .16 + Math.sin(b.t * 1.2) * .03 + Sky.h(b.m.position.x, b.m.position.z); b.m.rotation.z = Math.sin(b.t * .9) * .04; if (b.v) { b.m.position.x += Math.sin(b.m.rotation.y) * b.v * dt; b.m.position.z += Math.cos(b.m.rotation.y) * b.v * dt; if (!((G.frame + (b.t * 7 | 0)) % 6) && (!inWater(b.m.position.x, b.m.position.z) || bankD(b.m.position.x, b.m.position.z) < 24 || islT(b.m.position.x, b.m.position.z) < 1.4)) { b.m.rotation.y += PI + R(-.4, .4); b.m.position.x += Math.sin(b.m.rotation.y) * 4; b.m.position.z += Math.cos(b.m.rotation.y) * 4; } } }
  { const p = W.flagMesh.geometry.attributes.position, a = p.array, o = W.flagBase; for (let i = 0; i < a.length; i += 3) { const k = o[i] / 9; a[i + 2] = Math.sin(o[i] * 1.1 - G.time * 5) * .5 * k; a[i + 1] = o[i + 1] + Math.sin(o[i] * .8 - G.time * 4) * .18 * k; } p.needsUpdate = true; if ((G.frame | 0) % 3 === 0) W.flagMesh.geometry.computeVertexNormals(); }
  for (let g = 0; g < 2; g++) { const t = (G.time + g * 12) % 24, st = [t < 9.5 ? 2 : t < 12 ? 1 : 0, t >= 12 && t < 21.5 ? 2 : t >= 21.5 ? 1 : 0]; for (let a = 0; a < 2; a++) for (let k = 0; k < 3; k++) W.sig[g * 2 + a][k].emissive.setHex(st[a] === k ? [0xff1a10, 0xffa000, 0x10ff50][k] : 0); }
  const N = G.blackout ? 0 : G.night, M = W.mats; M.res.emissiveIntensity = M.brick.emissiveIntensity = N * .95; M.office.emissiveIntensity = N * .8; M.govt.emissiveIntensity = N * .7; M.shop.emissiveIntensity = .12 + N * 1.05; M.sign.emissiveIntensity = M.sign3.emissiveIntensity = N * .75; M.ads.emissiveIntensity = N * .8; W.lampHead.emissiveIntensity = N > .25 ? 5 : 0; W.pool.opacity = smooth(.2, .6, N) * .5; const nite = N > .2;
  extraUpdate(dt);
  if (!W.parts) splitWide(G.scene); const far = G.drawDist || 420, seen = G.scene.fog && G.scene.fog.density ? 2.1 / G.scene.fog.density : 2000; const dl = [42, 75, 130][Gfx.q]; for (const p of W.parts) p.m.visible = hyp(p.x, p.z, cam.x, cam.z) < (p.det ? dl : p.h > 12 ? far * 2 : Math.min(far, 420)) + p.r; for (const c of W.inst) c.m.visible = (c.only !== 'night' || nite) && hyp(c.x, c.z, cam.x, cam.z) < Math.min(far, 330) + 150; for (const c of W.chunks) c.grp.visible = c.far && hyp(c.x, c.z, cam.x, cam.z) < Math.max(seen, far) + 160 || hyp(c.x, c.z, cam.x, cam.z) < far + 80;
}

// Bhaari mesh ko tukdon mein baanto taaki sirf paas ka bane: 1) poore sheher mein faili mesh (signal, khambhe, lineein) 200 m ke tukdon mein 2) mohalle ki bahut chhoti cheezein (15 cm se chhote tikon) alag, jo sirf paas se dikhein
function splitWide(scene) {
  W.parts = []; const L = [], wide = o => { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); return g.boundingSphere.radius > 420; }, grp = new Set(W.chunks.map(c => c.grp)); scene.traverse(o => { if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || !o.frustumCulled || Array.isArray(o.material)) return; const g = o.geometry; if (!g || !g.index || g.index.count < 6000 || g.drawRange.count !== Infinity || Object.keys(g.morphAttributes).length) return; if (grp.has(o.parent)) L.push([o, 1]); else if (wide(o)) L.push([o, 0]); });
  for (const [o, det] of L) { o.updateWorldMatrix(true, false); const g = o.geometry, ix = g.index.array, p = g.attributes.position.array, n = ix.length / 3, K = new Int16Array(n), C = [], id = new Map(), S = det ? 50 : 200; let any = 0;
    for (let i = 0; i < n; i++) { const a = ix[i * 3] * 3, b = ix[i * 3 + 1] * 3, c = ix[i * 3 + 2] * 3, x0 = p[a], y0 = p[a + 1], z0 = p[a + 2], x1 = p[b], y1 = p[b + 1], z1 = p[b + 2], x2 = p[c], y2 = p[c + 1], z2 = p[c + 2]; let k = 0; if (!det || (x0 - x1) ** 2 + (y0 - y1) ** 2 + (z0 - z1) ** 2 < .0256 && (x2 - x1) ** 2 + (y2 - y1) ** 2 + (z2 - z1) ** 2 < .0256 && (x0 - x2) ** 2 + (y0 - y2) ** 2 + (z0 - z2) ** 2 < .0256) { const q = Math.floor((x0 + x1 + x2) / 3 / S) * 1000 + Math.floor((z0 + z1 + z2) / 3 / S); k = id.get(q); if (k === undefined) id.set(q, k = id.size + 1); any++; } K[i] = k; C[k] = (C[k] || 0) + 1; }
    if (det && any < 1200) continue; const A = C.map((c, k) => c && new ix.constructor(c * 3)), f = new Int32Array(id.size + 1); for (let i = 0; i < n; i++) { const k = K[i], t = A[k]; let j = f[k]; t[j++] = ix[i * 3]; t[j++] = ix[i * 3 + 1]; t[j++] = ix[i * 3 + 2]; f[k] = j; }
    for (let k = 1; k < A.length; k++) { const q = A[k]; if (!q) continue; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9; for (let j = 0; j < q.length; j++) { const i = q[j] * 3, x = p[i], y = p[i + 1], z = p[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; }
      const c = new THREE.Vector3((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), r = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2, u = new THREE.BufferGeometry(); for (const a in g.attributes) u.setAttribute(a, g.attributes[a]); u.setIndex(new THREE.BufferAttribute(q, 1)); u.boundingSphere = new THREE.Sphere(c, r); u.boundingBox = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)); const m = new THREE.Mesh(u, o.material); m.castShadow = o.castShadow; m.receiveShadow = o.receiveShadow; m.renderOrder = o.renderOrder; if (o.customDepthMaterial) m.customDepthMaterial = o.customDepthMaterial; m.matrixAutoUpdate = false; m.matrixWorld.copy(o.matrixWorld); (det ? o.parent : o).add(m); const w = c.clone().applyMatrix4(o.matrixWorld); W.parts.push({ m, x: w.x, z: w.z, r: Math.hypot(x1 - x0, z1 - z0) / 2, h: y1 - y0, det }); }
    if (det) { if (A[0]) g.setIndex(new THREE.BufferAttribute(A[0], 1)); else o.visible = false; } else { o.geometry = new THREE.BufferGeometry(); o.geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(3), 3)); o.geometry.setIndex([]); o.frustumCulled = false; } }
}
