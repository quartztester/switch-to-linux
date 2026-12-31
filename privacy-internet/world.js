/* One evening's drive. Scrolling moves a camera along a road, from dusk through the night to a sunny morning; `u` is the step the
   reader is on (u = 3 means step 3 is in place, 3.5 is halfway to step 4). Every drawing is a function of u.
   World units are art pixels. y = 0 is the ground, negative is up. Each step has its own place, 350 pixels after the last.
   The helpers, the penguin, the sky and the camera come from ../self-hosting-web/world.js. */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ramp01 = (v, a, b) => clamp((v - a) / (b - a));
const ease = t => t * t * (3 - 2 * t);
// Stillness comes from the system setting or from the pause button. Everything that moves checks calm.matches.
const quiet = matchMedia('(prefers-reduced-motion: reduce)'), store = { get: () => { try { return localStorage.motion; } catch { return ''; } }, set: v => { try { localStorage.motion = v; } catch { /* private window: the choice lasts for this visit */ } } };
let choice = store.get();
const calm = { get matches() { return choice ? choice === 'off' : quiet.matches; } };

/* ---------- pixels ---------- */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
const bay = (x, y) => BAYER[(y & 3) * 4 + (x & 3)];
const hash = (x, y = 0) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const noise = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), a = ease(x - xi), b = ease(y - yi);
  return lerp(lerp(hash(xi, yi), hash(xi + 1, yi), a), lerp(hash(xi, yi + 1), hash(xi + 1, yi + 1), a), b); };
const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(lerp(v, q[i], t)).toString(16).padStart(2, '0')).join(''); };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Painting every sprite at once would freeze a phone, so each waits until it is first drawn or the browser is idle.
const unpainted = [], ready = c => { c.paint?.(); return c; };
function make(w, h, fn) { // fn(x, y) returns '#rrggbb' or null
  const c = canvas(w, h); unpainted.push(c); c.paint = () => { c.paint = null; const g = c.getContext('2d'), im = g.createImageData(w, h);
  const seen = {}; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const col = fn(x, y); if (!col) continue;
    const [r, gg, b] = seen[col] ||= rgb(col), i = (y * w + x) * 4; im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); }; return c;
}
const shade = (pal, v, x, y, d = .8) => pal[clamp(Math.floor(v * pal.length + bay(x, y) * d), 0, pal.length - 1)];
const lit = (nx, ny) => { const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)); return clamp((-nx * .5 - ny * .65 + nz * .57) * .55 + .42); };

let g, T = 0; // current target, current time in seconds
const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
const disc = (x, y, rx, ry, c) => { g.fillStyle = c; for (let j = -Math.ceil(ry); j <= ry; j++) { const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (j / (ry + .3)) ** 2))); if (w > 0) g.fillRect(Math.round(x) - w, Math.round(y) + j, w * 2, 1); } };
const put = (s, x, y) => g.drawImage(ready(s), Math.round(x), Math.round(y));
const FONT = { A: 25755, B: 65656, C: 34443, D: 65556, E: 74647, F: 74644, G: 34553, H: 55755, I: 72227, J: 11152, K: 55655, L: 44447, M: 57755, N: 65555, O: 25552, P: 65644, Q: 25573, R: 65655, S: 34216, T: 72222, U: 55557, V: 55552, W: 55775, X: 55255, Y: 55222, Z: 71247, 0: 75557, 1: 26227, 2: 71747, 3: 71717, 4: 55711, 5: 74717, 6: 74757, 7: 71111, 8: 75757, 9: 75717, '.': '00002', '-': '00700', '/': 11244, ':': '02020', '>': 42124, '!': 22202, '%': 51245, '_': '00007', a: '06357', c: '03443', t: '27223', j: '10152', p: '06564', g: '03536' };
function text(s, x, y, c) { g.fillStyle = c; for (const ch of s) { const f = FONT[ch]; if (f) [...String(f)].forEach((n, j) => { for (let i = 0; i < 3; i++) if (n & (4 >> i)) g.fillRect(x + i, y + j, 1, 1); }); x += 4; } }

/* ---------- materials ---------- */
const WOOD = ['#3b2217', '#5b3520', '#7d4c2a', '#a06a3a', '#c48d52'];
const LEAF = ['#12402f', '#1c5c37', '#2f7f3f', '#57a644', '#93cc52', '#d2ec7c'];
const METAL = ['#3a4656', '#66758a', '#98a8b8', '#ccd6de', '#f2f6f8'];
const TUX = make(26, 32, (x, y) => { const X = x + .5 - 13, e = (cx, cy, rx, ry) => ((X - cx) / rx) ** 2 + ((y + .5 - cy) / ry) ** 2;
  if (e(-5.5, 29.5, 5, 2.3) < 1 || e(5.5, 29.5, 5, 2.3) < 1) return y > 29 ? '#d9822b' : '#f9b83e';
  if (X > -3 && X < 3 && e(0, 11, 3.6, 2) < 1) return y > 11 ? '#d9822b' : '#f9b83e';
  if (e(-2.3, 7.6, 1.9, 2.4) < 1 || e(2.3, 7.6, 1.9, 2.4) < 1) return Math.abs(Math.abs(X) - 1.6) < .7 && y > 6 && y < 9 ? '#0d1220' : '#ffffff';
  if (e(0, 21, 7, 8.6) < 1) return shade(['#b8ccd6', '#e6eff2', '#ffffff'], lit(X / 9, (y - 20) / 12) + .15, x, y);
  if (e(0, 20, 10.4, 11) < 1 || e(0, 8, 6.6, 7.6) < 1) return shade(['#0d1220', '#161e30', '#2a3850', '#4d6380'], lit(X / 11, y < 14 ? (y - 8) / 8 : (y - 20) / 12) - .12, x, y);
  return null; });
function tux(x, y, t, wave) { // feet at (x, y)
  const hop = calm.matches ? 0 : (Math.sin(t * 3) > .6 ? 1 : 0); put(TUX, x - 13, y - 32 + hop * 0);
  if (Math.sin(t * .9) > .97) { R(x - 4, y - 26, 3, 3, '#161e30'); R(x + 1, y - 26, 3, 3, '#161e30'); }
  R(x - 13, y - 17, 3, 9, '#161e30'); if (wave) { R(x + 9, y - 19 - hop, 5, 3, '#161e30'); R(x + 12, y - 25 - hop * 2, 3, 8, '#161e30'); } else R(x + 10, y - 17, 3, 9, '#161e30');
}
const glowCache = {};
function glow(x, y, r, c, a = 1) { const k = c + r, tint = [0, 1, 2, 3, 4, 5, 6, 7].map(n => mix('#000000', c, Math.min(1, n / 6))); const s = glowCache[k] ||= make(2 * r, 2 * r, (i, j) => { const v = clamp(1 - Math.hypot(i - r + .5, j - r + .5) / r) ** 1.6;
    const q = Math.floor(v * 6 + bay(i, j) + .5); return q > 0 ? tint[q] : null; });
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; put(s, x - r, y - r); g.restore(); }
const cloud = (w, h, seed) => { const l = []; for (let i = 0; i < 13; i++) { const k = i / 12; l.push([w * (.13 + k * .74), h * .72 - Math.sin(k * 3.14) * h * .28 * hash(i, seed), h * (.18 + .2 * hash(seed, i) * Math.sin(k * 3.14) + .06)]); } return s => make(w, h, (x, y) => { if (y > h * .84) return null; let o = null; for (const [bx, by, r] of l) { const dx = (x - bx) / (r * 1.5), dy = (y - by) / r; if (dx * dx + dy * dy < 1) o = shade(s, lit(dx * .8, dy) + .08, x, y); } return o; }); };
const CL = [[120, 46, 1], [84, 34, 2], [156, 52, 5]].map(([w, h, s]) => { const f = cloud(w, h, s); return { night: f(['#152847', '#1d3a5c', '#2a5074', '#3f6c8e']), day: f(['#8fc3da', '#bfe3ee', '#e6f6f8', '#ffffff']) }; });
const MOON = make(66, 66, (x, y) => { const dx = (x - 32.5) / 32, dy = (y - 32.5) / 32; if (dx * dx + dy * dy > 1) return null; let v = lit(dx * .8, dy * .8) * .7 + .35;
  for (const [cx, cy, r] of [[22, 20, 8], [42, 34, 10], [24, 45, 6], [47, 16, 4], [14, 33, 3]]) if (Math.hypot(x - cx, y - cy) < r) v -= .2; return shade(['#6f8fa4', '#9dbac8', '#c9dde0', '#eef5ec', '#ffffff'], v, x, y); });
const wrap = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), a = ease(x - xi), b = ease(y - yi), h = (i, j) => hash(i % p, (j % p) + p * 31); return lerp(lerp(h(xi, yi), h(xi + 1, yi), a), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), a), b); };
const SOIL = make(256, 256, (x, y) => { const v = wrap(x / 16, y / 16, 16) * .3 + wrap(x / 32, y / 32, 8) * .3 + .14, c = hash(x >> 1, y >> 1); return shade(['#2f1d1b', '#3b2420', '#482d25', '#57382b'], v + (c > .985 ? .4 : c < .02 ? -.3 : 0), x, y, .3); });
const box = (x, y, w, h, c) => { R(x, y, w, h, c); R(x, y, w, 1, mix(c, '#ffffff', .4)); R(x + w - 1, y, 1, h, mix(c, '#000000', .3)); };
const tick = (x, y, c = '#ffffff') => { [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1], [7, 0]].forEach(([a, b]) => R(x + a, y + b, 2, 2, c)); };
const plate = (s, x, y, c = '#0f1d33', ink = '#ffffff') => { const w = s.length * 4 + 5; R(x - w / 2, y, w, 9, c); text(s, Math.round(x - w / 2) + 3, y + 2, ink); };

