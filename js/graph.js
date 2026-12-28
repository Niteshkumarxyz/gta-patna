'use strict';
// Naksha (mapdata.js) se sadkon ka jaal: mod gol, golambar ek-tarfa, aur sadak ke upar flyover ki alag manzil.
// Purane chaukor tukdon ka local naksha: SPECIAL ke builder isi mein likhe hain, TILE unhe asli jagah par ghuma kar rakhta hai
const VX = [-420, -300, -180, -60, 60, 180, 300, 420], VW = [12, 12, 10, 14, 10, 14, 10, 14];
const HZ = [-240, -130, -10, 110, 230, 350], HW = [16, 14, 16, 10, 14, 12];
const GX0 = -120, GZ0 = -70, GR = 18.5, GH = 29; // Golghar
const oldRect = k => { const [i, j] = k.split(',').map(Number), w = k === '3,1' || k === '3,4' ? 2 : 1; const r = [VX[i] + VW[i] / 2, HZ[j] + HW[j] / 2, VX[i + w] - VW[i + w] / 2, HZ[j + 1] - HW[j + 1] / 2], t = TSZ[k]; if (t) { const x = (r[0] + r[2]) / 2, z = (r[1] + r[3]) / 2; return [x - t[0] / 2, z - t[1] / 2, x + t[0] / 2, z + t[1] / 2]; } return r; };
const INZ = 1500; // is se dakshin mein sirf andar ke hall (metro, bank)
const RING_K = { rE: 27, rS: 100, rW: 190, rN: 262 }; for (const k in RING_K) { const a = RING_K[k] * PI / 180; ND[k] = [RING.x + Math.cos(a) * RING.r, RING.z + Math.sin(a) * RING.r]; } ND.g1 = [RING.x, RING.z];
const TF = {}; for (const k in REG) { const g = REG[k]; TF[k] = frame(g.at[0], g.at[1], g.a, g.o[0], g.o[1]); TF[k].r = g.r; }
{ const t = (k, f, x, z) => { ND[k] = toW(TF[f], x, z); }; t('hj0', 'haji', 420, -620); t('hj1', 'haji', 300, -620); t('hj2', 'haji', 300, -700); t('hj3', 'haji', 420, -700); t('sn0', 'sone', -420, -620); t('sn1', 'sone', -300, -620); t('sn2', 'sone', -300, -700); t('sn3', 'sone', -420, -700); }
const ND0 = {}, WD = {}; for (const k in ND) ND0[k] = ND[k].slice(); for (const [, w, s] of RD) { const L = s.split(' '); for (let i = 1; i < L.length; i++) WD[L[i - 1] + ' ' + L[i]] = WD[L[i] + ' ' + L[i - 1]] = w; }
// Sadak se sata plot: 'a b' ke beech t par, baju s, samne wala munh fr
const byRoad = (ab, t, s, w, d, fr) => { const [a, b] = ab.split(' '), A = ND0[a], B = ND0[b], l = hyp(...A, ...B), ux = (B[0] - A[0]) / l, uz = (B[1] - A[1]) / l, h = (WD[ab] || 14) / 2 + 3.3 + (fr === 'n' || fr === 's' ? d : w) / 2, nx = -uz * s, nz = ux * s, F = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[fr]; return [A[0] + ux * l * t + nx * h, A[1] + uz * l * t + nz * h, (Math.atan2(-nz, -nx) - Math.atan2(F[1], F[0])) * 180 / PI]; };
for (const k in TILE) { const r = oldRect(k), q = TILE[k]; if (typeof q[0] === 'string') TILE[k] = byRoad(q[0], q[1], q[2], r[2] - r[0], r[3] - r[1], q[3]); TF[k] = frame(...TILE[k], (r[0] + r[2]) / 2, (r[1] + r[3]) / 2); TF[k].r = r; }
for (const L of LM) if (typeof L[2] === 'string') { const p = byRoad(L[2], L[3], L[4], L[5], L[6], 'n'); L.splice(2, 5, p[0], p[1], L[5], L[6], p[2]); }
// Purane naksha ka point -> naya sheher
const M2 = (x, z) => { let b = null, bd = 14; for (const k in TF) { const r = TF[k].r, d = hyp(x, z, clamp(x, r[0], r[2]), clamp(z, r[1], r[3])); if (d < bd) { bd = d; b = TF[k]; } } return b ? toW(b, x, z) : N2(x, z); };
const N2 = (x, z) => [x * 1.35 + 8, z * 1.35 - 20]; // pichhle naksha (v2) ka point -> naya
const [GX, GZ] = toW(TF['2,1'], GX0, GZ0);

