'use strict';
// ================= Jaanwar: asli naap ke dhaanche, chaal, baithna, charna, bhaunkna =================
const BEASTV = `varying vec3 vRs;varying float vMk;attribute float aM;\n`, BEASTN = `
float h3(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
vec3 h33(vec3 p){return fract(sin(vec3(dot(p,vec3(127.1,311.7,74.7)),dot(p,vec3(269.5,183.3,246.1)),dot(p,vec3(113.5,271.9,124.6))))*43758.5453);}
vec3 vor(vec3 x){vec3 n=floor(x),f=fract(x);float a=9.,b=9.;float id=0.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 g=vec3(i,j,k),o=h33(n+g),r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=o.x;}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
`, BEASTP = [
  '', // 0 sirf baal
  `{float s=n3(p*vec3(7.,5.,7.))*1.3;float w=sin((p.z*1.15+p.y*.22*sign(p.z+.1))*46.+s*3.8+abs(p.x)*4.);float t=smoothstep(.56,.76,w*.5+.5+(n3(p*14.)-.5)*.35);C=mix(C,vec3(.012,.009,.008),t*M);}`, // 1 baagh
  `{vec3 v=vor(p*vec3(11.,11.,11.));float r=smoothstep(.20,.27,v.x)*(1.-smoothstep(.40,.50,v.x+.10*n3(p*40.)));float b=1.-smoothstep(.20,.34,v.x);float brk=step(.26,n3(p*30.));C=mix(C,C*vec3(.62,.46,.32),b*.75*M);C=mix(C,vec3(.013,.01,.009),r*brk*M);}`, // 2 tendua
  `{vec3 v=vor(p*vec3(15.,17.,13.));float s=1.-smoothstep(.19,.27,v.x);C=mix(C,vec3(.78,.72,.62),s*M);}`, // 3 cheetal
  `{float t1=smoothstep(.70,.50,p.y+.10*step(0.,-p.z)*0.),r=step(p.z,.02);float a=(p.z+.3)*50.,b=(.72-p.y)*56.,c=(.62-p.y)*62.+33.;float hq=smoothstep(-.10,-.40,p.z)*smoothstep(1.02,.66,p.y);float q=mix(mix(a,c,smoothstep(.66,.54,p.y)),mix(a,b,hq),r);float w=sin(q+n3(p*5.)*2.6+abs(p.x)*2.);C=mix(vec3(.74,.70,.63),vec3(.016,.014,.013),smoothstep(-.02,.22,w)*M);}`, // 4 zebra
  `{vec3 v=vor(p*vec3(10.5,9.,10.5)+n3(p*13.)*.4);float e=smoothstep(.05,.12,v.y-v.x);C=mix(vec3(.72,.58,.38),C*(.75+.5*v.z),mix(1.,e,M));}`, // 5 giraffe
  `{vec3 v=vor(p*vec3(38.,38.,24.));float e=smoothstep(.02,.16,v.y-v.x);C*=mix(1.,.66+.38*e*(.8+.4*v.z),M);bh+=e*.5*M;}`, // 6 magarmachh
  `{float w=sin(p.z*46.+n3(p*8.)*7.+p.y*9.);C=mix(C,vec3(.02,.014,.01),smoothstep(.25,.75,w)*.8*M);}`, // 7 dhaaridaar kutta
  `{float a=n3(p*vec3(30.,46.,30.)),b=abs(n3(p*vec3(13.,20.,13.))-.5);float b2=abs(n3(p*vec3(34.,52.,34.))-.5);C*=.84+.26*a;C*=.90+.10*smoothstep(.0,.06,b);C*=.86+.14*smoothstep(0.,.10,b2);bh+=smoothstep(0.,.10,b2)*.9+smoothstep(0.,.05,b)*.5;}`, // 8 moti chamdi
  `{float w=sin(p.z*40.+n3(p*7.)*3.);C=mix(C,vec3(.03,.022,.016),smoothstep(.42,.8,w)*.85*M);}`, // 9 lakadbaggha
  `{vec3 q=p*vec3(60.,30.,22.);vec3 v=vor(q*.55);C*=.70+.5*smoothstep(.0,.5,v.x)*1.1;bh+=v.x*.5;}`, // 10 pankh
  `{vec3 v=vor(p*vec3(3.4,3.4,3.4));float e=smoothstep(.03,.12,v.y-v.x);C=mix(vec3(.05,.035,.02),C*(.7+.6*smoothstep(.5,.0,v.x)),mix(1.,e,M));bh+=e*M;}`, // 11 kachhua
  `if(p.z<-.18){vec2 g=vec2(p.x*7.5,p.z*5.2);g.x+=mod(floor(g.y),2.)*.5;vec2 f=fract(g)-.5;float d=length(f*vec2(1.,1.25));float ln=.75+.25*sin(p.x*150.);C=mix(vec3(.045,.11,.035)*ln,vec3(.20,.17,.04),smoothstep(.40,.34,d));C=mix(C,vec3(.03,.30,.26),smoothstep(.27,.22,d));C=mix(C,vec3(.01,.02,.16),smoothstep(.15,.11,d));}`, // 12 mor ki poonchh
  `if(M>.5&&p.z<-.10){vec2 q=vec2(p.x,p.y-.5);float r=length(q),a=atan(q.y,q.x);float n=floor(r*5.5);vec2 f=vec2(fract(a*(5.+n*1.7)+n*.5)-.5,fract(r*5.5)-.5);float d=length(f*vec2(1.,1.1));float ln=.7+.3*sin(a*190.);C=mix(vec3(.05,.13,.04)*ln,vec3(.24,.20,.05),smoothstep(.40,.34,d)*step(.35,r));C=mix(C,vec3(.03,.33,.28),smoothstep(.27,.22,d)*step(.35,r));C=mix(C,vec3(.01,.02,.18),smoothstep(.15,.11,d)*step(.35,r));}`, // 13 khula pankh
];
const BMAT = {};
function beastMat(pat, fur) {
  const k = pat + '_' + fur; if (BMAT[k]) return BMAT[k]; const m = BMAT[k] = new THREE.MeshStandardMaterial({ vertexColors: true, skinning: true, roughness: pat === 8 || pat === 6 || pat === 11 ? .72 : .92, envMapIntensity: .55 }); m.customProgramCacheKey = () => 'beast' + k;
  m.onBeforeCompile = s => { s.vertexShader = BEASTV + s.vertexShader.replace('#include <color_vertex>', 'vColor=pow(color,vec3(2.2));vRs=position;vMk=aM;'); s.fragmentShader = 'varying vec3 vRs;varying float vMk;' + BEASTN + s.fragmentShader.replace('void main() {', BUMP + 'void main() {').replace('#include <color_fragment>', `vec3 C=vColor;float M=vMk,bh=0.;vec3 p=vRs;${BEASTP[pat]}\n${fur ? 'float ds=length(vViewPosition),nf=clamp(1.6-ds*.16,0.,1.),f2=n3(p*vec3(46.,26.,15.)),f3=n3(p*vec3(9.,7.,6.)),fu=nf>0.?n3(p*vec3(210.,110.,60.)):.5;C*=.86+.10*f2+.10*f3+(fu-.5)*.26*nf;bh+=f2*.35;' : ''}C=mix(vec3(dot(C,vec3(.3,.55,.15))),C,${fur ? '.80' : '.94'});diffuseColor.rgb*=C;`).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=bmp(normal,bh*.0022,clamp(2.2-length(vViewPosition)*.16,0.,1.));').replace('#include <aomap_fragment>', '#include <aomap_fragment>\n{float f=pow(1.-saturate(dot(geometry.normal,geometry.viewDir)),3.);reflectedLight.indirectDiffuse*=1.+f*.9;reflectedLight.directDiffuse*=1.+f*.35;}'); }; return m;
}
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const QI = {}; 'pel chest neck head jaw a1 a2 a3 b1 b2 b3 c1 c2 c3 d1 d2 d3 t1 t2 t3 r1 r2 r3'.split(' ').forEach((k, i) => { QI[k] = i; });
function beastGeo(k) {
  const d = BEASTS[k]; if (d.g) return d; const g = d.g = new THREE.BufferGeometry(), n = d.n, q = new Int16Array(b64u(d.p).buffer), P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = q[i] / 32767 * d.S / d.H; const c = b64u(d.c), C = new Uint8Array(n * 3), M = new Uint8Array(n); for (let i = 0; i < n; i++) { C[i * 3] = c[i * 4]; C[i * 3 + 1] = c[i * 4 + 1]; C[i * 3 + 2] = c[i * 4 + 2]; M[i] = c[i * 4 + 3]; }
  const si = b64u(d.si), sw = b64u(d.sw), SI = new Uint8Array(n * 4), SW = new Uint8Array(n * 4); for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { SI[i * 4 + j] = si[i * 3 + j]; SW[i * 4 + j] = sw[i * 3 + j]; }
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b64u(d.nr).buffer), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(C, 3, true)); g.setAttribute('aM', new THREE.BufferAttribute(M, 1, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(SW, 4, true)); g.setIndex(new THREE.BufferAttribute(U16(d.i), 1)); g.computeBoundingSphere(); g.boundingSphere.radius *= 1.3;
  d.p = d.nr = d.c = d.i = d.si = d.sw = null; d.JL = d.J.map((j, i) => new THREE.Vector3(...(d.par[i] < 0 ? j : j.map((v, a) => v - d.J[d.par[i]][a]))).divideScalar(d.H)); d.JW = d.J.map(j => new THREE.Vector3(...j).divideScalar(d.H)); d.inv = d.JW.map(j => new THREE.Matrix4().makeTranslation(-j.x, -j.y, -j.z)); d.ix = {}; d.bn.forEach((b, i) => { d.ix[b] = i; });
  // charne ka kon: gardan kitni jhuke ki munh zameen tak aaye
  if (d.ix.neck !== undefined && !d.bird) { const n0 = d.JW[d.ix.neck], h0 = d.JW[d.ix.head]; let tip = [0, 0]; for (let i = 0; i < n; i++) if (P[i * 3 + 2] > tip[1]) tip = [P[i * 3 + 1], P[i * 3 + 2]]; const ry = (y, z, a) => [y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)]; for (let a = 0; a < 2.3; a += .04) { const A = ry(h0.y - n0.y, h0.z - n0.z, a), B = ry(tip[0] - h0.y, tip[1] - h0.z, a * .62); d.gz = a; if (n0.y - .07 + A[0] + B[0] < .06) break; } }
  return d;
}
const EYEB = {}, eyeGB = () => EYEB.g || (EYEB.g = new THREE.SphereGeometry(1, 10, 8)), eyeMB = c => EYEB[c] || (EYEB[c] = new THREE.MeshStandardMaterial({ color: LIN(c), roughness: .06, metalness: .1, envMapIntensity: 1.6 }));
class Beast {
  constructor(key, scene, sc = 1) {
    const d = this.d = beastGeo(key); this.key = key; this.sc = sc; this.b = d.JL.map(p => { const b = new THREE.Bone(); b.position.copy(p); return b; }); d.par.forEach((p, i) => { if (p >= 0) this.b[p].add(this.b[i]); }); this.root = new THREE.Group(); this.m = new THREE.Group(); this.m.scale.setScalar(d.H * sc); this.root.add(this.m); this.m.add(this.b[0]); this.sk = new THREE.Skeleton(this.b, d.inv); this.mesh = new THREE.SkinnedMesh(d.g, beastMat(d.pat, d.fur === undefined ? 1 : d.fur)); this.mesh.bind(this.sk, IDM); this.mesh.castShadow = this.mesh.receiveShadow = true; this.m.add(this.mesh);
    for (const e of d.eye) { const q = new THREE.Mesh(eyeGB(), eyeMB(e[4])), i = d.ix.head, j = d.J[i]; q.position.set((e[0] - j[0]) / d.H, (e[1] - j[1]) / d.H, (e[2] - j[2]) / d.H); q.scale.setScalar(e[3] / d.H); this.b[i].add(q); }
    this.T = new Float32Array(d.bn.length * 3); this.py = d.JL[0].y; this.y0 = this.py; this.ph = R(0, TAU); this.t = R(0, 50); this.look = this.lk = 0; this.wag = .3; this.bk = 0; this.scene = scene; scene.add(this.root);
    const s = new THREE.Mesh(BLOB(), BLOBM()), L = d.g.boundingSphere.radius * d.H * sc; s.scale.set(L * .34, 1, L * .72); s.position.y = .025; this.root.add(s); this.blob = s;
  }
  pose(dt, s) { return this.d.bird ? this.bird(dt, s) : this.quad(dt, s); }
  quad(dt, s) {
    const T = this.T, I = this.d.ix, set = (k, x, y = 0, z = 0) => { const i = I[k] * 3; T[i] = x; T[i + 1] = y; T[i + 2] = z; }, md = s.mode || 'walk', sp = (s.speed || 0) / (this.d.H * this.sc); T.fill(0); this.t += dt; const t = this.t; let y = this.y0, k = 1 - Math.exp(-(sp > .3 ? 22 : 6) * dt); const br = Math.sin(t * 2.1) * .012; this.lk -= dt; if (this.lk < 0) { this.lk = R(1.5, 5); this.look = R(-.7, .7) * (Math.random() < .3 ? 0 : 1); } const lk = this.lkv = damp(this.lkv || 0, sp > 1.2 ? 0 : this.look, 3, dt), wg = Math.sin(t * (this.wag > .6 ? 15 : 2.3)) * this.wag; set('t1', 0, wg * .6); set('t2', 0, wg * .5); set('t3', 0, wg * .5); set('neck', br, lk * .5); set('head', -br, lk * .5); set('chest', br * .4);
    const F = this.d.st || 1; // kad ke hisaab se kadam
    if (md === 'walk' && sp > .06) {
      const gal = sp > 4.2, st = gal ? 3.4 : 1.15 + sp * .28; this.ph += dt * sp * TAU / st; const A = clamp(st * .235, .1, gal ? .72 : .5) * F, ps = gal ? [0, .16, .52, .64] : sp > 2 ? [0, .5, .5, 0] : [.25, .75, 0, .5], lft = clamp(.35 + sp * .22, 0, gal ? 1.25 : 1);
      ['a', 'b', 'c', 'd'].forEach((q, i) => { const p = this.ph + ps[i] * TAU, c = Math.cos(p), f = Math.max(0, -Math.sin(p)) * lft; if (i < 2) { set(q + '1', -A * c + f * .1); set(q + '2', -f * .75); set(q + '3', f * 1.35); } else { set(q + '1', -A * c * .9 - f * .35); set(q + '2', f * .95); set(q + '3', -f * .75); } });
      const bb = Math.sin(this.ph * 2) * .012 * Math.min(2, sp); y += bb; if (gal) { const g = Math.sin(this.ph); set('pel', g * .12); set('chest', -g * .2 + br); set('neck', g * .16 + .1); y += Math.sin(this.ph + 1) * .035; } else { T[I.neck * 3] += Math.sin(this.ph * 2) * .035 + (s.low || 0); T[I.pel * 3 + 2] = Math.sin(this.ph) * .02; }
    } else if (md === 'sit') { y = this.d.sy || .24; set('pel', -.78); set('chest', .06 + br); set('neck', .34, lk * .5); set('head', .36, lk * .5); for (const q of 'ab') { set(q + '1', .70); set(q + '2', .04); set(q + '3', 0); } for (const [q, z] of [['c', .16], ['d', -.16]]) { set(q + '1', -.95, 0, z); set(q + '2', 1.42); set(q + '3', -1.28); } set('t1', 1.0, wg * .7); set('t2', .1, wg * .4); }
    else if (md === 'lie' || md === 'sleep') { const z = md === 'sleep'; y = this.d.ly || .27; set('chest', br); for (const [q, w] of [['a', .1], ['b', -.1]]) { set(q + '1', .98, 0, w); set(q + '2', -2.3); set(q + '3', this.d.hoof ? 2.2 : -.1); } for (const [q, w] of [['c', .22], ['d', -.22]]) { set(q + '1', -1.56, 0, w); set(q + '2', 2.05); set(q + '3', -1.98); } set('neck', z ? (this.d.gz || 1) * .55 : 0, z ? .5 : lk * .5); set('head', z ? .1 : 0, z ? .25 : lk * .5); set('t1', .5, .3); }
    else if (md === 'eat') { const g = this.d.gz || 1; set('neck', g, lk * .15); set('head', -g * .38 + Math.sin(t * 5) * .04, lk * .1); set('jaw', .06 + Math.max(0, Math.sin(t * 6)) * .14); y -= .015; }
    if (s.mode2) s.mode2(set, t); if (this.d.trunk) { const w = Math.sin(t * .9) * .16; set('r1', w * .6 + (md === 'eat' ? .5 : 0), Math.sin(t * .6) * .1); set('r2', w + .1); set('r3', w + (md === 'eat' ? -1.1 : .35)); }
    if (this.bk > 0) { this.bk -= dt; const e = Math.max(0, Math.sin(clamp(this.bk / .22, 0, 1) * PI)); T[I.jaw * 3] = Math.max(T[I.jaw * 3], e * .62); T[I.head * 3] -= e * .22; T[I.neck * 3] -= e * .12; if (this.bk <= 0 && this.bn > 0) { this.bn--; this.bk = -.0001; this.bg = R(.12, .3); } } else if (this.bg > 0) { this.bg -= dt; if (this.bg <= 0) this.bk = .22; } if (s.pant) T[I.jaw * 3] = Math.max(T[I.jaw * 3], .22 + Math.sin(t * 16) * .05);
    this.apply(k, y, dt);
  }
  apply(k, y, dt) { const T = this.T, b = this.b; for (let i = 0; i < b.length; i++) { const r = b[i].rotation; r.x += (T[i * 3] - r.x) * k; r.y += (T[i * 3 + 1] - r.y) * k; r.z += (T[i * 3 + 2] - r.z) * k; } this.py += (y - this.py) * Math.min(1, k * .8); b[0].position.y = this.py; }
  // chidiya: do pair, pankh, lambi gardan
  bird(dt, s) {
    const T = this.T, I = this.d.ix, set = (k, x, y = 0, z = 0) => { const i = I[k] * 3; T[i] = x; T[i + 1] = y; T[i + 2] = z; }, md = s.mode || 'walk', sp = (s.speed || 0) / (this.d.H * this.sc); T.fill(0); this.t += dt; const t = this.t; let y = this.y0; this.lk -= dt; if (this.lk < 0) { this.lk = R(.6, 2.6); this.look = R(-1, 1); } const lk = this.lkv = damp(this.lkv || 0, this.look, 9, dt); set('head', 0, lk * .7); set('neck', Math.sin(t * 1.4) * .02, lk * .25);
    if (md === 'walk' && sp > .05) { const st = this.d.stp || .9; this.ph += dt * sp * TAU / st; for (const [q, o] of [['c', 0], ['d', PI]]) { const p = this.ph + o, c = Math.cos(p), f = Math.max(0, -Math.sin(p)); set(q + '1', -.42 * c - f * .5); set(q + '2', f * 1.1); set(q + '3', -f * .3 + .3 * c * (c < 0 ? 1 : 0)); } const w = Math.sin(this.ph * 2) * .1; T[I.neck * 3] += w; T[I.head * 3] -= w; y += Math.abs(Math.sin(this.ph)) * .012; }
    else if (md === 'eat') { set('pel', this.d.dip || .35); const g = this.d.gn || 1.5; set('neck', g + Math.max(0, Math.sin(t * 4)) * .15); set('n2', .35); set('head', .2); for (const q of 'cd') set(q + '1', -(this.d.dip || .35)); }
    else if (md === 'lie') { y = this.d.ly || .3; for (const q of 'cd') { set(q + '1', -1.2); set(q + '2', 2.4); set(q + '3', -1.2); } }
    if (s.flap) for (const [q, w] of [['a', 1], ['b', -1]]) { const f = Math.sin(t * s.flap); set(q + '1', 0, 0, w * (.9 + f * .8)); set(q + '2', 0, 0, w * f * .3); } if (this.bk > 0) { this.bk -= dt; T[I.jaw * 3] = .4; }
    this.apply(1 - Math.exp(-14 * dt), y, dt);
  }
  bark(n = 2) { this.bn = n - 1; this.bk = .22; }
  remove() { this.scene.remove(this.root); this.sk.dispose(); }
}