/* ---------- walls and people ---------- */
const NIGHTWOOD = ['#141c30', '#1f2b45', '#2e3f5c', '#455a76', '#6b8199'], WARM = ['#2a1a1c', '#4a2c22', '#74482b', '#a86d3a', '#d79a54', '#f3c67c'], STONE = ['#1a2036', '#2a3450', '#3f4d6b', '#5b6c89', '#8193a8', '#b3c1cc'], TEAL = ['#10262c', '#1a3b40', '#2a5857', '#437a70', '#74a488', '#b9d09c'], PLUM = ['#1a1428', '#2b2140', '#43335c', '#62507c', '#8d799f', '#c8b3b8'], DAYSTONE = ['#5b6c89', '#7688a0', '#94a5b5', '#b3c1cc', '#d3dde2', '#eef3f3'];
// Walls are laid in courses. Light is worked out once per block, so it falls in blocks and never in noise.
const wall = (w, h, pal, ch, cw, lamps, base) => { const block = {}; return make(w, h, (x, y) => { const row = Math.floor(y / ch), off = (row & 1) * (cw >> 1) + Math.floor(hash(row, cw) * 4), col = Math.floor((x + off) / cw), xx = (x + off) % cw, yy = y % ch;
  let v = block[row * 99 + col] ??= lamps.reduce((v, [lx, ly, r, s]) => v + s * clamp(1 - Math.hypot(col * cw - off + cw / 2 - lx, (row * ch + ch / 2 - ly) * 1.2) / r), base + (hash(col, row * 7) - .5) * .1); if (yy === 0) v += .1; if (yy === ch - 1 || xx === cw - 1) v -= .16; return pal[clamp(Math.floor(v * pal.length), 0, pal.length - 1)]; }); };
const roof = (w, h, pal, inner) => make(w, h, (x, y) => { const a = Math.abs(x + .5 - w / 2), e = 4 + y * (w / 2 - 4) / h; if (a > e) return null; if (inner && a < e - 7 && y > 7) return hash(Math.floor(x / 9), 5) > .5 ? pal[1] : pal[0]; const row = Math.floor(y / 6), yy = y % 6, xx = (x + (row & 1) * 5) % 10; return pal[clamp((x < w / 2 ? 3 : 2) + (yy === 0 ? 1 : 0) - (yy === 5 || xx === 9 ? 1 : 0) - (hash(Math.floor((x + (row & 1) * 5) / 10), row) > .75 ? 1 : 0), 0, pal.length - 1)]; });
const lamp = (x, y) => { R(x, y - 6, 1, 5, '#1b2433'); R(x - 3, y - 1, 7, 2, '#66758a'); R(x - 2, y + 1, 5, 4, '#ffe894'); R(x - 1, y + 2, 3, 2, '#ffffff'); };
const person = (x, y, shirt, hair, skin, sit) => { x = Math.round(x); y = Math.round(y); const h = sit ? 0 : 9; if (sit) { R(x - 4, y - 5, 12, 4, '#33415a'); R(x + 5, y - 4, 3, 5, '#33415a'); R(x + 5, y, 5, 2, '#1b2433'); } else { R(x - 4, y - 9, 3, 9, '#33415a'); R(x + 1, y - 9, 3, 9, '#2a3650'); R(x - 5, y - 1, 5, 2, '#1b2433'); R(x + 1, y - 1, 5, 2, '#1b2433'); }
  const b = y - h - (sit ? 16 : 12); R(x - 5, b, 10, 13, shirt); R(x - 5, b, 10, 1, mix(shirt, '#ffffff', .35)); R(x + 3, b + 1, 2, 12, mix(shirt, '#0d1220', .3)); R(x - 1, b - 2, 3, 2, mix(skin, '#5b2a1a', .3)); R(x - 4, b - 10, 8, 8, skin); R(x + 3, b - 9, 1, 7, mix(skin, '#5b2a1a', .25)); R(x - 5, b - 12, 10, 4, hair); R(x - 5, b - 9, 2, 5, hair); R(x + 1, b - 7, 1, 2, '#1b2433'); return b; };
const handheld = (x, y, c = '#bdeef6') => { R(x, y, 6, 9, '#1b2433'); R(x + 1, y + 1, 4, 6, c); };
FONT['?'] = '71202'; FONT['#'] = 57575;
const laptop = (x, y, on = true) => { R(x - 12, y - 18, 24, 16, '#1b2433'); R(x - 11, y - 17, 22, 13, on ? '#16355c' : '#0b1220'); if (on) ['#93cc52', '#f6c64d', '#76c8e8'].forEach((c, i) => { R(x - 8, y - 15 + i * 4, 2, 2, c); const w = calm.matches ? 9 : 6 + Math.round(3 * (1 + Math.sin(T * 2 + i * 2))); R(x - 4, y - 15 + i * 4, w, 2, '#ccd6de'); }); R(x - 14, y - 3, 28, 3, METAL[2]); R(x - 14, y - 3, 28, 1, METAL[4]); R(x + 9, y - 2, 2, 1, on ? '#93cc52' : '#66758a'); };
const loop = (len, still = .5, off = 0) => calm.matches ? still : (T / len + off) % 1;
const line = (a, b, c, sag = 0) => { const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))); for (let i = 0; i <= n; i++) R(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n) + Math.sin(i / n * 3.1416) * sag, 1, 1, c); };
const contact = (x, y, w) => R(x, y, w, 2, '#00000055');

