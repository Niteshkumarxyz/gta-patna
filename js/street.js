'use strict';
// ================= Sadak ki zindagi: aapsi ladai, thele wale, auto wale, bheed, station ki awaaz =================
for (const k of ['hello']) BARK[k].push(...TALK[k]); for (const k of ['crowd', 'fight', 'pain', 'shop', 'auto', 'dog', 'copfoot']) BARK[k] = TALK[k];
// Is kirdaar ke liye record ki hui awaaz dhoondo
Voice.vid = function (key, f, dv) { const L = VO[key] && !VMAP[key] ? [key] : voicesOf(key, f); for (const v of L) { const i = this.id(v, dv); if (VIX[i] !== undefined) return i; } };
Voice.pre = function (L) { if (Snd.c) for (const [w, , dv] of L) { const i = this.vid(w, !!(LOOK[w] && LOOK[w].f), dv); if (i) this.buf(i).catch(() => { }); } };
// Dialogue ke saath saath chalne wali aas paas ki boli (door se dheemi)
Voice.amb = function (key, f, dv, x, z, o = {}) {
  if (!this.on || !Snd.c || Snd.c.state === 'suspended' || (this.an || 0) > 3) return 0; const i = this.vid(key, f, dv), g0 = Snd.near(x, z, o.ref || 9) * (o.vol || .9); if (!i || g0 < .05) return 0; this.an = (this.an || 0) + 1; let off = 0; const end = () => { if (!off) { off = 1; this.an--; } }; setTimeout(end, 9000);
  this.buf(i).then(b => { if (!b) return end(); const c = Snd.c, s = c.createBufferSource(), g = c.createGain(), l = c.createBiquadFilter(); s.buffer = b.a; s.playbackRate.value = o.rate || R(.97, 1.04); l.type = 'lowpass'; l.frequency.value = o.pa ? 3600 : lerp(1500, 9000, clamp(g0 * 1.6, 0, 1)); g.gain.value = Math.min(1, g0) * (this.cur ? .55 : 1); s.connect(l); l.connect(g); g.connect(Snd.vo); if (o.pa) { const h = c.createBiquadFilter(), d = c.createDelay(.6), q = c.createGain(); h.type = 'highpass'; h.frequency.value = 420; d.delayTime.value = .19; q.gain.value = .34; l.disconnect(); l.connect(h); h.connect(g); h.connect(d); d.connect(q); q.connect(d); q.connect(g); } s.onended = end; s.start(); }).catch(end); return 1;
};
Voice.ann = function (n, T) { if (this.annT > G.time) return; this.annT = G.time + 24; const l = pick(ANN[T && T.metro ? 'metro' : 'train']); if (this.amb('ann', 1, l[1], P.x, P.z, { vol: .8, pa: 1, rate: 1 })) UI.say2('Station announcement', l[0], 5); };
Voice.lect = function (h, r) { if (this.lcT > G.time || this.cur) return; this.lcT = G.time + R(9, 17); const f = !!(LOOK[h.key] && LOOK[h.key].f), l = LECT[(r.li = (r.li === undefined ? r.n + r.f * 3 : r.li + 1)) % LECT.length], i = this.id(f ? 'cf2' : 'cm3', l[1]); if (VIX[i] === undefined) return; const c = this.cur = { key: h.key, t: 0, d: 9, end: false, seed: 1 }; this.play(c, i, { vol: .8 }, () => { c.end = true; }); UI.say2('Teacher', l[0], 4); };

