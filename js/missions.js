'use strict';
// Kahani: teen khiladi, 10 bade missions, 11 chhote kaam. Har mission ek generator hai jo har frame aage badhta hai.
// Boli ki har line: [kaun, Roman mein likhai, Devanagari mein bolne ke liye]
const CAST = [
  ['Playable', [
    ['rocky', 'Raghav "Rocky" Verma', 'Street racer', 'The boy from Digha, king of Ganga Path. Press T to slow down time.'],
    ['diara', 'Shankar "Diara" Yadav', 'River smuggler', 'Raised on Raghopur Diara. Press T for rage: less damage taken, double damage dealt.'],
    ['byte', 'Ananya "Byte" Sinha', 'Hacker', 'Former C-DAC engineer. Press T to shut down the police cameras.'],
  ]],
  ['Enemies', [
    ['munna', 'Munna "Seth" Tiwari', 'Sand mafia', 'Built a palace selling sand from the Sone river. Raghopur Diara is his fortress.'],
    ['surya', 'MLA Suryakant Singh', 'Politician', 'White smile, black accounts. The man who really owns Munna Seth.'],
    ['vortex', 'Vikramaditya "Vortex" Jha', 'Tender king', 'Every contract in the city passes through his pocket.'],
  ]],
  ['Friends and shops', [
    ['chacha', 'Chacha Ramdulare', 'Tea stall', 'Tea, litti and game saves on Ganga Path.'],
    ['pintu', 'Pintu "Mechanic" Sharma', 'Speed Garage', 'Paint, repairs, engine tuning and fake number plates.'],
    ['kallu', 'Kallu "Mela" Paswan', 'Weapons', 'Bullets, shotguns and carbines at Sonepur fair.'],
    ['sanjay', 'Dr. Sanjay Mishra', 'Doctor', 'Treatment with no questions asked, and medical kits.'],
    ['meenakshi', 'Adv. Meenakshi Verma', 'Lawyer', 'Advance bail, and a way out of Beur.'],
    ['bhola', 'Bhola "Kela" Rai', 'Hajipur safehouse', 'A place to hide and sleep in the banana farm.'],
    ['ram', 'Ram', 'The brain', 'Knows the police station, settles the market council.'],
    ['lakhan', 'Lakhan', 'King of the alleys', 'Knows every alley. New looks and new plates.'],
  ]],
  ['Guest stars', [
    ['lusia', 'Lusia Caminos', 'Heist planner', 'Safe-cracking jobs.'], ['jasan', 'Jasan Duval', 'Ex-army driver', 'Deliveries against the clock.'],
    ['raul', 'Raul Bautisto', 'Bank specialist', 'The Patliputra Bank plan.'], ['ika', 'Boobie Ika', 'Club owner', 'Getting the VIP home safe.'],
    ['priast', "Dre'Quan Priast", 'Diara FM', 'Antennas on the rooftops.'], ['cal', 'Cal Hamptan', 'Wireless hacker', 'Every police car on your map.'],
    ['brian', 'Brian Hedar', 'Boat smuggler', 'Boat races from Konhara Ghat.'], ['baeluxa', 'Bae-Luxa', 'PatnaGram star', 'Viral stunt.'], ['roxi', 'Roxi', 'Rapper', 'Midnight races.'],
  ]],
  ['Police', [
    ['bhim', 'Daroga Bhim Rao', '1 star', 'His bribe has a fixed rate.'], ['rekha', 'Inspector Rekha Sharma', '2 star, Ganga Path', 'The racers\' worst enemy in Digha.'],
    ['dsp', 'DSP Vikramjeet', '2 star', 'Comes with a Scorpio convoy.'], ['ssp', 'SSP Arvind Kumar', '3 star', 'Locks down the whole city.'],
    ['spr', 'SP Rajeshwar Singh', 'Vaishali', 'Across Gandhi Setu.'], ['spv', 'SP Vijay Shankar', 'Saran', 'Across JP Setu.'],
    ['dig', 'DIG Nalin Verma', '3 to 4 star', 'Special team.'], ['ig', 'IG R. K. Choudhary', '4 star', 'Runs the entire range.'],
    ['adg', 'ADG Satyendra Pratap', '4 star', 'STF and helicopters.'], ['dgp', 'DGP Devendra Narayan', '5 star', 'Gives the order to shoot.'],
  ]],
];
const NAME = { goon2: 'Dealer' }, ROLE = {}; for (const [, L] of CAST) for (const [k, n, r] of L) { NAME[k] = n; ROLE[k] = r; } NAME.rocky = 'Rocky'; NAME.diara = 'Shankar'; NAME.byte = 'Ananya';