/* ---------- the cast ---------- */
FONT.$ = '36236';
let stop = 'shop', ploy = 'moment', fix = 'browser', myth = 'incognito';
const GAP = 350, at = i => i * GAP; // every step has its own place along the road
const SAM = ['#3a9cd0', '#7a3d12', '#8a5a3c'];
// A tag is a tracker: a pale disc with a red light. It always looks the same, wherever it sticks.
const tag = (x, y, s = 1) => { x = Math.round(x); y = Math.round(y); disc(x, y, 5, 4, '#0d1220'); disc(x, y, 4, 3, '#f2f6f8'); R(x - 3, y + 2, 6, 1, '#98a8b8'); const on = calm.matches || Math.sin(T * 2.4 + x * s) > -.3; R(x - 1, y - 1, 2, 2, on ? '#e0202c' : '#7a2a35'); if (on) glow(x, y, 10, '#8a1f28', .8); };
const SPOTS = [[-31, -16], [-19, -8], [23, -15], [2, -9], [32, -9], [-9, -17], [-25, -25], [12, -17], [-36, -9], [8, -31]];
// Side view, driving right. (x, y) is the middle of the road surface under the car.
function car(x, y, c, o = {}) {
  x = Math.round(x); y = Math.round(y); const hi = mix(c, '#ffffff', .4), lo = mix(c, '#0d1220', .35), dark = mix(c, '#0d1220', .6);
  R(x - 38, y - 1, 78, 3, '#00000066');
  for (let i = 0; i < 14; i++) R(x - 24 - i * .35, y - 34 + i, 34 + i * 1.1, 1, i ? c : hi);
  for (let i = 0; i < 10; i++) { R(x - 21 - i * .3, y - 31 + i, 13, 1, '#16355c'); R(x - 5, y - 31 + i, 12 + i * .9, 1, '#16355c'); }
  R(x - 20, y - 31, 5, 1, '#76c8e8'); R(x - 4, y - 31, 6, 1, '#76c8e8');
  if (!o.empty) { const [s, h, k] = o.who || SAM; R(x - 2, y - 28, 7, 7, k); R(x - 3, y - 30, 8, 3, h); R(x - 3, y - 28, 2, 4, h); R(x + 3, y - 26, 1, 2, '#1b2433'); R(x - 3, y - 22, 9, 2, s); }
  R(x - 38, y - 20, 76, 13, c); R(x - 38, y - 20, 76, 1, hi); R(x + 36, y - 18, 3, 9, c); R(x - 38, y - 10, 76, 3, lo); R(x - 7, y - 19, 1, 10, lo); R(x + 13, y - 19, 1, 10, lo); R(x - 12, y - 16, 4, 1, dark);
  R(x + 35, y - 17, 4, 4, '#fff0b4'); R(x - 39, y - 17, 3, 4, '#e0202c'); R(x - 40, y - 9, 6, 3, '#98a8b8'); R(x + 34, y - 9, 7, 3, '#98a8b8');
  if (o.rack) { R(x - 20, y - 37, 26, 1, '#ccd6de'); [-18, -6, 4].forEach(a => R(x + a, y - 36, 1, 2, '#98a8b8')); R(x - 15, y - 41, 15, 4, '#a86d3a'); R(x - 15, y - 41, 15, 1, '#d79a54'); }
  if (o.sticker) { R(x - 34, y - 18, 9, 5, '#93cc52'); R(x - 32, y - 16, 5, 1, '#0f1d33'); }
  if (o.dent) { R(x + 18, y - 14, 6, 3, lo); R(x + 19, y - 13, 3, 1, dark); }
  [-23, 23].forEach(a => { disc(x + a, y - 5, 8, 7, '#0d1220'); disc(x + a, y - 5, 4, 4, '#98a8b8'); const r = calm.matches ? .6 : x / 6; R(x + a + Math.cos(r) * 3 - 1, y - 5 + Math.sin(r) * 3 - 1, 2, 2, '#33415a'); });
  if (o.beam) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .5; for (let i = 0; i < 46; i++) R(x + 39 + i, y - 16 - i * .06, 1, 4 + i * .26, mix('#6a5a2a', '#000000', i / 46)); g.restore(); }
  for (let i = 0; i < (o.tags || 0); i++) tag(x + SPOTS[i][0], y + SPOTS[i][1]);
}
// Someone who follows for a living. Coat, hat, no face: it is a company, not a person.
const spy = (x, y, flip) => { x = Math.round(x); const d = flip ? -1 : 1, w = (a, b, W, H, c) => R(d > 0 ? x + a : x - a - W, y + b, W, H, c); disc(x, y, 9, 2, '#00000055'); w(-6, -22, 12, 22, '#33264d'); w(-6, -22, 2, 22, '#54407f'); w(4, -20, 2, 20, '#1a1428'); w(-4, -31, 9, 9, '#1a1428'); w(1, -28, 2, 2, '#ff5a4e'); w(-7, -33, 15, 2, '#54407f'); w(-4, -38, 9, 5, '#43335c'); w(-4, -38, 9, 1, '#8d799f'); w(5, -18, 7, 3, '#43335c'); };
const eyes = (x, y, c = '#ff5a4e') => { if (!calm.matches && Math.sin(T * .8 + x) > .95) return; R(x - 4, y, 3, 2, c); R(x + 2, y, 3, 2, c); };
const bush = (x, r = 13) => { disc(x - r * .6, -r * .42, r * .7, r * .5, LEAF[0]); disc(x + r * .6, -r * .42, r * .7, r * .5, LEAF[0]); disc(x, -r * .65, r * .8, r * .7, LEAF[1]); disc(x - 2, -r * .9, r * .5, r * .3, LEAF[2]); };
// The roadside camera of step 4 and 5. Same shape every time, so the reader meets an old friend in the real street.
const camera = (x, h, flip) => { const d = flip ? -1 : 1; contact(x - 5, 0, 10); R(x - 1, -h, 3, h + 2, '#1b2433'); R(x - 1, -h, 1, h + 2, '#66758a'); for (let i = 0; i < 6; i++) R(x - 8 + i, -h - 8 + i, 16, 1, i % 2 ? '#1f4f80' : '#2f6fa8'); R(x - 9, -h - 9, 17, 1, '#76c8e8'); const L = d > 0 ? x + 1 : x - 13; R(L, -h + 7, 13, 7, '#1b2433'); R(L, -h + 7, 13, 1, '#66758a'); const e = d > 0 ? x + 11 : x - 13; R(e, -h + 8, 3, 5, '#0d1220'); R(e + 1, -h + 10, 1, 1, '#ff5a4e'); glow(e + 1, -h + 10, 9, '#8a1f28', .9); };
const cone = (x, y, tx, w, a = .4) => { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; const n = 12 - y; for (let i = 0; i < n; i++) { const p = i / n; R(lerp(x, tx, p) - w * p / 2, y + i, w * p + 1, 1, '#5a2030'); } g.restore(); };
const paper = (x, y, w, h, c = '#fff6e8') => { R(x + 1, y + 1, w, h, '#00000066'); R(x, y, w, h, c); R(x, y, w, 1, '#ffffff'); };
const coin = (x, y) => { disc(x, y, 3, 3, '#b8651b'); disc(x, y, 2, 2, '#f6c64d'); R(x - 1, y - 1, 1, 2, '#fff6cf'); };
const lamppost = x => { contact(x - 5, 0, 10); R(x - 1, -72, 2, 74, '#1b2433'); R(x - 1, -72, 12, 2, '#1b2433'); R(x + 6, -70, 7, 3, '#ffe894'); glow(x + 9, -64, 26, '#6a4a1a', .8); };

/* ---------- 0 and 14: the glass house ---------- */
function house(X, k, sam) { // k = how far the curtains are drawn
  contact(X - 66, 2, 132); R(X - 64, -3, 128, 5, STONE[3]); R(X - 64, -3, 128, 1, STONE[5]);
  g.save(); g.globalAlpha = .3; R(X - 60, -62, 120, 59, '#a9dcea'); for (let i = 0; i < 34; i++) R(X - 2 - i * 1.94, -96 + i, 4 + i * 3.88, 1, '#a9dcea'); g.restore(); glow(X, -40, 62, '#6a4a1a', .9);
  R(X - 60, -5, 120, 2, WOOD[3]); lamp(X, -56);
  R(X - 54, -14, 34, 9, '#3f6fb5'); R(X - 54, -14, 34, 1, '#76a8f0'); R(X - 54, -18, 11, 5, '#ffffff'); R(X - 57, -23, 3, 20, WOOD[4]); R(X - 20, -12, 2, 9, WOOD[2]); // bed
  R(X + 28, -25, 26, 2, WOOD[4]); R(X + 30, -23, 2, 18, WOOD[2]); R(X + 50, -23, 2, 18, WOOD[2]); laptop(X + 41, -25); // desk
  R(X + 30, -49, 22, 13, '#fff6e8'); R(X + 30, -49, 22, 3, '#cf3a3f'); [0, 1, 2, 3].forEach(i => R(X + 32 + i * 5, -44, 3, 2, '#98a8b8')); disc(X + 44, -39, 2, 2, '#cf3a3f'); // a date circled on the calendar
  R(X - 52, -40, 20, 2, WOOD[4]); [['#f0605a', 7], ['#f6c64d', 5], ['#76c8e8', 8], ['#93cc52', 6]].forEach(([c, h], i) => R(X - 50 + i * 4, -40 - h, 3, h, c));
  if (sam) { person(X + 8, -5, ...SAM); handheld(X + 13, -24); }
  const pane = (x, w) => { R(x, -62, 1, 59, '#d8f0fa'); R(x + w - 1, -62, 1, 59, '#7f9dba'); if (k < 1) { g.save(); g.globalAlpha = .45; for (let i = 0; i < 16; i++) R(x + 6 + (15 - i) * .8, -56 + i, 3, 1, '#ffffff'); g.restore(); } };
  [0, 1, 2, 3].forEach(i => { const x = X - 60 + i * 30, w = Math.round(30 * k), open = i === 2; // one pane stays open: Sam decides which
    if (w > 0 && !open) for (let q = 0; q < w; q++) R(x + q, -62, 1, 57, ['#a94a4c', '#cf5a55', '#e07a6a', '#b9524f'][(q >> 1) & 3]); if (w > 0 && !open) { R(x, -62, w, 2, '#7d3344'); R(x, -7, w, 1, '#f0a08a'); } pane(x, 30); });
  R(X - 61, -64, 122, 3, '#ccd6de'); R(X - 61, -64, 122, 1, '#ffffff'); R(X + 59, -62, 2, 60, '#98a8b8'); R(X - 61, -62, 2, 60, '#d8f0fa');
  for (let i = 0; i < 34; i++) { const e = 2 + i * 1.94; if (k > 0) { g.save(); g.globalAlpha = k; R(X - e, -97 + i, e * 2, 1, i % 6 ? '#a94a4c' : '#d5735c'); g.restore(); } R(X - e - 2, -97 + i, 4, 1, '#d8f0fa'); R(X + e - 2, -97 + i, 4, 1, '#98a8b8'); } if (k < 1) [-22, 0, 22].forEach(a => R(X + a, -97 + Math.abs(a) * .52, 1, 34 - Math.abs(a) * .52, '#b3d4e0'));
}
const front = X => u => { house(X, 0, u < .3); [[-92, 15], [-80, 10], [84, 14], [100, 11]].forEach(([a, r]) => bush(X + a, r)); eyes(X - 93, -10); eyes(X - 78, -6, '#ffe894'); eyes(X + 85, -9); eyes(X + 101, -6); };
const back = X => u => { house(X, ease(ramp01(u, 13.35, 13.95)), u > 13.7); [[-92, 15], [-78, 10]].forEach(([a, r]) => bush(X + a, r)); [-96, -88, -78].forEach((a, i) => disc(X + a, -12 + i * 3, 1, 1, ['#f6c64d', '#ffffff', '#f0605a'][i])); };

/* ---------- 1: the road ahead ---------- */
function signpost() { const X = at(1); contact(X + 18, 0, 60); [24, 70].forEach(a => { R(X + a, -44, 3, 46, METAL[1]); R(X + a, -44, 1, 46, METAL[3]); }); R(X + 8, -106, 82, 64, '#1f6b41'); R(X + 8, -106, 82, 1, '#93cc52'); R(X + 10, -104, 78, 60, '#d3e6cf'); R(X + 11, -103, 76, 58, '#1f6b41');
  [['SHOP', '#f6c64d'], ['HEALTH', '#f0605a'], ['NEWS', '#76c8e8']].forEach(([s, c], i) => { const y = -97 + i * 18; R(X + 17, y, 10, 10, c); R(X + 19, y + 2, 6, 6, mix(c, '#0d1220', .4)); text(s, X + 33, y + 3, '#ffffff'); text('>', X + 77, y + 3, '#ffffff'); }); bush(X - 104, 12); eyes(X - 104, -8); }

