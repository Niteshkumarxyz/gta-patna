'use strict';
// ================= Patliputra Bank ka andar: hall, counter, manager cabin, strong room =================
const Bank = {
  in: 0, L: [], door: null, open: 0,
  get gate() { const m = MZ(0, 1.4); return [m[0], m[1], m[2]]; },
  build(scene) {
    const cx = 0, cz = 1806, ch = new Chunk(cx, cz), p = ch.get('paint'), t = ch.get('tile'), gl = ch.get('glass'), m = ch.get('metal'), led = ch.get('led'), pl = ch.get('plain'), { x0, x1, z0, z1 } = BK, H = 6.2;
    const cream = lin('#e9e2d2'), blue = lin('#1b3f86'), wood = lin('#7a4a2a'), lw = lin('#a8764a'), wh = lin('#f2efe8'), dk = lin('#24282e'), st = lin('#9aa2aa'), gold = lin('#c9a24a'), red = lin('#8a1f1a');
    t.quad([x0, .02, z1], [x1, .02, z1], [x1, .02, z0], [x0, .02, z0], [0, 1, 0], [.92, .9, .86], [0, 0, 20, 16]); p.quad([x0, H, z0], [x1, H, z0], [x1, H, z1], [x0, H, z1], [0, -1, 0], wh);
    const wall = (a, b, c, d, h = H, col = cream, y = 0) => { p.box((a + c) / 2, y + h / 2, (b + d) / 2, Math.abs(c - a) || .3, h, Math.abs(d - b) || .3, col); boxCol(Math.min(a, c) - (a === c ? .15 : 0), Math.min(b, d) - (b === d ? .15 : 0), Math.max(a, c) + (a === c ? .15 : 0), Math.max(b, d) + (b === d ? .15 : 0), y + h); };
    // baahari deewarein (darwaza uttar mein)
    wall(x0, z0, -1.8, z0); wall(1.8, z0, x1, z0); p.box(0, 4.4, z0, 3.6, 3.6, .3, cream); boxCol(-1.8, z0 - .4, 1.8, z0 - .1, 9); wall(x0, z0, x0, z1); wall(x1, z0, x1, z1); wall(x0, z1, x1, z1);
    for (const s of [-1, 1]) gl.box(s * .9, 1.3, z0 - .05, 1.7, 2.5, .06, lin('#cfe4ea')); m.box(0, 2.6, z0, 3.7, .12, .34, dk); for (const s of [-1, 1]) m.box(s * .12, 1.2, z0 + .06, .05, .7, .07, st);
    for (const [a, b, c, d] of [[x0 + .16, z0, x0 + .16, z1], [x1 - .16, z0, x1 - .16, z1]]) p.box(a, .55, (b + d) / 2, .06, 1.1, d - b, blue); p.box(0, .1, z0 + 7, 3, .02, 13, red);
    aZ(ch, 'b0', 0, 3.3, z0 + .17, 5.2, 1); aZ(ch, 'bx', 0, 2.72, z0 + .17, 1.8, 1);
    // chhat ki lights
    for (const x of [-14, -5, 5, 14]) for (const z of [1794, 1800, 1810]) { led.box(x, H - .06, z, 2.6, .08, .5, wh, { bottom: 1 }); } for (const q of [[-10, 1796], [10, 1796], [0, 1802], [-10, 1809], [8, 1809], [0, 1818]]) W.gl.push([q[0], 5.7, q[1]]); led.box(-6, 5.4, 1818, 3, .08, .4, wh, { bottom: 1 }); led.box(6, 5.4, 1818, 3, .08, .4, wh, { bottom: 1 });
    // khambe
    for (const x of [-9, 9]) for (const z of [1799, 1811]) { p.box(x, H / 2, z, .8, H, .8, wh); p.box(x, .6, z, .9, 1.2, .9, blue); boxCol(x - .42, z - .42, x + .42, z + .42, 9); }
    // counter: 5 khidki, daayi taraf staff ka raasta
    const cz0 = 1804.6; p.box(-4.5, .55, cz0, 26, 1.1, .8, wood); p.box(-4.5, 1.13, cz0, 26.2, .07, 1, lw); boxCol(-17.5, cz0 - .45, 8.5, cz0 + .45, 1.15); wall(x0, cz0, -17.5, cz0, 2.7, wood); for (let i = 0; i <= 5; i++) m.box(-17.5 + i * 5.2, 1.9, cz0, .1, 1.5, .1, st); m.box(-4.5, 2.65, cz0, 26, .14, .16, st);
    ['b1', 'b2', 'b3', 'b4', 'b5'].forEach((k, i) => { const x = -14.9 + i * 5.2; gl.box(x, 2, cz0, 5, 1.1, .04, lin('#cfe4ea')); aZ(ch, k, x, 2.74, cz0 - .1, 2.6, -1); p.box(x, 1.22, cz0 + .1, .5, .1, .34, dk); m.box(x + 1.1, 1.42, cz0 + .25, .62, .42, .05, dk); m.box(x + 1.1, 1.18, cz0 + .25, .1, .12, .08, dk); p.box(x - 1.2, 1.2, cz0 + .2, .34, .08, .24, wh); p.box(x, .5, cz0 + 1.5, .5, .09, .5, blue); p.box(x, .85, cz0 + 1.74, .5, .6, .08, blue); m.box(x, .25, cz0 + 1.5, .07, .5, .07, dk); });
    // baithne ki kursiyan aur line ke khambe
    for (const s of [-1, 1]) for (let r = 0; r < 3; r++) { const z = 1793.6 + r * 2; for (let i = 0; i < 4; i++) { const x = s * (12.4 + i * .66); if (s > 0) continue; m.box(x, .46, z, .54, .06, .5, st); m.box(x, .78, z - .25, .54, .56, .05, st); } if (s < 0) { m.box(-13.4, .22, z, 2.6, .05, .06, dk); boxCol(-14.8, z - .32, -11.9, z + .32, .8); } }
    for (let i = 0; i < 4; i++) for (const x of [-5.6, -2.4]) { m.box(x, .5, 1797.4 + i * 1.5, .06, 1, .06, gold); m.box(x, .04, 1797.4 + i * 1.5, .32, .06, .32, gold); if (i) p.box(x, .9, 1797.4 + i * 1.5 - .75, .04, .05, 1.5, red); }
    p.box(-16.4, .5, 1802, 1.2, 1, .7, lw); boxCol(-17, 1801.6, -15.8, 1802.4, 1.1); aX(ch, 'bt', x0 + .2, 3, 1798, 3.4, 1);
    // manager cabin (daayein, saamne)
    for (const [a, b, c, d] of [[12.6, 1791, 12.6, 1794.4], [12.6, 1796.2, 12.6, 1800], [12.6, 1800, x1, 1800]]) { gl.box((a + c) / 2, 1.5, (b + d) / 2, Math.abs(c - a) || .06, 3, Math.abs(d - b) || .06, lin('#cfe4ea')); m.box((a + c) / 2, 3.02, (b + d) / 2, Math.abs(c - a) || .1, .08, Math.abs(d - b) || .1, st); boxCol(Math.min(a, c) - .08, Math.min(b, d) - .08, Math.max(a, c) + .08, Math.max(b, d) + .08, 3); } aX(ch, 'bm', 12.5, 3.1, 1795.3, 2.6, -1); p.box(16.8, .76, 1795.4, 1, .08, 2.4, wood); p.box(16.8, .38, 1795.4, .8, .74, 2.2, wood); boxCol(16.2, 1794.1, 17.4, 1796.7, .85); p.box(18.4, .8, 1795.4, .7, 1.2, .7, dk); m.box(16.7, 1.05, 1795.9, .06, .42, .62, dk); p.box(19.6, 1.3, 1798.6, .5, 2.6, 2, lw);
    // peeche daftar ki mezein
    for (const x of [-15, -9.6, -3.6, 3]) { p.box(x, .74, 1809.6, 1.9, .07, .95, lw); p.box(x, .36, 1809.6, 1.7, .7, .75, wood); boxCol(x - .95, 1809.1, x + .95, 1810.1, .82); m.box(x + .3, 1.02, 1809.6, .6, .4, .05, dk); p.box(x - .5, .83, 1809.5, .4, .1, .3, wh); } for (let i = 0; i < 5; i++) m.box(-18.9, 1.1, 1807 + i * 1.1, 1, 2.2, 1, st); boxCol(-19.5, 1806.4, -18.3, 1812, 2.3);
    // strong room ki deewar aur gol darwaza
    const vz = 1813.6; wall(x0, vz, -1.7, vz, H, lin('#b9bcc0')); wall(1.7, vz, x1, vz, H, lin('#b9bcc0')); p.box(0, 4.7, vz, 3.4, 3, .3, lin('#b9bcc0')); aZ(ch, 'bv', 0, 3.7, vz - .17, 3, -1); for (const s of [-1, 1]) m.box(s * 1.72, 1.6, vz, .18, 3.2, .7, dk); m.box(0, 3.2, vz, 3.6, .18, .7, dk);
    for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) { m.box(s * 19.7, .5 + j * .55, vz + 1.4 + i * 1.1, .3, .5, 1.02, st); m.box(s * 19.5, .5 + j * .55, vz + 1.4 + i * 1.1, .06, .08, .2, gold); }
    for (let i = 0; i < 6; i++) { const x = -13 + i * 5.2; m.box(x, .8, 1819, 1.5, .06, .8, st); m.box(x, .35, 1819, 1.5, .05, .8, st); for (const a of [-.7, .7]) for (const b of [-.36, .36]) m.box(x + a, .42, 1819 + b, .05, .84, .05, dk); boxCol(x - .78, 1818.5, x + .78, 1819.5, .95); for (let k = 0; k < 10; k++) p.box(x - .55 + (k % 5) * .27, .88 + (k / 5 | 0) * .13, 1819, .24, .12, .52, lin(k % 3 ? '#b8749a' : '#7f9c6a')); }
    for (let i = 0; i < 9; i++) p.box(-1.2 + (i % 3) * .5, .1 + (i / 3 | 0) * .13, 1821.2, .44, .12, .2, gold);
    ch.finish(scene);
    // chalne wala vault ka gol darwaza
    { const g = new Geo(), cy = (r, l, z, c, n = 40) => { const q = new THREE.CylinderGeometry(r, r, l, n); q.rotateX(PI / 2); q.translate(0, 0, z); g.prim(q, new THREE.Matrix4(), c); }; cy(1.62, .34, 0, lin('#aab0b6')); cy(1.35, .1, -.2, lin('#c4cad0')); cy(.34, .16, -.28, lin('#6b7278')); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.box(Math.cos(a) * .42, Math.sin(a) * .42, -.38, .09, .09, .09, gold); g.prim(new THREE.CylinderGeometry(.035, .035, .84, 8), new THREE.Matrix4().makeRotationZ(a + PI / 2).setPosition(Math.cos(a) * .2, Math.sin(a) * .2, -.38), lin('#d8dce0')); } for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; g.prim(new THREE.CylinderGeometry(.075, .075, .2, 10), new THREE.Matrix4().makeRotationX(PI / 2).setPosition(Math.cos(a) * 1.48, Math.sin(a) * 1.48, -.2), lin('#80868c')); } const M = new THREE.Mesh(g.build(), W.mats.metal); M.position.set(1.62, 1.62, 0); const o = new THREE.Group(); o.position.set(-1.62, 0, vz - .1); o.add(M); scene.add(o); this.door = o; M.castShadow = true; this.col = boxCol(-1.7, vz - .3, 1.7, vz + .2, 3.2); }
  },
  vault(open) { this.open = open ? 1 : 0; },
  // log andar
  staff(o = {}) {
    this.wipe(); const A = (k, x, z, yaw, q = {}) => { const p = new Ped(k, x, z, { yaw, stay: 1, safe: 1, keep: 1, ...q }); p.home = [x, z, yaw]; this.L.push(p); return p; };
    [-14.9, -9.7, -4.5, .7, 5.9].forEach((x, i) => A(['p1', 'p4', 'p7', 'p2', 'p6'][i], x, 1806.2, PI)); [[-4, 1803], [-4, 1801.6], [.6, 1803], [5.8, 1803], [-14.8, 1803], [-13, 1797], [4, 1797]].forEach((a, i) => A(['p0', 'p3', 'p5', 'p8', 'p9', 'p4', 'p7'][i], a[0], a[1], i === 5 ? 0 : i === 6 ? 1.2 : 0)); A('p5', 18.2, 1795.4, -PI / 2); return this.L;
  },
  wipe() { for (const p of this.L) p.gone = 1; this.L = []; },
  enter(quiet) { const e = () => { put(0, 1792.4, 1, 0); this.in = 1; if (!this.L.length) this.staff(); }; if (quiet) return e(); UI.fade(1); G.freeze = 1; setTimeout(() => { e(); UI.fade(0); G.freeze = 0; }, 700); },
  leave(quiet) { const e = () => { const [x, z, a] = this.gate; put(x + Math.sin(-a) * -2.4, z + Math.cos(a) * -2.4, 1, PI - a); this.in = 0; this.wipe(); this.vault(0); if (this.rob) { this.rob = 0; setStars(3); } }; if (quiet) return e(); UI.fade(1); G.freeze = 1; setTimeout(() => { e(); UI.fade(0); G.freeze = 0; }, 700); },
  // Roz ka bank: andar jao, paisa jama ya loot
  offer() {
    if (P.veh || G.inJail) return false; if (!this.in) { const [x, z] = this.gate; if (Mis.cur || hyp(P.x, P.z, x, z) > 3) return false; UI.prompt('Enter Patliputra Bank', 'E'); if (tap('KeyE')) { if (G.stars) UI.toast('The bank is locked', 'Lose the police first'); else this.enter(); } return true; }
    if (Mis.cur) return false; if (hyp(P.x, P.z, 0, 1791) < 2.4) { UI.prompt('Leave the bank', 'E'); if (tap('KeyE')) this.leave(); return true; } if (this.rob) { if (this.rob === 1 && P.z > 1814.5 && Math.abs(P.x) < 14) { UI.prompt('Fill the bag with cash', 'E'); if (tap('KeyE')) { this.rob = 2; Hustle.start({ k: 'bank', x: P.x, z: P.z, id: 'main', n: 'Filling the bag', d: 14, min: 32000, max: 60000, heat: 100, wait: 900 }); } return true; } return false; }
    if (Math.abs(P.z - 1803.4) < 1.5 && P.x < 9) { UI.prompt('Bank counter', 'E'); if (tap('KeyE')) UI.choose('Patliputra Bank', 'Main Branch', [{ t: 'Rob the bank', s: P.w ? 'The strong room holds ' + inr(60000) : 'You need a gun in hand', d: !P.w || !Hustle.ok('main'), hot: 1, f: () => { Hustle.line('Everybody on the floor! Fill the bag, fast!', 'सब लोग ज़मीन पर! बैग भरो, जल्दी!'); this.rob = 1; this.vault(1); this.cower(); setStars(2); for (const x of [-6, 6]) { const g = new Ped('goon2', x, 1797, { role: 'goon', gun: 1, hp: 60, dmg: .6 }); g.alert = 1; } UI.toast('The strong room is open', 'Take the cash and run'); } }, { t: 'Leave', f: () => { } }]); return true; } return false;
  },
  cower() { for (const p of this.L) { p.o.stay = 0; p.state = 'cower'; p.ft = 9999; } },
  update(dt) { if (this.door) { const a = this.open ? 1.75 : 0; this.door.rotation.y = damp(this.door.rotation.y, a, this.open ? .8 : 4, dt); if (this.col) this.col.off = this.door.rotation.y > .9 ? 1 : 0; } if (this.in && P.z < INZ) { this.in = 0; this.wipe(); } },
};