const M = { things: [], guard: [] };
function* wait(t) { while (t > 0) { t -= G.dt; yield; } }
function* say(...L) {
  Voice.pre(L);
  if (G.cutOn) for (const [w] of L) { Kits.want(w); UI.pic(w); }
  for (const [w, t, dv] of L) { if (G.cutOn && FACES_L[w] && !FACES_C[w]) { if (!Kits.P[w]) Kits.q = [w, ...Kits.q.filter(k => k !== w)]; let q = 2.2; while (!FACES_C[w] && q > 0) { q -= G.dt; yield; } } UI.sub(w, t); if (G.cutOn) G.cut = w; const c = Voice.say(w, t, dv), m = 1 + t.length * .042; let T = 0; if (w === Buddy.who) Buddy.talk = 9; In.hit.KeyE = 0; for (; ;) { T += G.dt; if (tap('KeyE') || G.skip) { Voice.stop(); break; } if (T > m && Voice.cur !== c) break; yield; } if (w === Buddy.who) Buddy.talk = 0; if (G.cutOn) yield* wait(.12); } UI.sub(null);
}
function* scene2(...L) { G.freeze = 1; G.cutOn = 1; P.vx = P.vz = 0; yield* say(...L); G.freeze = 0; G.cutOn = 0; G.cut = null; }
function* par(a, b) { for (; ;) { const r = a.next(); if (r.done) return r.value; b.next(); yield; } }
function* goTo(x, z, r, text, o = {}) { UI.obj(text); for (; ;) { const near = hyp(P.x, P.z, x, z) < r && (!o.y || Math.abs(P.y - o.y) < 2.5); if (o.veh && !(P.veh && (o.veh === true || P.veh === o.veh))) { UI.obj(o.veh === true ? 'Get a vehicle' : 'Get back in the ' + (o.veh.s.boat ? 'boat' : 'vehicle')); G.marker = o.veh === true ? { x, z, r, y: o.y || 0 } : { x: o.veh.x, z: o.veh.z, r: 3, y: 0, v: 1 }; } else { UI.obj(text); G.marker = { x, z, r, y: o.y || 0 }; if (near && (!o.foot || !P.veh) && (!o.slow || !P.veh || P.veh.speed < 4)) break; if (near && o.foot && P.veh) UI.obj('Get out of the vehicle'); else if (near && o.slow && P.veh) UI.obj('Stop here'); } if (o.tick) o.tick(); yield; } G.marker = null; Snd.ok(); }
function* loseCops(text = 'Lose the police') { UI.obj(text); while (G.stars > 0) yield; }
const spot = (x, z) => { for (let r = 0; r < 9; r += .8) for (let i = 0; i < (r ? 12 : 1); i++) { const a = i / 12 * TAU, X = x + Math.sin(a) * r, Z = z + Math.cos(a) * r; if (!solidAt(X, Z, 1) && !solidAt(X + .4, Z, 1) && !solidAt(X - .4, Z, 1)) return [X, Z]; } return [x, z]; };
const npc = (k, x, z, yaw, o = {}) => { const p = new Ped(k, x, z, { yaw, stay: 1, safe: 1, keep: 1, vip: 1, ...o }); M.things.push(p); return p; };
const car = (t, x, z, yaw, col) => { for (const v of [...G.vehicles]) if (v !== P.veh && !M.things.includes(v) && hyp(v.x, v.z, x, z) < v.s.L / 2 + 3.5) { if (v.slot) v.slot.v = null; v.remove(); } const v = new Vehicle(t, x, z, yaw, col); v.keep = 1; M.things.push(v); return v; };
const goon = (x, z, gun, i, o = {}) => { [x, z] = spot(x, z); const p = new Ped(o.key || (i % 2 ? 'goon2' : 'goon1'), x, z, { role: 'goon', gun, keep: 1, state: 'walk', hp: gun ? 62 : 75, ...o }); M.things.push(p); return p; };
const guard = (x, z, o = {}) => { [x, z] = spot(x, z); const p = new Ped(Math.random() < .3 ? 'cop2' : 'cop', x, z, { role: 'cop', keep: 1, ...o }); M.things.push(p); return p; };
function* getIn(v, text) { UI.obj(text); while (P.veh !== v) { G.marker = { x: v.x, z: v.z, r: 3, y: 0, v: 1 }; yield; } G.marker = null; }
function* pickUp(p, text) { UI.obj(text); for (; ;) { G.marker = { x: p.x, z: p.z, r: 5, y: 0, v: 1 }; if (P.veh && !P.veh.s.boat && hyp(P.x, P.z, p.x, p.z) < 7 && P.veh.speed < 2.5) break; UI.obj(P.veh ? text : 'Bring a vehicle, then ' + text.toLowerCase()); yield; } p.gone = 1; G.marker = null; Snd.door(); }
function* grab(x, z, text) { const b = drop('bag', x, z, 0); b.keep = 1; M.bags = M.bags || []; M.bags.push(b); while (!b.got) { UI.obj(text); G.marker = { x: b.x, z: b.z, r: 1.6, y: 0 }; yield; } G.marker = null; }
function* clear(L, text) { G.goonAlert = 1; for (; ;) { const a = L.filter(p => !p.dead && !p.gone); if (!a.length) break; UI.obj(text + ': ' + a.length + ' left'); a.sort((p, q) => hyp(p.x, p.z, P.x, P.z) - hyp(q.x, q.z, P.x, P.z)); G.marker = { x: a[0].x, z: a[0].z, r: 1.5, y: 0, v: 1 }; yield; } G.marker = null; G.goonAlert = 0; }
function* plant(t = 'Installing antenna', s = 2.2) { UI.obj(t + '...'); let q = 0; G.freeze = 1; while (q < s) { q += G.dt; UI.bar(t, q / s); yield; } G.freeze = 0; UI.bar(null); Snd.tick(); }
function* hack(n, text) { // sui jab hare hisse mein ho tab E
  G.freeze = 1; UI.obj(text); let ok = 0, a = 0, d = 1, z = R(.2, .7); In.hit.KeyE = 0; while (ok < n) { const w = .2 - ok * .022; a += d * G.dt * (.62 + ok * .13); if (a > 1) { a = 1; d = -1; } if (a < 0) { a = 0; d = 1; } UI.hack(a, z, w, ok, n); if (G.skip) { ok = n; break; } if (tap('KeyE') || tap('Space') || In.click) { In.click = 0; if (a >= z && a <= z + w) { ok++; Snd.beep(1); z = R(.08, .88 - w); } else { Snd.empty(); ok = Math.max(0, ok - 1); } } yield; } UI.hack(null); G.freeze = 0; Snd.arp([660, 880, 1320], .07, 'square', .08);
}
function* fadeTo(f, t = 1) { UI.fade(1); G.freeze = 1; yield* wait(t); f(); yield; yield* wait(.35); UI.fade(0); G.freeze = 0; }
const put = (x, z, y, yaw) => { if (P.veh) leaveVeh(true); P.x = x; P.z = z; P.y = groundH(x, z, y); P.yaw = yaw; P.vx = P.vz = P.vy = 0; CAM.yaw = yaw; CAM.pitch = .08; if (Buddy.active) { Buddy.inV = false; loose(Buddy.h); const [bx, bz] = spot(x - Math.sin(yaw + .8) * 1.6, z - Math.cos(yaw + .8) * 1.6); Buddy.x = bx; Buddy.z = bz; Buddy.y = groundH(bx, bz, y); } };
const nodePath = (NP, o = 0, skip = 1) => { const pts = []; for (let k = 1; k < NP.length; k++) { const a = nodes[NP[k - 1]], b = nodes[NP[k]], L = hyp(a.x, a.z, b.x, b.z), n = Math.round(L / 9), dx = (b.x - a.x) / L, dz = (b.z - a.z) / L; for (let q = k === 1 ? skip : 1; q < n; q++) pts.push({ x: a.x + dx * L * q / n + dz * o, z: a.z + dz * L * q / n - dx * o, cp: k }); } return pts; };
// Race: teen dushman, asli jagah, rubber band
function* race(NP, x0, z0, yaw, hard) {
  const S = Math.sin(yaw), C = Math.cos(yaw), at = (f, l) => [x0 + S * f + C * l, z0 + C * f - S * l], mine = P.veh && !P.veh.s.box && !P.veh.s.boat && P.veh.type !== 'auto' ? P.veh : car('sport', ...at(0, 1.9), yaw, VMAT.yellow); if (mine === P.veh) { [mine.x, mine.z] = at(0, 1.9); mine.yaw = yaw; mine.vx = mine.vz = 0; mine.placed = 0; mine.keep = 1; M.things.push(mine); } G.noCrime = 1;
  const riv = [['sport', VMAT.red, 7, 1.9], ['sport', VMAT.black, 0, -1.9], ['sedan', VMAT.paint[4], 7, -1.9]].map(([t, c, f, l], i) => { const r = car(t, ...at(f, l), yaw, c); r.driver = 'npc'; r.rp = nodePath(NP, (i - 1) * 2.4, Math.ceil((hyp(x0, z0, nodes[NP[0]].x, nodes[NP[0]].z) + 14) / 9)); return r; });
  yield* getIn(mine, 'Get in the race car'); G.freeze = 1; for (const n of ['3', '2', '1']) { UI.count(n); Snd.beep(0); yield* wait(.9); } G.freeze = 0; UI.count('GO!'); Snd.beep(1); let fin = 0; riv.forEach((r, i) => { r.ai = { mode: 'racer', pts: r.rp, i: 0, cruise: 26 + i * 1.6, done: () => { if (!r.fin) { r.fin = ++fin; r.ai = null; r.thr = 0; r.hb = true; } } }; }); let cp = 1; const prog = (x, z, k) => k * 1000 - hyp(x, z, nodes[NP[k]].x, nodes[NP[k]].z);
  while (cp < NP.length) { const n = nodes[NP[cp]]; G.marker = { x: n.x, z: n.z, r: 12, y: 0 }; if (hyp(P.x, P.z, n.x, n.z) < 16) { cp++; Snd.tick(); continue; } const me = prog(P.x, P.z, cp); let pos = 1 + fin; for (const r of riv) if (!r.fin && r.ai) { const q = r.ai.pts[Math.min(r.ai.i, r.ai.pts.length - 1)], pr = prog(r.x, r.z, q.cp); if (pr > me) pos++; r.ai.cruise = clamp((hard ? 30 : 27) - (pr - me) * .016, hard ? 19 : 16, hard ? 41 : 36); if (r.dead) r.fin = 9; } UI.obj(P.veh ? 'Race: position ' + Math.min(pos, 4) + ' / 4, checkpoint ' + cp + ' / ' + (NP.length - 1) : 'Get back in the car!'); if (fin >= 1) M.bad = 'You lost the race'; yield; } G.noCrime = 0; G.marker = null; UI.big('FIRST PLACE', 'Ganga Path is yours', 'good', 2.6);
}
const ids = s => { const L = s.split(' '), r = []; for (let i = 1; i < L.length; i++) { const q = SEGN[L[i - 1] + ' ' + L[i]] || route(NI[L[i - 1]], NI[L[i]]); r.push(...(i > 1 ? q.slice(1) : q)); } return r; }, GP = () => ids('g2 g5 g8 g11 g13');
// Purane naksha ki jagah ko asli Patna mein rakhna (jagah + disha)
const npcZ = (k, x, z, yaw, o) => { const m = MZ(x, z); return npc(k, m[0], m[1], yaw - m[2], o); }, dirOf = (p, q) => Math.atan2(q.x - p.x, q.z - p.z), offL = (f, q, a, b) => { const [x, z] = toL(f, q.x, q.z); return toW(f, x + a, z + b); }, DG = (x, z) => toW(TF.diara, x, z);
const ammo = n => { if (P.ammo < n) { P.ammo = n; UI.toast('Ammo received', In.touch ? 'Tap the Weapon button to draw your pistol' : 'Press 2 to draw your pistol'); } };