/* ---------- 2 and 3: the stops ---------- */
const STOPS = { shop: ['SHOP', '#c98a1c', wall(150, 80, WARM, 6, 26, [[40, 26, 60, .6], [112, 26, 60, .6]], .16)], health: ['HEALTH', '#b3363c', wall(150, 80, TEAL, 7, 24, [[40, 26, 60, .55], [112, 26, 60, .55]], .2)], news: ['NEWS', '#2f6fa0', wall(150, 80, STONE, 7, 20, [[40, 26, 60, .5], [112, 26, 60, .5]], .2)] };
function place(X, k) { const [s, c, w] = STOPS[k]; contact(X - 78, 0, 156); put(w, X - 75, -80); R(X - 79, -86, 158, 7, mix(c, '#0d1220', .3)); R(X - 79, -86, 158, 1, mix(c, '#ffffff', .4)); for (let i = 0; i < 10; i++) { R(X - 79 + i * 16, -56, 14, 7, i % 2 ? '#e8edf0' : c); R(X - 79 + i * 16, -49, 14, 2, i % 2 ? '#a9b6c2' : mix(c, '#0d1220', .3)); } plate(s, X, -72, c === '#c98a1c' ? '#7a4a0c' : c);
  R(X - 66, -47, 54, 38, WOOD[0]); R(X - 64, -45, 50, 34, '#ffd76a'); R(X - 64, -45, 50, 8, '#fff0b4'); R(X + 22, -46, 26, 48, WOOD[0]); R(X + 24, -44, 22, 46, mix(c, '#0d1220', .25)); R(X + 27, -40, 16, 18, '#ffd76a'); R(X + 42, -18, 2, 2, '#ffe894');
  if (k === 'shop') { R(X - 56, -30, 30, 2, WOOD[1]); R(X - 56, -18, 30, 2, WOOD[1]); for (let i = 0; i < 7; i++) R(X - 55 + i * 4.5, -28, 1, 10, WOOD[1]); R(X - 57, -34, 2, 23, WOOD[1]); R(X - 26, -34, 2, 23, WOOD[1]); disc(X - 41, -35, 3, 3, '#a86d3a'); R(X - 44, -39, 2, 2, '#a86d3a'); R(X - 40, -39, 2, 2, '#a86d3a'); }
  if (k === 'health') { R(X - 50, -42, 22, 26, '#ffffff'); R(X - 41, -38, 5, 17, '#cf3a3f'); R(X - 47, -32, 17, 5, '#cf3a3f'); }
  if (k === 'news') { paper(X - 56, -42, 34, 29); text('NEWS', X - 47, -39, '#0f1d33'); R(X - 53, -31, 13, 9, '#3a9cd0'); [0, 1, 2].forEach(i => R(X - 37, -31 + i * 4, 12, 1, '#8a7f70')); R(X - 53, -19, 28, 1, '#8a7f70'); } }
// A tag flies from a stranger's hand to the car, again and again.
const throwTag = (x0, y0, x1, y1, off) => { const p = loop(2.6, .55, off), q = clamp(p * 1.4); if (p < .72) tag(lerp(x0, x1, ease(q)), lerp(y0, y1, q) - Math.sin(q * 3.14) * 16); };
function shop() { const X = at(2); place(X, 'shop'); spy(X - 92, 4); throwTag(X - 80, -14, X - 40, -4, 0); }
const CREW = { shop: [[-98, 0], [98, 1], [66, 1]], health: [[-98, 0], [96, 1]], news: [[-100, 0], [-84, 0], [68, 1], [84, 1], [100, 1]] };
function crowd() { const X = at(3); place(X, stop); CREW[stop].forEach(([a, f], i) => { spy(X + a, 3 + i % 2 * 2, f); throwTag(X + a + (f ? -11 : 11), -14, X + (f ? 26 : -34), -4, i * .31); }); }

/* ---------- 4: one company behind many cameras ---------- */
function network() { const X = at(4), P = [[-82, 'shop'], [0, 'health'], [82, 'news']], hub = -124;
  P.forEach(([a, k], i) => { const c = STOPS[k][1], x = X + a; contact(x - 26, 0, 52); R(x - 25, -34, 50, 35, mix(c, '#0d1220', .55)); R(x - 25, -34, 50, 1, c); R(x - 28, -40, 56, 7, c); R(x - 28, -40, 56, 1, mix(c, '#ffffff', .4)); plate(STOPS[k][0], x, -31, '#0f1d33'); R(x - 18, -19, 14, 12, '#ffd76a'); R(x + 5, -19, 11, 20, WOOD[1]); camera(x + 22, 58, true); line([x + 22, -66], [X, hub + 16], '#a05560', 0); const p = loop(2.2, .5, i / 3); R(lerp(x + 22, X, p) - 1, lerp(-66, hub + 16, p) - 1, 4, 4, '#ff8a7a'); });
  glow(X, hub + 4, 48, '#8a1f28', .9); R(X - 42, hub - 12, 84, 28, '#1a1428'); R(X - 42, hub - 12, 84, 1, '#8d799f'); R(X - 40, hub - 10, 80, 24, '#33264d'); disc(X, hub - 1, 13, 6, '#ffffff'); disc(X + (calm.matches ? 0 : Math.round(Math.sin(T) * 4)), hub - 1, 5, 5, '#b3202a'); disc(X, hub - 1, 2, 2, '#0d1220'); plate('ONE COMPANY', X, hub + 6, '#7a2a35'); }

/* ---------- 5: the same thing in a real street ---------- */
function flock() { const X = at(5), p = loop(6, .5), x = X + 24, flash = !calm.matches && p > .5 && p < .54; camera(X + 100, 84, true); cone(X + 88, -74, x, 96, flash ? 1 : .5); bush(X - 112, 12);
  car(x, 14, '#cf3a3f', { rack: 1, sticker: 1, dent: 1, who: ['#57a644', '#2a1a14', '#e8b98a'] }); const n = calm.matches ? 6 : Math.floor(clamp(p * 1.7) * 6.99), L = X - 118; R(L, -122, 104, 78, '#0d1220'); R(L + 1, -121, 102, 76, '#1b2433'); R(L + 1, -121, 102, 11, '#7a2a35'); text('SEEN AGAIN', L + 6, -118, '#ffffff'); disc(L + 94, -116, 2, 2, '#ff5a4e');
  [['PLATE', 'ABC 123'], ['COLOR', 'RED'], ['ROOF', 'BOX'], ['BACK', 'STICKER'], ['TIME', '8:42'], ['PLACE', 'MAPLE DR']].slice(0, n).forEach(([a, b], i) => { text(a, L + 6, -105 + i * 10, '#98a8b8'); text(b, L + 40, -105 + i * 10, '#ffe894'); }); }

/* ---------- 6: known without a single tag ---------- */
function scanner() { const X = at(6), q = calm.matches ? 8 : Math.round(Math.sin(T * .9) * 40); [-58, 54].forEach(a => { contact(X + a - 2, 2, 9); R(X + a, -62, 5, 64, METAL[1]); R(X + a, -62, 1, 64, METAL[3]); }); R(X - 60, -68, 122, 8, METAL[1]); R(X - 60, -68, 122, 1, METAL[4]); [0, 1, 2, 3, 4, 5].forEach(i => R(X - 50 + i * 20, -65, 6, 2, '#ff5a4e'));
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .7; R(X + q - 5, -60, 11, 72, '#401820'); R(X + q, -60, 1, 72, '#ff5a4e'); g.restore();
  [['SCREEN SIZE', -72, -112, -24], ['TIME ZONE', 62, -112, 14], ['LANGUAGE', -78, -92, -36], ['FONTS', 74, -92, 34]].forEach(([s, a, y, b]) => { line([X + a, y + 9], [X + b, -66], '#8a93a6'); plate(s, X + a, y, '#33415a'); }); plate('HELLO AGAIN! IT IS SAM', X, -130, '#b3202a'); [[-92, 6], [-84, 10], [-100, 11], [-90, 14], [-106, 6]].forEach(([a, y]) => { disc(X + a, y, 4, 3, '#66758a'); disc(X + a, y - 1, 3, 2, '#98a8b8'); }); spy(X + 98, 3, true); }

/* ---------- 7: a diary Sam never wrote ---------- */
const CORK = wall(216, 118, ['#4a2c22', '#6b4228', '#8a5a34', '#a86d3a', '#c08a50'], 5, 9, [[108, 40, 130, .5]], .3);
const PINS = [[-74, -100, '7:10', 'COFFEE', '#f6c64d'], [2, -106, '8:30', 'WORK', '#76c8e8'], [74, -98, '12:40', 'COT SHOP', '#e8962a'], [70, -46, '19:05', 'CLINIC', '#f0605a'], [-76, -48, '23:50', 'AWAKE', '#8d799f']];
function diary() { const X = at(7); R(X - 111, -128, 222, 124, WOOD[1]); R(X - 111, -128, 222, 2, WOOD[4]); put(CORK, X - 108, -125); [-96, 92].forEach(a => R(X + a, -4, 5, 7, WOOD[1])); const n = PINS.length; PINS.forEach(([a, y], i) => { const [b, z] = PINS[(i + 1) % n]; if (i < n - 1) line([X + a, y - 8], [X + b, z - 8], '#e0202c', 3); });
  PINS.forEach(([a, y, t, s, c]) => { paper(X + a - 21, y - 7, 42, 26); R(X + a - 21, y - 7, 42, 9, c); text(t, X + a - t.length * 2, y - 5, '#0f1d33'); text(s, X + a - s.length * 2, y + 8, '#0f1d33'); disc(X + a, y - 8, 2, 2, '#e0202c'); });
  line([X + 50, -40], [X + 34, -52], '#e0202c'); line([X + 56, -82], [X + 34, -66], '#e0202c'); glow(X - 2, -58, 50, '#8a1f28', .8); R(X - 36, -74, 68, 32, '#0d1220'); R(X - 35, -73, 66, 30, '#b3202a'); R(X - 35, -73, 66, 1, '#ff8a7a'); text('OUR GUESS:', X - 21, -68, '#ffd9cf'); text('BABY SOON!', X - 21, -56, '#ffffff'); spy(X + 34, 5, true); }

