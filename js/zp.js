'use strict';
// Chhote kiye hue model kholta hai: base64 -> inflate -> delta/plane wapas -> HP.a / HP.c / CARM
const ZP = (() => {
  const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], CO = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  // Poori 15-bit talika: (chinh << 4) | lambai
  const table = (L, n) => { const c = new Uint16Array(16), nx = new Uint16Array(16); let mx = 1; for (let i = 0; i < n; i++) { c[L[i]]++; if (L[i] > mx) mx = L[i]; } c[0] = 0; for (let i = 1, k = 0; i < 16; i++) { k = (k + c[i - 1]) << 1; nx[i] = k; } const T = new Uint16Array(1 << mx); for (let i = 0; i < n; i++) { const l = L[i]; if (!l) continue; let k = nx[l]++, r = 0; for (let j = 0; j < l; j++) { r = r << 1 | k & 1; k >>= 1; } for (let v = i << 4 | l; r < T.length; r += 1 << l) T[r] = v; } T.m = T.length - 1; return T; };
  let FL, FD;
  function inflate(s, size) {
    const o = new Uint8Array(size), N = s.length; let p = 0, b = 0, n = 0, q = 0; const need = k => { while (n < k) { b |= (p < N ? s[p] : 0) << n; p++; n += 8; } }, bits = k => { if (!k) return 0; need(k); const v = b & (1 << k) - 1; b >>>= k; n -= k; return v; }, sym = T => { need(15); const v = T[b & T.m]; b >>>= v & 15; n -= v & 15; return v >> 4; };
    for (let last = 0; !last;) {
      last = bits(1); const t = bits(2); let L, D;
      if (t === 0) { b >>>= n & 7; n -= n & 7; const l = bits(16); bits(16); for (let i = 0; i < l; i++) o[q++] = bits(8); continue; }
      if (t === 1) { if (!FL) { const a = new Uint8Array(288); a.fill(8, 0, 144); a.fill(9, 144, 256); a.fill(7, 256, 280); a.fill(8, 280); FL = table(a, 288); FD = table(new Uint8Array(30).fill(5), 30); } L = FL; D = FD; }
      else { const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, a = new Uint8Array(320), c = new Uint8Array(19); for (let i = 0; i < hc; i++) c[CO[i]] = bits(3); const C = table(c, 19); for (let i = 0; i < hl + hd;) { const v = sym(C); if (v < 16) a[i++] = v; else { const w = v === 16 ? a[i - 1] : 0; for (let r = v === 16 ? 3 + bits(2) : v === 17 ? 3 + bits(3) : 11 + bits(7); r--;) a[i++] = w; } } L = table(a, hl); D = table(a.subarray(hl, hl + hd), hd); }
      for (; ;) { const v = sym(L); if (v < 256) o[q++] = v; else if (v === 256) break; else { const l = LB[v - 257] + bits(LX[v - 257]), d = sym(D), f = q - DB[d] - bits(DX[d]); if (l <= q - f) { o.copyWithin(q, f, f + l); q += l; } else for (let i = 0; i < l; i++, q++) o[q] = o[f + i]; } }
    }
    return o;
  }
  const back = (a, t) => {
    const n = a.length, k = t % 10; if (!t) return a.slice();
    if (t < 20) { const h = n >> 1, w = new Uint16Array(h); if (!k) for (let i = 0; i < h; i++) w[i] = a[i] | a[h + i] << 8; else for (let i = 0; i < h; i++) { const u = a[i] | a[h + i] << 8; w[i] = (u >>> 1 ^ -(u & 1)) + (i < k ? 0 : w[i - k]); } return new Uint8Array(w.buffer); }
    let o = new Uint8Array(n); if (t < 30) o.set(a); else for (let i = 0, p = 0; i < k; i++) for (let j = i; j < n; j += k) o[j] = a[p++]; if (t < 30 || t >= 40) for (let i = k; i < n; i++) o[i] += o[i - k]; return o;
  };
  const str = u => { let s = ''; for (let i = 0; i < u.length; i += 24576) s += btoa(String.fromCharCode.apply(null, u.subarray(i, i + 24576))); return s; };
  function open(size, s) {
    const b = atob(s), z = new Uint8Array(b.length); for (let i = 0; i < z.length; i++) z[i] = b.charCodeAt(i); const o = inflate(z, size), n = o[0] | o[1] << 8 | o[2] << 16 | o[3] << 24, [M, L] = JSON.parse(new TextDecoder().decode(o.subarray(4, 4 + n))); let p = 4 + n; const B = M.map(m => { const a = o.subarray(p, p += m[0]); return m[1] < 0 ? m[2] + str(a) : back(a, m[1]); });
    const walk = v => { for (const k in v) { const x = v[k]; if (typeof x === 'string') { if (x.charCodeAt(0) === 1) v[k] = B[+x.slice(1)]; } else if (x && typeof x === 'object') walk(x); } return v; }; return walk(L);
  }
  const F = (size, s) => { for (const [f, n, v] of open(size, s)) f === 'CARM' ? CARM(n, v) : f === '!' ? HUM() : f === 'B' ? (window.BEASTS || (window.BEASTS = {}))[n] = v : HP[f[3]](n, v); }; F.open = open; return F;
})();
