/* One small town. Scrolling moves a camera through it, from night to morning; `u` is the step the reader is on
   (u = 3 means step 3 is in place, 3.5 is halfway to step 4). Every drawing is a function of u.
   World units are art pixels. y = 0 is the ground, negative is up. Below the house is the inside of the server.
   The helpers, the penguin, the sky sprites and the camera come from ../linux-free-software/world.js. */
(async () => {
'use strict';
// The words come first: this waits until the browser says it has shown them, and then hands control back now and then, so a slow phone never freezes.
// Touching a canvas earlier makes the page wait for the graphics process to start.
const breathe = () => new Promise(go => setTimeout(go)); await new Promise(go => { new PerformanceObserver(go).observe({ type: 'paint', buffered: true }); setTimeout(go, 1000); }); await breathe();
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
// Drawn in software: these pictures are tiny, and starting the graphics card would freeze a slow phone for a moment.
const pen = c => c.getContext('2d', { willReadFrequently: true });
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// Painting every sprite at once would freeze a phone, so each waits until it is first drawn or the browser is idle.
// A frame paints until `until` at most and goes on in the next one. `late` says that something in this frame isn't painted yet.
// Until the first whole picture (`unveiled`), a frame stops at that point, because nobody can see it yet.
let until = Infinity, late = false, unveiled = false;
const HALT = {}, unfinished = () => { late = true; if (!unveiled) throw HALT; };
const unpainted = [], ready = c => { if (c.paint) { c.paint(until); if (c.paint) unfinished(); } return c; };
function make(w, h, fn) { // fn(x, y) returns '#rrggbb' or null
  const c = canvas(w, h), seen = {}; unpainted.push(c); let y = 0, im; c.paint = until => { // stops between rows when its time is up
    for (; y < h; y++) { if (performance.now() > until) return; im ||= pen(c).createImageData(w, h); for (let x = 0; x < w; x++) { const col = fn(x, y); if (!col) continue;
      const [r, gg, b] = seen[col] ||= rgb(col), i = (y * w + x) * 4; im.data[i] = r; im.data[i + 1] = gg; im.data[i + 2] = b; im.data[i + 3] = 255; } }
    pen(c).putImageData(im, 0, 0); im = c.paint = null; };
  return c;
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
function glow(x, y, r, c, a = 1) { const k = c + r; let tint; const s = glowCache[k] ||= make(2 * r, 2 * r, (i, j) => { const v = clamp(1 - Math.hypot(i - r + .5, j - r + .5) / r) ** 1.6; tint ||= [0, 1, 2, 3, 4, 5, 6, 7].map(n => mix('#000000', c, Math.min(1, n / 6)));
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
const C5 = ['#f0605a', '#f6c64d', '#93cc52', '#76c8e8', '#e8762a'];
const HUB = [120, 60], knot = (i, r) => { const a = i / 8 * 6.283 + .2; return [HUB[0] + Math.cos(a) * 106 * r, HUB[1] + Math.sin(a) * 50 * r]; };
const thread = (a, b, sag, p) => { const x = lerp(a[0], b[0], p), y = lerp(a[1], b[1], p), s = Math.sin(p * 3.1416) * sag; return [lerp(x, HUB[0], s), lerp(y, HUB[1], s)]; };
const spin = (a, b, sag, c) => { const n = Math.ceil(Math.hypot(a[0] - b[0], a[1] - b[1])); for (let i = 0; i <= n; i++) { const [x, y] = thread(a, b, sag, i / n); R(x, y, 1, 1, c); } };
const hut = (x, y, c) => { x = Math.round(x); y = Math.round(y); for (let i = 0; i < 6; i++) R(x - 1 - i, y - 9 + i, 2 + i * 2, 1, c); R(x - 5, y - 3, 10, 8, '#ccd6de'); R(x + 3, y - 3, 2, 8, '#98a8b8'); R(x - 3, y - 1, 3, 3, '#f6c64d'); R(x + 1, y, 2, 5, '#5b3a22'); };

await breathe();
/* ---------- parts of the town ---------- */
const NIGHTWOOD = ['#141c30', '#1f2b45', '#2e3f5c', '#455a76', '#6b8199'], WARM = ['#2a1a1c', '#4a2c22', '#74482b', '#a86d3a', '#d79a54', '#f3c67c'], STONE = ['#1a2036', '#2a3450', '#3f4d6b', '#5b6c89', '#8193a8', '#b3c1cc'], TEAL = ['#10262c', '#1a3b40', '#2a5857', '#437a70', '#74a488', '#b9d09c'], PLUM = ['#1a1428', '#2b2140', '#43335c', '#62507c', '#8d799f', '#c8b3b8'], DAYSTONE = ['#5b6c89', '#7688a0', '#94a5b5', '#b3c1cc', '#d3dde2', '#eef3f3'];
// Walls are laid in courses. Light is worked out once per block, so it falls in blocks and never in noise.
const wall = (w, h, pal, ch, cw, lamps, base) => { const block = {}; return make(w, h, (x, y) => { const row = Math.floor(y / ch), off = (row & 1) * (cw >> 1) + Math.floor(hash(row, cw) * 4), col = Math.floor((x + off) / cw), xx = (x + off) % cw, yy = y % ch;
  let v = block[row * 99 + col] ??= lamps.reduce((v, [lx, ly, r, s]) => v + s * clamp(1 - Math.hypot(col * cw - off + cw / 2 - lx, (row * ch + ch / 2 - ly) * 1.2) / r), base + (hash(col, row * 7) - .5) * .1); if (yy === 0) v += .1; if (yy === ch - 1 || xx === cw - 1) v -= .16; return pal[clamp(Math.floor(v * pal.length), 0, pal.length - 1)]; }); };
const roof = (w, h, pal, inner) => make(w, h, (x, y) => { const a = Math.abs(x + .5 - w / 2), e = 4 + y * (w / 2 - 4) / h; if (a > e) return null; if (inner && a < e - 7 && y > 7) return hash(Math.floor(x / 9), 5) > .5 ? pal[1] : pal[0]; const row = Math.floor(y / 6), yy = y % 6, xx = (x + (row & 1) * 5) % 10; return pal[clamp((x < w / 2 ? 3 : 2) + (yy === 0 ? 1 : 0) - (yy === 5 || xx === 9 ? 1 : 0) - (hash(Math.floor((x + (row & 1) * 5) / 10), row) > .75 ? 1 : 0), 0, pal.length - 1)]; });
const ROOFRED = ['#33182a', '#54233a', '#7d3344', '#a94a4c', '#d5735c'];
const lamp = (x, y) => { R(x, y - 6, 1, 5, '#1b2433'); R(x - 3, y - 1, 7, 2, '#66758a'); R(x - 2, y + 1, 5, 4, '#ffe894'); R(x - 1, y + 2, 3, 2, '#ffffff'); };
const person = (x, y, shirt, hair, skin, sit) => { x = Math.round(x); y = Math.round(y); const h = sit ? 0 : 9; if (sit) { R(x - 4, y - 5, 12, 4, '#33415a'); R(x + 5, y - 4, 3, 5, '#33415a'); R(x + 5, y, 5, 2, '#1b2433'); } else { R(x - 4, y - 9, 3, 9, '#33415a'); R(x + 1, y - 9, 3, 9, '#2a3650'); R(x - 5, y - 1, 5, 2, '#1b2433'); R(x + 1, y - 1, 5, 2, '#1b2433'); }
  const b = y - h - (sit ? 16 : 12); R(x - 5, b, 10, 13, shirt); R(x - 5, b, 10, 1, mix(shirt, '#ffffff', .35)); R(x + 3, b + 1, 2, 12, mix(shirt, '#0d1220', .3)); R(x - 1, b - 2, 3, 2, mix(skin, '#5b2a1a', .3)); R(x - 4, b - 10, 8, 8, skin); R(x + 3, b - 9, 1, 7, mix(skin, '#5b2a1a', .25)); R(x - 5, b - 12, 10, 4, hair); R(x - 5, b - 9, 2, 5, hair); R(x + 1, b - 7, 1, 2, '#1b2433'); return b; };
const handheld = (x, y, c = '#bdeef6') => { R(x, y, 6, 9, '#1b2433'); R(x + 1, y + 1, 4, 6, c); };
FONT['?'] = '71202'; FONT['#'] = 57575;
// A call is a speech bubble that says what it wants. Green with a lock: private. Gray: a stranger.
const call = (x, y, s = 'ANNA?', c = '#ffe894') => { const w = s.length * 4 + 5; x = Math.round(x - w / 2); y = Math.round(y) - 6; R(x - 1, y, w + 2, 11, '#0d1220'); R(x, y - 1, w, 13, '#0d1220'); R(x, y, w, 11, c); R(x, y, w, 1, mix(c, '#ffffff', .6)); R(x + 4, y + 11, 5, 2, '#0d1220'); R(x + 5, y + 11, 3, 1, c); text(s, x + 3, y + 3, '#0f1d33'); };
const OK = '#93cc52', ODD = '#8a93a6';
const phone = (x, y, c = '#cf3a3f') => { R(x - 8, y - 7, 16, 7, c); R(x - 8, y - 7, 16, 1, mix(c, '#ffffff', .4)); R(x - 9, y - 12, 18, 3, mix(c, '#000000', .25)); R(x - 10, y - 11, 5, 4, c); R(x + 5, y - 11, 5, 4, c); disc(x, y - 4, 2, 2, '#ffffff'); };
const pole = (x, h = 92) => { R(x - 2, -h, 4, h + 2, WOOD[1]); R(x - 2, -h, 1, h + 2, WOOD[3]); R(x - 10, -h + 6, 20, 3, WOOD[2]); [-9, 7].forEach(a => R(x + a, -h + 3, 2, 3, '#ccd6de')); };
const laptop = (x, y, on = true) => { R(x - 12, y - 18, 24, 16, '#1b2433'); R(x - 11, y - 17, 22, 13, on ? '#16355c' : '#0b1220'); if (on) ['#93cc52', '#f6c64d', '#76c8e8'].forEach((c, i) => { R(x - 8, y - 15 + i * 4, 2, 2, c); const w = calm.matches ? 9 : 6 + Math.round(3 * (1 + Math.sin(T * 2 + i * 2))); R(x - 4, y - 15 + i * 4, w, 2, '#ccd6de'); }); R(x - 14, y - 3, 28, 3, METAL[2]); R(x - 14, y - 3, 28, 1, METAL[4]); R(x + 9, y - 2, 2, 1, on ? '#93cc52' : '#66758a'); };
const loop = (len, still = .5, off = 0) => calm.matches ? still : (T / len + off) % 1;
const walk = (P, k) => { const n = P.length - 1, i = Math.min(n - 1, Math.floor(k * n)), f = k * n - i; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; };
const line = (a, b, c, sag = 0) => { const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))); for (let i = 0; i <= n; i++) R(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n) + Math.sin(i / n * 3.1416) * sag, 1, 1, c); };
const contact = (x, y, w) => R(x, y, w, 2, '#00000055');
let room = 'photos', way = 'tunnel', pack = 'none';

/* ---------- 1: lift the cloud and there is a building ---------- */
const DEPOT = wall(220, 84, STONE, 7, 18, [[40, 30, 60, .5], [110, 30, 60, .5], [180, 30, 60, .5]], .16);
const FOGS = cloud(310, 104, 5)(['#54759a', '#7f9dba', '#acc4d6', '#d7e5ec', '#f7fbfa']);
// When the building goes bad, four branches grow out of it: the cause, then what it means for you.
let trouble = 0, grown = 1, bad = 'down'; // `grown` folds the branches away while the building stays red
const ICON = {
  down(x, y) { R(x, y, 26, 18, '#66758a'); R(x + 2, y + 2, 22, 14, '#0b1220'); R(x + 9, y + 18, 8, 3, '#66758a'); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832; R(x + 12 + Math.cos(a) * 5, y + 8 + Math.sin(a) * 5, 2, 2, ((calm.matches ? 0 : Math.floor(T * 6)) + 8 - i) % 8 < 3 ? '#ffffff' : '#33415a'); } },
  lost(x, y) { R(x + 1, y, 24, 21, '#ffffff'); R(x + 3, y + 2, 20, 15, '#8a93a6'); for (let i = 0; i < 11; i++) { R(x + 7 + i, y + 4 + i, 3, 1, '#b3202a'); R(x + 17 - i, y + 4 + i, 3, 1, '#b3202a'); } },
  leak(x, y) { R(x, y + 2, 18, 19, '#ffffff'); disc(x + 6, y + 7, 2, 2, '#3a7fc0'); R(x + 3, y + 10, 7, 3, '#3a7fc0'); [15, 18].forEach(a => R(x + 3, y + a, 12, 1, '#8a93a6')); R(x + 13, y + 10, 13, 10, '#b3202a'); R(x + 13, y + 10, 13, 1, '#f0605a'); R(x + 19, y + 13, 2, 4, '#ffffff'); R(x + 22, y + 2, 2, 8, '#ccd6de'); R(x + 16, y + 1, 8, 2, '#ccd6de'); R(x + 16, y + 2, 2, 3, '#ccd6de'); },
  rules(x, y) { [[1, 2], [9, 4], [17, 6]].forEach(([a, n]) => { for (let i = 0; i < n; i++) { const b = y + 18 - i * 3; R(x + a, b, 8, 3, '#b8651b'); R(x + a, b, 7, 2, '#f6c64d'); R(x + a + 1, b, 4, 1, '#fff6cf'); } }); }
};
const BRANCH = [['down', 'BREAKS', 'YOU WAIT'], ['lost', 'LOSES FILES', 'ALL GONE'], ['leak', 'THIEVES', 'IT LEAKS'], ['rules', 'NEW RULES', 'YOU PAY']];
function graph(X) { const k = Math.min(trouble, grown); if (k <= 0) return; const reach = clamp((k - .15) / .35), up = clamp((k - .45) / .3), bus = -102, red = on => on ? '#ff8a7a' : '#8a4a55';
  const wire = (x, c, w) => { R(X - (w >> 1), bus, w, 14, c); const e = (x - X) * reach; R(Math.min(X, X + e) - (w >> 1), bus, Math.abs(e) + w, w, c); if (up) R(x - (w >> 1), bus - 42 * up, w, 42 * up + 1, c); };
  const at = i => X - 84 + i * 56; BRANCH.forEach(([n], i) => n !== bad && wire(at(i), red(false), 2)); BRANCH.forEach(([n], i) => n === bad && wire(at(i), red(true), 4)); if (k < .8) return;
  BRANCH.forEach(([n, cause, end], i) => { const x = at(i), on = n === bad; if (on) glow(x, -134, 40, '#8a2a35', .9); plate(cause, x, -117, on ? '#b3202a' : '#4a2a38'); R(x - 17, -147, 34, 27, on ? '#ffe894' : '#4a5a74'); R(x - 16, -146, 32, 25, '#132444'); ICON[n](x - 13, -144); plate(end, x, -160, on ? '#ffe894' : '#33415a', on ? '#0f1d33' : '#ffffff');
    if (on && !calm.matches) { const p = loop(2.2, .2), l = Math.abs(x - X) + 28, d = p * l; const [a, b] = d < 14 ? [X, -88 - d] : d < 14 + Math.abs(x - X) ? [X + Math.sign(x - X) * (d - 14), bus + 1] : [x, bus + 15 - (d - Math.abs(x - X))]; R(a - 2, Math.max(b, -107) - 2, 5, 5, '#ffffff'); } }); }
function depot(u) { const X = -780, k = ease(ramp01(u, 1.55, 1.96)); contact(X - 114, 0, 228); put(DEPOT, X - 110, -84); R(X - 114, -88, 228, 5, STONE[4]); R(X - 114, -88, 228, 1, STONE[5]); R(X - 114, -83, 228, 1, STONE[0]);
  R(X - 98, -66, 196, 62, '#0b1220'); for (let i = 0; i < 6; i++) { const x = X - 92 + i * 32; R(x, -62, 26, 58, METAL[0]); R(x, -62, 26, 1, METAL[2]); R(x + 25, -62, 1, 58, '#1b2433'); for (let j = 0; j < 7; j++) { R(x + 2, -59 + j * 8, 22, 6, '#1b2433'); R(x + 2, -59 + j * 8, 22, 1, METAL[1]); const on = calm.matches || Math.sin(T * (1 + hash(i, j) * 3) + i * 5 + j) > -.4; R(x + 4, -56 + j * 8, 2, 2, on ? trouble > hash(i, j + 9) * .8 + .1 ? '#f0605a' : ['#93cc52', '#76c8e8', '#f6c64d'][Math.floor(hash(j, i) * 3)] : '#33415a'); R(x + 9, -56 + j * 8, 12, 1, '#33415a'); } }
  R(X - 98, -4, 196, 4, STONE[2]); plate('NOT YOUR COMPUTERS', X, -80, '#7a2a35'); person(X + 84, 0, '#7a2a35', '#2a1a14', '#c98d62'); if (k < 1) glow(X, -60, 90, '#26466a', 1 - k); if (trouble > .3 && !calm.matches) for (let i = 0; i < 9; i++) { const p = (T * .22 + i / 9) % 1, r = 2 + p * 5; g.globalAlpha = (1 - p) * .55; disc(X + (i % 2 ? 98 : -98) + Math.sin(p * 5 + i) * 5, -88 - p * 60, r, r, '#66758a'); } g.globalAlpha = 1; graph(X); g.save(); g.globalAlpha = (1 - ramp01(k, .92, 1) * .15) * (1 - clamp(trouble * 3)); put(FOGS, X - 155, -88 - k * 94 + (calm.matches ? 0 : Math.round(Math.sin(T * .8)))); g.restore(); }

/* ---------- 2: a server is a cafe ---------- */
const CAFE = wall(190, 86, WARM, 6, 26, [[50, 18, 80, .62], [140, 18, 80, .62]], .14);
function counter() { const X = -440; contact(X - 98, 0, 196); put(CAFE, X - 95, -86); R(X - 99, -92, 198, 7, WOOD[1]); R(X - 99, -92, 198, 1, WOOD[3]); for (let i = 0; i < 11; i++) { R(X - 99 + i * 18, -85, 18, 9, i % 2 ? '#e8edf0' : '#b3363c'); R(X - 99 + i * 18, -77, 18, 2, i % 2 ? '#a9b6c2' : '#7a2a35'); }
  lamp(X - 45, -64); lamp(X + 45, -64); R(X + 34, -54, 50, 2, WOOD[4]); [0, 1, 2, 3].forEach(i => { R(X + 38 + i * 12, -62, 7, 8, ['#f0605a', '#f6c64d', '#93cc52', '#76c8e8'][i]); R(X + 38 + i * 12, -62, 7, 1, '#ffffff'); }); tux(X + 8, -10, T, true); R(X + 1, -18, 14, 8, '#ffffff'); R(X + 1, -18, 14, 1, '#ccd6de');
  R(X - 80, -26, 160, 26, WOOD[2]); for (let i = 0; i < 10; i++) R(X - 80 + i * 16, -24, 1, 24, WOOD[0]); R(X - 84, -29, 168, 4, WOOD[4]); R(X - 84, -29, 168, 1, '#efc584'); laptop(X + 42, -29); R(X + 16, -32, 9, 3, '#f6c64d'); R(X + 20, -34, 1, 2, '#fff6cf');
  person(X - 88, 0, '#2f6fa0', '#5b3520', '#e8b98a'); const p = loop(5, .1), q = p < .45 ? p / .45 : p < .55 ? 1 : 1 - (p - .55) / .45, x = lerp(X - 74, X + 24, ease(clamp(q))); if (p < .5) call(x + 4, -44 - Math.sin(q * 3.14) * 6, 'PHOTO?'); else { R(x - 10, -31, 20, 2, '#ffffff'); R(x - 6, -42, 12, 11, '#ffffff'); R(x - 5, -41, 10, 7, '#3a9cd0'); R(x - 5, -37, 10, 3, '#57a644'); } if (calm.matches) { R(X - 60, -31, 20, 2, '#ffffff'); R(X - 56, -42, 12, 11, '#ffffff'); R(X - 55, -41, 10, 7, '#3a9cd0'); R(X - 55, -37, 10, 3, '#57a644'); } }

await breathe();
/* ---------- 0, 3, 9, 10: home ---------- */
const FACE = wall(112, 60, NIGHTWOOD, 6, 34, [[22, 26, 44, .55], [90, 26, 40, .4]], .26), INSIDE = wall(112, 60, WARM, 7, 28, [[56, 4, 78, .75]], .2), TILES = roof(140, 46, ROOFRED), LOFT = roof(140, 46, ['#3a2320', '#5a3828', '#7d3344', '#a94a4c', '#d5735c'], true);
const BASE = wall(120, 8, STONE, 4, 12, [], .4);
const isOpen = u => u > 7 ? ease(ramp01(u, 8.1, 8.6)) : Math.min(ease(ramp01(u, 3.4, 3.92)), 1 - ease(ramp01(u, 4.2, 4.7)));
function home(u) { const k = isOpen(u), cut = Math.round(140 * k), storm = out(u); contact(-64, 6, 128); put(BASE, -60, -2); glow(-34, -34, 40, '#6a4316', .8); R(30, -114, 12, 40, '#54233a'); R(30, -114, 3, 40, '#7d3344'); R(28, -117, 16, 4, '#7d3344'); R(28, -117, 16, 1, '#a94a4c');
  if (k > 0) { put(INSIDE, -56, -62); put(LOFT, -70, -106); R(-56, -63, 112, 3, WOOD[3]); R(-56, -61, 112, 1, WOOD[0]); lamp(0, -52);
    R(-26, -70, 40, 6, '#e8edf0'); R(-26, -74, 40, 5, '#3f6fb5'); R(-26, -74, 40, 1, '#76a8f0'); R(-30, -80, 4, 17, WOOD[4]); if (u < 10) R(-22, -78, 9, 5, '#e8b98a'); if (u < 10) R(-23, -80, 7, 4, '#2a1a14'); if (u >= 10) R(-23, -77, 9, 4, '#ffffff'); else if (!calm.matches) { const p = loop(3); text('Z', -14 + Math.round(p * 9), -83 - Math.round(p * 7), '#f7fbfa'); } else text('Z', -10, -87, '#f7fbfa');
    R(-52, -24, 5, 20, '#1f6b49'); R(-50, -13, 38, 9, '#2f7f5a'); R(-50, -22, 34, 10, '#25694a'); R(-50, -13, 38, 1, '#57b98c'); R(-14, -18, 5, 14, '#1f6b49'); R(-50, -4, 3, 2, WOOD[0]); R(-14, -4, 3, 2, WOOD[0]);
    if (u > 10) { person(-32, -8, '#e8762a', '#2a1a14', '#c98d62', true); handheld(-24, -24, '#ffe894'); }
    R(16, -26, 36, 3, WOOD[4]); R(18, -23, 2, 21, WOOD[2]); R(48, -23, 2, 21, WOOD[2]); R(16, -12, 36, 2, WOOD[3]); [[21, '#f0605a'], [26, '#76c8e8'], [31, '#f6c64d']].forEach(([x, c]) => { R(x, -21, 4, 9, c); }); laptop(34, -26); if (u < 8.6) tux(2, -2, T, true); R(-56, -2, 112, 2, WOOD[1]); }
  if (k < 1) { g.save(); g.beginPath(); g.rect(-70 + cut, -110, 140, 120); g.clip(); put(TILES, -70, -106); put(FACE, -56, -62); R(-42, -46, 26, 22, WOOD[0]); R(-40, -44, 22, 18, '#ffd76a'); R(-40, -44, 22, 6, '#fff0b4'); R(-30, -44, 2, 18, WOOD[0]); R(-40, -36, 22, 1, WOOD[0]); R(-44, -24, 30, 2, NIGHTWOOD[4]); R(14, -42, 24, 42, WOOD[0]); R(16, -40, 20, 40, '#7a3b2c'); R(16, -40, 20, 1, '#c96a4c'); R(20, -35, 12, 9, '#ffd76a'); plate('1234', 26, -53, '#f7fbfa', '#0f1d33'); R(31, -20, 2, 2, '#ffe894'); R(10, -1, 32, 3, STONE[4]); g.restore(); }
  if (!calm.matches && !storm) for (let i = 0; i < 4; i++) { const p = loop(6, .5, i / 4); g.globalAlpha = .5 * (1 - p); R(33 + Math.sin(p * 6 + i) * 3, -121 - p * 26, 4, 3, '#7f9dba'); g.globalAlpha = 1; } }
const out = u => u > 11.45 && u < 12.62;
function poles(u) { const cut = out(u), P = [-156, -72]; R(-158, -92, 4, 94, WOOD[1]); R(-158, -92, 1, 94, WOOD[3]); R(-166, -86, 20, 3, WOOD[2]); if (cut) { for (let i = 0; i < 40; i++) R(-148 + Math.sin(i / 9) * 5, -84 + i, 1, 1, '#98a8b8'); line([-116, -48], [-56, -58], '#98a8b8', 3); line([-118, -48], [-112, -20], '#98a8b8', 0); if (calm.matches || Math.sin(T * 13) > .2) [[-144, -44], [-149, -41], [-112, -18], [-108, -22]].forEach(([x, y]) => { R(x, y, 3, 1, '#ffe894'); R(x + 1, y - 1, 1, 3, '#ffffff'); }); } else { line([-147, -84], [-56, -58], '#54657e', 9); if (u < 1) return; const p = loop(4, .4); R(lerp(-147, -56, p), lerp(-84, -58, p) + Math.sin(p * 3.14) * 9 - 1, 3, 2, '#ffe894'); } line([-240, -78], [-165, -84], '#54657e', 8); }
// A sign post grows beside the house: the street address, and the internet one.
function address(u) { const k = Math.min(ease(ramp01(u, 4.35, 4.8)), 1 - ease(ramp01(u, 5.25, 5.6))); if (k <= 0) return; g.save(); g.beginPath(); g.rect(-190, -110, 140, 112); g.clip(); g.translate(0, Math.round((1 - k) * 84)); contact(-112, 0, 16); R(-106, -76, 4, 78, WOOD[2]); R(-106, -76, 1, 78, WOOD[4]);
  R(-143, -74, 78, 21, '#1f6b41'); R(-143, -74, 78, 1, '#93cc52'); R(-143, -54, 78, 1, '#12402f'); text('STREET ADDRESS', -132, -71, '#b9d09c'); text('1234 MAPLE DRIVE', -136, -63, '#ffffff'); R(-143, -48, 78, 21, '#f6c64d'); R(-143, -48, 78, 1, '#fff6cf'); R(-143, -28, 78, 1, '#b8651b'); text('INTERNET ADDRESS', -136, -45, '#7a3d12'); text('203.0.113.7', -126, -37, '#0f1d33'); g.restore(); }
// Three ways to call home: inside the house, on a private line, or on the public one.
function ways(u) { const k = ramp01(u, 10.35, 10.9); if (k <= 0 || u > 12.7) return; const lost = out(u); person(-196, 2, '#8a5cc7', '#5b3520', '#8a5a3c'); handheld(-189, -18, lost ? '#66758a' : '#bdeef6'); [-134, -122, -98, -86, -74].forEach(x => { R(x, -14, 4, 16, WOOD[3]); R(x, -16, 4, 2, WOOD[4]); }); R(-136, -9, 68, 2, WOOD[2]);
  // A VPN uses the same wire as everybody else, in a green coat that only approved devices can open.
  if (way === 'tunnel' && !lost) { g.save(); g.beginPath(); g.rect(-214, -130, 240 * k, 140); g.clip(); [['#1f6b41', -2, 5], ['#93cc52', 0, 1]].forEach(([c, o, h]) => { for (let q = 0; q < h; q++) { line([-187, -22 + o + q], [-156, -84 + o + q], c); line([-156, -84 + o + q], [-147, -84 + o + q], c); line([-147, -84 + o + q], [-56, -58 + o + q], c, 9); line([-56, -58 + o + q], [16, -40 + o + q], c); } }); g.restore(); plate('PRIVATE LINE', -104, -106, '#1f6b41'); }
  if (k < 1) return; const p = loop(5, .55); if (lost) { [0, 1, 2, 3].forEach(i => R(-206 + i * 3, -44 - i * 2, 2, 2 + i * 2, '#66758a')); R(-208, -46, 14, 1, '#f0605a'); call(lerp(-184, -172, Math.sin(loop(3, .8) * 3.14)), -40, 'HOME?', ODD); inside(p); return; }
  if (way === 'home') inside(p); else if (way === 'tunnel') { const q = loop(5, .2); call(lerp(-250, -214, Math.sin(q * 3.14)), -66, '?', ODD); call(...walk([[-187, -22], [-152, -84], [-122, -69], [-90, -60], [-56, -58], [16, -42]], p), '#K9', OK); } else { const sag = [[-156, -86], [-122, -72], [-90, -62], [-56, -60]]; for (let i = 0; i < 3; i++) call(...walk([[-250, -78], [-200, -76], ...sag], loop(6, .75, i / 3)), '?', ODD); call(...walk([[-186, -24], ...sag, [16, -42]], p), 'HOME?'); } }
const inside = p => { [6, 11, 16].forEach((r, i) => { if (!calm.matches && Math.floor(T * 3) % 4 <= i) return; for (let a = -8; a <= 8; a++) R(20 - Math.cos(a / 10) * r, -36 + Math.sin(a / 10) * r, 1, 1, '#ffe894'); }); const back = p > .5; call(lerp(-18, 14, ease(back ? 2 - p * 2 : p * 2)), -45, back ? 'HERE!' : 'PHOTO?', back ? OK : '#ffe894'); };

/* ---------- 4: a friend with a phone ---------- */
const BISTRO = wall(120, 74, PLUM, 6, 22, [[30, 34, 56, .5], [96, 30, 50, .5]], .2);
function friend(u) { const X = 640; contact(X - 20, 0, 126); put(BISTRO, X - 14, -74); R(X - 18, -79, 128, 6, PLUM[4]); R(X - 18, -79, 128, 1, PLUM[5]); R(X + 2, -48, 46, 32, WOOD[0]); R(X + 4, -46, 42, 28, '#ffd76a'); R(X + 4, -46, 42, 8, '#fff0b4'); R(X + 24, -46, 2, 28, WOOD[0]); [10, 34].forEach(a => { R(X + a, -26, 6, 8, '#a86d3a'); disc(X + a + 3, -29, 5, 4, '#2f7f3f'); }); R(X + 62, -50, 26, 50, WOOD[0]); R(X + 64, -48, 22, 48, '#1f5f5a'); R(X + 67, -44, 16, 20, '#ffd76a'); for (let i = 0; i < 8; i++) R(X - 18 + i * 16, -60, 16, 8, i % 2 ? '#f7fbfa' : '#1f8f8e'); plate('BOOKS', X + 46, -72, '#1f5f5a');
  glow(X - 60, -72, 44, '#6a4a1a', .9); R(X - 61, -72, 3, 74, '#1b2433'); R(X - 65, -80, 11, 9, '#1b2433'); R(X - 63, -78, 7, 6, '#ffe894'); R(X - 44, -13, 30, 3, WOOD[4]); R(X - 30, -10, 3, 12, WOOD[2]); R(X - 36, 1, 15, 2, WOOD[1]); R(X - 22, -19, 6, 6, '#ffffff'); R(X - 16, -17, 2, 3, '#ffffff'); R(X - 14, -10, 14, 3, WOOD[3]); R(X - 13, -7, 2, 9, WOOD[1]); R(X - 2, -26, 3, 28, WOOD[2]); person(X - 8, -10, '#3a9cd0', '#7a3d12', '#8a5a3c', true); handheld(X - 22, -30); }

/* ---------- 5: the phone book ---------- */
const OFFICE = wall(170, 90, TEAL, 7, 24, [[85, 14, 92, .72]], .16);
function office(u) { const X = 400; contact(X - 90, 0, 180); put(OFFICE, X - 85, -90); R(X - 90, -96, 180, 7, WOOD[2]); R(X - 90, -96, 180, 1, WOOD[4]); R(X - 90, -90, 4, 90, WOOD[1]); R(X + 86, -90, 4, 90, WOOD[1]); plate('THE PHONE BOOK', X, -108, '#1f5f5a'); lamp(X, -76);
  R(X - 78, -74, 58, 44, WOOD[0]); for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { R(X - 76 + i * 9, -72 + j * 10, 8, 8, WOOD[2]); R(X - 76 + i * 9, -72 + j * 10, 8, 2, WOOD[1]); if (hash(i, j + 40) > .3) R(X - 75 + i * 9, -68 + j * 10, 6, 4, ['#fff6e8', '#bdeef6', '#ffd9cf'][Math.floor(hash(j, i) * 3)]); }
  R(X + 16, -76, 64, 46, WOOD[4]); R(X + 18, -74, 60, 42, '#fff6e8'); const hit = u > 6.8; [['BEN.EXAMPLE', '198.51.100.4'], ['ANNA.EXAMPLE', '203.0.113.7']].forEach(([a, b], i) => { const y = -71 + i * 19; if (i && hit) R(X + 19, y - 1, 58, 18, '#f6c64d'); text(a, X + 22, y + 1, i ? '#0f1d33' : '#8a7f70'); text('>', X + 22, y + 9, i ? '#b3202a' : '#b9af98'); text(b, X + 28, y + 9, i ? '#0f1d33' : '#8a7f70'); });
  tux(X - 2, -10, T, true); R(X - 80, -24, 160, 24, WOOD[2]); for (let i = 0; i < 8; i++) { R(X - 77 + i * 20, -20, 15, 16, WOOD[1]); R(X - 77 + i * 20, -20, 15, 1, WOOD[3]); } R(X - 84, -27, 168, 4, WOOD[4]); R(X - 84, -27, 168, 1, '#efc584'); }

/* ---------- 8: the router is a switchboard ---------- */
const BOARD = make(172, 84, (x, y) => { const e = Math.min(x, y, 171 - x, 83 - y); if (e < 1) return '#1b2433'; if (y < 3) return '#b3c1cc'; if (x < 3) return '#8193a8'; if (x > 168 || y > 80) return '#2a3450'; if (y > 39 && y < 42) return y === 40 ? '#2a3450' : '#7f91aa'; if ((x < 9 || x > 162) && (y < 9 || y > 74) && e > 4 && e < 8) return '#b3c1cc'; return x < 60 && y < 40 ? '#5f718d' : y > 41 && x > 110 ? '#465573' : '#526380'; });
const jack = (x, y, on) => { R(x - 9, y - 9, 18, 18, '#1b2433'); R(x - 8, y - 8, 16, 16, on ? '#f6c64d' : '#33415a'); disc(x, y, 5, 5, '#0d1220'); disc(x, y, 3, 3, on ? '#ffe894' : '#66758a'); };
function board(u) { const X = 175, k = ease(ramp01(u, 7.55, 7.95)); contact(X - 88, 0, 176); put(BOARD, X - 86, -84); R(X - 80, 0, 10, 3, '#1b2433'); R(X + 70, 0, 10, 3, '#1b2433');
  R(X - 24, -96, 48, 12, '#f2f6f8'); R(X - 24, -86, 48, 2, '#98a8b8'); [-18, 16].forEach(a => { R(X + a, -112, 2, 16, '#ccd6de'); R(X + a, -112, 2, 2, '#f0605a'); }); [0, 1, 2, 3].forEach(i => R(X - 14 + i * 7, -91, 3, 2, calm.matches || Math.sin(T * 5 + i * 2) > 0 ? '#57a644' : '#98a8b8')); const told = u > 6.9; if (told) { text('EXT', X - 82, -72, '#d3dde2'); text('FOR', X - 82, -36, '#d3dde2'); }
  [['22', -48], ['80', 6], ['443', 60]].forEach(([n, a], i) => { jack(X + a, -58, i === 2 && k > .1); if (told) plate(n, X + a, -79, i === 2 && k > .1 ? '#1f6b41' : '#1b2433'); if (i < 2) { R(X + a + 13, -62, 3, 3, '#f0605a'); } });
  [['LAPTOP', -48], ['PHONE', 6], ['TV', 60]].forEach(([n, a], i) => { jack(X + a, -28, i === 0 && k > .9); if (told) plate(n, X + a, -14, i === 0 && k > .9 ? '#1f6b41' : '#1b2433'); });
  if (k > 0) { const ex = lerp(X + 60, X - 48, k), ey = lerp(-58, -28, k); for (let i = 0; i <= 60; i++) { const p = i / 60, x = lerp(X + 60, ex, p), y = lerp(-58, ey, p) + Math.sin(p * 3.14) * 9; R(x - 1, y, 3, 3, '#7a2a35'); R(x - 1, y, 3, 1, '#f0605a'); } if (k === 1 && !calm.matches) { const p = loop(1.6); R(lerp(X + 60, X - 48, p) - 1, lerp(-58, -28, p) + Math.sin(p * 3.14) * 9 - 1, 4, 4, '#ffffff'); } }
  if (u > 7.4 && u < 8.6) { const p = loop(2.8, .3); call(X - 48 + (p > .5 ? (p - .5) * 20 : 0), lerp(-112, -72, p < .5 ? p * 2 : 2 - p * 2), '?', ODD); } }

/* ---------- the phone line through town ---------- */
const LINE = [[634, -84, 5], [548, -90, 7], [488, -100, 0], [312, -100, 5], [282, -90, 6], [200, -98, 0], [150, -98, 5], [98, -90, 6], [58, -64, 0]];
function wires(u) { if (u > 12.8) return; [548, 282, 98].forEach(x => pole(x)); LINE.slice(1).forEach(([x, y], i) => { const [a, b, sag] = LINE[i]; if (sag) line([a, b], [x, y], '#7f91aa', sag); }); }

await breathe();
/* ---------- 9: inside the server, a receptionist ---------- */
const HALL = wall(250, 108, PLUM, 9, 24, [[118, 26, 50, .5], [172, 26, 50, .5], [226, 26, 50, .5], [30, 30, 60, .45]], .16);
const tube = P => P.slice(1).forEach((b, i) => { const a = P[i], x = Math.min(a[0], b[0]) - 5, y = Math.min(a[1], b[1]) - 5, w = Math.abs(a[0] - b[0]) + 10, h = Math.abs(a[1] - b[1]) + 10; R(x, y, w, h, '#54657e'); R(x + 1, y + 1, w - 2, h - 2, '#1b2c44'); if (w > h) for (let q = x + 8; q < x + w; q += 22) R(q, y, 3, h, '#c98a1c'); else for (let q = y + 8; q < y + h; q += 22) R(x, q, w, 3, '#c98a1c'); });
const ROOMS = { photos: [-8, '#1f6b8f'], files: [46, '#8a5a12'], films: [100, '#7a2a35'] };
function hall(u) { tube([[34, 8], [34, 84], [-96, 84], [-96, 126]]); R(-129, 118, 258, 116, '#0d1220'); put(HALL, -125, 122); R(-125, 222, 250, 8, WOOD[1]); R(-125, 222, 250, 1, WOOD[3]); plate('INSIDE THE LAPTOP', 34, 126, '#2b2140');
  Object.entries(ROOMS).forEach(([n, [x, c]]) => { const on = n === room; R(x - 20, 158, 40, 64, WOOD[0]); if (on) { R(x - 17, 161, 34, 61, '#ffd76a'); R(x - 17, 161, 34, 14, '#fff0b4'); if (n === 'photos') { R(x - 11, 178, 22, 18, '#ffffff'); R(x - 9, 180, 18, 14, '#3a9cd0'); disc(x + 4, 184, 2, 2, '#ffe894'); R(x - 9, 189, 18, 5, '#57a644'); } if (n === 'files') { R(x - 11, 177, 10, 4, '#c98a1c'); R(x - 11, 180, 22, 16, '#e8962a'); R(x - 11, 180, 22, 1, '#fde07a'); } if (n === 'films') { R(x - 12, 177, 24, 20, '#1b2433'); for (let i = 0; i < 4; i++) { R(x - 11, 179 + i * 5, 2, 2, '#fff'); R(x + 9, 179 + i * 5, 2, 2, '#fff'); } for (let i = 0; i < 6; i++) R(x - 3 + i, 182 + i, 1, 11 - i * 2, '#f0605a'); } glow(x, 190, 40, '#6a4316', .6); } else { R(x - 17, 161, 34, 61, c); R(x - 17, 161, 34, 1, mix(c, '#ffffff', .4)); R(x - 12, 168, 24, 18, mix(c, '#000000', .25)); R(x - 12, 194, 24, 20, mix(c, '#000000', .25)); R(x + 11, 190, 3, 3, '#ffe894'); } plate(n.toUpperCase(), x, 146, on ? '#1f6b41' : '#0f1d33'); });
  Object.entries(ROOMS).forEach(([n, [x]]) => { if (n !== room) { R(-52, 139, x + 53, 1, '#8d799f'); R(x, 139, 1, 7, '#8d799f'); } }); const [rx] = ROOMS[room]; R(-52, 139, 2, 62, '#ffe894'); R(-52, 139, rx + 53, 2, '#ffe894'); R(rx, 139, 2, 7, '#ffe894');
  tux(-92, 222, T, true); R(-99, 188, 14, 2, '#f0605a'); R(-101, 190, 4, 7, '#cf3a3f'); R(-87, 190, 4, 7, '#cf3a3f'); R(-87, 197, 1, 4, '#cf3a3f'); R(-92, 200, 6, 1, '#cf3a3f'); R(-72, 204, 34, 18, WOOD[2]); R(-74, 201, 38, 3, WOOD[4]); phone(-60, 201);
  if (u >= 8.93 && u < 9.6) { const p = loop(5.2, .42), back = p > .5; call(...walk([[-60, 182], [-52, 141], [rx, 141], [rx, 200], [rx, 206]], ease(clamp((back ? 2 - p * 2 : p * 2) * 1.2))), back ? 'HERE!' : 'HI!', back ? OK : undefined); } }

/* ---------- 10: a call anyone can hear, and a private one ---------- */
const VAULT = wall(250, 108, TEAL, 9, 24, [[60, 30, 74, .5], [125, 24, 64, .5], [196, 30, 74, .55]], .14);
const peek = (x, y, ok) => { [0, 13].forEach(a => { disc(x + a, y, 5, 5, '#ffffff'); const dx = calm.matches ? 1 : Math.round(Math.sin(T * 1.5) * 2); disc(x + a + dx, y + 1, 2, 2, '#b3202a'); if (!ok) R(x + a - 5, y - 5, 10, 4, '#33415a'); }); };
function vault() { R(-129, 288, 258, 116, '#0d1220'); put(VAULT, -125, 292); R(-125, 392, 250, 8, WOOD[1]); R(-125, 392, 250, 1, WOOD[3]); [-28, 28].forEach(x => lamp(x, 304)); plate('ALONG THE WAY', 0, 290, '#0f1d33');
  R(-112, 366, 224, 4, WOOD[4]); R(-112, 366, 224, 1, '#efc584'); [-104, 98].forEach(x => R(x, 370, 6, 22, WOOD[2])); R(-108, 321, 76, 31, '#0d1220'); R(-107, 322, 74, 29, '#fff6e8'); R(-107, 322, 74, 1, '#ffffff'); R(-74, 351, 6, 3, '#fff6e8'); ['HI ANNA', 'MY PASSWORD', 'IS CAT123'].forEach((s, i) => text(s, -103, 325 + i * 9, '#0f1d33')); phone(-70, 366); peek(-77, 312, true); plate('HTTP', -70, 378, '#7a2a35');
  R(-20, 316, 40, 34, '#f6c64d'); R(-18, 318, 36, 30, '#fff6e8'); text('ANNA', -8, 322, '#0f1d33'); R(-12, 330, 24, 1, '#98a8b8'); R(-12, 333, 18, 1, '#98a8b8'); disc(8, 341, 5, 5, '#b3202a'); R(5, 345, 2, 6, '#b3202a'); R(9, 345, 2, 6, '#b3202a'); tick(-13, 336, '#1f6b41');
  R(34, 321, 76, 31, '#0d1220'); R(35, 322, 74, 29, '#d2ec7c'); R(35, 322, 74, 1, '#ffffff'); R(68, 351, 6, 3, '#d2ec7c'); ['#K9 X2', 'Q7#4Z W#8 J', '5T #R3 V'].forEach((s, i) => text(s, 39, 325 + i * 9, '#2f7f3f')); R(94, 339, 11, 9, '#1f6b41'); R(96, 334, 2, 5, '#1f6b41'); R(101, 334, 2, 5, '#1f6b41'); R(96, 333, 7, 2, '#1f6b41'); R(99, 342, 1, 3, '#ffffff'); phone(72, 366, '#2f7f3f'); peek(65, 312, false); plate('HTTPS', 72, 378, '#1f6b41'); }

/* ---------- 11: the soft cage and the short climb ---------- */
const STEPS = [wall(44, 14, DAYSTONE, 7, 15, [], .5), wall(44, 30, DAYSTONE, 7, 15, [], .5), wall(44, 50, DAYSTONE, 7, 15, [], .5)];
function cage() { const X = 960; contact(X - 122, 0, 92); R(X - 120, -6, 88, 7, '#8a5a12'); R(X - 120, -6, 88, 2, '#fde07a'); R(X - 104, -32, 8, 26, '#7a2a35'); R(X - 100, -36, 36, 30, '#a94a4c'); R(X - 100, -36, 36, 2, '#f0a08a'); R(X - 104, -18, 48, 12, '#cf3a3f'); R(X - 104, -18, 48, 1, '#ffb0a0'); R(X - 60, -26, 8, 20, '#a94a4c'); R(X - 60, -26, 8, 2, '#f0a08a'); monitorMini(X - 48, -40);
  for (let i = 0; i < 9; i++) { const x = X - 118 + i * 10.5; if (i > 6) continue; const top = -74 - Math.sin((i + .5) / 9 * 3.14) * 22; R(x, top, 2, -top - 6, '#c98a1c'); R(x, top, 1, -top - 6, '#fde07a'); } for (let i = 0; i <= 84; i++) R(X - 118 + i, -76 - Math.sin(i / 84 * 3.14) * 22, 1, 3, '#e8962a'); R(X - 79, -106, 6, 7, '#c98a1c'); R(X - 118, -50, 64, 2, '#c98a1c'); [0, 1, 2].forEach(i => R(X - 32 + i * 6, -70 + i * 3, 2, 64, i ? '#c98a1c' : '#fde07a')); R(X - 32, -70, 14, 2, '#e8962a'); R(X - 32, -8, 14, 2, '#e8962a');
  STEPS.forEach((s, i) => { put(s, X - 8 + i * 44, -s.height + 1); R(X - 8 + i * 44, -s.height, 44, 3, LEAF[3]); R(X - 8 + i * 44, -s.height, 44, 1, LEAF[4]); }); ['BASICS', 'MORE APPS', 'YOUR WAY'].forEach((s, i) => plate(s, X + 14 + i * 44, [-9, -20, -34][i], ['#1f6b41', '#2f6fa0', '#54407f'][i])); const p = loop(9, .12), i = Math.min(2, Math.floor(p * 3)); tux(X + 14 + i * 44, -[14, 30, 50][i], T, true); R(X + 116, -88, 2, 38, WOOD[2]); const f = calm.matches ? 0 : Math.round(Math.sin(T * 4)); R(X + 100, -88 + f, 16, 11, '#f6c64d'); R(X + 100, -88 + f, 16, 1, '#fff6cf'); }
const monitorMini = (x, y) => { R(x - 1, y, 14, 12, '#1b2433'); R(x, y + 1, 12, 9, '#f0605a'); text('AD', x + 3, y + 3, '#ffffff'); R(x + 5, y + 12, 2, 22, '#66758a'); };

/* ---------- 12: too many signs ---------- */
const BOARDS = [['DOCKER', 0], ['YUNOHOST', 2], ['LXC', 0], ['DOCKGE', 1], ['PODMAN', 0], ['CASAOS', 2], ['PROXMOX', 1], ['RUNTIPI', 2], ['JAILS', 0], ['COSMOS', 2], ['PORTAINER', 1]], KIND = ['#2070a8', '#6a4a9c', '#1f6b41'];
function signs() { const X = 1290; contact(X - 8, 0, 16); R(X - 3, -140, 6, 142, WOOD[2]); R(X - 3, -140, 2, 142, WOOD[4]); BOARDS.forEach(([s, k], i) => { const w = s.length * 4 + 14, y = -136 + i * 11, left = i % 2, x = left ? X - w + 2 : X - 2, d = calm.matches ? 0 : Math.round(Math.sin(T * 1.6 + i) * .7); R(x, y + d, w, 10, KIND[k]); R(x, y + d, w, 1, mix(KIND[k], '#ffffff', .45)); R(x, y + d + 9, w, 1, mix(KIND[k], '#000000', .4)); for (let j = 0; j < 4; j++) R(left ? x - 1 - j : x + w + j, y + d + 1 + j, 1, 8 - j * 2, KIND[k]); text(s, x + 7, y + d + 3, '#ffffff'); }); tux(X - 48, 2, T, false); [[-60, 0], [-36, 3], [-48, -5]].forEach(([a, b], i) => { const y = -46 + b + (calm.matches ? 0 : Math.round(Math.sin(T * 2 + i * 2) * 2)); R(X + a, y, 5, 2, '#b3202a'); R(X + a + 4, y + 1, 2, 4, '#b3202a'); R(X + a + 2, y + 4, 2, 3, '#b3202a'); R(X + a + 2, y + 9, 2, 2, '#b3202a'); }); }

/* ---------- 13: four ways to pack an app ---------- */
const APPS = ['#f0605a', '#f6c64d', '#3a9cd0'], face = (x, y, c, w = 18) => { box(x, y, w, w, c); R(x + 4, y + 5, 2, 3, '#0f1d33'); R(x + w - 6, y + 5, 2, 3, '#0f1d33'); R(x + 5, y + w - 6, w - 10, 2, '#0f1d33'); };
const pot = (x, y, c = '#66758a') => { R(x, y - 8, 12, 8, c); R(x, y - 8, 12, 1, '#f2f6f8'); R(x - 2, y - 6, 2, 2, c); R(x + 12, y - 6, 2, 2, c); if (!calm.matches) for (let i = 0; i < 2; i++) { const p = loop(2, .5, i / 2 + x / 90); R(x + 3 + i * 4 + Math.sin(p * 7), y - 10 - p * 8, 1, 2, '#ffffff'); } };
const slabs = (x, w, y, s, c) => { box(x, y, w, 12, c); text(s, Math.round(x + w / 2 - s.length * 2), y + 4, '#ffffff'); };
const PLANK = wall(176, 60, ['#8a5a34', '#b07c48', '#cfa066', '#e6c48e', '#f5dfb4'], 7, 30, [], .62), CRATE = wall(54, 58, ['#0f3a5c', '#1b5580', '#2f7fb0', '#5aa5cc', '#9fd0e4'], 60, 6, [], .5), FLAT = wall(54, 64, ['#7a4a3a', '#a4644a', '#c98666', '#e0a988', '#f0cdb2'], 6, 14, [], .55);
function plots() { const X = 1620; contact(X - 104, 6, 208); slabs(X - 100, 200, -6, 'YOUR PC', '#33415a'); if (pack !== 'vm') slabs(X - 94, 188, -18, pack === 'flat' ? 'ONE SHARED CORE' : 'ONE LINUX', '#1f6b41');
  if (pack === 'none') { put(PLANK, X - 88, -78); for (let i = 0; i < 26; i++) { R(X - 94 + i * 3, -78 - i, 188 - i * 6, 1, i % 6 ? '#a94a4c' : '#d5735c'); } APPS.forEach((c, i) => { face(X - 74 + i * 26, -36, c); }); R(X + 14, -30, 60, 12, METAL[2]); R(X + 14, -30, 60, 2, METAL[4]); pot(X + 38, -30); plate('ONE SHARED KITCHEN', X + 36, -56, '#0f1d33'); }
  if (pack === 'box') APPS.forEach((c, i) => { const x = X - 89 + i * 62; put(CRATE, x, -76); R(x, -76, 54, 3, '#9fd0e4'); R(x, -21, 54, 3, '#0f3a5c'); R(x + 5, -68, 44, 46, '#0f2f4a'); face(x + 7, -42, c); R(x + 29, -32, 18, 9, METAL[2]); pot(x + 32, -32); });
  if (pack === 'flat') APPS.forEach((c, i) => { const x = X - 89 + i * 62; put(FLAT, x, -82); R(x - 2, -86, 58, 5, '#7a4a3a'); R(x + 5, -74, 44, 30, '#2f3f5c'); face(x + 8, -64, c); R(x + 31, -54, 16, 9, METAL[2]); pot(x + 33, -54); R(x + 20, -40, 14, 22, c); R(x + 20, -40, 14, 1, '#ffffff'); R(x + 30, -29, 2, 2, '#0f1d33'); });
  if (pack === 'vm') APPS.forEach((c, i) => { const x = X - 94 + i * 66; slabs(x, 56, -20, ['LINUX', 'WINDOWS', 'LINUX'][i], i === 1 ? '#1668c4' : '#1f6b41'); R(x + 4, -62, 48, 42, '#f5dfb4'); R(x + 48, -62, 4, 42, '#cfa066'); for (let j = 0; j < 18; j++) R(x - 1 + j * 1.6, -62 - j, 58 - j * 3.2, 1, j % 5 ? '#54407f' : '#8d79bf'); face(x + 7, -40, c); R(x + 29, -31, 18, 11, METAL[2]); pot(x + 32, -31); }); }

/* ---------- 14: a remote control, or a caretaker ---------- */
const HOTEL = wall(104, 92, ['#4a7a62', '#5f9478', '#7fb092', '#a5cbb0', '#d3e6cf'], 7, 22, [], .6);
const JOBS = ['CERTIFICATES', 'BACKUPS', 'SECURITY', 'UPGRADES', 'REVERSE PROXY', 'DNS', 'MONITORING'];
function keepers() { const X = 1960, L = X - 140, C = X - 101;
  // Scaffolding: every job that the boxes leave to you is a floor you have to build and keep standing.
  line([L + 2, -28], [X - 64, -70], METAL[1]); line([X - 64, -70], [L + 2, -112], METAL[1]); [L, X - 65].forEach(x => { R(x, -116, 3, 118, METAL[2]); R(x, -116, 1, 118, METAL[4]); R(x - 2, 0, 7, 2, METAL[1]); });
  JOBS.forEach((n, i) => { const y = -102 + i * 12; R(L - 3, y, 84, 2, WOOD[3]); R(L - 3, y, 84, 1, WOOD[4]); plate(n, C, y - 9, '#7a4a12'); }); plate('YOUR JOBS', C, -126, KIND[1]);
  [0, 1, 2].forEach(i => { const x = X - 136 + i * 24; contact(x, 2, 22); box(x, -26, 22, 28, '#1b5580'); face(x + 3, -23, APPS[i], 16); disc(x + 11, -2, 2, 2, i === 1 ? '#f0605a' : '#93cc52'); }); tux(X - 34, 2, T, false); R(X - 58, -28, 16, 22, '#1b2433'); R(X - 56, -26, 12, 8, '#bdeef6'); [0, 1, 2].forEach(i => { R(X - 56 + i * 4, -15, 3, 3, ['#57a644', '#f0605a', '#f6c64d'][i]); R(X - 56 + i * 4, -11, 3, 2, '#98a8b8'); }); if (calm.matches || Math.floor(T * 2) % 2) [4, 8].forEach(r => { for (let a = -6; a <= 6; a++) R(X - 60 - Math.cos(a / 8) * r, -20 + Math.sin(a / 8) * r, 1, 1, '#b3202a'); }); plate('REMOTE', X - 34, -46, KIND[1]);
  contact(X + 14, 2, 112); put(HOTEL, X + 18, -90); R(X + 14, -96, 112, 7, '#1f6b41'); R(X + 14, -96, 112, 1, '#93cc52'); plate('YUNOHOST', X + 70, -108, KIND[2]); R(X + 26, -87, 88, 58, '#f7fbfa'); JOBS.forEach((n, i) => { const y = -84 + i * 8; text(n, X + 42, y, '#0f1d33'); [[0, 2], [1, 3], [2, 4], [3, 3], [4, 2], [5, 1], [6, 0]].forEach(([a, q]) => R(X + 31 + a, y + q, 1, 2, '#1f6b41')); }); R(X + 58, -28, 24, 30, WOOD[1]); R(X + 60, -26, 20, 28, '#ffe894'); tux(X + 70, 2, T, true); }

/* ---------- 15: the same small PC, two ways ---------- */
function pots() { const X = 2300; [[-60, 'BOXES', true], [60, 'SHARED', false]].forEach(([a, s, many]) => { const x = X + a; contact(x - 54, 2, 108); R(x - 52, -70, 104, 72, METAL[1]); R(x - 52, -70, 104, 2, METAL[4]); R(x - 52, -70, 2, 72, METAL[3]); R(x + 50, -68, 2, 70, METAL[0]); R(x - 46, -64, 92, 50, '#1b2433'); plate(s, x, -82, many ? KIND[0] : KIND[2]);
    APPS.forEach((c, i) => { if (many) { box(x - 44 + i * 30, -56, 28, 42, '#1b5580'); face(x - 39 + i * 30, -52, c, 16); pot(x - 36 + i * 30, -17); } else face(x - 41 + i * 19, -38, c, 16); }); if (!many) { R(x - 44, -22, 88, 8, METAL[2]); R(x - 44, -22, 88, 1, METAL[4]); pot(x + 24, -22); R(x + 14, -52, 28, 2, WOOD[4]); [0, 1, 2].forEach(i => R(x + 17 + i * 8, -58, 5, 6, APPS[i])); }
    text('MEMORY', x - 44, -9, '#ffffff'); R(x - 16, -10, 60, 7, '#0d1220'); const w = (many ? 52 : 28) + (calm.matches ? 0 : Math.round(Math.sin(T * 1.7 + a))); R(x - 15, -9, w, 5, many ? '#f0605a' : '#93cc52'); }); }

/* ---------- 16: many homes, one web ---------- */
const COT = [['#cf3a3f', -122, 1], ['#3a7fc0', -72, 0], ['#57a644', 0, 1], ['#e8962a', 66, 0], ['#8a5cc7', 122, 1]].map(([c, x, big]) => ({ x, w: big ? 44 : 34, h: big ? 30 : 24, c, s: wall(big ? 44 : 34, big ? 30 : 24, ['#b9a98c', '#d3c4a4', '#e8dcc0', '#f7f0de'], 5, 16, [], .7) }));
// Every home keeps a small server in the window.
function village() { const X = 2700, top = COT.map(c => [X + c.x, -c.h - c.w * .5 - 6]); [[0, 1], [1, 2], [2, 3], [3, 4], [0, 2], [2, 4], [1, 3]].forEach(([a, b], i) => { const far = b - a > 1; line(top[a], top[b], '#ffffff', far ? -26 : 6); for (let q = 0; q < 2; q++) { const p = loop(4 + i, .35 + q * .3, q / 2); R(lerp(top[a][0], top[b][0], p) - 1, lerp(top[a][1], top[b][1], p) + Math.sin(p * 3.14) * (far ? -26 : 6) - 1, 3, 3, '#e8762a'); } });
  COT.forEach(({ x, w, h, c, s }, k) => { const L = X + x - w / 2; contact(L - 2, 0, w + 4); put(s, L, -h + 1); for (let i = 0; i < w * .5; i++) R(L - 4 + i, -h - i, w + 8 - i * 2, 1, i % 5 ? c : mix(c, '#ffffff', .3)); R(X + x - 1, -h - w * .5 - 6, 2, 7, '#1b2433'); R(L + 5, -h + 8, 9, 9, '#1b2433'); R(L + 6, -h + 9, 7, 7, '#ffe894'); R(L + 7, -h + 11, 5, 3, '#16355c'); R(L + 8, -h + 12, 2, 1, '#93cc52'); R(L + 6, -h + 14, 7, 1, '#66758a'); R(L + w - 14, -17, 9, 18, WOOD[1]); R(L + w - 13, -16, 7, 17, mix(c, '#1b2433', .3)); disc(L + 9, -4, 1, 1, '#57a644'); }); tux(X + 32, 4, T, true); person(X - 96, 3, '#3a9cd0', '#7a3d12', '#8a5a3c'); person(X + 94, 3, '#e8762a', '#2a1a14', '#e8b98a'); }

/* ---------- the call travels from Sam to the right room ---------- */
// Sam asks the phone book, gets the number back, and only then calls Anna. The book never passes the call on.
const TRIP = [[5.8, 626, -34], [6, 600, -56], [6.2, 548, -92], [6.45, 488, -104], [6.8, 420, -50], [7, 376, -46], [7.08, 376, -46], [7.2, 488, -104], [7.26, 548, -92], [7.34, 610, -50], [7.4, 548, -92], [7.46, 488, -104], [7.62, 312, -102], [7.7, 282, -92], [7.86, 235, -96], [8, 235, -58], [8.25, 127, -28], [8.45, 98, -92], [8.6, 58, -66], [8.7, 34, -34], [8.78, 34, 84], [8.86, -96, 84], [8.93, -60, 182]];
function trip(u) { if (u < TRIP[0][0] || u >= 8.93) return; const i = TRIP.findIndex(([a]) => a > u), [a, x0, y0] = TRIP[i - 1], [b, x1, y1] = TRIP[i], f = (u - a) / (b - a), x = lerp(x0, x1, f), y = lerp(y0, y1, f) + (calm.matches ? 0 : Math.round(Math.sin(T * 2.4))), back = u > 7.04 && u < 7.34 || !calm.matches && u > 6.97 && u <= 7.04 && T % 3 > 1.5; glow(x, y, 20, '#6a4a1a', .8); call(x, y, back ? '203.0.113.7' : 'ANNA?', back ? OK : undefined); }

/* ---------- 0 and 1: the world wide web, over the roof ---------- */
const WEB = [0, -192], spot = (i, r) => { const a = i / 9 * 6.2832 - 1.57; return [WEB[0] + Math.cos(a) * 118 * r, WEB[1] + Math.sin(a) * 66 * r]; }, RINGS = [1, .68, .36];
const droop = (a, b, p, s) => { const x = lerp(a[0], b[0], p), y = lerp(a[1], b[1], p), k = Math.sin(p * 3.1416) * s; return [lerp(x, WEB[0], k), lerp(y, WEB[1], k)]; };
const NODE = [(x, y) => cottage(x, y, '#cf3a3f'), (x, y) => laptop(x, y + 8), (x, y) => handheld(x - 3, y - 4), (x, y) => cottage(x, y, '#3a7fc0'), (x, y) => { R(x - 8, y - 14, 16, 22, '#3f4d6b'); R(x - 8, y - 14, 16, 1, '#b3c1cc'); for (let i = 0; i < 12; i++) R(x - 6 + (i % 3) * 5, y - 11 + Math.floor(i / 3) * 5, 2, 2, '#f6c64d'); }, (x, y) => laptop(x, y + 8), (x, y) => cottage(x, y, '#57a644'), (x, y) => handheld(x - 3, y - 4, '#f6c64d'), (x, y) => cottage(x, y, '#e8962a')];
const cottage = (x, y, c) => { for (let i = 0; i < 7; i++) R(x - 1 - i, y - 9 + i, 2 + i * 2, 1, c); R(x - 6, y - 2, 12, 9, '#ccd6de'); R(x + 4, y - 2, 2, 9, '#98a8b8'); R(x - 4, y, 4, 4, '#ffd76a'); R(x + 1, y + 1, 3, 6, '#5b3a22'); };
let net; const threads = () => { if (!net) { net = canvas(260, 160); const old = g; g = pen(net); g.translate(130 - WEB[0], 80 - WEB[1]); for (let i = 0; i < 9; i++) { line(WEB, spot(i, 1), '#5f7ea8'); RINGS.forEach(r => { const A = spot(i, r), B = spot((i + 1) % 9, r), n = Math.ceil(Math.hypot(A[0] - B[0], A[1] - B[1])); for (let q = 0; q <= n; q++) R(...droop(A, B, q / n, .14), 1, 1, '#bcd0ea'); }); } g = old; } return net; }; // thousands of dots that never move, so they are drawn once
function skyweb(u) { const a = 1 - ramp01(u, 1.35, 1.75); if (a <= 0) return; g.save(); g.globalAlpha = a; g.drawImage(threads(), WEB[0] - 130, WEB[1] - 80); line([WEB[0], WEB[1]], [36, -118], '#ffe894', 0);
  for (let i = 0; i < 16; i++) { const r = RINGS[i % 3], [x, y] = droop(spot(i % 9, r), spot((i + 1) % 9, r), loop(3 + i % 4, .5, hash(i, 92)), .14); R(x - 1, y - 1, 3, 3, i % 2 ? '#ffe894' : '#76c8e8'); } const q = loop(2.4, .5); R(lerp(WEB[0], 36, q) - 1, lerp(WEB[1], -118, q) - 1, 3, 3, '#ffffff'); NODE.forEach((f, i) => f(...spot(i, 1).map(Math.round))); g.restore(); }
// The internet runs under the road. Its lights stop during the outage.
const ROCKS = [0, 1, 2, 3].map(i => { const r = 4 + i * 2; return make(r * 3, r * 2, (x, y) => { const a = (x + .5 - r * 1.5) / (r * 1.5), b = (y + .5 - r) / r, f = Math.abs(a) ** 2.6 + Math.abs(b) ** 2.6; return f > 1 - hash(x >> 1, i) * .12 ? null : ['#2b3040', '#434d60', '#657286', '#93a0ac'][clamp(Math.floor((.62 - b * .5 - a * .25) * 4), 0, 3)]; }); });
function under(cx, u) { for (let k = Math.floor(cx / 46) - 1; k * 46 < cx + W; k++) { const x = k * 46 + hash(k, 21) * 26, y = 92 + hash(k, 22) * 170, i = Math.floor(hash(k, 23) * 4); if (x < -150 || x > 134) put(ROCKS[i], x, y); }
  R(cx, 68, W, 7, '#0d1220'); R(cx, 69, W, 5, '#33415a'); R(cx, 69, W, 1, '#66758a'); for (let k = Math.floor(cx / 80); k * 80 < cx + W; k++) R(k * 80, 66, 5, 11, '#54657e'); if (!out(u)) for (let k = Math.floor((cx - 60) / 60); k * 60 < cx + W; k++) { const x = k * 60 + loop(2.4, .3) * 60; R(x, 71, 5, 2, k & 1 ? '#ffe894' : '#76c8e8'); } }
const PLACES = [[-780, 160, 120, depot], [-440, 110, 120, counter], [640, 130, 120, friend], [400, 100, 130, office], [175, 110, 120, board], [960, 140, 130, cage], [1290, 90, 160, signs], [1620, 110, 130, plots], [1960, 130, 130, keepers], [2300, 125, 110, pots], [2700, 170, 110, village]];

await breathe();
/* ---------- small pictures below the story ---------- */
const web = own => t => { const N = [0, 1, 2, 3, 4, 5, 6, 7], C = ['#cf3a3f', '#3a7fc0', '#57a644', '#e8962a', '#8a5cc7', '#3a9cd0', '#c98a1c', '#b3363c']; R(0, 0, 240, 130, '#081226'); for (let i = 0; i < 60; i++) R(hash(i, 90) * 240, hash(i, 91) * 100, 1, 1, i % 5 ? '#35507a' : '#fff6cf'); for (let x = 0; x < 240; x++) { const y = 116 + Math.round(Math.sin(x / 30) * 4); R(x, y, 1, 20, '#143a35'); R(x, y, 1, 1, '#2f7f3f'); }
  N.forEach(i => spin(knot(i, 1), HUB, 0, own ? '#5f7ea8' : '#a05560')); if (own) [1, .56].forEach(r => N.forEach(i => spin(knot(i, r), knot((i + 1) % 8, r), .12, '#a9c4e4')));
  for (let i = 0; i < 10; i++) { if (own && i % 8 === 1) continue; const q = calm.matches ? .5 : (t * .35 + hash(i, 92)) % 1, r = i % 2 ? 1 : .56, [x, y] = own ? thread(knot(i % 8, r), knot((i + 1) % 8, r), .12, q) : thread(knot(i % 8, 1), HUB, 0, q); R(x - 1, y - 1, 3, 3, own ? '#ffe894' : '#f0605a'); }
  if (!own) { R(104, 30, 32, 56, '#3a4656'); R(104, 30, 32, 2, '#66758a'); R(133, 30, 3, 56, '#263040'); for (let y = 34; y < 82; y += 7) for (let x = 108; x < 131; x += 6) R(x, y, 3, 3, '#f0605a'); }
  N.forEach(i => { const [x, y] = knot(i, 1); hut(x, y, C[i]); if (own && i % 2) hut(...knot(i, .56), C[(i + 3) % 8]); }); if (own) { const [x, y] = knot(1, 1); hut(x, y, '#4a5a74'); R(x - 3, y - 1, 3, 3, '#1b2433'); plate('OFF', x, y - 20, '#33415a'); } else plate('A FEW BIG COMPANIES', 120, 88, '#7a2a35'); };
const PICS = { web0: web(false), web1: web(true) };
const SIGN = {
  cloud() { disc(7, 10, 5, 5, '#76c8e8'); disc(12, 7, 6, 6, '#d8f0fa'); R(3, 10, 15, 5, '#d8f0fa'); R(3, 14, 15, 1, '#76c8e8'); },
  snap() { R(1, 2, 18, 14, '#ffffff'); R(3, 4, 14, 10, '#3a9cd0'); disc(14, 6, 1, 1, '#ffe894'); R(3, 11, 14, 3, '#57a644'); R(6, 9, 5, 2, '#57a644'); },
  film() { R(1, 2, 18, 14, '#66758a'); R(4, 4, 12, 10, '#f0605a'); for (let i = 0; i < 4; i++) { R(2, 3 + i * 3, 1, 2, '#ffffff'); R(17, 3 + i * 3, 1, 2, '#ffffff'); } for (let i = 0; i < 4; i++) R(8 + i, 6 + i, 1, 7 - i * 2, '#ffffff'); },
  house() { for (let i = 0; i < 8; i++) R(9 - i, 1 + i, 2 + i * 2, 1, '#cf3a3f'); R(4, 8, 12, 9, '#ccd6de'); R(6, 10, 3, 3, '#f6c64d'); R(11, 11, 3, 6, '#5b3a22'); },
  shield() { R(3, 1, 14, 9, '#57a644'); for (let i = 0; i < 7; i++) R(3 + i, 10 + i, 14 - i * 2, 1, '#57a644'); tick(6, 4); },
  swarm() { const P = [[3, 3], [16, 3], [3, 14], [16, 14], [10, 8]]; P.forEach(([x, y]) => { for (let i = 0; i < 8; i++) R(lerp(x, 10, i / 8), lerp(y, 8, i / 8), 1, 1, '#98a8b8'); }); P.forEach(([x, y], i) => disc(x, y, 2, 2, C5[i])); },
  stars() { [[1, 1, '#76c8e8'], [7, 4, '#f6c64d'], [13, 7, '#93cc52']].forEach(([x, y, c]) => { R(x, y, 5, 13 - y, c); R(x, y, 5, 1, '#ffffff'); }); R(0, 14, 20, 3, '#8a5a34'); },
  fedi() { [[3, 5], [16, 5], [10, 15]].forEach(([x, y], i, A) => { const [a, b] = A[(i + 1) % 3]; for (let k = 0; k < 12; k++) R(lerp(x, a, k / 12), lerp(y, b, k / 12), 1, 1, '#ccd6de'); }); [[3, 5], [16, 5], [10, 14]].forEach(([x, y], i) => disc(x, y, 3, 3, ['#8a5cc7', '#57a644', '#f0605a'][i])); },
  chat() { R(1, 1, 14, 9, '#57a684'); R(3, 10, 3, 2, '#57a684'); R(3, 4, 9, 1, '#ffffff'); R(3, 6, 6, 1, '#ffffff'); R(8, 11, 11, 5, '#ccd6de'); R(15, 16, 2, 2, '#ccd6de'); },
  helm() { disc(10, 9, 8, 8, '#76a8f0'); disc(10, 9, 5, 5, '#0d1a33'); R(9, 0, 2, 18, '#76a8f0'); R(1, 8, 18, 2, '#76a8f0'); for (let i = 0; i < 12; i++) { R(4 + i, 3 + i, 1, 1, '#76a8f0'); R(15 - i, 3 + i, 1, 1, '#76a8f0'); } }
};
$$('[data-sign]').forEach(c => unpainted.push({ paint() { this.paint = null; g = pen(c); SIGN[c.dataset.sign](); } })); // one by one, while the browser is idle
const pics = $$('canvas[data-pic]'), seen = new Set(); let ptick = 0;
const drawPic = (c, t) => { T = t; g = pen(c); g.clearRect(0, 0, c.width, c.height); PICS[c.dataset.pic](t); };
const drawPics = ms => { requestAnimationFrame(drawPics); if (calm.matches || ms - ptick < 48) return; ptick = ms; seen.forEach(c => drawPic(c, ms / 1000)); };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.add(e.target); drawPic(e.target, performance.now() / 1000); } else seen.delete(e.target); }), { rootMargin: '80px' });
pics.forEach(c => io.observe(c));