/* ---------- 8: the auction ---------- */
const HALLWALL = wall(230, 100, PLUM, 9, 24, [[115, 20, 90, .6], [30, 40, 50, .3], [200, 40, 50, .3]], .14);
function auction() { const X = at(8); contact(X - 118, 0, 236); put(HALLWALL, X - 115, -100); R(X - 119, -107, 238, 8, WOOD[1]); R(X - 119, -107, 238, 1, WOOD[4]); plate('FOR SALE: SAM', X, -121, '#b3202a'); lamp(X, -90); g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .4; for (let i = 0; i < 52; i++) R(X - 4 - i * .6, -84 + i, 8 + i * 1.2, 1, '#5a4a20'); g.restore();
  R(X - 20, -30, 40, 31, WOOD[2]); R(X - 23, -33, 46, 4, WOOD[4]); R(X - 23, -33, 46, 1, '#efc584'); R(X - 14, -56, 28, 22, '#b3202a'); R(X - 14, -56, 4, 22, '#7a2a35'); R(X - 9, -56, 23, 1, '#ff8a7a'); text('SAM', X - 4, -51, '#ffffff'); R(X - 6, -42, 16, 1, '#ff8a7a'); R(X - 6, -39, 12, 1, '#ff8a7a');
  [[-96, '$'], [-66, '$$'], [-40, '$'], [44, '$$'], [70, '$'], [98, '$$$']].forEach(([a, s], i) => { const x = X + a, up = calm.matches ? i % 2 : Math.sin(T * 1.7 + i * 2.1) > .1; spy(x, 6 + i % 2 * 3, a > 0); if (up) { R(x + (a > 0 ? -12 : 10), -46, 2, 34, WOOD[4]); plate(s, x + (a > 0 ? -11 : 11), -54, '#f6c64d', '#0f1d33'); } }); }

/* ---------- 9: the wallet ---------- */
const SHOPWALL = wall(216, 96, WARM, 6, 26, [[60, 20, 80, .5], [156, 20, 80, .5]], .12);
const thermo = (x, y) => { R(x, y, 6, 26, '#ffffff'); R(x + 5, y, 1, 26, '#98a8b8'); R(x + 1, y + 4, 4, 8, '#bdeef6'); R(x + 2, y + 16, 2, 8, '#f0605a'); disc(x + 3, y + 27, 3, 3, '#f0605a'); };
function wallet() { const X = at(9); contact(X - 110, 0, 220); put(SHOPWALL, X - 108, -96); R(X - 112, -103, 224, 8, WOOD[1]); R(X - 112, -103, 224, 1, WOOD[4]);
  if (ploy === 'moment') { disc(X - 72, -66, 17, 17, '#0d1220'); disc(X - 72, -66, 15, 15, '#fff6e8'); R(X - 73, -78, 2, 13, '#0f1d33'); line([X - 72, -66], [X - 78, -74], '#0f1d33'); plate('23:50', X - 72, -44, '#33264d'); R(X - 26, -86, 58, 58, '#0d1220'); R(X - 24, -84, 54, 54, '#bdeef6'); R(X - 24, -84, 54, 10, '#b3202a'); text('STILL AWAKE?', X - 21, -82, '#ffffff'); for (let i = 0; i < 6; i++) R(X - 13 + i * 6, -62, 1, 14, WOOD[1]); R(X - 15, -64, 36, 2, WOOD[1]); R(X - 15, -48, 36, 2, WOOD[1]); R(X - 15, -68, 2, 26, WOOD[1]); R(X + 19, -68, 2, 26, WOOD[1]); plate('BUY NOW', X + 3, -40, '#1f6b41'); }
  if (ploy === 'price') [[-70, 'NEIGHBOR', '$20', '#1f6b41'], [6, 'SAM', '$28', '#b3202a']].forEach(([a, s, p, c]) => { R(X + a - 24, -38, 60, 3, WOOD[4]); thermo(X + a - 14, -69); plate(s, X + a + 6, -88, '#33264d'); R(X + a + 1, -66, 32, 17, c); R(X + a + 1, -66, 32, 1, '#ffffff'); g.save(); g.translate(X + a + 6, -62); g.scale(2, 2); text(p, 0, 0, '#ffffff'); g.restore(); });
  if (ploy === 'premium') { car(X - 46, -30, '#76a8f0', {}); R(X - 94, -29, 100, 3, WOOD[4]); paper(X + 14, -92, 50, 52); R(X + 14, -92, 50, 10, '#2f6fa0'); text('INSURANCE', X + 21, -89, '#ffffff'); [['BRAKES', -78], ['SPEED', -69], ['NIGHT', -60]].forEach(([s, y]) => { text(s, X + 18, y, '#0f1d33'); R(X + 52, y, 7, 5, '#e0202c'); }); text('PAY MORE', X + 23, -49, '#b3202a'); }
  R(X + 74, -9, 2, 10, WOOD[1]); person(X + 88, 5, ...SAM); R(X + 60, -24, 21, 14, '#7a4a2a'); R(X + 60, -24, 21, 2, '#c48d52'); R(X + 76, -19, 5, 4, '#f6c64d'); for (let i = 0; i < 4; i++) { const p = loop(2.4, .25 + i * .2, i / 4); coin(X + 66 - p * 58, -26 - Math.sin(p * 3.14) * 8 + p * 24); } spy(X - 4, 8); }

/* ---------- 10: somebody sorts what Sam sees ---------- */
const FACTORY = wall(236, 104, STONE, 8, 22, [[118, 24, 90, .5]], .16);
const post = (x, y, bad) => { R(x - 9, y - 14, 18, 14, '#0d1220'); R(x - 8, y - 13, 16, 12, bad ? '#ffb0a0' : '#d2ec7c'); R(x - 5, y - 10, 2, 2, '#0f1d33'); R(x + 3, y - 10, 2, 2, '#0f1d33'); if (bad) { R(x - 6, y - 12, 3, 1, '#b3202a'); R(x + 3, y - 12, 3, 1, '#b3202a'); R(x - 3, y - 5, 6, 1, '#0f1d33'); R(x - 4, y - 4, 1, 1, '#0f1d33'); R(x + 3, y - 4, 1, 1, '#0f1d33'); } else { R(x - 3, y - 4, 6, 1, '#0f1d33'); R(x - 4, y - 5, 1, 1, '#0f1d33'); R(x + 3, y - 5, 1, 1, '#0f1d33'); } };
function feed() { const X = at(10); contact(X - 120, 0, 240); put(FACTORY, X - 118, -104); R(X - 122, -111, 244, 8, STONE[1]); R(X - 122, -111, 244, 1, STONE[5]); plate('PICKED FOR SAM', X, -124, '#b3202a');
  R(X - 116, -40, 172, 5, '#33415a'); R(X - 116, -40, 172, 1, '#8193a8'); for (let i = 0; i < 18; i++) { const a = calm.matches ? 0 : (T * 12) % 9.5; R(X - 116 + (i * 9.5 + a) % 170, -38, 2, 2, '#98a8b8'); } [-108, -60, 44].forEach(a => R(X + a, -35, 4, 36, '#33415a'));
  for (let i = 0; i < 6; i++) { const p = loop(8, [.05, .3, .2, .95, .54, .75][i], i / 6), q = clamp((p - .46) / .14); if (i % 2) post(X - 108 + p * 156, -40, true); else if (q < 1) post(X - 108 + Math.min(p, .46) * 156, -40 + ease(q) * 28, false); }
  R(X - 46, -90, 40, 50, '#54407f'); R(X - 46, -90, 40, 2, '#c8b3b8'); R(X - 44, -62, 36, 22, '#1a1428'); disc(X - 26, -76, 9, 5, '#ffffff'); disc(X - 26, -76, 3, 3, '#b3202a'); R(X - 52, -14, 34, 15, METAL[1]); R(X - 52, -14, 34, 2, METAL[3]); plate('HIDDEN', X - 35, -9, '#1f6b41');
  R(X + 52, -76, 42, 38, '#0d1220'); R(X + 54, -74, 38, 34, '#5a2030'); post(X + 64, -58, true); post(X + 82, -58, true); post(X + 73, -42, true); R(X + 70, -38, 5, 39, '#33415a'); person(X + 104, 5, ...SAM); glow(X + 84, -52, 46, '#8a1f28', .7); }