// ---------- Sadak ka graph ----------
const nodes = [], edges = [], NI = {}, chains = [], SEGN = {};
const addNode = (x, z, o = {}) => { nodes.push({ id: nodes.length, x, z, adj: [], ...o }); return nodes.length - 1; };
const link = (a, b, w, name, kind, o) => { const A = nodes[a], B = nodes[b], len = hyp(A.x, A.z, B.x, B.z), e = { a, b, w, name, len, ux: (B.x - A.x) / len, uz: (B.z - A.z) / len, kind, id: edges.length, ...o }; edges.push(e); A.adj.push({ to: b, e }); B.adj.push({ to: a, e }); return e; };
{
  const EL = [], deg = {}, key = k => NI[k] === undefined ? NI[k] = addNode(ND[k][0], ND[k][1], { key: k }) : NI[k], near = {};
  for (const [, , s] of RD) { const L = s.split(' '); for (let i = 1; i < L.length; i++) for (const [p, q] of [[L[i - 1], L[i]], [L[i], L[i - 1]]]) { (near[p] || (near[p] = new Set())).add(q); } } for (const k in near) deg[k] = near[k].size + (RING_K[k] !== undefined ? 2 : 0);
  // mod: teekhe kone ki jagah gol ghumav
  for (const [name, w, s, kind, o] of RD) {
    const L = s.split(' '), P = L.map(k => ND0[k]), arc = L.map((k, i) => {
      if (i && i < L.length - 1 && deg[k] === 2) { const a = P[i - 1], v = P[i], b = P[i + 1], l0 = hyp(...a, ...v), l1 = hyp(...v, ...b), d0 = [(v[0] - a[0]) / l0, (v[1] - a[1]) / l0], d1 = [(b[0] - v[0]) / l1, (b[1] - v[1]) / l1], ph = Math.acos(clamp(d0[0] * d1[0] + d0[1] * d1[1], -1, 1)); if (ph > .16) { const R0 = kind ? 90 : w >= 18 ? 75 : w >= 14 ? 50 : 34, T = Math.min(R0 * Math.tan(ph / 2), l0 * .42, l1 * .42), n = Math.max(2, Math.ceil(ph / .3) * 2), A = [v[0] - d0[0] * T, v[1] - d0[1] * T], C = [v[0] + d1[0] * T, v[1] + d1[1] * T], r = []; for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t, q = [u * u * A[0] + 2 * u * t * v[0] + t * t * C[0], u * u * A[1] + 2 * u * t * v[1] + t * t * C[1]]; if (j === n / 2) { ND[k] = q; r.push(key(k)); } else r.push(addNode(q[0], q[1])); } r.mid = n / 2; return r; } }
      const r = [key(k)]; r.mid = 0; return r; });
    const ch = kind ? { name, w, kind, E: [], H: (o && o.H) || 6.8, rp: (o && o.rp) || 85, sty: 'T' } : null; let u = 0;
    for (let i = 1; i < L.length; i++) { const ids = [...arc[i - 1].slice(arc[i - 1].mid), ...arc[i].slice(0, arc[i].mid + 1)]; SEGN[L[i - 1] + ' ' + L[i]] = ids; SEGN[L[i] + ' ' + L[i - 1]] = [...ids].reverse(); for (let j = 1; j < ids.length; j++) { const e = { a: ids[j - 1], b: ids[j], w, name, kind }; if (ch) { e.ch = ch; e.u0 = u; u += hyp(nodes[e.a].x, nodes[e.a].z, nodes[e.b].x, nodes[e.b].z); } EL.push(e); } }
    if (ch) { ch.L = u; ch.rp = Math.min(ch.rp, u * .42); chains.push(ch); }
  }
  // Digha Golambar: ghadi ki disha mein ek-tarfa
  { const A = Object.entries(RING_K).sort((a, b) => a[1] - b[1]), ids = []; A.forEach(([k, a], i) => { const b = i < 3 ? A[i + 1][1] : A[0][1] + 360, n = Math.round((b - a) / 23); for (let j = 0; j < n; j++) { const t = lerp(a, b, j / n) * PI / 180; ids.push(j ? addNode(RING.x + Math.cos(t) * RING.r, RING.z + Math.sin(t) * RING.r, { ring: 1 }) : key(k)); } nodes[NI[k]].ring = 1; }); ids.forEach((q, i) => EL.push({ a: q, b: ids[(i + 1) % ids.length], w: RING.w, name: 'Digha Golambar', ow: 1 })); }
  // Upar wali manzil: zameen ki sadak ko kaat kar dhalaan jodna
  const split = (x, z) => { let b = null, bd = 2.5; EL.forEach((e, i) => { if (e.kind || e.ow) return; const A = nodes[e.a], B = nodes[e.b], l = hyp(A.x, A.z, B.x, B.z), t = ((x - A.x) * (B.x - A.x) + (z - A.z) * (B.z - A.z)) / l; if (t < 1 || t > l - 1) return; const X = A.x + (B.x - A.x) * t / l, Z = A.z + (B.z - A.z) * t / l, d = hyp(x, z, X, Z); if (d < bd) { bd = d; b = { i, X, Z }; } }); if (!b) { console.error('OV ka sira sadak par nahi', x | 0, z | 0); return addNode(x, z); } const e = EL[b.i], n = addNode(b.X, b.Z, { ns: 1 }); EL.splice(b.i, 1, { ...e, b: n }, { ...e, a: n }); return n; };
  const cov = [];
  for (const [name, w, s, s0, s1, H, rp, sty] of OV) {
    const L = s.split(' '), P = []; for (let i = 1; i < L.length; i++) for (const q of SEGN[L[i - 1] + ' ' + L[i]] || [NI[L[i - 1]], NI[L[i]]]) { const p = [nodes[q].x, nodes[q].z]; if (!P.length || hyp(...P[P.length - 1], ...p) > .5) P.push(p); }
    const C = [0]; for (let i = 1; i < P.length; i++) C.push(C[i - 1] + hyp(...P[i - 1], ...P[i])); const at = s => { let i = 1; while (i < P.length - 1 && C[i] < s) i++; const t = (s - C[i - 1]) / (C[i] - C[i - 1]); return [lerp(P[i - 1][0], P[i][0], t), lerp(P[i - 1][1], P[i][1], t)]; }, e1 = C[C.length - 1] - s1;
    const Q = [at(s0), ...P.filter((p, i) => C[i] > s0 + 3 && C[i] < e1 - 3), at(e1)], ids = Q.map((p, i) => i && i < Q.length - 1 ? addNode(p[0], p[1], { dk: 1 }) : split(p[0], p[1])), ch = { name, w, kind: 'ov', E: [], H, rp, sty }; let u = 0;
    for (let i = 1; i < ids.length; i++) { const A = nodes[ids[i - 1]], B = nodes[ids[i]], e = { a: ids[i - 1], b: ids[i], w, name, kind: 'ov', ch, u0: u }; u += hyp(A.x, A.z, B.x, B.z); EL.push(e); } ch.L = u; ch.rp = Math.min(rp, u * .42); chains.push(ch); cov.push([Q, w, ch]);
  }
  // Jis sadak ke upar flyover hai wahan gaadiyan khambon ke bahar se chalti hain
  for (const e of EL) if (!e.kind && !e.ow) { const A = nodes[e.a], B = nodes[e.b], x = (A.x + B.x) / 2, z = (A.z + B.z) / 2, l = hyp(A.x, A.z, B.x, B.z); for (const [Q, w, ch] of cov) for (let i = 1; i < Q.length; i++) { const p = Q[i - 1], q = Q[i], m = hyp(...p, ...q), dx = q[0] - p[0], dz = q[1] - p[1], t = clamp(((x - p[0]) * dx + (z - p[1]) * dz) / m / m, 0, 1); if (hyp(x, z, p[0] + dx * t, p[1] + dz * t) < 3 && Math.abs((B.x - A.x) * dx + (B.z - A.z) * dz) / m / l > .93) { e.cov = Math.max(e.cov || 0, w); (e.over || (e.over = [])).push(ch); i = 99; } } if (e.cov) e.lo = (e.w + e.cov) / 4 + .1; }
  for (const e of EL) { const { a, b, w, name, kind, ...o } = e, k = link(a, b, w, name, kind, o); if (k.ch) k.ch.E.push(k); }
}
for (const c of chains) for (const e of c.E) { e.H = c.H; e.up = t => { const u = e.u0 + t; return c.H * Math.min(smooth(0, c.rp, u), smooth(0, c.rp, c.L - u)); }; }
const NP = k => nodes[NI[k]];
// Har mod par sadak kahan khatm hoti hai (kinare ek doosre se na takrayein). Do sadkon ke jod par tirchha kaat, taaki daraar na dikhe
for (const e of edges) e.k = [0, 0];
for (const n of nodes) {
  n.r = 0; for (const k of n.adj) { const s = k.e.a === n.id ? 1 : -1; k.ux = k.e.ux * s; k.uz = k.e.uz * s; n.r = Math.max(n.r, k.e.w / 2); }
  const J = n.ns ? n.adj.filter(k => k.e.kind !== 'ov') : n.adj; n.sig = 0; n.grp = n.id % 2;
  if (J.length === 2 && (n.ns || n.adj.length === 2)) { n.jt = 1; for (const k of n.adj) k.cut = 0; const [p, q] = J; for (const [k, o] of [[p, q], [q, p]]) { const e = k.e, end = e.b === n.id, a = end ? [e.ux, e.uz] : [-o.ux, -o.uz], b = end ? [o.ux, o.uz] : [e.ux, e.uz], ph = Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]), t = Math.tan(clamp(ph, -1.6, 1.6) / 2); e.k[end ? 1 : 0] = end ? -t : t; } continue; }
  for (const k of n.adj) { let c = n.adj.length > 2 ? n.r : 0; for (const q of n.adj) if (q !== k) { const cs = k.ux * q.ux + k.uz * q.uz, sn = Math.abs(k.ux * q.uz - k.uz * q.ux); if (cs > -.9) c = Math.max(c, (q.e.w / 2 + k.e.w / 2 * Math.max(cs, 0) + (cs < 0 ? 0 : 1.5)) / Math.max(sn, .32)); } k.cut = Math.min(c, 26, k.e.len * .34); }
  const wide = n.adj.filter(k => k.e.w >= 12).length; n.sig = n.adj.length > 2 && wide > 1 && !n.ring && n.z > -1000 ? 1 : 0; if (n.sig) { const m = n.adj.reduce((a, b) => b.e.w > a.e.w ? b : a); for (const k of n.adj) k.ph = Math.abs(k.ux * m.ux + k.uz * m.uz) > .7 ? 1 : 0; }
}
const edgeF = e => { if (!e.f) { e.f = frame(nodes[e.a].x, nodes[e.a].z, Math.atan2(e.uz, e.ux) * 180 / PI); if (e.k[0] || e.k[1]) e.f.w = [e.k[0], e.k[1], e.len]; } return e.f; };
const nearNode = (x, z) => { let b = 0, bd = 1e9; for (const n of nodes) { const d = hyp(x, z, n.x, n.z); if (d < bd) { bd = d; b = n.id; } } return b; };
const segT = (e, x, z) => { const p = nodes[e.a]; return clamp((x - p.x) * e.ux + (z - p.z) * e.uz, 0, e.len); };
// Sabse paas ki sadak: {e, t, d, x, z}
const nearRoad = (x, z, ok) => { let b = null, bd = 1e9; for (const e of edges) { const p = nodes[e.a], t = segT(e, x, z), X = p.x + e.ux * t, Z = p.z + e.uz * t, d = Math.hypot(x - X, z - Z) - e.w * .2; if (d < bd && (!ok || ok(e))) { bd = d; b = { e, t, d: d + e.w * .2, x: X, z: Z }; } } return b; };
function route(a, b) { // Dijkstra, chhoti heap ke saath
  const D = new Float64Array(nodes.length).fill(1e9), P = new Int32Array(nodes.length).fill(-1), H = [[0, a]]; D[a] = 0;
  while (H.length) {
    const top = H[0], l = H.pop(); if (H.length) { let i = 0; H[0] = l; for (; ;) { let c = 2 * i + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= l[0]) break; H[i] = H[c]; H[c] = l; i = c; } }
    const [d, u] = top; if (d > D[u]) continue; if (u === b) break;
    for (const k of nodes[u].adj) { if (k.e.ow && k.e.a !== u) continue; const q = d + k.e.len; if (q < D[k.to]) { D[k.to] = q; P[k.to] = u; let i = H.push([q, k.to]) - 1; while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break; const t = H[p]; H[p] = H[i]; H[i] = t; i = p; } } }
  }
  const r = [b]; while (r[0] !== a && P[r[0]] >= 0) r.unshift(P[r[0]]); return r;
}
const lightGreen = (n, axisX) => { const t = (G.time + n.grp * 12) % 24; return axisX ? t >= 12 && t < 21.5 : t < 9.5; };
// Naam wale do mod ke beech ke saare node
const pathN = s => { const L = s.split(' '), r = []; for (let i = 1; i < L.length; i++) { const q = SEGN[L[i - 1] + ' ' + L[i]] || [NI[L[i - 1]], NI[L[i]]]; r.push(...(i > 1 ? q.slice(1) : q)); } return r; };