const Street = {
  t: 22, F: null, vt: 4, mt: 0,
  // player khud bole
  me(set, p = 1, gap = 9) { if (G.state !== 'play' || G.freeze || Voice.cur || G.time < this.mt || Math.random() > p || Mis.talk) return; const L = MYSAY[set], l = pick(L), hi = P.who === 'byte' ? l[1].replace('खड़ा हूँ', 'खड़ी हूँ') : l[1]; if (!Voice.vid(P.who, P.who === 'byte', hi)) return; this.mt = G.time + gap; Voice.say(P.who, l[0], hi, { vol: .9 }); UI.say2(NAME[P.who], l[0], 2.2); },
  shout(p, set, vol) { const l = pick(BARK[set]), f = !!(LOOK[p.h.key] && LOOK[p.h.key].f), d = hyp(p.x, p.z, P.x, P.z); if (Voice.amb(p.h.key, set === 'fight' || set === 'pain' ? 0 : f, l[1], p.x, p.z, { vol: vol || 1.15, ref: 12 }) && d < 20) UI.say2(set === 'crowd' ? 'Passer-by' : set === 'shop' ? 'Street seller' : set === 'auto' ? 'Auto driver' : 'Man on the street', l[0], 2.2); p.sayT = G.time + 1.4; },
  ok(p) { return p.role === 'civ' && p.state === 'walk' && !p.o.stay && !p.o.lp && !p.brawl && !p.gone && !p.dead; },
  begin() {
    const L = G.peds.filter(p => this.ok(p) && !(LOOK[p.h.key] || {}).f && Math.abs(p.y - P.y) < 3).map(p => [hyp(p.x, p.z, P.x, P.z), p]).filter(e => e[0] > 9 && e[0] < 46); let best = null; for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const d = hyp(L[i][1].x, L[i][1].z, L[j][1].x, L[j][1].z); if (d < 24 && (!best || d < best[0])) best = [d, L[i][1], L[j][1]]; }
    if (!best) return 0; const [, a, b] = best, k = Math.random() < .28; this.F = { a, b, t: 0, k, hits: 0, max: 7 + Math.random() * 8 | 0, sh: 0, cr: 3, x: 0, z: 0, W: [] }; a.brawl = { foe: b }; b.brawl = { foe: a }; if (k) { a.h.lathi.visible = true; if (Math.random() < .6) b.h.lathi.visible = true; } for (const p of [a, b]) { p.hp = Math.max(p.hp, 60); p.cd = R(.3, 1); } this.shout(a, 'fight'); return 1;
  },
  end(run) { const F = this.F; if (!F) return; this.F = null; this.t = R(55, 120); for (const p of [F.a, F.b, ...F.W]) { if (p.brawl) p.brawl = null; p.watch = 0; if (p.role === 'civ') p.h.lathi.visible = false; if (run && p.state === 'walk') { p.state = 'flee'; p.fx = F.x; p.fz = F.z; p.ft = R(4, 8); } } },
  brawler(p, dt) { // Ped.update yahin aata hai
    const B = p.brawl, F = this.F, e = B.foe; if (B.me) { if ((B.t -= dt) < 0 || P.veh || P.down > 0) { p.brawl = null; p.h.lathi.visible = false; return; } const d = hyp(p.x, p.z, P.x, P.z); p.fight(dt, d, 4.6, 0, 5, 0); return; }
    if (!F || !e || e.gone || e.dead) { p.brawl = null; p.h.lathi.visible = false; return; } const d = hyp(p.x, p.z, e.x, e.z);
    if (d > (F.k ? 1.5 : 1.15)) { p.go(e.x, e.z, d > 4 ? 3.6 : 1.9, dt); p.move(dt); p.unstick(dt); p.sync(dt, Math.hypot(p.vx, p.vz)); return; }
    p.turn(Math.atan2(e.x - p.x, e.z - p.z), dt, 9); p.vx *= .75; p.vz *= .75; if (d < .75) { p.vx -= Math.sin(p.yaw) * dt * 9; p.vz -= Math.cos(p.yaw) * dt * 9; } p.move(dt); p.sync(dt, 0, F.t < 3.4 && F.hits === 0 ? 'talk' : 'walk', F.t < 3.4 && F.hits === 0 ? undefined : { guard: 1 }); if (F.t < 3.4 && F.hits === 0) return;
    if ((p.cd -= dt) < 0) { p.cd = R(.55, 1.5); p.h.punch(); if (Math.random() < .78) { F.hits++; Snd.punch(e.x, e.z, F.k && p.h.lathi.visible ? 'lathi' : Math.random() < .3 ? 'slap' : 0); const a = p.yaw; e.vx += Math.sin(a) * 1.7; e.vz += Math.cos(a) * 1.7; e.hitT = .3; if (Math.random() < .3) this.shout(e, 'pain'); if (F.hits > F.max) { e.state = 'down'; e.dt = 0; e.vx = Math.sin(a) * 3.4; e.vz = Math.cos(a) * 3.4; Snd.thud(e.x, e.z); this.shout(p, 'fight'); F.done = 1.6; } } }
  },
  mine(dt) { // player ke saath jo hua us par ek line
    const o = this.o || (this.o = { s: G.stars, hp: P.hp, m: G.money, w: 0, ko: 0, st: 0 }), sw = !P.veh && P.y < WATER - .25 && P.z < INZ && inWater(P.x, P.z); if (G.stars && !o.s) this.wn = 3; if (!G.stars && o.s) this.fr = 1.2; if (this.wn > 0 && (this.wn -= dt) <= 0 && G.stars) this.me('wanted', .7); if (this.fr > 0 && (this.fr -= dt) <= 0 && !G.stars) this.me('free', .8);
    if (o.hp - P.hp > 11) this.me('hurt', .4, 22); if (sw && !o.w) this.me('swim', 1, 30); if (G.money - o.m > 140 && !Mis.cur) this.me('cash', .5, 25); if (G.koT && G.koT !== o.ko) { o.ko = G.koT; this.me('win', .45, 14); } if (P.stole && P.stole !== o.st) { o.st = P.stole; this.sl = 2.4; } if (this.sl > 0 && (this.sl -= dt) <= 0) this.me('steal', .7); o.s = G.stars; o.hp = P.hp; o.m = G.money; o.w = sw;
  },
  update(dt) {
    if (G.state !== 'play' || G.freeze) return; this.mine(dt); const F = this.F, ind = G.indoor || G.inJail || P.y > 40;
    if (F) {
      F.t += dt; F.x = (F.a.x + F.b.x) / 2; F.z = (F.a.z + F.b.z) / 2; const d = hyp(F.x, F.z, P.x, P.z); if (d > 95 || F.t > 48 || F.a.gone || F.b.gone || ind) return this.end(0); if (F.done && (F.done -= dt) < 0) return this.end(1); if (!F.a.brawl || !F.b.brawl || F.a.brawl.me || F.b.brawl.me) return this.end(0);
      if ((F.sh -= dt) < 0) { F.sh = R(1.6, 3.4); this.shout(pick([F.a, F.b]), 'fight'); } if ((F.cr -= dt) < 0) { F.cr = R(1.6, 3.2); if (F.W.length < 5) { const w = G.peds.filter(p => this.ok(p) && !p.watch && hyp(p.x, p.z, F.x, F.z) < 17)[0]; if (w) { w.watch = 1; F.W.push(w); } } const w = pick(F.W.length ? F.W : [0]); if (w && Math.random() < .75) this.shout(w, 'crowd'); }
      for (const w of F.W) if (w.state === 'walk') { const e = hyp(w.x, w.z, F.x, F.z); w.idle = .5; w.chat = 1; if (e > 4.4) { w.go(F.x, F.z, 2, dt); w.move(dt); w.chat = 0; } else w.turn(Math.atan2(F.x - w.x, F.z - w.z), dt, 5); }
      const c = G.peds.find(p => p.role === 'cop' && !p.dead && hyp(p.x, p.z, F.x, F.z) < 16); if (c && F.t > 6) { this.shout(F.W[0] || F.a, 'crowd'); return this.end(1); }
    } else if (!ind && (this.t -= dt) < 0) { this.t = 6; if (G.stars < 3 && !(P.veh && P.veh.speed > 14)) { if (this.begin()) this.t = R(55, 120); } }
    // Thele wale, auto wale
    if ((this.vt -= dt) < 0) { this.vt = R(3.5, 8); if (ind) return; const q = Math.random(); if (q < .62) { const s = W.stalls.filter(s => hyp(s.x, s.z, P.x, P.z) < 30); if (s.length && G.night < .9) { const o = pick(s), l = pick(BARK.shop); if (Voice.amb('p' + (o.x * 7 & 7), 0, l[1], o.x, o.z, { vol: .8 }) && hyp(o.x, o.z, P.x, P.z) < 14) UI.say2('Street seller', l[0], 2.2); return; } } const a = G.vehicles.filter(v => v.type === 'auto' && v.ai && v.ai.mode === 'traffic' && v.speed < 7 && hyp(v.x, v.z, P.x, P.z) < 24); if (a.length) { const v = pick(a), l = v.speed < 1 && v.ai.wait > 3 ? BARK.auto[3] : BARK.auto[Math.random() * 3 | 0]; if (Voice.amb('p' + (v.x & 7), 0, l[1], v.x, v.z, { vol: .85 }) && !P.veh) UI.say2('Auto driver', l[0], 2.2); } }
  },
};