await breathe();
/* ---------- camera, labels, loop ---------- */
const stage = $('#stage'), cv = $('#world'), ctx = pen(cv), steps = $$('.step'), cards = steps.map(s => $('.card', s)), labels = $$('#labels [data-at]').map(el => ({ el, x: +el.dataset.x, y: +el.dataset.y, a: el.dataset.at.split(' ').map(Number) }));
// Where the camera looks at each step, in order. Adding a step in the middle shifts everything after it.
const SCENE = [[0, -176], [0, -182], [-780, -58], [-780, -78], [-780, -78], [-440, -48], [0, -52], [-52, -54], [620, -46], [400, -52], [175, -50], [0, 172], [0, 342], [-90, -14], [-84, -46], [960, -50], [1290, -66], [1620, -44], [1960, -50], [2300, -42], [2700, -42]];
let W, H, vw, vh, dpr, px, wide, anchors, ends, cams, zooms, scale = 0, visible = true;
const upright = matchMedia('(max-width:639px),(max-width:899px) and (orientation:portrait)');
// On an upright screen the picture keeps this much room, in art pixels. A card too tall for the rest starts below it and scrolls up over it. Some scenes need more: AIR.
// On an upright screen the camera moves closer until the subject fills the space above the card. Its size in art pixels: width, height, and how far its middle lies to the right of the scene's.
const BOX = { 5: [205, 120], 6: [135, 150], 7: [205, 140], 8: [185, 130, 40], 9: [185, 125], 10: [180, 150], 17: [210, 125], 19: [230, 105] };
const AIR = { 3: 190, 10: 190, 13: 220, 14: 190, 18: 200 };
function layout() {
  dpr = devicePixelRatio || 1; vw = innerWidth; vh = $('#view').clientHeight;
  wide = !upright.matches;
  const k = Math.max(1, wide && vh < 520 ? Math.round(Math.max(vw * dpr / 620, vh * dpr / 300)) : wide ? Math.round(Math.max(vw * dpr / 480, vh * dpr / 330)) : Math.max(1, Math.round(vw * dpr / 262)));
  px = k / dpr; W = Math.ceil(vw / px); H = Math.ceil(vh / px);
  const top = stage.getBoundingClientRect().top + scrollY, nav = 56, gap = 12, safeTop = nav + gap, safeBottom = vh - gap;
  const cardTops = [];
  anchors = []; ends = []; const margins = [];
  cards.forEach((c, i) => {
    const r = c.getBoundingClientRect(), y = r.top + scrollY, h = r.height, step = c.closest('.step'), stepTop = step.getBoundingClientRect().top + scrollY;
    const clear = wide ? safeTop : clamp(nav + (AIR[i] || 165) * px, vh * .44, vh * .62); let startTop, start, end;
    if (i === 0) { start = top; end = Math.max(start, y + h - safeBottom); startTop = y - stepTop; }
    else {
      const centeredTop = wide ? (vh + nav - h) / 2 : vh - h - gap;
      if (h <= safeBottom - clear) { startTop = centeredTop; start = end = y - startTop; }
      else {
        // A tall card cannot fit below the picture. Start with its heading visible, then let
        // the page scroll it naturally while keeping this scene still until the card is read.
        startTop = clear;
        start = y - startTop; end = y + h - safeBottom;
      }
    }
    cardTops.push(startTop); anchors.push(start); ends.push(end);
    margins.push(stepTop - start);
  });
  cams = cards.map((c, i) => { const r = c.getBoundingClientRect(); const [x, y] = SCENE[i]; let fx, fy; if (i === 0) { fx = wide ? W * .73 : W / 2; fy = wide ? H * .6 : Math.max(H * .77, (r.bottom + scrollY + 115) / px); } else if (wide) { fx = Math.max(130, (vw - r.width - vw * .05) / 2 / px); fy = (vh + nav) / 2 / px; } else { fx = W / 2; fy = (nav + cardTops[i]) / 2 / px; } return [x + (wide ? 0 : BOX[i]?.[2] || 0), y, fx * px, fy * px]; }); // a place in the world, and where on the screen it goes
  const zoom = i => wide || !BOX[i] ? k : clamp(Math.floor(Math.min(vw * dpr / BOX[i][0], (cardTops[i] - nav) * dpr / BOX[i][1])), k, Math.floor(k * 1.75)); zooms = cards.map((_, i) => zoom(i)); scale = 0;
  // Measure everything first: changing one step while measuring the next makes the browser lay out the page again each time.
  cards.forEach((c, i) => { c.closest('.step').style.scrollMarginTop = `${margins[i]}px`; });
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
function frame(ms) { requestAnimationFrame(frame); if (!visible) return; const t = calm.matches ? 10 : ms / 1000; let u = readU(); if (calm.matches) u = Math.round(u); if (U === null || calm.matches || Math.abs(u - U) > 2) U = u; else U += (u - U) * .16; if (Math.abs(U - u) < .0005) U = u; until = performance.now() + (unveiled ? 6 : 3); late = false; try { draw(U, t); } catch (e) { if (e !== HALT) throw e; cv.width = W; /* also forgets half-finished settings */ } until = Infinity; if (!late && !unveiled) { unveiled = true; cv.style.opacity = 1; } }
const hills = canvas(1, 1); let hillKey; // drawn again only when the camera moves
const HILLS = [[.2, 58, 40, 90, 11], [.4, 36, 26, 52, 23], [.65, 16, 14, 34, 37]];
let sky, skyKey;
function backdrop(cx, cy, u, t, day) { // night, then a storm, then sunrise
  const stops = [[0, '#081226', '#10294a', '#1f4a6c'], [11.3, '#081226', '#10294a', '#1f4a6c'], [11.8, '#070d1a', '#141f33', '#26364c'], [12.3, '#070d1a', '#141f33', '#26364c'], [12.6, '#1b2f5e', '#7a5a80', '#f0905c'], [13, '#2b78ab', '#8fb9bf', '#ffd191'], [14, '#3a9ad2', '#7cc4e2', '#c2ecf0'], [99, '#3a9ad2', '#7cc4e2', '#c2ecf0']]; let i = 0; while (i < stops.length - 2 && u > stops[i + 1][0]) i++;
  const q = Math.round(ramp01(u, stops[i][0], stops[i + 1][0]) * 40) / 40, key = [i, q, W, H].join();
  if (key !== skyKey) { skyKey = key; const A = rgb(mix(stops[i][1], stops[i + 1][1], q)), M = rgb(mix(stops[i][2], stops[i + 1][2], q)), B = rgb(mix(stops[i][3], stops[i + 1][3], q)), N = 12, cols = Array.from({ length: N + 1 }, (_, k) => A.map((v, c) => k < N * .55 ? lerp(v, M[c], k / N / .55) : lerp(M[c], B[c], (k / N - .55) / .45))); sky = g.createImageData(W, H);
    const all = new Uint32Array(sky.data.buffer); for (let y = 0; y < H; y++) { const four = [0, 1, 2, 3].map(x => { const c = cols[clamp(Math.floor(y / H * N + BAYER[(y & 3) * 4 + x] + .5), 0, N)].map(Math.round); return (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }); for (let x = 0, o = y * W; x < W; x++) all[o + x] = four[x & 3]; } }
  g.putImageData(sky, 0, 0); const clear = 1 - ramp01(u, 11.4, 11.8);
  if (clear > 0) { g.globalAlpha = clear; for (let k = 0; k < 110; k++) { const sx = Math.floor((hash(k, 1) * W * 1.4 - cx * .06 + W * 14) % (W * 1.4)), sy = Math.floor(hash(k, 2) * H * .8), big = hash(k, 3) > .93; if (!calm.matches && hash(k, 6) > .8 && Math.sin(t * 2 + k) > .6) continue; R(sx, sy, 1, 1, big ? '#fff6cf' : '#8fb8cc'); if (big) { R(sx - 1, sy, 3, 1, '#8fb8cc'); R(sx, sy - 1, 1, 3, '#8fb8cc'); } } const mx = W * (wide ? .52 : .7) - cx * .03, my = wide ? 26 : 40; g.globalAlpha = clear * ramp01(u, 1.4, 1.9); glow(mx + 33, my + 33, 90, '#2f5a72', .7 * ramp01(u, 1.4, 1.9)); put(MOON, mx, my); g.globalAlpha = 1; }
  const sun = ramp01(u, 12.4, 13.4); if (sun > 0) { const sy = H * .8 - sun * H * .58; glow(W * .14, sy, 80, '#c98a40', .8); disc(W * .14, sy, 14, 14, '#fff6cf'); }
  for (let k = 0; k < 7; k++) { const c = CL[k % 3], p = .12 + hash(k, 12) * .15, sx = (((hash(k, 14) * (W + 260) + (calm.matches ? 0 : t * (1 + p * 9)) - cx * p) % (W + 260)) + W + 260) % (W + 260) - 160; g.globalAlpha = .85; put(day > .5 ? c.day : c.night, sx, 8 + k * H * .055); } g.globalAlpha = 1;
  const view = [cx, cy, day, W, H].join(); if (view !== hillKey) { hillKey = view; hills.width = W; hills.height = H; const old = g; g = pen(hills); HILLS.forEach(([p, up, amp, wl, s], k) => { const base = -cy - up * .7, c = mix(mix('#16344e', '#0f2a3a', k / 2), mix('#8fc4cc', '#4d9a63', k / 2), day), c2 = mix(c, '#ffffff', .12); for (let x = 0; x < W; x++) { const y = Math.round(base - noise((x + cx * p) / wl + s, s) * amp - noise((x + cx * p) / 9 + s, s) * 3); R(x, y, 1, H - y, c); R(x, y, 1, 2, c2); } }); g = old; } g.drawImage(hills, 0, 0); }
const TUFTS = Array.from({ length: 420 }, (_, i) => [-1060 + i * 9.5 + Math.round(hash(i, 50) * 7), hash(i, 52)]);
function ground(cx, day) { const n = c => mix(mix(c, '#132444', .62), c, day), [a, b, c, r, r2, r3] = [LEAF[2], LEAF[4], LEAF[3], '#a08a6a', '#c4ae88', '#7d6a50'].map(n); R(cx, 0, W, 26, a); R(cx, 0, W, 2, b); R(cx, 8, W, 9, r); R(cx, 8, W, 1, r2); R(cx, 16, W, 1, r3); for (let x = Math.floor(cx / 13) * 13; x < cx + W; x += 13) { R(x, 11, 5, 1, r3); R(x + 6, 14, 4, 1, r2); }
  TUFTS.forEach(([x, k]) => { if (x < cx || x > cx + W) return; R(x, -2, 1, 3, b); R(x + 2, -1, 1, 2, c); R(x + 4, 20 + k * 4, 2, 1, c); if (k > .8) R(x, -3, 2, 2, n(k > .9 ? '#ffffff' : '#f6c64d')); }); }
function soil(x0, y0) { const y1 = y0 + H; for (let ty = Math.floor(Math.max(y0, 24) / 256) * 256; ty < y1; ty += 256) for (let tx = Math.floor(x0 / 256) * 256; tx < x0 + W; tx += 256) { const cut = Math.max(0, 24 - ty); g.drawImage(ready(SOIL), 0, cut, 256, 256 - cut, tx, ty + cut, 256, 256 - cut); } for (let x = x0; x < x0 + W; x++) R(x, 24, 1, 1 + hash(x, 4) * 7, LEAF[1]); }
function rain(cx, cy, t) { for (let i = 0; i < 120; i++) { const y = (hash(i, 61) * H + (calm.matches ? 0 : t * (170 + hash(i, 62) * 90))) % H, x = (hash(i, 63) * W + y * .25) % W; if (y + cy < 2 && !(x + cx > -66 && x + cx < 66 && y + cy > -104)) R(x + cx, y + cy, 1, 5, '#6f93b4'); } }
// Steps 3 and 4 (the building goes bad, two kinds of internet) stay inside scene 2, so scenes and labels after them count two lower than the step.
function resize(S) { scale = S; px = S / dpr; W = Math.ceil(vw / px); H = Math.ceil(vh / px); cv.width = W; cv.height = H; cv.style.width = W * px + 'px'; cv.style.height = H * px + 'px'; ctx.imageSmoothingEnabled = false; }
function draw(s, t) { const u = s <= 2 ? s : Math.max(2, s - 2); trouble = Math.min(ramp01(s, 2.1, 2.95), 1 - ramp01(s, 4.05, 4.35)); grown = 1 - ramp01(s, 3.35, 3.85); g = ctx; T = t; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const i = Math.min(cams.length - 2, Math.floor(s)), f = ease(s - i); const S = lerp(zooms[i], zooms[i + 1], f); if (S !== scale) resize(S);
  const at = n => lerp(cams[i][n], cams[i + 1][n], f), cx = Math.round(at(0) - at(2) / px), cy = Math.round(at(1) - at(3) / px), day = ramp01(u, 12.45, 13.1);
  if (cy < 0) backdrop(cx, cy, u, t, day); g.translate(-cx, -cy); if (cy < 26) ground(cx, day); if (cy + H > 24) soil(cx, cy); if (cy + H > 66 && cy < 280) under(cx, u);
  if (cy < 20) { if (cx < 760) { skyweb(u); wires(u); } PLACES.forEach(([x, r, , fn]) => { if (x + r > cx && x - r < cx + W) fn(u); }); if (cx < 90 && cx + W > -250) { poles(u); home(u); address(u); ways(u); } if (out(u)) rain(cx, cy, t); } if (cy + H > 78 && cx < 130 && cx + W > -130) { g.globalAlpha = Math.min(ramp01(u, 8.1, 8.4), 1 - ramp01(u, 10.5, 10.8)); if (g.globalAlpha) { hall(u); if (cy + H > 230) vault(); } g.globalAlpha = 1; } trip(u);
  g.setTransform(1, 0, 0, 1, 0, 0);
  labels.forEach(l => { const on = u >= l.a[0] && u <= l.a[1] && l.x > cx && l.x < cx + W; l.el.classList.toggle('on', on); if (!on) return; const hw = l.el.offsetWidth / 2, x = clamp((l.x - cx) * px, hw + 6, innerWidth - hw - 6), y = (l.y - cy) * px; l.el.style.transform = `translate(${Math.round(x - hw)}px,${Math.round(Math.max(y - 14, 62))}px)`; });
}

await breathe();
/* ---------- buttons: which room, which way home, which packing ---------- */
const picks = { bad: v => { bad = v; }, room: v => { room = v; }, way: v => { way = v; }, pack: v => { pack = v; } };
Object.entries(picks).forEach(([k, set]) => $$(`button[data-${k}]`).forEach(b => b.addEventListener('click', () => { const v = b.dataset[k]; set(v); $$(`button[data-${k}]`).forEach(o => o.setAttribute('aria-pressed', o === b)); $$(`p[data-${k}]`).forEach(p => p.hidden = p.dataset[k] !== v); refit(); })));

await breathe();
/* ---------- a call slides along the top to show how far you are ---------- */
await breathe(); const roll = $('#roll'); roll.width = 19; roll.height = 14; g = pen(roll); call(9, 7, 'HI!'); await breathe();
// Stop at each visible section link; hide the call when that link is inside a closed phone menu.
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
const pause = $('#motion'); function setMotion() { const off = calm.matches; document.documentElement.classList.toggle('calm', off); $('span', pause).textContent = pause.title = off ? 'Play motion' : 'Pause motion'; seen.forEach(c => drawPic(c, 10)); }
pause.addEventListener('click', () => { choice = calm.matches ? 'on' : 'off'; store.set(choice); setMotion(); track(); }); quiet.addEventListener('change', setMotion); setMotion();
$('#links').addEventListener('click', e => { if (e.target.closest('a')) $('#links').hidePopover?.(); });
const refit = () => { layout(); track(); }; let size = ''; addEventListener('resize', () => { const s = [innerWidth, $('#view').clientHeight, devicePixelRatio].join(); if (s !== size) { size = s; refit(); } }); // a phone also reports a resize when its address bar slides away
let fit = 0; const refitSoon = () => { fit ||= requestAnimationFrame(() => { fit = 0; refit(); }); }; addEventListener('load', refitSoon); document.fonts?.ready.then(refitSoon);
new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(stage);
await breathe(); refit(); requestAnimationFrame(frame); requestAnimationFrame(drawPics);
const idle = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 60)), rest = d => { const end = performance.now() + Math.min(5, d.timeRemaining()); while (unpainted.length && performance.now() < end) { const c = unpainted[0]; c.paint?.(end); if (!c.paint) unpainted.shift(); } if (unpainted.length) idle(rest); }; idle(rest);
})();