const MISSIONS = []; // bade missions story1.js aur story2.js mein

// ---------- Chhote kaam: baar baar khel sakte ho ----------
const JOBS = {
  panchayat: { title: 'Market Council', pay: 1200, *run() { yield* say(['ram', 'Five boys are taking protection money in the market alley. Explain it to them, with your hands.', 'सब्ज़ी मंडी की गली में पाँच लड़के हफ़्ता माँग रहे हैं। समझा दो, हाथ से।']); const q = SP.sabzi; yield* goTo(q.x, q.z, 5, 'Go to the market alley square', { foot: 1 }); G.noCrime = 1; yield* clear([0, 1, 2, 3, 4].map(i => goon(q.x + Math.sin(i * 1.3) * 3, q.z + Math.cos(i * 1.3) * 3, 0, i)), 'Settle it with fists'); G.noCrime = 0; yield* say(['ram', 'The council has decided. No police station, no court.', 'पंचायत का फ़ैसला हो गया। बिना थाना, बिना कोर्ट।']); } },
  galidaud: { title: 'Alley Run', pay: 1500, *run() { const o = MV(240, 117), gd = a => hyp(...toW(a.f, (a.x0 + a.x1) / 2, (a.z0 + a.z1) / 2), ...o), g = W.galis.slice().sort((a, b) => gd(a) - gd(b))[0], N = galiNet(g).N, id = [8, 24, 33, 19, 38, 12, 40]; yield* goTo(N[8][0], N[8][1], 3, 'Go to the start line in the alley', { foot: 1 }); yield* say(['lakhan', 'Seven turns, one minute. Let\'s see how fast your legs are!', 'सात मोड़, एक मिनट। देखते हैं तुम्हारे पैर कितने तेज़ हैं!']); M.timer = 75; M.timerMsg = 'Lakhan won'; let n = 0; for (const i of id) yield* goTo(N[i][0], N[i][1], 2.4, 'Turn ' + ++n + ' / 7', { foot: 1 }); M.timer = 0; } },
  delivery: { title: 'Jasan\'s Delivery', pay: 2500, *run() { yield* goTo(...MV(-392, 243), 7, 'Bring a vehicle to Jasan', { veh: true, slow: 1 }); const L = [[-60, 243], [180, 121], [300, -127], [-180, -127], [-392, 4]].map(p => MV(...p)), far = (a, b) => hyp(...a, ...b) / 10 + 9; M.timer = 30 + far([P.x, P.z], L[0]); M.timerMsg = 'The delivery was late'; let n = 0; for (const [x, z] of L) { yield* goTo(x, z, 8, 'Delivery ' + ++n + ' / 5', { veh: true }); const s = L[n] ? Math.round(far([x, z], L[n])) : 0; M.timer += s; if (s) UI.toast('+' + s + ' seconds'); } M.timer = 0; } },
  aaykar: { title: 'The Maurya Lok Safe', pay: 7000, *run() { yield* say(['lusia', 'There\'s a safe in Maurya Lok. You open the lock, the rest of the plan is mine.', 'मौर्या लोक में एक तिजोरी है। ताला तुम खोलो, बाकी प्लान मेरा।']); yield* goTo(SP.maurya.dx, SP.maurya.dz, 5, 'Go to the Maurya Lok gate', { foot: 1 }); yield* hack(4, 'Crack the safe'); yield* grab(...spot(SP.maurya.dx + 3, SP.maurya.dz), 'Take the bag'); setStars(3); yield* loseCops(); yield* goTo(...MV(-240, 338), 7, 'Give the bag to Lusia', { slow: 1 }); } },
  bank: { title: 'Patliputra Bank Heist', pay: 18000, *run() { ammo(90); const bk = MZ(0, 1.4), [bx, bz] = bk; yield* goTo(...MV(0, -5), 9, 'Go to Patliputra Bank', { slow: 1 }); yield* goTo(bx, bz, 3.2, 'Go to the bank door', { foot: 1 }); npcZ('raul', 3.4, 2.2, PI); setStars(1); G.shotAtCop = G.time; let t = 35, w = 0; yield* par((function* () { while (t > 0) { const d = hyp(P.x, P.z, bx, bz); if (d < 26) t -= G.dt; UI.obj(d < 26 ? 'Defend the bank until the vault opens' : 'Get back to the bank!'); UI.bar('Vault', 1 - t / 35); G.marker = { x: bx, z: bz, r: 3, y: 0 }; if (w === 0 && t < 30) { w = 1; setStars(3); Snd.alert(); spawnCopCar(); } if (w === 1 && t < 16) { w = 2; spawnCopCar(); } if (G.stars < 3 && w) setStars(3); yield; } })(), say(['raul', 'Everybody on the floor! No heroes today. The vault takes thirty five seconds.', 'सब फ़र्श पर! कोई हीरो नहीं बनेगा। वॉल्ट में पैंतीस सेकंड लगेंगे।'])); UI.bar(null); yield* grab(bx, bz, 'Grab the money bag'); setStars(4); for (const p of M.things) if (p.h && p.h.key === 'raul') p.gone = 1; yield* loseCops('Escape with the bag'); } },
  vip: { title: 'The VIP Ride', pay: 3000, *run() { const p = npcZ('p5', 236, -139.4, 0); yield* pickUp(p, 'Pull up next to the VIP'); const v = P.veh; v.keep = 1; M.things.push(v); M.guard = [v]; const h0 = v.hp; let hot = 0; const sx = P.x, sz = P.z; yield* goTo(...MV(-360, -14), 9, 'Drive the VIP to Ika\'s club', { veh: v, slow: 1, tick: () => { UI.bar('VIP mood', clamp(1 - (h0 - v.hp) / 60, 0, 1)); if (h0 - v.hp > 60) M.bad = 'The VIP is angry'; if (!hot && hyp(P.x, P.z, sx, sz) > 140) { hot = 1; UI.toast('Someone is behind you!', 'Protect the car'); for (const s of [-1, 1]) chaser(s); } } }); UI.bar(null); } },
  antenna: { title: 'Diara FM Signal', pay: 2800, *run() { yield* say(['priast', 'Three roofs, three antennas, and all of Patna will hear my song!', 'तीन छत, तीन एंटीना, और पूरा पटना मेरा गाना सुनेगा!']); let n = 0; for (const k of ['sabzi', 'khaj', 'raja']) { const q = SP[k + 'R'] || { ...SP[k], y: 0 }; yield* goTo(q.x, q.z, 3.2, 'Install the rooftop antenna ' + ++n + ' / 3', { y: q.y, foot: 1 }); yield* plant(); } yield* say(['priast', 'Full signal! You two are going to be in my next song.', 'सिग्नल फुल! तुम लोग मेरे अगले गाने में आओगे।']); } },
  wireless: { title: 'Police Wireless', pay: 6000, *run() { yield* say(['cal', 'I need a police jeep. In one piece. With the radio.', 'मुझे पुलिस जीप चाहिए। पूरी। वायरलेस के साथ।']); const kt = MZ(-153, 9); let v = car('police', kt[0], kt[1], PI - kt[2]); while (!(P.veh && P.veh.type === 'police')) { UI.obj('Steal a police jeep from Kotwali'); G.marker = { x: v.x, z: v.z, r: 4, y: 0, v: 1 }; yield; } v = P.veh; v.keep = 1; M.things.push(v); M.guard = [v]; if (G.stars < 3) setStars(3); yield* goTo(...MV(-384, -616), 9, 'Cross JP Setu and give the jeep to Cal', { veh: v, slow: 1 }); if (G.stars) yield* loseCops(); if (P.veh === v) leaveVeh(true); v.keep = 0; v.junk = 1; G.tap = 300; UI.toast('Police radio hacked', 'Every police car on your map for 5 minutes'); } },
  naav: { title: 'Konhara Boat Race', pay: 3000, *run() { const g = SP.ghat[3], v = car('boat', g.bx, g.bz, g.yaw, VMAT.red); if (g.v) { g.v.gone || g.v.remove(); g.v = null; } g.t = G.time + 200; M.guard = [v]; yield* getIn(v, 'Get in the boat'); const L = [[770, -1110], [560, -1050], [300, -1030], [60, -1010], [-20, -760], [120, -560], [380, -560], [620, -760]]; M.timer = 60; M.timerMsg = 'Time\'s up'; let n = 0; for (const [x, z] of L) { yield* goTo(x, z, 11, 'Marker ' + ++n + ' / 8', { veh: v, y: WATER + .1 }); M.timer += 19; } M.timer = 0; } },
  stunt: { title: 'PatnaGram Viral Stunt', pay: 2200, *run() { yield* say(['baeluxa', 'Camera rolling! I want a hundred thousand views. Go fast, drift, fly!', 'कैमरा चालू! एक लाख व्यूज़ चाहिए। तेज़ भागो, ड्रिफ़्ट मारो, उड़ो!']); G.noCrime = 1; let s = 0; M.timer = 90; M.timerMsg = 'The video flopped'; while (s < 100000) { const v = P.veh; if (v) { if (v.speed > 22) s += v.speed * 55 * G.dt; if (v.skid) s += 3200 * G.dt; if (v.air) s += 9000 * G.dt; } UI.obj(v ? 'Views: ' + Math.round(s).toLocaleString('en-IN') + ' / 1,00,000' : 'Get a fast car'); UI.bar('Viral meter', s / 1e5); yield; } UI.bar(null); M.timer = 0; G.noCrime = 0; yield* say(['baeluxa', 'Trending number one! I am crying!', 'ट्रेंडिंग नंबर वन! मैं रो रही हूँ!']); } },
  race: { title: 'Roxi\'s Midnight Race', pay: 5000, *run() { if (G.hour > 5 && G.hour < 19) yield* fadeTo(() => { G.hour = 22.5; Gfx.envT = 0; }); { const s = MZ(-376, -240.2); yield* race(ids('g2 g5 g7 a7 a5 a3 a1 rS rE g2'), s[0], s[1], PI / 2 - s[2], 1); } yield* say(['roxi', 'All right, all right. The next song is in your name.', 'ठीक है, ठीक है। अगला गाना तुम्हारे नाम।']); } },
};
function chaser(s) { const a = P.yaw + PI, x = P.x + Math.sin(a) * 34 + Math.cos(a) * 3 * s, z = P.z + Math.cos(a) * 34 - Math.sin(a) * 3 * s; if (solidAt(x, z, 1)) return; const v = car('suv', x, z, P.veh ? P.veh.yaw : P.yaw, VMAT.black); v.driver = 'npc'; v.crew = 0; v.ai = { mode: 'cop', goon: 1, pts: [], i: 0, cruise: 20 }; }