/* ---------- 11: everybody closes the bathroom door ---------- */
const COSY = wall(210, 100, WARM, 7, 28, [[60, 20, 90, .6], [150, 20, 90, .6]], .2);
function door() { const X = at(11); contact(X - 108, 0, 216); put(COSY, X - 105, -100); R(X - 109, -107, 218, 8, WOOD[1]); R(X - 109, -107, 218, 1, WOOD[4]); R(X - 105, -4, 210, 4, WOOD[2]); lamp(X - 44, -84); lamp(X + 42, -84);
  R(X - 24, -74, 46, 72, WOOD[0]); R(X - 21, -71, 40, 69, '#2f6fa0'); R(X - 21, -71, 40, 1, '#76a8f0'); R(X - 15, -64, 28, 24, '#25598a'); R(X - 15, -34, 28, 26, '#25598a'); R(X + 13, -36, 4, 4, '#f6c64d'); plate('BATHROOM', X - 1, -84, '#0f1d33'); R(X - 20, -4, 38, 2, '#ffe894'); plate('CLOSED', X - 1, -55, '#1f6b41');
  R(X - 88, -70, 46, 44, WOOD[0]); for (let i = 0; i < 42; i++) R(X - 86 + i, -68, 1, 40, ['#a94a4c', '#cf5a55', '#e07a6a', '#b9524f'][(i >> 1) & 3]); R(X - 92, -73, 54, 3, WOOD[4]); plate('CURTAIN', X - 65, -20, '#0f1d33');
  R(X + 42, -34, 50, 4, WOOD[4]); [46, 84].forEach(a => R(X + a, -30, 3, 28, WOOD[2])); paper(X + 49, -56, 36, 22); for (let i = 0; i < 18; i++) { R(X + 49 + i, -56 + i * .6, 1, 1, '#98a8b8'); R(X + 84 - i, -56 + i * .6, 1, 1, '#98a8b8'); } disc(X + 67, -44, 3, 3, '#b3202a'); plate('SEALED', X + 67, -22, '#0f1d33'); }

/* ---------- 12: the garage ---------- */
const SHED = wall(220, 96, TEAL, 7, 24, [[60, 18, 90, .7], [160, 18, 90, .7]], .22);
function garage() { const X = at(12); contact(X - 112, 0, 224); put(SHED, X - 110, -96); R(X - 114, -103, 228, 8, '#1f5f5a'); R(X - 114, -103, 228, 1, '#93cc52'); plate('GARAGE', X, -117, '#1f6b41'); lamp(X - 40, -82); lamp(X + 40, -82); R(X - 100, -72, 44, 30, WOOD[2]); [[-94, '#ccd6de'], [-84, '#f0605a'], [-74, '#f6c64d'], [-64, '#76c8e8']].forEach(([a, c], i) => { R(X + a, -67, 3, 18, c); R(X + a - 2, -67, 7, 4, mix(c, '#0d1220', .2)); });
  R(X + 66, -38, 40, 38, '#b3363c'); [0, 1, 2].forEach(i => { R(X + 68, -36 + i * 12, 36, 10, '#cf5a55'); R(X + 82, -32 + i * 12, 8, 2, '#f2f6f8'); }); tux(X + 86, -38, T, true);
  if (fix === 'search') { R(X - 34, -84, 78, 34, '#0d1220'); R(X - 32, -82, 74, 30, '#f7fbfa'); R(X - 27, -77, 64, 9, '#dbe9ea'); text('COT?', X - 23, -75, '#0f1d33'); disc(X + 31, -73, 3, 3, '#1f6b41'); text('NOT WRITTEN DOWN', X - 27, -62, '#1f6b41'); }
  if (fix === 'phone') { R(X - 22, -90, 44, 62, '#0d1220'); R(X - 19, -86, 38, 54, '#f7fbfa'); text('LOCATION', X - 16, -82, '#0f1d33'); [['MAPS', 1], ['GAME', 0], ['SHOP', 0]].forEach(([s, on], i) => { const y = -71 + i * 13; text(s, X - 16, y + 1, '#0f1d33'); R(X + 4, y, 12, 7, on ? '#1f6b41' : '#98a8b8'); R(X + (on ? 10 : 5), y + 1, 5, 5, '#ffffff'); }); } }
// Drawn over the car: what each repair does to it.
function repaired() { const X = at(12); if (fix === 'blocker') { for (let a = 0; a < 44; a++) { const r = a / 43 * 3.1416; R(X + Math.cos(r) * 56 - 1, 12 - Math.sin(r) * 58 - 1, 2, 2, '#93cc52'); } [[-1, 0], [1, .4], [-1, .7]].forEach(([d, o]) => { const p = loop(2.4, .7, o), q = p < .5 ? 1 - p * 2 : (p - .5) * 2; tag(X + d * (58 + q * 36), -22 - q * 14 - o * 10); }); }
  if (fix === 'browser') [[-70, 12], [-62, 16], [-78, 17], [-88, 13]].forEach(([a, y]) => { disc(X + a, y, 4, 3, '#66758a'); disc(X + a, y - 1, 3, 2, '#98a8b8'); }); }

/* ---------- 13: three disguises ---------- */
const ROCKFACE = wall(150, 96, STONE, 8, 19, [[70, 10, 100, .4]], .24);
function disguise() { const X = at(13); if (myth === 'vpn') { contact(X - 116, 0, 128); g.save(); g.beginPath(); for (let i = 0; i < 96; i++) g.rect(X - 116 + Math.round((1 - Math.sqrt(1 - ((95 - i) / 96) ** 2)) * 62), -96 + i, 126 - Math.round((1 - Math.sqrt(1 - ((95 - i) / 96) ** 2)) * 124), 1); g.clip(); put(ROCKFACE, X - 126, -95); g.restore(); g.save(); g.beginPath(); g.rect(X - 100, -60, 100, 76); g.clip(); disc(X - 53, 8, 40, 58, '#0d1220'); g.restore(); plate('VPN', X - 53, -66, '#1f6b41'); camera(X + 100, 74, true); cone(X + 88, -64, X + 30, 80, .5); }
  if (myth === 'incognito') { R(X - 116, -84, 78, 62, '#0d1220'); paper(X - 114, -82, 74, 58); text('AT HOME', X - 91, -78, '#0f1d33'); [0, 1, 2].forEach(i => { R(X - 107, -66 + i * 9, 58, 5, '#dbe9ea'); }); text('ALL WIPED', X - 95, -34, '#1f6b41'); [-106, -52].forEach(a => R(X + a, -22, 3, 24, WOOD[2])); camera(X + 100, 74, true); cone(X + 88, -64, X + 22, 90, .5); plate('STILL SEES SAM', X + 58, -104, '#b3202a'); }
  if (myth === 'cookies') { spy(X - 98, 4); throwTag(X - 86, -14, X - 26, -4, 0); throwTag(X - 86, -14, X + 6, -8, .5); [[48, 5], [58, 2], [68, 5]].forEach(([a, y]) => disc(X + a + 18, y, 4, 3, '#98a8b8')); R(X + 98, -44, 2, 40, WOOD[4]); R(X + 92, -6, 14, 9, '#c98a1c'); R(X + 92, -6, 14, 2, '#cf3a3f'); plate('SWEPT CLEAN', X + 66, -62, '#1f6b41'); plate('AND AGAIN...', X - 70, -62, '#b3202a'); } }

/* ---------- Sam's car drives the whole story ---------- */
// Where the car stands at each step. From 7 to 11 it waits behind: the story goes to the people who bought the data.
const ROAD = [88, at(1) - 46, at(2) + 6, at(3) + 4, at(4), at(5) - 260, at(6), at(6), at(6), at(6), at(6), at(12) - 160, at(12), at(13) + 16, at(14) + 92];
const carX = u => { const i = clamp(Math.floor(u), 0, 13); return lerp(ROAD[i], ROAD[i + 1], ease(u - i)); };
const tagsAt = u => u < 1.8 ? 0 : u < 2.5 ? 1 : u < 3.5 ? { shop: 5, health: 4, news: 8 }[stop] : u < 5.6 ? 9 : u < 7 ? 0 : u < 11.6 ? 9 : u < 12.5 ? { browser: 1, blocker: 0, search: 2, phone: 2 }[fix] : u < 13.5 ? { incognito: 3, vpn: 3, cookies: 2 }[myth] : 0;
function drive(u) { const x = carX(u), y = 14 + (calm.matches || Math.abs(u - Math.round(u)) < .02 ? 0 : Math.round(Math.sin(x / 7) * .6)); car(x, y, '#f6c64d', { tags: tagsAt(u), empty: u < .3 || u > 13.7, sticker: u < 11.8, dent: u < 11.8, beam: u > .4 && u < 6.5 }); if (u > 12.5 && u < 13.5 && myth === 'incognito') { R(x + 1, y - 27, 7, 3, '#0d1220'); R(x - 4, y - 32, 12, 2, '#0d1220'); R(x - 2, y - 36, 8, 4, '#0d1220'); } if (u > 11.5 && u < 12.5) repaired(); }

// What the tags tell runs under the road, to the buildings of steps 7 to 10. After the garage the pipe is dry.
function under(cx) { const end = at(10) + 40; R(cx, 40, W, 9, '#0d1220'); R(cx, 41, W, 7, '#33264d'); R(cx, 41, W, 1, '#8d799f'); for (let k = Math.floor(cx / 80); k * 80 < cx + W; k++) R(k * 80, 38, 5, 13, '#54407f'); for (let k = Math.floor((cx - 40) / 40); k * 40 < cx + W; k++) { const x = k * 40 + loop(1.6, .3) * 40; if (x < end) R(x, 43, 6, 3, k & 1 ? '#ff8a7a' : '#ffe894'); } }
const PLACES = [[at(0), 120, front(at(0))], [at(1), 120, signpost], [at(2), 110, shop], [at(3), 120, crowd], [at(4), 130, network], [at(5), 130, flock], [at(6), 120, scanner], [at(7), 120, diary], [at(8), 125, auction], [at(9), 120, wallet], [at(10), 130, feed], [at(11), 115, door], [at(12), 120, garage], [at(13), 130, disguise], [at(14), 120, back(at(14))]];

