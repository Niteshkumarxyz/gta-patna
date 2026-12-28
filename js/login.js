'use strict';
// ================= Player ID se login: har khiladi ka apna khel, kal wahin se aage =================
const Acc = {
  id: null, name: '', P: {},
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, put(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return 1; } catch (e) { return 0; } },
  hash(s) { let h = 2166136261; for (const c of 'patna|' + s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); },
  key(id) { return 'gtapatna3:' + (id || this.id || 'guest'); },
  data() { return this.get(this.key()); },
  store(o) { o.ts = Date.now(); this.put(this.key(), o); },
  init() {
    this.P = this.get('gtapatna3-players') || {}; const f = $('login'), say = (t, ok) => { $('lgM').textContent = t || ''; $('lgM').classList.toggle('ok', !!ok); }; this.say = say;
    f.onsubmit = e => { e.preventDefault(); this.enter($('lgI').value, $('lgP').value); }; $('lgG').onclick = () => { this.set('guest', 'Guest'); }; $('lgO').onclick = () => { this.id = null; this.put('gtapatna3-last', ''); this.show(); $('lgI').focus(); };
    $('lgC').onclick = () => { const b = $('lgCb'); b.hidden = !b.hidden; if (!b.hidden) $('lgT').focus(); }; $('lgL').onclick = () => { const r = this.take($('lgT').value); say(r || '', 0); };
    $('cdM').onclick = () => { const c = this.code(); $('cdT').value = c; $('cdB').hidden = false; $('cdW').href = 'https://wa.me/?text=' + encodeURIComponent('My GTA Patna game code. Open the game, tap "I have a game code" and paste this:\n' + c); $('cdT').select(); try { navigator.clipboard.writeText(c).then(() => { $('cdS').textContent = 'Copied. Paste it in the game on your other phone.'; }, () => { }); } catch (e) { } };
    $('lgI').value = this.get('gtapatna3-last') || ''; const l = this.get('gtapatna3-last'); if (l && (this.P[l] || l === 'guest')) { this.id = l; this.name = l === 'guest' ? 'Guest' : this.P[l].n; } this.show();
  },
  enter(n, pin) {
    n = String(n || '').trim(); const id = n.toLowerCase(); if (!/^[a-z0-9_]{3,16}$/.test(id) || id === 'guest') return this.say('Player ID needs 3 to 16 letters or numbers, no spaces'); if (!/^\d{4}$/.test(pin || '')) return this.say('PIN needs exactly 4 digits'); const h = this.hash(id + pin), p = this.P[id];
    if (p && p.h !== h) return this.say('Wrong PIN for ' + p.n + '. Try again'); if (!p) { this.P[id] = { n, h, t: Date.now() }; this.put('gtapatna3-players', this.P); this.fresh = 1; } this.set(id, this.P[id].n);
  },
  set(id, name) { this.id = id; this.name = name; $('lgP').value = ''; this.say(''); if (!this.put('gtapatna3-last', id)) this.say('This browser does not allow saving. Your progress will be lost when you close the game'); this.show(); },
  show() {
    const on = !!this.id; $('login').hidden = on; $('btns').hidden = !on; $('lgW').hidden = !on; if (!on) return; const s = G.sv = this.data(), n = s && s.done ? MISSIONS.filter(m => s.done[m.id]).length : 0; $('lgN').textContent = this.name; let t = 'New player. Your progress saves by itself.'; if (s) { const c = s.cp && MISSIONS.find(m => m.id === s.cp.id); t = n + ' of ' + MISSIONS.length + ' missions complete' + (c && s.cp.k ? '. You stopped at ' + c.title + ', part ' + (s.cp.k + 1) : ''); } $('lgS').textContent = t; $('cont').hidden = !s; $('go').textContent = s ? 'New game' : 'Start game';
  },
  // Ek phone se doosre phone: khel ka code
  code() { const s = this.data() || {}, j = JSON.stringify({ i: this.id, n: this.name, h: (this.P[this.id] || {}).h || '', s }), b = btoa(unescape(encodeURIComponent(j))).replace(/=+$/, ''); return 'GTAP-' + b + '-' + this.hash(b).slice(0, 5); },
  take(c) { const m = /GTAP-([A-Za-z0-9+/]+)-([a-z0-9]{1,5})/.exec(String(c || '').replace(/\s+/g, '')); if (!m || this.hash(m[1]).slice(0, 5) !== m[2]) return 'This game code is not complete. Copy the whole code and try again'; try { const o = JSON.parse(decodeURIComponent(escape(atob(m[1])))), id = o.i === 'guest' ? 'guest' : String(o.i).toLowerCase(); if (!/^[a-z0-9_]{3,16}$/.test(id)) return 'This game code does not work'; if (id !== 'guest') { this.P[id] = { n: String(o.n).slice(0, 16), h: String(o.h), t: Date.now() }; this.put('gtapatna3-players', this.P); } if (o.s && o.s.done) this.put(this.key(id), o.s); this.set(id, id === 'guest' ? 'Guest' : this.P[id].n); $('lgCb').hidden = true; return ''; } catch (e) { return 'This game code does not work'; } },
};