const Mis = {
  done: {}, jd: {}, cur: null,
  get count() { return Object.keys(this.done).length; },
  open() { return MISSIONS.filter(m => !this.done[m.id] && this.count >= m.need && (!m.req || this.done[m.req])); },
  at(m) { const s = SERV[m.by]; return [s.x, s.z]; },
  start(m) { if (this.cur) return; this.cur = m; M.things = []; M.guard = []; M.bags = []; M.timer = 0; M.bad = null; M.stp = 0; G.noCrime = 0; UI.mission(m.title); Snd.ok(); this.g = this.wrap(m); },
  *wrap(m) { const c = m.crew; if (G.boot) yield; if (c && (P.who !== c[0] || Buddy.who !== c[1])) { yield* wait(1); yield* fadeTo(() => crew(...c), .6); } else { Buddy.active = true; if (hyp(Buddy.x, Buddy.z, P.x, P.z) > 14 && !Buddy.inV) { const [x, z] = spot(P.x + Math.cos(CAM.yaw) * 1.8, P.z - Math.sin(CAM.yaw) * 1.8); Buddy.x = x; Buddy.z = z; Buddy.y = P.y; } Buddy.follow = true; } yield* m.run(); },
  clean() { UI.sub(null); UI.obj(null); UI.bar(null); UI.hack(null); UI.timer(0); UI.fade(0); Voice.stop(); G.marker = null; G.freeze = 0; G.cut = null; G.cutOn = 0; G.noCrime = 0; G.goonAlert = 0; P.god = 0; M.timer = 0; for (const b of M.bags || []) if (!b.got) { b.keep = 0; b.t = 0; } for (const t of M.things) { if (t instanceof Vehicle) { t.keep = 0; t.locked = 0; if (t.ai && t.ai.mode !== 'traffic') { if (!inView(t.x, t.z) && t !== P.veh) { t.remove(); continue; } t.ai = null; } if (t !== P.veh && t.driver === 'npc') { t.driver = null; if (t.s.boat) t.junk = 1; } } else if (t.role === 'goon') { t.o.keep = 0; if (!t.dead) t.gone = 1; } else { t.o.keep = 0; t.o.stay = 0; t.o.safe = 0; if (!CIV.includes(t.h.key)) t.bye = 1; } } this.bye = M.things.filter(t => t.bye && !(t instanceof Vehicle)); M.things = []; M.guard = []; this.cur = null; this.g = null; },
  fail(why) { if (!this.cur) return; const t = this.cur; this.clean(); if (P.z > INZ) { const e = SP.metro[1]; put(e.x + Math.sin(e.yaw) * 2.6, e.z + Math.cos(e.yaw) * 2.6, 1, e.yaw); } if (!G.over) UI.big('MISSION FAILED', why, 'bad', 3.2); else UI.toast('Mission failed: ' + t.title, why); Snd.fail(); },
  pass() { const m = this.cur; this.clean(); if (m.job) this.jd[m.id] = (this.jd[m.id] || 0) + 1; else this.done[m.id] = 1; G.money += m.pay; UI.big(m.job ? 'JOB DONE' : 'MISSION PASSED', m.title + '  +' + inr(m.pay), 'good', 4); Snd.win(); save(); UI.missions(); },
  update(dt) {
    if (this.bye) this.bye = this.bye.filter(p => { if (hyp(p.x, p.z, P.x, P.z) > 45 && !inView(p.x, p.z)) { p.gone = 1; return false; } return !p.gone; });
    if (!this.cur) return; if (M.timer > 0) { M.timer -= dt; UI.timer(M.timer); if (M.timer <= 0) return this.fail(M.timerMsg); } else UI.timer(0); for (const v of M.guard) if (v.dead || v.gone || v.y < -1.6 && !v.s.boat) return this.fail(v.s.boat ? 'The boat sank' : 'The mission vehicle was destroyed'); if (M.bad) return this.fail(M.bad); const r = this.g.next(); if (r.done && this.cur) this.pass();
  },
};
const save = () => { try { Acc.store({ money: Math.round(G.money), done: Mis.done, jd: Mis.jd, hour: G.hour, ammo: P.ammo, who: P.who, guns: P.guns, kit: P.kit, bail: P.bail, gym: P.gym, prot: Hustle.prot, att: G.attend || 0, cp: Mis.cp, lb: G.lapB || 0 }); } catch (e) { } };
const load = () => { return Acc.data(); };