/* ---------- small pictures below the story ---------- */
const SIGN = {
  globe() { disc(10, 9, 8, 8, '#3a9cd0'); R(3, 6, 5, 4, '#93cc52'); R(9, 3, 6, 5, '#93cc52'); R(11, 11, 4, 4, '#93cc52'); R(5, 3, 3, 1, '#d8f0fa'); },
  shield() { R(3, 1, 14, 9, '#57a644'); for (let i = 0; i < 7; i++) R(3 + i, 10 + i, 14 - i * 2, 1, '#57a644'); tick(6, 4); },
  lens() { disc(8, 7, 7, 7, '#f6c64d'); disc(8, 7, 5, 5, '#bdeef6'); R(5, 4, 3, 1, '#ffffff'); for (let i = 0; i < 5; i++) R(13 + i, 12 + i, 3, 2, '#c98a1c'); },
  chat() { R(1, 1, 14, 9, '#3a9cd0'); R(3, 10, 3, 2, '#3a9cd0'); R(3, 4, 9, 1, '#ffffff'); R(3, 6, 6, 1, '#ffffff'); R(8, 11, 11, 5, '#ccd6de'); R(15, 16, 2, 2, '#ccd6de'); },
  key() { disc(5, 8, 5, 5, '#f6c64d'); disc(5, 8, 2, 2, '#21141b'); R(10, 7, 9, 3, '#f6c64d'); R(14, 10, 2, 3, '#f6c64d'); R(17, 10, 2, 4, '#f6c64d'); },
  fedi() { const P = [[3, 5], [16, 5], [10, 14]]; P.forEach(([x, y], i) => { const [a, b] = P[(i + 1) % 3]; line([x, y], [a, b], '#ccd6de'); }); P.forEach(([x, y], i) => disc(x, y, 3, 3, ['#8a5cc7', '#57a644', '#f0605a'][i])); },
  same() { [[1, 1], [11, 1], [1, 10], [11, 10]].forEach(([x, y]) => { R(x, y, 8, 7, '#98a8b8'); R(x + 1, y + 2, 2, 2, '#0f1d33'); R(x + 5, y + 2, 2, 2, '#0f1d33'); }); },
  onion() { disc(10, 11, 8, 6, '#8a5cc7'); disc(10, 11, 5, 5, '#c8b3e8'); disc(10, 11, 2, 4, '#8a5cc7'); R(9, 1, 2, 5, '#57a644'); },
  house() { for (let i = 0; i < 8; i++) R(9 - i, 1 + i, 2 + i * 2, 1, '#cf3a3f'); R(4, 8, 12, 9, '#ccd6de'); R(6, 10, 3, 3, '#f6c64d'); R(11, 11, 3, 6, '#5b3a22'); }
};
$$('[data-sign]').forEach(c => { g = c.getContext('2d'); SIGN[c.dataset.sign](); });

/* ---------- camera, labels, loop ---------- */
const stage = $('#stage'), cv = $('#world'), ctx = cv.getContext('2d'), steps = $$('.step'), cards = steps.map(s => $('.card', s)), labels = $$('#labels [data-at]').map(el => ({ el, x: +el.dataset.x, y: +el.dataset.y, a: el.dataset.at.split(' ').map(Number) }));
// Where the camera looks at each step, in order. Adding a step in the middle shifts everything after it.
const SCENE = [[8, -50], [354, -42], [700, -40], [1050, -40], [1400, -62], [1750, -56], [2100, -58], [2450, -62], [2800, -56], [3150, -46], [3500, -56], [3850, -50], [4200, -48], [4550, -44], [4908, -46]];
let W, H, px, wide, anchors, ends, cams, visible = true;
const upright = matchMedia('(max-width:639px),(max-width:899px) and (orientation:portrait)');
function layout() {
  const dpr = devicePixelRatio || 1, vw = innerWidth, vh = $('#view').clientHeight;
  wide = !upright.matches;
  const k = Math.max(1, wide && vh < 520 ? Math.round(Math.max(vw * dpr / 620, vh * dpr / 300)) : wide ? Math.round(Math.max(vw * dpr / 480, vh * dpr / 330)) : Math.max(1, Math.round(vw * dpr / 262)));
  px = k / dpr; W = Math.ceil(vw / px); H = Math.ceil(vh / px); cv.width = W; cv.height = H; cv.style.width = W * px + 'px'; cv.style.height = H * px + 'px';
  const top = stage.getBoundingClientRect().top + scrollY, nav = 56, gap = 12, safeTop = nav + gap, safeBottom = vh - gap;
  const cardTops = [];
  anchors = []; ends = [];
  cards.forEach((c, i) => {
    const r = c.getBoundingClientRect(), y = r.top + scrollY, h = r.height, step = c.closest('.step'), stepTop = step.getBoundingClientRect().top + scrollY;
    let startTop, start, end;
    if (i === 0) { start = top; end = Math.max(start, y + h - safeBottom); startTop = y - stepTop; }
    else {
      const centeredTop = wide ? (vh + nav - h) / 2 : vh - h - gap;
      if (h <= safeBottom - safeTop) { startTop = centeredTop; start = end = y - startTop; }
      else {
        // A tall card cannot fit below the picture. Start with its heading visible, then let
        // the page scroll it naturally while keeping this scene still until the card is read.
        startTop = wide ? safeTop : Math.max(safeTop, vh * .35);
        start = y - startTop; end = y + h - safeBottom;
      }
    }
    cardTops.push(startTop); anchors.push(start); ends.push(end);
    step.style.scrollMarginTop = `${stepTop - start}px`;
  });
  cams = cards.map((c, i) => { const r = c.getBoundingClientRect(); const [x, y] = SCENE[i]; let fx, fy; if (i === 0) { fx = wide ? W * .73 : W / 2; fy = wide ? H * .6 : H * .77; } else if (wide) { fx = Math.max(130, (vw - r.width - vw * .05) / 2 / px); fy = (vh + nav) / 2 / px; } else { fx = W / 2; fy = (nav + cardTops[i]) / 2 / px; } return [x - fx, y - fy]; });
}
function readU() {
  const s = scrollY;
  if (s <= ends[0]) return 0;
  for (let i = 1; i < anchors.length; i++) {
    if (s < anchors[i]) { const a = ends[i - 1], b = anchors[i], f = b > a ? clamp((s - a) / (b - a)) : 1; return i - 1 + ramp01(f, .1, .92); }
    if (s <= ends[i]) return i;
  }
  return anchors.length - 1;
}
let U = null;
function frame(ms) { requestAnimationFrame(frame); if (!visible) return; const t = calm.matches ? 10 : ms / 1000; let u = readU(); if (calm.matches) u = Math.round(u); if (U === null || calm.matches || Math.abs(u - U) > 2) U = u; else U += (u - U) * .16; if (Math.abs(U - u) < .0005) U = u; draw(U, t); }
const HILLS = [[.2, 58, 40, 90, 11], [.4, 36, 26, 52, 23], [.65, 16, 14, 34, 37]];
let sky, skyKey;
function backdrop(cx, cy, u, t, day) { // dusk, night, a red night while the diary is sold, then sunrise
  const stops = [[0, '#1b2450', '#4a3a68', '#c0685c'], [1, '#101b3c', '#2c2f5c', '#6a4668'], [2, '#081226', '#10294a', '#1f4a6c'], [6, '#081226', '#10294a', '#1f4a6c'], [7, '#0d0a1c', '#28152f', '#54233a'], [10, '#0d0a1c', '#28152f', '#54233a'], [11, '#081226', '#1a2c52', '#3a4a78'], [12.4, '#1b2f5e', '#5a4a78', '#b8706a'], [13.2, '#2b78ab', '#8fb9bf', '#ffd191'], [14, '#3a9ad2', '#7cc4e2', '#c2ecf0'], [99, '#3a9ad2', '#7cc4e2', '#c2ecf0']]; let i = 0; while (i < stops.length - 2 && u > stops[i + 1][0]) i++;
  const q = Math.round(ramp01(u, stops[i][0], stops[i + 1][0]) * 40) / 40, key = [i, q, W, H].join();
  if (key !== skyKey) { skyKey = key; const A = rgb(mix(stops[i][1], stops[i + 1][1], q)), M = rgb(mix(stops[i][2], stops[i + 1][2], q)), B = rgb(mix(stops[i][3], stops[i + 1][3], q)), N = 12, cols = Array.from({ length: N + 1 }, (_, k) => A.map((v, c) => k < N * .55 ? lerp(v, M[c], k / N / .55) : lerp(M[c], B[c], (k / N - .55) / .45))); sky = g.createImageData(W, H);
    for (let y = 0, o = 0; y < H; y++) { const v = y / H * N; for (let x = 0; x < W; x++, o += 4) { const c = cols[clamp(Math.floor(v + BAYER[(y & 3) * 4 + (x & 3)] + .5), 0, N)]; sky.data[o] = c[0]; sky.data[o + 1] = c[1]; sky.data[o + 2] = c[2]; sky.data[o + 3] = 255; } } }
  g.putImageData(sky, 0, 0); const clear = 1 - ramp01(u, 11.6, 12.4);
  if (clear > 0) { g.globalAlpha = clear; for (let k = 0; k < 110; k++) { const sx = Math.floor((hash(k, 1) * W * 1.4 - cx * .06 + W * 14) % (W * 1.4)), sy = Math.floor(hash(k, 2) * H * .8), big = hash(k, 3) > .93; if (!calm.matches && hash(k, 6) > .8 && Math.sin(t * 2 + k) > .6) continue; R(sx, sy, 1, 1, big ? '#fff6cf' : '#8fb8cc'); if (big) { R(sx - 1, sy, 3, 1, '#8fb8cc'); R(sx, sy - 1, 1, 3, '#8fb8cc'); } } const mx = W * (wide ? .52 : .7) - cx * .03, my = wide ? 26 : 40; g.globalAlpha = clear * ramp01(u, .6, 1.4); glow(mx + 33, my + 33, 90, '#2f5a72', .7 * clear * ramp01(u, .6, 1.4)); g.globalAlpha = clear * ramp01(u, .6, 1.4); put(MOON, mx, my); g.globalAlpha = 1; }
  const sun = ramp01(u, 12.7, 13.8); if (sun > 0) { const sy = H * .8 - sun * H * .58; glow(W * .14, sy, 80, '#c98a40', .8); disc(W * .14, sy, 14, 14, '#fff6cf'); }
  for (let k = 0; k < 7; k++) { const c = CL[k % 3], p = .12 + hash(k, 12) * .15, sx = (((hash(k, 14) * (W + 260) + (calm.matches ? 0 : t * (1 + p * 9)) - cx * p) % (W + 260)) + W + 260) % (W + 260) - 160; g.globalAlpha = .85; put(day > .5 ? c.day : c.night, sx, 8 + k * H * .055); } g.globalAlpha = 1;
  HILLS.forEach(([p, up, amp, wl, s], k) => { const base = -cy - up * .7, c = mix(mix('#16344e', '#0f2a3a', k / 2), mix('#8fc4cc', '#4d9a63', k / 2), day), c2 = mix(c, '#ffffff', .12); for (let x = 0; x < W; x++) { const y = Math.round(base - noise((x + cx * p) / wl + s, s) * amp - noise((x + cx * p) / 9 + s, s) * 3); R(x, y, 1, H - y, c); R(x, y, 1, 2, c2); } }); }
