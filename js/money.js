'use strict';
// Paisa kamane ke jugaad: thele ki loot, hotel ki loot, rangdari aur bank
BARK.rob = [['Thief! Somebody stop him!', 'चोर! चोर! पकड़ो इसको!'], ['Brother, that was my whole day\'s earning!', 'अरे भैया, पूरे दिन की कमाई थी!'], ['He took everything! Call the police!', 'सब ले गया! पुलिस को फ़ोन करो!']];
BARK.owner = [['Please, take the money and go.', 'पैसा ले लो और जाओ यहाँ से, भाई।'], ['Don\'t shoot! The cash is in the drawer.', 'गोली मत चलाना! पैसा दराज़ में है।']];
const Hustle = {
  cd: {}, prot: {}, job: null, fightT: null, acc: 0,
  id: s => (s.x | 0) + ',' + (s.z | 0), ok(k) { return !(this.cd[k] > G.time); },
  line(en, hi) { UI.sub(P.who, en, 2.6); Voice.say(P.who, en, hi); },
  spot() {
    for (const s of W.stalls) if (hyp(s.x, s.z, P.x, P.z) < 2.3) return { k: 'stall', x: s.x, z: s.z, id: 's' + this.id(s) };
    for (const h of W.hotels || []) if (hyp(h[0], h[1], P.x, P.z) < 4) return { k: 'hotel', x: h[0], z: h[1], id: h[2] };
    for (const b of W.banks || []) if (b.k === 'pbank' && hyp(b.x, b.z, P.x, P.z) < 4) return { k: 'bank', x: b.x, z: b.z, id: 'b' + this.id(b) };
    return null;
  },
  // interact() se: true ho to baaki prompt nahi
  offer() {
    if (this.job || P.y > 3) return !!this.job; const s = this.spot(); if (!s) return false; const own = this.prot[s.id];
    if (s.k === 'stall') { UI.prompt('Food cart: eat or rob', 'E'); if (tap('KeyE')) this.stall(s); return true; }
    if (Mis.cur) return false;
    if (s.k === 'hotel') { UI.prompt(own && own.due >= 50 ? 'Collect your share, ' + inr(own.due) : 'Hotel reception', 'E'); if (tap('KeyE')) this.hotel(s); return true; }
    if (!this.ok(s.id)) return false; UI.prompt('Patliputra Bank', 'E'); if (tap('KeyE')) this.bank(s); return true;
  },
  stall(s) {
    const r = this.ok(s.id); UI.choose('Litti Chokha Cart', 'What do you want to do?', [
      { t: 'Eat a hot plate', s: inr(40), d: G.money < 40, f: () => { if (pay(40)) heal(45, 'Hot litti'); } },
      { t: 'Snatch the cash box and the food', s: r ? 'Free food, some cash' : 'Already robbed, come back later', d: !r, hot: 1, f: () => { this.line('Empty the cash box. And pack one plate of litti.', 'गल्ला खाली करो, और एक प्लेट लिट्टी भी बाँध दो।'); this.start({ ...s, n: 'Grabbing the cash box', d: 2.4, min: 90, max: 420, heat: 12, wait: 240, food: 1, fight: .55 }); } },
      { t: 'Leave', f: () => { } }]);
  },
  hotel(s) {
    const own = this.prot[s.id], r = this.ok(s.id), O = [];
    if (own) O.push({ t: 'Collect your share', s: inr(own.due), d: own.due < 50, hot: 1, f: () => { const n = Math.round(own.due); own.due = 0; G.money += n; Snd.cash(); UI.toast('+' + inr(n), 'Protection money collected'); UI.sub('p2', 'Here is your share. Count it.', 2.4); Voice.say('p2', 'Here is your share. Count it.', 'ये लो तुम्हारा हिस्सा। गिन लो।'); save(); } });
    else O.push({ t: 'Demand protection money', s: P.w ? 'Your gun makes the point' : 'A gun in hand helps', d: !!this.fightT, hot: 1, f: () => this.demand(s) });
    O.push({ t: 'Rob the cash counter', s: !r ? 'Empty now, come back later' : P.w ? 'About ' + inr(6000) : 'You need a gun in hand', d: !r || !P.w, f: () => { this.line('Nobody moves. Open the counter, quickly.', 'कोई हिलेगा नहीं। काउंटर खोलो, जल्दी।'); this.start({ ...s, n: 'Emptying the counter', d: 7, min: 3800, max: 8200, heat: 44, wait: 600 }); if (own) { delete this.prot[s.id]; UI.toast('The deal is off', 'You robbed a hotel that was paying you'); } } });
    O.push({ t: 'Take a room and rest', s: inr(300), d: G.money < 300 || !!G.stars, f: () => { if (!pay(300)) return; UI.fade(1); G.freeze = 1; setTimeout(() => { P.hp = 100; G.hour = (G.hour + 8) % 24; Gfx.envT = 0; G.freeze = 0; UI.fade(0); UI.toast('You feel fresh', 'Full health'); save(); }, 1000); } });
    O.push({ t: 'Leave', f: () => { } }); UI.choose('Hotel Reception', own ? 'This hotel pays you' : 'Hotel owner', O);
  },
  bank(s) {
    UI.choose('Patliputra Bank', 'Armed guards inside', [{ t: 'Rob the bank', s: P.w ? inr(18000) + ' or more' : 'You need a gun in hand', d: !P.w, hot: 1, f: () => { this.line('Everybody on the floor! Fill the bag, fast!', 'सब लोग ज़मीन पर! बैग भरो, जल्दी!'); this.start({ ...s, n: 'Filling the bag', d: 12, min: 18000, max: 34000, heat: 100, wait: 900, guards: 2 }); } }, { t: 'Leave', f: () => { } }]);
  },
  start(j) { this.job = { ...j, t: 0 }; this.cd[j.id] = G.time + j.wait; scare(j.x, j.z, 14); if (j.guards) for (let i = 0; i < j.guards; i++) this.goon(j, i, 1); if (j.k !== 'stall') { Snd.alert(); Voice.bark(null, 'owner', .9); } },
  goon(s, i, gun) { const a = P.yaw + PI + (i - .5) * 1.2; let x = s.x + Math.sin(a) * 4, z = s.z + Math.cos(a) * 4; const q = { x, z }; pushOut(q, .5, .2); const p = new Ped(i % 2 ? 'goon2' : 'goon1', q.x, q.z, { role: 'goon', gun, hp: 60, dmg: .55 }); p.alert = 1; return p; },
  demand(s) {
    this.line('Nice hotel. Pay me every week, and it stays this nice.', 'होटल बढ़िया है तुम्हारा। हर हफ़्ते हिस्सा पहुँचा देना, कुछ नहीं होगा इसको।');
    setTimeout(() => { if (G.state !== 'play') return; const n = Object.keys(this.prot).length, yes = Math.random() < (P.w ? .55 : .25) + n * .05;
      if (yes) this.deal(s); else { UI.sub('p2', 'Pay you? Boys, throw him out!', 2.6); Voice.say('p2', 'Pay you? Boys, throw him out!', 'तुमको पैसा दूँ? ए लड़कों, बाहर फेंको इसको!'); this.fightT = { s, L: [0, 1, 2].slice(0, 2 + (n > 1 ? 1 : 0)).map(i => this.goon(s, i, 0)), t: 0 }; UI.toast('The owner refused', 'Beat his men and he will agree'); if (Math.random() < .5) crime(12, 'The hotel called the police'); } }, 2600);
  },
  deal(s) { const r = 180 + Math.round(Math.random() * 14) * 10; this.prot[s.id] = { r, due: 1500 }; UI.sub('p2', 'Alright. The money will reach you. Just no trouble here.', 2.8); Voice.say('p2', 'Alright. The money will reach you. Just no trouble here.', 'ठीक है, ठीक है। पैसा पहुँच जाएगा। बस यहाँ बवाल मत करना।'); UI.toast('This hotel now pays you', inr(r) + ' every minute. Come back to collect'); Snd.ok(); save(); },
  tick(dt) {
    for (const k in this.prot) { const p = this.prot[k]; p.due = Math.min(p.r * 15, p.due + p.r * dt / 60); }
    const f = this.fightT; if (f) { f.t += dt; const left = f.L.filter(p => !p.gone && !(p.state === 'down' && (p.dead || p.hp <= 0))).length; if (!left) { this.fightT = null; this.deal(f.s); } else if (hyp(P.x, P.z, f.s.x, f.s.z) > 70 || f.t > 240) { this.fightT = null; UI.toast('You left the fight', 'The hotel did not agree'); } }
    const j = this.job; if (!j) return; j.t += dt; UI.bar(j.n, Math.min(1, j.t / j.d)); const gone = hyp(P.x, P.z, j.x, j.z) > (j.k === 'stall' ? 4 : 8) || P.down > 0 || P.veh;
    if (j.t < j.d && !gone) return; UI.bar(null); this.job = null; const n = Math.round(lerp(j.min, j.max, Math.random()) * Math.min(1, j.t / j.d) / 10) * 10; if (n > 0) { G.money += n; Snd.cash(); UI.toast('+' + inr(n), gone ? 'You ran with half the cash' : 'Now get away'); } if (j.food && !gone) P.hp = Math.min(100, P.hp + 45);
    crime(j.heat, j.k === 'bank' ? 'Bank robbery' : j.k === 'hotel' ? 'Hotel robbery' : 'You robbed a food cart'); Voice.bark(null, 'rob', .9); if (j.fight && Math.random() < j.fight) { const p = this.goon(j, 0, 0); p.hp = 40; UI.toast('A man from the crowd is after you', 'Fight or run'); } save();
  },
};
