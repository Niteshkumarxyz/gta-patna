'use strict';
// ================= Patna ki asli gaadiyan: model, rang, taakat =================
// [parivaar, kitni aam, rang, taakat, max, wazan]
const VM = (() => { const WH = '#eceded', SV = '#b4b8bc', GY = '#55595e', BKC = '#141517', RD = '#b3171d', BL = '#17479c', NB = '#14243f', BR = '#5a4630';
return {
  swift: ['hatch', 5, [WH, WH, SV, GY, RD, BL, '#d8621c'], 8.2, 41, 1], i20: ['hatch', 2.4, [WH, SV, GY, RD, BKC, '#1c3c5c'], 8.6, 43, 1.05], punch: ['hatch', 2.6, ['#c9571a', WH, GY, '#3c6e8f', RD, '#6b5a44'], 7.6, 39, 1.05],
  city: ['sedan', 3, [WH, SV, GY, '#8c1a20', BKC, '#20385c'], 9.2, 46, 1.15], nexon: ['suv', 3.4, ['#1560b8', WH, GY, RD, SV, '#26324a'], 9, 43, 1.35], creta: ['suv', 3.6, [WH, WH, BKC, GY, SV, '#7d1a1e'], 9, 44, 1.4], brezza: ['suv', 3.2, ['#5a5230', WH, SV, GY, RD, '#1f4c7a'], 8.2, 41, 1.25],
  seltos: ['suv', 2.2, [GY, WH, BKC, SV, RD, NB], 9.2, 45, 1.4], scorpio: ['suv', 3.2, [WH, BKC, BKC, GY, '#7a1b20'], 8.8, 43, 1.8], bolero: ['suv', 3, [WH, WH, SV, '#6b4a33'], 7, 35, 1.65], fortuner: ['suv', 1.6, [WH, WH, BKC, GY, SV], 9.8, 47, 2.1], thar: ['suv', 1.4, [BKC, '#8c1d1d', GY, '#7a5a34'], 9.2, 42, 1.75], xuv700: ['suv', 1.6, [NB, WH, BKC, SV, RD], 10.4, 50, 1.85], hycross: ['suv', 1.5, [NB, WH, SV, GY, BR], 8.8, 44, 1.7],
  bmw3: ['sport', 2, [NB, '#1c3e8c', WH, BKC, SV], 14, 60, 1.6], cclass: ['sport', 2, [SV, WH, BKC, '#20304c'], 13.2, 58, 1.65], bmwx5: ['sport', 1.4, [BKC, WH, NB, GY], 13, 57, 2.1],
  scorpiop: ['police', 3, [WH], 11, 46, 1.8], bolerop: ['police', 2, [WH], 10.4, 44, 1.65],
  elec: ['bus', 3, ['#f0cb18'], 4.4, 23, 7], cng: ['bus', 3, ['#51409a'], 4.2, 23, 6], pink: ['bus', 1.6, ['#ea62b4'], 4.2, 23, 5], school: ['bus', 1, ['#f2b50f'], 4, 21, 6],
  truck: ['truck', 5, ['#c4551c', '#b2342a', '#1f5c8a', '#d29a1e'], 5, 26, 6], atruck: ['truck', 0, ['#475031'], 5, 26, 6], rick: ['auto', 3, ['#1f7a3c'], 6, 19, .55], erick: ['auto', 4, ['#b3202a', '#1b4f9c', '#2c7a42', '#c46a14'], 5, 12, .5],
  splendor: ['bike', 6, [BKC, BKC, '#7a1418', '#1b2c55'], 9, 27, .28], activa: ['bike', 5, ['#8f9398', WH, BKC, '#7d1a22', '#1f3f78'], 8, 23, .28], apache: ['bike', 2.4, ['#c0161c', BKC, '#1d3f86', WH], 11.5, 33, .3], classic350: ['bike', 3, [BKC, '#5a1518', '#5b6067', '#2d4636'], 10.5, 32, .36], ns200: ['bike', 2, [WH, '#c0161c', BKC, '#1d3f86'], 12.8, 38, .32], r15: ['bike', 1.8, ['#1a2f9c', BKC, '#c0161c'], 13, 39, .3], hness: ['bike', 1, ['#1d4d8c', '#7a1418', '#3f4a3a'], 10.8, 34, .36], duke: ['bike', 1, ['#f0660f'], 15.5, 45, .32], ninja: ['bike', .4, ['#3fbf1c'], 16, 48, .33], gixxer: ['bike', .8, ['#1b3352', BKC], 13.8, 41, .32], g310rr: ['bike', .4, ['#eceded'], 15, 44, .33], speed400: ['bike', .5, ['#6d1218', '#1c2a3e'], 15, 44, .34], panigale: ['bike', .1, ['#c4121a'], 21, 62, .38],
}; })();
// Sawaar ka jhukaav har bike par alag
const LEAN = { classic350: .06, hness: .08, activa: .02, splendor: .08, speed400: .14, ns200: .2, apache: .2, duke: .22, r15: .46, ninja: .4, gixxer: .34, g310rr: .46, panigale: .56 };
// Takhne ki jagah: [x, y, z, panja jhukav]; scooter par pair aage footboard par
const PEG = (m, s) => m === 'activa' ? [.12, .4, .2, 0] : LEAN[m] > .3 ? [.2, .47, -.3, .3] : m === 'classic350' || m === 'hness' ? [.21, .41, .06, .05] : [.21, .42, -.08, .12];
const VFAM = {}; for (const m in VM) (VFAM[VM[m][0]] = VFAM[VM[m][0]] || []).push(m);
const modelOf = t => { const L = VFAM[t]; let r = 0; for (const m of L) r += VM[m][1]; r *= Math.random(); for (const m of L) if ((r -= VM[m][1]) < 0) return m; return L[0]; };
const VSP = {}, VPM = {};
function vspec(m) { if (VSP[m]) return VSP[m]; const [t, , , acc, max, mass] = VM[m], c = CARD[m].s, n = CARD[m].name; return VSP[m] = { ...VT[t], ...c, model: m, acc, max, mass, brand: n[0], name: n[0] + ' ' + n[1], short: n[1], grip: VT[t].grip, hold: c.grip, W: c.W, ar: c.wr + .06 }; }
const vpaint = c => VPM[c] || (VPM[c] = new THREE.MeshPhysicalMaterial({ color: lin3(c), roughness: .3, metalness: c === '#eceded' || c === '#f0cb18' || c === '#ea62b4' ? .05 : .38, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.2 }));