const TUFTS = Array.from({ length: 620 }, (_, i) => [-400 + i * 9.5 + Math.round(hash(i, 50) * 7), hash(i, 52)]);
function ground(cx, day) { const n = c => mix(mix(c, '#132444', .62), c, day), [a, b, c, r, r2, r3] = [LEAF[2], LEAF[4], LEAF[3], '#a08a6a', '#c4ae88', '#7d6a50'].map(n); R(cx, 0, W, 26, a); R(cx, 0, W, 2, b); R(cx, 8, W, 9, r); R(cx, 8, W, 1, r2); R(cx, 16, W, 1, r3); for (let x = Math.floor(cx / 13) * 13; x < cx + W; x += 13) { R(x, 11, 5, 1, r3); R(x + 6, 14, 4, 1, r2); }
  TUFTS.forEach(([x, k]) => { if (x < cx || x > cx + W) return; R(x, -2, 1, 3, b); R(x + 2, -1, 1, 2, c); R(x + 4, 20 + k * 4, 2, 1, c); if (k > .8) R(x, -3, 2, 2, n(k > .9 ? '#ffffff' : '#f6c64d')); }); }
function soil(x0, y0) { const y1 = y0 + H; for (let ty = Math.floor(Math.max(y0, 24) / 256) * 256; ty < y1; ty += 256) for (let tx = Math.floor(x0 / 256) * 256; tx < x0 + W; tx += 256) { const cut = Math.max(0, 24 - ty); g.drawImage(ready(SOIL), 0, cut, 256, 256 - cut, tx, ty + cut, 256, 256 - cut); } for (let x = x0; x < x0 + W; x++) R(x, 24, 1, 1 + hash(x, 4) * 7, LEAF[1]); }
function draw(u, t) { g = ctx; T = t; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const i = Math.min(cams.length - 2, Math.floor(u)), f = ease(u - i), cx = Math.round(lerp(cams[i][0], cams[i + 1][0], f)), cy = Math.round(lerp(cams[i][1], cams[i + 1][1], f)), day = ramp01(u, 12.5, 13.6);
  backdrop(cx, cy, u, t, day); g.translate(-cx, -cy); ground(cx, day); soil(cx, cy); under(cx);
  for (let k = Math.floor(cx / GAP) - 1; k * GAP < cx + W; k++) if (k >= 0 && k < 13) { lamppost(k * GAP + 160); bush(k * GAP + 186, 11); if (day < .5) eyes(k * GAP + 186, -8); }
  PLACES.forEach(([x, r, fn]) => { if (x + r > cx && x - r < cx + W) fn(u); }); drive(u);
  g.setTransform(1, 0, 0, 1, 0, 0);
  labels.forEach(l => { const on = u >= l.a[0] && u <= l.a[1] && l.x > cx && l.x < cx + W; l.el.classList.toggle('on', on); if (!on) return; const hw = l.el.offsetWidth / 2, x = clamp((l.x - cx) * px, hw + 6, innerWidth - hw - 6), y = (l.y - cy) * px; l.el.style.transform = `translate(${Math.round(x - hw)}px,${Math.round(y - 14)}px)`; });
}

/* ---------- buttons: which stop, which use, which repair, which disguise ---------- */
const picks = { stop: v => { stop = v; }, ploy: v => { ploy = v; }, fix: v => { fix = v; }, myth: v => { myth = v; } };
Object.entries(picks).forEach(([k, set]) => $$(`button[data-${k}]`).forEach(b => b.addEventListener('click', () => { const v = b.dataset[k]; set(v); $$(`button[data-${k}]`).forEach(o => o.setAttribute('aria-pressed', o === b)); $$(`p[data-${k}]`).forEach(p => p.hidden = p.dataset[k] !== v); refit(); })));

/* ---------- Sam's car drives along the top to show how far you are ---------- */
const roll = $('#roll'); roll.width = 19; roll.height = 12; g = roll.getContext('2d'); R(4, 0, 9, 5, '#f6c64d'); R(5, 1, 3, 3, '#16355c'); R(9, 1, 3, 3, '#16355c'); R(0, 4, 19, 5, '#f6c64d'); R(0, 4, 19, 1, '#fff6cf'); [5, 14].forEach(x => { disc(x, 9, 3, 2, '#0d1220'); R(x - 1, 8, 2, 2, '#ccd6de'); });
// Stop at each visible section link; hide the car when that link is inside a closed phone menu.
const track = () => {
  const max = document.documentElement.scrollHeight - innerHeight, visible = a => a.getClientRects().length && getComputedStyle(a).visibility === 'visible';
  const targets = $$('#links a[href^="#"], .keep').map(a => { const el = document.getElementById(a.hash.slice(1)); if (!el) return null; const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0; return { a, el, y: clamp(el.getBoundingClientRect().top + scrollY - margin, 0, max) }; }).filter(Boolean).sort((a, b) => a.y - b.y);
  let current = targets.filter(t => t.y <= scrollY + 2).at(-1);
  if (current) { current = targets.find(t => t.el === current.el && visible(t.a)); if (!current) { roll.style.visibility = 'hidden'; return; } }
  roll.style.visibility = 'visible';
  const stops = [{ y: 0, x: 0 }], seen = new Set(), nav = roll.offsetParent.getBoundingClientRect();
  for (const t of targets) { if (seen.has(t.el)) continue; const link = targets.find(o => o.el === t.el && visible(o.a)); if (!link) continue; seen.add(t.el); const r = link.a.getBoundingClientRect(); stops.push({ y: t.y, x: r.left + r.width / 2 - nav.left - roll.offsetWidth / 2 }); }
  stops.push({ y: max, x: innerWidth - roll.offsetWidth - 4 }); stops.sort((a, b) => a.y - b.y);
  let i = stops.findIndex((s, i) => s.y <= scrollY && (stops[i + 1]?.y ?? max) >= scrollY); if (i < 0) i = stops.length - 2;
  const a = stops[i], b = stops[i + 1] || a, p = a === b || a.y === b.y ? 0 : clamp((scrollY - a.y) / (b.y - a.y)), x = lerp(a.x, b.x, p);
  roll.style.transform = `translateX(${x}px)`;
};
addEventListener('scroll', track, { passive: true }); $('#links').addEventListener('toggle', track);
const pause = $('#motion'); function setMotion() { const off = calm.matches; document.documentElement.classList.toggle('calm', off); $('span', pause).textContent = pause.title = off ? 'Play motion' : 'Pause motion'; }
pause.addEventListener('click', () => { choice = calm.matches ? 'on' : 'off'; store.set(choice); setMotion(); track(); }); quiet.addEventListener('change', setMotion); setMotion();
$('#links').addEventListener('click', e => { if (e.target.closest('a')) $('#links').hidePopover?.(); });
const refit = () => { layout(); track(); }; let size = ''; addEventListener('resize', () => { const s = [innerWidth, $('#view').clientHeight, devicePixelRatio].join(); if (s !== size) { size = s; refit(); } }); // a phone also reports a resize when its address bar slides away
addEventListener('load', refit); document.fonts?.ready.then(refit);
new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(stage);
refit(); requestAnimationFrame(frame);
const idle = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 60)), rest = d => { const until = performance.now() + Math.min(12, d.timeRemaining()); while (unpainted.length && performance.now() < until) ready(unpainted.shift()); if (unpainted.length) idle(rest); }; idle(rest);
})();
