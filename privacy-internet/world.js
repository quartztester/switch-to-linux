/* One evening's drive, on a map. Scrolling moves a camera over a small town seen from above, from dusk through the night to morning.
   `u` is the step the reader is on (u = 3 means step 3 is in place, 3.5 is halfway to step 4). Every drawing is a function of u.
   The town is measured in art pixels: x runs down to the right, y down to the left, z up. One block is G.
   The pixel helpers, the people and the scroll reading come from ../self-hosting-web/world.js. */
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
const wrap = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), a = ease(x - xi), b = ease(y - yi), h = (i, j) => hash(i % p, (j % p) + p * 31); return lerp(lerp(h(xi, yi), h(xi + 1, yi), a), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), a), b); };
const SOIL = make(256, 256, (x, y) => { const v = wrap(x / 16, y / 16, 16) * .3 + wrap(x / 32, y / 32, 8) * .3 + .14, c = hash(x >> 1, y >> 1); return shade(['#2f1d1b', '#3b2420', '#482d25', '#57382b'], v + (c > .985 ? .4 : c < .02 ? -.3 : 0), x, y, .3); });
const tick = (x, y, c = '#ffffff') => { [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1], [7, 0]].forEach(([a, b]) => R(x + a, y + b, 2, 2, c)); };
const plate = (s, x, y, c = '#0f1d33', ink = '#ffffff') => { const w = s.length * 4 + 5; R(x - w / 2, y, w, 9, c); text(s, Math.round(x - w / 2) + 3, y + 2, ink); };

/* ---------- walls and people ---------- */
const NIGHTWOOD = ['#141c30', '#1f2b45', '#2e3f5c', '#455a76', '#6b8199'], WARM = ['#2a1a1c', '#4a2c22', '#74482b', '#a86d3a', '#d79a54', '#f3c67c'], STONE = ['#1a2036', '#2a3450', '#3f4d6b', '#5b6c89', '#8193a8', '#b3c1cc'], TEAL = ['#10262c', '#1a3b40', '#2a5857', '#437a70', '#74a488', '#b9d09c'], PLUM = ['#1a1428', '#2b2140', '#43335c', '#62507c', '#8d799f', '#c8b3b8'], DAYSTONE = ['#5b6c89', '#7688a0', '#94a5b5', '#b3c1cc', '#d3dde2', '#eef3f3'];
const person = (x, y, shirt, hair, skin, sit) => { x = Math.round(x); y = Math.round(y); const h = sit ? 0 : 9; if (sit) { R(x - 4, y - 5, 12, 4, '#33415a'); R(x + 5, y - 4, 3, 5, '#33415a'); R(x + 5, y, 5, 2, '#1b2433'); } else { R(x - 4, y - 9, 3, 9, '#33415a'); R(x + 1, y - 9, 3, 9, '#2a3650'); R(x - 5, y - 1, 5, 2, '#1b2433'); R(x + 1, y - 1, 5, 2, '#1b2433'); }
  const b = y - h - (sit ? 16 : 12); R(x - 5, b, 10, 13, shirt); R(x - 5, b, 10, 1, mix(shirt, '#ffffff', .35)); R(x + 3, b + 1, 2, 12, mix(shirt, '#0d1220', .3)); R(x - 1, b - 2, 3, 2, mix(skin, '#5b2a1a', .3)); R(x - 4, b - 10, 8, 8, skin); R(x + 3, b - 9, 1, 7, mix(skin, '#5b2a1a', .25)); R(x - 5, b - 12, 10, 4, hair); R(x - 5, b - 9, 2, 5, hair); R(x + 1, b - 7, 1, 2, '#1b2433'); return b; };
const handheld = (x, y, c = '#bdeef6') => { R(x, y, 6, 9, '#1b2433'); R(x + 1, y + 1, 4, 6, c); };
FONT['?'] = '71202'; FONT['#'] = 57575;
const loop = (len, still = .5, off = 0) => calm.matches ? still : (T / len + off) % 1;
const line = (a, b, c, sag = 0) => { const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))); for (let i = 0; i <= n; i++) R(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n) + Math.sin(i / n * 3.1416) * sag, 1, 1, c); };

await breathe();
/* ---------- the map: everything is seen from above, at an angle ---------- */
FONT.$ = '36236';
let guess = 'baby', stop = 'social', ploy = 'moment', fix = 'browser', myth = 'incognito';
const C5 = ['#3a9cd0', '#f0605a', '#f6c64d', '#93cc52', '#8a5cc7']; // small bright things: books, pictures, faces
const G = 160, SAM = ['#3a9cd0', '#7a3d12', '#8a5a3c']; // G is one block. x runs down to the right, y down to the left, z up.
const sx = (x, y) => Math.round(x) - Math.round(y), sy = (x, y, z = 0) => Math.floor((Math.round(x) + Math.round(y)) / 2) - Math.round(z);
// Three kinds of surface: L faces down-left, P faces down-right, F lies flat. All are filled column by column, so edges stay crisp.
const L = (x, y, z, w, h, c) => { g.fillStyle = c; x = Math.round(x); y = Math.round(y); z = Math.round(z); for (let i = 0; i < w; i++) g.fillRect(x + i - y, Math.floor((x + i + y) / 2) - z - h, 1, h); };
const P = (x, y, z, d, h, c) => { g.fillStyle = c; x = Math.round(x); y = Math.round(y); z = Math.round(z); for (let j = 0; j < d; j++) g.fillRect(x - y - j - 1, Math.floor((x + y + j) / 2) - z - h, 1, h); };
const F = (x, y, z, w, d, c) => { g.fillStyle = c; x = Math.round(x); y = Math.round(y); z = Math.round(z); for (let s = -d; s < w; s++) { const a = Math.max(0, s), b = Math.min(w, d + s); g.fillRect(x - y + s, Math.floor((x + y - s) / 2 + a) - z, 1, b - a + 1); } };
const cube = (x, y, z, w, d, h, c, top) => { F(x, y, z + h, w, d, top || mix(c, '#ffffff', .22)); L(x, y + d, z, w, h, c); P(x + w, y, z, d, h, mix(c, '#0d1220', .3)); };
const flat = (s, x, y, z, k, c) => { let u = 0; for (const ch of s) { [...String(FONT[ch])].forEach((n, j) => { for (let i = 0; i < 3; i++) if (n & (4 >> i)) F(x + (u + i) * k, y + j * k, z, k, k, c); }); u += 4; } }; // letters painted on a roof
const stand = (fn, x, y, z = 0) => { g.save(); g.translate(sx(x, y), sy(x, y, z)); fn(); g.restore(); }; // people and signs face the reader
const sprites = {}; // a building is drawn once and then copied
const sprite = (key, x, y, fn) => { let c = sprites[key]; if (!c) { if (performance.now() > until) { unfinished(); return; } c = sprites[key] = canvas(300, 260); const old = g; g = pen(c); g.translate(150, 190); const end = until; until = Infinity; fn(); until = end; g = old; } g.drawImage(c, sx(x, y) - 150, sy(x, y) - 190); };
const bricks = (side, x, y, z, w, h, pal, ch = 6, cw = 14) => { for (let r = 0; r * ch < h; r++) for (let i = -(r & 1) * (cw >> 1), k = 0; i < w; i += cw, k++) { const a = Math.max(0, i), n = Math.min(w, i + cw) - a, H = Math.min(ch, h - r * ch), c = pal[1 + Math.floor(hash(k + r * 7, w + r) * 2.4)]; side(x + (side === L ? a : 0), y + (side === P ? a : 0), z + r * ch, n, H, c); side(x + (side === L ? a : 0), y + (side === P ? a : 0), z + r * ch, n, 1, pal[0]); } };

/* ---------- the cast ---------- */
// A tag is a tracker: a pale disc with a red light. It always looks the same, wherever it sticks.
const tag = (x, y) => { x = Math.round(x); y = Math.round(y); disc(x, y, 5, 4, '#0d1220'); disc(x, y, 4, 3, '#f2f6f8'); R(x - 3, y + 2, 6, 1, '#98a8b8'); const on = calm.matches || Math.sin(T * 2.4 + x) > -.3; R(x - 1, y - 1, 2, 2, on ? '#e0202c' : '#7a2a35'); if (on) glow(x, y, 9, '#8a1f28', .8); };
const deadTags = P0 => P0.forEach(([x, y]) => { const a = sx(x, y), b = sy(x, y); disc(a, b, 4, 3, '#66758a'); disc(a, b - 1, 3, 2, '#98a8b8'); });
// Where tags stick: along the car, across it, and how high.
const SPOTS = [[-13, 8, 8], [6, 8, 7], [-2, 0, 17], [13, 2, 11], [-14, -2, 11], [14, 8, 6], [-5, 8, 13], [5, -2, 17], [-9, 4, 15]];
function auto(x, y, dx, dy, c, o = {}) { // (x, y) is the middle of the car, (dx, dy) the way it drives
  const along = !!dx, w = along ? 36 : 17, d = along ? 17 : 36, X = Math.round(x - w / 2), Y = Math.round(y - d / 2), fwd = dx + dy > 0, side = along ? L : P, end = along ? P : L, glass = '#16355c', lamp1 = fwd ? '#fff0b4' : '#e0202c';
  g.save(); g.globalAlpha = .45; F(X - 2, Y - 1, 0, w + 5, d + 4, '#0d1220'); g.restore();
  if (o.beam) { g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 5; i++) { g.globalAlpha = .3 - i * .05; const n = i * 9 + 4, a = (fwd ? 18 + i * 9 : -27 - i * 9); along ? F(x + a, y - n / 2, 0, 9, n, '#8a7a3a') : F(x - n / 2, y + a, 0, n, 9, '#8a7a3a'); } g.restore(); }
  cube(X, Y, 3, w, d, 8, c); const q = fwd ? 6 : 10, a = along ? X + q : X + 1, b = along ? Y + 1 : Y + q, cw = along ? 20 : 15, cd = along ? 15 : 20; cube(a, b, 11, cw, cd, 7, c, mix(c, '#ffffff', .4));
  if (along) { L(a + 2, b + cd, 12, 7, 5, glass); L(a + 11, b + cd, 12, 7, 5, glass); P(a + cw, b + 2, 12, 11, 5, glass); } else { P(a + cw, b + 2, 12, 7, 5, glass); P(a + cw, b + 11, 12, 7, 5, glass); L(a + 2, b + cd, 12, 11, 5, glass); }
  if (!o.empty) { const f = fwd ? 12 : 3; along ? (L(a + f, b + cd, 12, 4, 4, SAM[2]), L(a + f, b + cd, 15, 4, 2, SAM[1])) : (P(a + cw, b + f, 12, 4, 4, SAM[2]), P(a + cw, b + f, 15, 4, 2, SAM[1])); }
  [5, 24].forEach(i => { along ? (L(X + i, Y + d, 0, 8, 7, '#0d1220'), L(X + i + 2, Y + d, 2, 4, 3, '#98a8b8')) : (P(X + w, Y + i, 0, 8, 7, '#0d1220'), P(X + w, Y + i + 2, 2, 4, 3, '#98a8b8')); });
  [1, 12].forEach(i => along ? end(X + w, Y + i, 6, 4, 3, lamp1) : end(X + i, Y + d, 6, 4, 3, lamp1));
  if (o.sticker) side(along ? X + 14 : X + w, along ? Y + d : Y + 14, 6, 7, 4, '#93cc52');
  if (o.dent) side(along ? X + 28 : X + w, along ? Y + d : Y + 28, 5, 5, 3, mix(c, '#0d1220', .5));
  if (o.rack) { cube(a + 3, b + 2, 19, along ? 13 : 10, along ? 10 : 13, 5, '#a86d3a'); }
  if (o.hat) { cube(x - 8, y - 8, 18, 16, 16, 2, '#1b2433'); cube(x - 5, y - 5, 20, 10, 10, 8, '#1b2433'); }
  const m = dx + dy; SPOTS.slice(0, o.tags || 0).forEach(([p, r, z]) => along ? tag(sx(x + p * m, y + r), sy(x + p * m, y + r, z)) : tag(sx(x + r, y + p * m), sy(x + r, y + p * m, z)));
}
// Someone who follows for a living. Coat, hat, no face: it is a company, not a person.
const coat = flip => { const d = flip ? -1 : 1, w = (a, b, W, H, c) => R(d > 0 ? a : -a - W, b, W, H, c); disc(0, 0, 9, 3, '#0d1220'); w(-6, -22, 12, 22, '#43335c'); w(-6, -22, 2, 22, '#6b5690'); w(4, -20, 2, 20, '#231a36'); w(-4, -31, 9, 9, '#1a1428'); w(1, -28, 2, 2, '#ff5a4e'); w(-7, -33, 15, 2, '#6b5690'); w(-4, -38, 9, 5, '#54407f'); w(-4, -38, 9, 1, '#a08cc0'); w(5, -18, 7, 3, '#54407f'); };
const spy = (x, y, flip) => stand(() => coat(flip), x, y);
const eyes = (x, y, c = '#ff5a4e') => { if (!calm.matches && Math.sin(T * .8 + x) > .95) return; R(x - 4, y, 3, 2, c); R(x + 2, y, 3, 2, c); };
const bush = (x, y, r = 11, look) => stand(() => { disc(0, 1, r, 4, '#0d1220'); disc(-r * .5, -r * .4, r * .7, r * .55, LEAF[0]); disc(r * .5, -r * .4, r * .7, r * .55, LEAF[0]); disc(0, -r * .7, r * .8, r * .7, LEAF[1]); disc(-2, -r, r * .5, r * .3, LEAF[2]); if (look) eyes(0, -Math.round(r * .7), look); }, x, y);
const folk = (x, y, who = SAM) => stand(() => { disc(0, 0, 8, 3, '#0d1220'); person(0, 0, ...who); }, x, y);
// The roadside camera. Same shape in the story and in the real street, so the reader meets an old friend.
const camera = (x, y, tx, ty, on = true) => { stand(() => { disc(0, 0, 5, 2, '#0d1220'); R(-1, -58, 3, 59, '#33415a'); R(-1, -58, 1, 59, '#98a8b8'); }, x, y); const a = sx(x, y), b = sy(x, y), d = sx(tx, ty) > a ? 1 : -1; F(x - 7, y - 7, 60, 14, 14, '#2f6fa8'); F(x - 5, y - 5, 60, 10, 4, '#76c8e8'); const l = d > 0 ? a + 1 : a - 13; R(l, b - 53, 13, 7, '#33415a'); R(l, b - 53, 13, 1, '#98a8b8'); const e = d > 0 ? a + 11 : a - 13; R(e, b - 52, 3, 5, '#0d1220'); R(e + 1, b - 50, 1, 1, '#ff5a4e'); glow(e + 1, b - 50, 9, '#8a1f28', .9);
  if (on) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .55; const X = sx(tx, ty), Y = sy(tx, ty), n = Math.max(1, Y - b + 50); for (let i = 0; i < n; i++) { const p = i / n; R(lerp(e + 1, X, p) - p * 26, b - 50 + i, 1 + p * 52, 1, '#5a2030'); } disc(X, Y, 28, 13, '#6a2434'); g.restore(); } };
const paper = (x, y, w, h, c = '#fff6e8') => { R(x + 1, y + 1, w, h, '#0d1220'); R(x, y, w, h, c); R(x, y, w, 1, '#ffffff'); };
const coin = (x, y) => { disc(x, y, 3, 3, '#b8651b'); disc(x, y, 2, 2, '#f6c64d'); R(x - 1, y - 1, 1, 2, '#fff6cf'); };
const throwTag = (x0, y0, x1, y1, off) => { const p = loop(2.6, .55, off), q = clamp(p * 1.4); if (p < .72) tag(lerp(sx(x0, y0), sx(x1, y1), ease(q)), lerp(sy(x0, y0, 16), sy(x1, y1, 10), q) - Math.sin(q * 3.14) * 16); };
const sign = (s, x, y, z, c, ink) => plate(s, sx(x, y), sy(x, y, z), c, ink);

/* ---------- the route: one loop through town, back to the same house ---------- */
const ROUTE = [[.5, 1], [3, 1], [3, 2], [0, 2], [0, 3], [3, 3], [3, 4], [0, 4], [0, 1], [.5, 1]];
function along(d) { for (let i = 1; i < ROUTE.length; i++) { const [a, b] = ROUTE[i - 1], [c, e] = ROUTE[i], n = Math.abs(c - a) + Math.abs(e - b); if (d <= n || i === ROUTE.length - 1) { const f = clamp(d / n); return [lerp(a, c, f) * G, lerp(b, e, f) * G, Math.sign(c - a), Math.sign(e - b)]; } d -= n; } }
// How far along the route the car is at each step, in blocks. In step 3 the reader's button sends it to another stop.
const STOP = { social: 3.925, videos: 4.4375, news: 4.95, health: 5.4625 }; let there = 3.925, way = 1;
const ODO = [0, .86, 2, null, 5.6, 6.22, 8, 8, 8, 8, 8, 11.6, 14, 16.3, 18];
const odo = u => { const i = clamp(Math.floor(u), 0, 13), v = n => ODO[n] ?? there; return lerp(v(i), v(i + 1), ease(u - i)); };
const tagsAt = u => u < 1.8 ? 0 : u < 2.5 ? 1 : u < 3.5 ? { social: 3, videos: 5, news: 7, health: 9 }[stop] : u < 5.6 ? 9 : u < 7.6 ? 0 : u < 11.7 ? 9 : u < 12.5 ? { browser: 1, blocker: 0, search: 2, phone: 2 }[fix] : u < 13.5 ? { incognito: 3, vpn: 3, cookies: 2 }[myth] : 0;
function trail(u) { const end = Math.min(odo(u), 14); if (u > 13.6) return; g.globalAlpha = u > 12 ? 1 - ramp01(u, 12.6, 13.6) : 1; for (let d = .1; d < end; d += .075) { const [x, y] = along(d); F(x - 2, y - 2, 0, 4, 4, '#ff5a4e'); } g.globalAlpha = 1; }

await breathe();
/* ---------- places. Each stands behind its street, so it never hides the car ---------- */
const spotOf = (c, r) => [c * G, r * G];
function home(u) { const [X, Y] = spotOf(.5, 1), x = X - 48, y = Y - 88, w = 96, d = 62, h = 42, look = u < 12.8, k = ease(ramp01(u, 13.35, 13.95)), sam = u < .3 || u > 13.7, clear = (a, fn) => { g.save(); g.globalAlpha = a; fn(); g.restore(); };
  bush(x - 16, y + 24, 9, look && '#ff5a4e');
  sprite('home', x, y, () => { cube(-3, -3, 0, w + 6, d + 6, 3, STONE[3]); F(0, 0, 3, w, d, WOOD[3]); for (let i = 1; i < 8; i++) F(0, i * 8, 3, w, 1, WOOD[2]);
    L(0, 0, 3, w, h, '#5f8ba8'); P(0, 0, 3, d, h, '#4a7391'); [0, 24, 48, 72, 95].forEach(i => L(i, 0, 3, 1, h, '#d8f0fa')); [0, 20, 41, 61].forEach(i => P(0, i, 3, 1, h, '#b3d4e0'));
    L(58, 1, 22, 20, 15, '#fff6e8'); L(58, 1, 34, 20, 3, '#cf3a3f'); [0, 1, 2].forEach(i => L(61 + i * 6, 1, 29, 3, 2, '#98a8b8')); L(70, 1, 24, 4, 3, '#cf3a3f'); // a date circled on the calendar
    cube(4, 8, 3, 22, 40, 7, '#3f6fb5'); cube(5, 9, 10, 20, 9, 3, '#ffffff'); F(26, 24, 3, 44, 26, '#a94a4c'); F(29, 27, 3, 38, 20, '#cf5a55'); cube(56, 5, 3, 32, 14, 12, WOOD[3]); cube(66, 6, 15, 12, 8, 1, METAL[3]); L(66, 6, 16, 12, 8, '#bdeef6'); [0, 1, 2, 3].forEach(i => cube(30 + i * 5, 3, 3, 4, 7, 12 + i % 2 * 4, C5[i])); });
  if (sam) stand(() => { disc(0, 0, 7, 3, WOOD[1]); person(0, 0, ...SAM); handheld(5, -19); }, x + 58, y + 40, 3); glow(sx(x + 48, y + 31), sy(x + 48, y + 31, 16), 62, '#6a4a1a', .8 * (1 - k * .6));
  clear(.22, () => { L(x, y + d, 3, w, h, '#a9dcea'); P(x + w, y, 3, d, h, '#8fc3da'); F(x, y, 3 + h, w, d, '#d8f0fa'); }); const cloth = ['#a94a4c', '#cf5a55', '#e07a6a', '#b9524f'];
  [0, 1, 2, 3].forEach(i => { if (k && i !== 2) for (let q = 0; q < 24 * k; q++) L(x + i * 24 + q, y + d, 4, 1, h - 1, cloth[(q >> 1) & 3]); if (k < 1) clear(.4, () => { for (let q = 0; q < 9; q++) L(x + i * 24 + 8 + q, y + d, 22 + q, 2, 2, '#ffffff'); }); }); // one pane stays open: Sam decides which
  if (k) for (let q = 0; q < 62 * k; q++) P(x + w, y + q, 4, 1, h - 1, mix(cloth[(q >> 1) & 3], '#0d1220', .2)); if (k) clear(k, () => { F(x, y, 3 + h, w, d, '#a94a4c'); for (let i = 0; i < 8; i++) F(x, y + i * 8, 3 + h, w, 1, '#7d3344'); });
  [0, 24, 48, 72, 95].forEach(i => L(x + i, y + d, 3, 1, h, '#ffffff')); [20, 41, 61].forEach(i => P(x + w, y + i, 3, 1, h, '#b3d4e0')); L(x, y + d, 3 + h, w, 2, '#ffffff'); P(x + w, y, 3 + h, d, 2, '#ccd6de'); L(x, y, 3 + h, w, 2, '#d8f0fa'); P(x, y, 3 + h, d, 2, '#d8f0fa');
  bush(x - 14, y + d + 2, 11, look && '#ff5a4e'); bush(x + w + 16, y + d - 4, 10, look && '#ff5a4e'); bush(x + w + 12, y + 14, 9, look && '#ff5a4e'); }
// Every building is a website, so it carries its own page on the roof: a window with three dots, an address and what you would see there.
const SITES = { search: [1.5, 1, 'SEARCH', '#2f6fa0', PLUM], shop: [2.5, 1, 'SHOP', '#c98a1c', WARM], health: [1.0375, 2, 'HEALTH', '#1f7a6b', TEAL], news: [1.55, 2, 'NEWS', '#4a5568', WARM], videos: [2.0625, 2, 'VIDEOS', '#b3202a', PLUM], social: [2.575, 2, 'FRIENDS', '#2f5fb0', STONE] }; // the four on the second street stand side by side, so one view holds them all
const PAGE = {
  search() { ['#3a9cd0', '#f0605a', '#f6c64d', '#3a9cd0', '#57a644', '#f0605a'].forEach((c, i) => text('SEARCH'[i], -11 + i * 4, -40, c)); R(-30, -31, 60, 11, '#98a8b8'); R(-29, -30, 58, 9, '#ffffff'); text('LOTION', -25, -28, '#0f1d33'); disc(23, -26, 3, 3, '#2f6fa0'); disc(23, -26, 1, 1, '#ffffff'); [0, 1].forEach(i => R(-20 + i * 22, -14, 18, 5, '#dbe9ea')); },
  videos() { R(-36, -44, 48, 30, '#0d1220'); R(-33, -41, 42, 20, '#3f6fb5'); disc(-24, -28, 5, 4, '#93cc52'); R(-19, -38, 14, 12, '#e0202c'); for (let i = 0; i < 4; i++) R(-14 + i, -35 + i, 1, 7 - i * 2, '#ffffff'); R(-33, -18, 42, 2, '#66758a'); R(-33, -18, 18, 2, '#e0202c'); [0, 1, 2].forEach(i => { R(15, -44 + i * 11, 20, 8, C5[i]); }); R(-36, -11, 30, 2, '#98a8b8'); },
  shop() { [0, 1, 2].forEach(i => { const x = -35 + i * 24; R(x, -44, 21, 22, '#dbe9ea'); text(['$6', '$14', '$3'][i], x + 6, -20, '#b3202a'); }); R(-30, -36, 11, 13, '#c8b3e8'); R(-27, -40, 5, 4, '#ffffff'); R(-28, -31, 7, 4, '#ffffff'); R(-6, -37, 11, 14, '#c98a1c'); R(-7, -41, 13, 4, '#ffffff'); R(-6, -33, 11, 5, '#fff6e8'); [[17, -31], [22, -35], [26, -30], [20, -28], [25, -34]].forEach(([x, y]) => disc(x, y, 4, 4, '#ffffff')); R(-35, -12, 69, 8, '#1f6b41'); text('BUY', -5, -10, '#ffffff'); },
  health() { R(-36, -44, 26, 26, '#1f7a6b'); R(-26, -41, 6, 20, '#ffffff'); R(-33, -34, 20, 6, '#ffffff'); text('ASK A', -4, -42, '#0f1d33'); text('DOCTOR', -4, -34, '#0f1d33'); [0, 1].forEach(i => R(-4, -25 + i * 4, 36, 2, '#98a8b8')); R(-36, -13, 72, 8, '#dbe9ea'); text('WHY SO TIRED?', -33, -12, '#0f1d33'); },
  social() { disc(-31, -39, 4, 4, '#f0a03a'); text('MOM', -23, -42, '#0f1d33'); R(-23, -35, 18, 1, '#98a8b8'); R(-36, -32, 48, 20, '#76c8e8'); disc(3, -28, 3, 3, '#f6c64d'); disc(-20, -13, 16, 6, '#57a644'); R(-36, -12, 48, 2, '#57a644'); [0, 1, 2].forEach(i => { disc(20, -38 + i * 12, 4, 4, C5[i]); R(26, -39 + i * 12, 10, 2, '#98a8b8'); }); disc(-33, -7, 2, 2, '#e0202c'); disc(-30, -7, 2, 2, '#e0202c'); R(-33, -5, 4, 1, '#e0202c'); text('LIKE', -25, -9, '#0f1d33'); },
  news() { text('TODAY', -36, -43, '#0f1d33'); R(-36, -36, 72, 1, '#0f1d33'); R(-36, -33, 32, 20, '#3a9cd0'); R(-36, -18, 32, 5, '#57a644'); R(-24, -26, 10, 9, '#cf3a3f'); [0, 1, 2, 3, 4].forEach(i => R(0, -33 + i * 4, i % 2 ? 30 : 36, 2, '#66758a')); [0, 1].forEach(i => R(-36, -9 + i * 4, 72 - i * 20, 2, '#98a8b8')); }
};
const page = k => { const [, , name, col] = SITES[k]; [-28, 25].forEach(a => R(a, -4, 3, 8, '#33415a')); R(-41, -59, 82, 58, '#0d1220'); R(-40, -58, 80, 56, '#ffffff'); R(-40, -58, 80, 11, col); ['#ff5a4e', '#f6c64d', '#93cc52'].forEach((c, i) => R(-37 + i * 5, -54, 3, 3, c)); R(-20, -56, 57, 7, '#ffffff'); text(name, -17, -55, '#0f1d33'); PAGE[k](); };
function site(k) { const [c, r, , col, pal] = SITES[k], [X, Y] = spotOf(c, r), w = r === 2 ? 76 : 92, x = X - w / 2, y = Y - 80; sprite(k, x, y, () => { const d = 54, h = 30; F(-2, -2, 0, w + 6, d + 6, '#0d1220'); bricks(L, 0, d, 0, w, h, pal.slice(1)); bricks(P, w, 0, 0, d, h, pal); F(0, 0, h, w, d, mix(col, '#0d1220', .35)); L(0, 0, h, w, 4, mix(col, '#0d1220', .3)); P(0, 0, h, d, 4, mix(col, '#0d1220', .2)); F(0, d - 3, h + 4, w, 3, col); F(w - 3, 0, h + 4, 3, d, col); L(0, d, h, w, 4, col); P(w, 0, h, d, 4, mix(col, '#0d1220', .3));
    [5, 26].forEach(i => { L(i, d, 7, 18, 15, WOOD[0]); L(i + 2, d, 9, 14, 11, '#ffd76a'); }); L(w - 27, d, 0, 18, 23, WOOD[0]); L(w - 25, d, 0, 14, 21, mix(col, '#0d1220', .2)); L(w - 23, d, 10, 10, 8, '#ffd76a'); [8, 30].forEach(i => { P(w, i, 8, 14, 13, WOOD[0]); P(w, i + 1, 9, 12, 11, '#e0b04a'); });
    stand(() => page(k), w / 2, d / 2, h + 2); }); glow(sx(X, y + 27), sy(X, y + 27, 60), 60, '#3a4a6a', .5); }
const CREW = { social: [[-44, 26], [62, 22]], videos: [[-44, 26], [62, 22], [-16, 32]], news: [[-44, 26], [62, 22], [-16, 32], [86, 26]], health: [[-44, 26], [62, 22], [-16, 32], [86, 26], [-72, 24]] };
function crowd(u) { if (u < 1.4 || u > 3.7) return; const early = u < 2.5, [X, Y] = along(early ? 2 : STOP[stop]); (early ? [[-58, 14]] : CREW[stop]).forEach(([a, b], i) => { spy(X + a, Y + b, a - b > 0); throwTag(X + a, Y + b, X + (i % 2 ? 8 : -8), Y + 4, i * .31); }); }
const GUESS = { baby: ['PREGNANT', 'FOOD TIPS', 'LOTION', 'SO TIRED', 'NO SLEEP'], period: ['6 DAYS LATE', 'DAY 1', 'DAY 14', 'CRAMPS', 'DAY 34'], clinic: ['WAS AT CLINIC', 'LEFT HOME', 'PARKED', '43 MINUTES', 'CRYING'], mood: ['DEPRESSED', 'NO NEWS', 'PILLS', 'SO SAD', 'STILL UP'], love: ['LOVES A MAN', 'PRIDE', 'GIFT', 'TEST', 'THAT SHOW'] };
function pack(u) { if (u < 3.6 || (u > 4.4 && u < 5.6) || u > 11.6) return; // nobody follows in the Flock scene: Flock and web trackers are not connected
  const n = Math.min(7, Math.floor((u - 3) * 1.3)), d = odo(u); for (let i = n; i > 0; i--) { const [x, y, dx, dy] = along(Math.max(.2, d - .26 - i * .13)), o = (i & 1 ? 1 : -1) * 11; spy(x + dy * o, y + dx * o, dx - dy < 0); } }
const TOWER = [60, 205];
function tower() { const [X, Y] = TOWER; sprite('tower', X - 17, Y - 17, () => { F(-3, -3, 0, 42, 42, '#0d1220'); cube(0, 0, 0, 34, 34, 104, '#33264d', '#54407f'); for (let r = 0; r < 12; r++) for (let i = 0; i < 4; i++) { L(4 + i * 7, 34, 8 + r * 7, 4, 3, hash(i, r) > .5 ? '#ff8a7a' : '#1a1428'); P(34, 4 + i * 7, 8 + r * 7, 4, 3, hash(i, r + 30) > .6 ? '#b3202a' : '#1a1428'); } });
  const a = sx(X, Y), b = sy(X, Y, 118); glow(a, b, 46, '#8a1f28', .9); R(a - 1, b + 8, 2, 12, '#8d799f'); disc(a, b, 22, 11, '#1a1428'); disc(a, b, 20, 9, '#ffffff'); disc(a + (calm.matches ? 0 : Math.round(Math.sin(T) * 6)), b, 8, 8, '#b3202a'); disc(a + (calm.matches ? 0 : Math.round(Math.sin(T) * 6)), b, 3, 3, '#0d1220'); }
const EYEPOST = [[1.96, 1, 2.3], [2.32, 2, 2.05], [1.806, 2, 1.55], [.74, 2, .55]]; // block, street, where it looks
function flock(u) { const [X, Y] = spotOf(.5, 2); if (u < 3.6 || u > 6.5) return; auto(X - 6, Y, -1, 0, '#cf3a3f', { rack: 1, sticker: 1, dent: 1, beam: 1 }); const p = loop(6, .6), n = calm.matches ? 6 : Math.floor(clamp(p * 1.8) * 6.99); if (u > 4.55 && u < 5.6) stand(() => { R(-52, -88, 104, 78, '#0d1220'); R(-51, -87, 102, 76, '#1b2433'); R(-51, -87, 102, 11, '#7a2a35'); text('SEEN AGAIN', -46, -84, '#ffffff'); disc(42, -82, 2, 2, '#ff5a4e'); [-40, 38].forEach(a => R(a, -10, 3, 11, '#33415a'));
  [['PLATE', 'ABC 123'], ['COLOR', 'RED'], ['ROOF', 'BOX'], ['SIDE', 'STICKER'], ['TIME', '8:42'], ['PLACE', 'MAPLE DR']].slice(0, n).forEach(([a, b], i) => { text(a, -46, -71 + i * 10, '#98a8b8'); text(b, -12, -71 + i * 10, '#ffe894'); }); }, X - 4, Y - 44); }
function gateBack() { const [X, Y] = spotOf(.5, 3); cube(X - 2, Y - 24, 0, 5, 5, 40, METAL[1]); }
function gateFront(u) { const [X, Y] = spotOf(.5, 3); cube(X - 2, Y + 19, 0, 5, 5, 40, METAL[1]); cube(X - 4, Y - 24, 40, 9, 48, 6, METAL[1], METAL[3]); [0, 1, 2, 3, 4].forEach(i => P(X + 5, Y - 19 + i * 9, 42, 4, 2, '#ff5a4e')); if (u < 5.5 || u > 6.5) return;
  const q = calm.matches ? 4 : Math.sin(T * .9) * 17; g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .7; P(X + q, Y - 17, 0, 34, 38, '#5a2030'); g.restore(); const a = sx(X, Y), b = sy(X, Y); [['SCREEN SIZE', -66, -108], ['TIME ZONE', 58, -112], ['LANGUAGE', -72, -88], ['FONTS', 66, -92]].forEach(([s, i, j]) => { line([a + i, b + j + 9], [a + Math.sign(i) * 14, b - 46], '#ccd6de'); plate(s, a + i, b + j, '#33415a'); }); plate('HELLO AGAIN! IT IS SAM', a, b - 132, '#b3202a'); deadTags([[X + 22, Y - 32], [X + 32, Y - 30], [X + 26, Y - 42], [X + 38, Y - 40], [X + 34, Y - 50]]); spy(X + 92, Y - 14, true); }

// A room with the roof and the two near walls lifted off, so you can look in from above.
function room(key, c, r, pal, floor, extra) { const [X, Y] = spotOf(c, r), x = X - 54, y = Y - 96; sprite(key, x, y, () => { const w = 108, d = 72, h = 46; cube(-3, -3, 0, w + 6, d + 6, 2, STONE[2]); F(0, 0, 2, w, d, floor); for (let i = 1; i < 6; i++) F(0, i * 12, 2, w, 1, mix(floor, '#0d1220', .25)); for (let i = 1; i < 9; i++) F(i * 12, 0, 2, 1, d, mix(floor, '#0d1220', .18)); bricks(L, 0, 0, 2, w, h, pal.slice(1)); bricks(P, 0, 0, 2, d, h, pal); L(0, 0, 48, w, 3, pal[4]); P(0, 0, 48, d, 3, pal[3]); extra?.(); }); return [x, y]; }
function auction(u) { const [x, y] = room('auction', 1.5, 3, PLUM, '#54407f', () => { cube(42, 22, 2, 26, 20, 16, WOOD[2], WOOD[4]); }); glow(sx(x + 55, y + 32), sy(x + 55, y + 32, 24), 50, '#8a6a2a', .8);
  const people = [[14, 14, '$'], [84, 12, '$$'], [18, 44, '$$'], [94, 38, '$'], [36, 62, '$'], [76, 62, '$$$']], bid = ([a, b, s], i) => { spy(x + a, y + b, a - b > 20); const up = calm.matches ? i % 2 : Math.sin(T * 1.7 + i * 2.1) > .1; if (up) stand(() => { R(10, -44, 2, 30, WOOD[4]); plate(s, 11, -52, '#f6c64d', '#0f1d33'); }, x + a, y + b); }; people.slice(0, 2).forEach(bid);
  stand(() => { R(-14, -24, 28, 22, '#b3202a'); R(-14, -24, 4, 22, '#7a2a35'); R(-9, -24, 23, 1, '#ff8a7a'); text('SAM', -4, -19, '#ffffff'); R(-6, -10, 16, 1, '#ff8a7a'); R(-6, -7, 12, 1, '#ff8a7a'); }, x + 56, y + 32, 18); people.slice(2).forEach((p, i) => bid(p, i + 2)); if (u > 7.5 && u < 8.5) sign('FOR SALE: SAM', x + 54, y + 36, 78, '#b3202a'); }
const thermo = (x, y) => { R(x, y, 6, 22, '#ffffff'); R(x + 5, y, 1, 22, '#98a8b8'); R(x + 1, y + 3, 4, 7, '#bdeef6'); R(x + 2, y + 13, 2, 7, '#f0605a'); disc(x + 3, y + 23, 3, 3, '#f0605a'); };
function wallet() { const [x, y] = room('wallet', 2.5, 3, WARM, '#8a5a34'); glow(sx(x + 54, y + 30), sy(x + 54, y + 30, 20), 56, '#6a4a1a', .7);
  if (ploy === 'moment') stand(() => { R(-27, -66, 58, 58, '#0d1220'); R(-25, -64, 54, 54, '#bdeef6'); R(-25, -64, 54, 10, '#b3202a'); text('STILL AWAKE?', -22, -62, '#ffffff'); for (let i = 0; i < 6; i++) R(-14 + i * 6, -42, 1, 14, WOOD[1]); R(-16, -44, 36, 2, WOOD[1]); R(-16, -28, 36, 2, WOOD[1]); R(-16, -48, 2, 26, WOOD[1]); R(18, -48, 2, 26, WOOD[1]); plate('BUY NOW', 2, -20, '#1f6b41'); R(-18, -8, 4, 9, '#33415a'); R(16, -8, 4, 9, '#33415a'); disc(-52, -32, 14, 14, '#0d1220'); disc(-52, -32, 12, 12, '#fff6e8'); R(-53, -42, 2, 11, '#0f1d33'); line([-52, -32], [-57, -38], '#0f1d33'); plate('23:50', -52, -57, '#33264d'); }, x + 58, y + 28, 2);
  if (ploy === 'price') [[26, 22, 'NEIGHBOR', '$20', '#1f6b41'], [70, 22, 'SAM', '$28', '#b3202a']].forEach(([a, b, s, p, c]) => { cube(x + a - 8, y + b - 6, 2, 30, 14, 12, WOOD[3], WOOD[4]); stand(() => { thermo(-14, -26); plate(s, 6, -42, '#33264d'); R(0, -28, 32, 17, c); R(0, -28, 32, 1, '#ffffff'); g.save(); g.translate(4, -24); g.scale(2, 2); text(p, 0, 0, '#ffffff'); g.restore(); }, x + a + 6, y + b, 14); });
  if (ploy === 'premium') { cube(x + 12, y + 14, 2, 46, 26, 5, METAL[1], METAL[2]); g.save(); g.translate(0, -7); auto(x + 35, y + 27, 1, 0, '#76a8f0'); g.restore(); stand(() => { paper(-25, -58, 50, 52); R(-25, -58, 50, 10, '#2f6fa0'); text('INSURANCE', -18, -55, '#ffffff'); [['BRAKES', -44], ['SPEED', -35], ['NIGHT', -26]].forEach(([s, j]) => { text(s, -21, j, '#0f1d33'); R(13, j, 7, 5, '#e0202c'); }); text('PAY MORE', -16, -15, '#b3202a'); R(-18, -6, 3, 7, '#33415a'); R(15, -6, 3, 7, '#33415a'); }, x + 88, y + 26, 2); }
  folk(x + 96, y + 62); const a = sx(x + 86, y + 66), b = sy(x + 86, y + 66, 16); R(a - 16, b - 6, 20, 13, '#7a4a2a'); R(a - 16, b - 6, 20, 2, '#c48d52'); R(a, b - 1, 5, 4, '#f6c64d'); spy(x + 26, y + 66); const e = sx(x + 30, y + 62), f = sy(x + 30, y + 62, 18); for (let i = 0; i < 4; i++) { const p = loop(2.4, .15 + i * .22, 0) + (calm.matches ? 0 : i / 4), q = p % 1; coin(lerp(a - 10, e, q), lerp(b - 8, f, q) - Math.sin(q * 3.14) * 12); } }
const post = bad => { R(-9, -14, 18, 14, '#0d1220'); R(-8, -13, 16, 12, bad ? '#ffb0a0' : '#d2ec7c'); R(-5, -10, 2, 2, '#0f1d33'); R(3, -10, 2, 2, '#0f1d33'); if (bad) { R(-6, -12, 3, 1, '#b3202a'); R(3, -12, 3, 1, '#b3202a'); R(-3, -5, 6, 1, '#0f1d33'); R(-4, -4, 1, 1, '#0f1d33'); R(3, -4, 1, 1, '#0f1d33'); } else { R(-3, -4, 6, 1, '#0f1d33'); R(-4, -5, 1, 1, '#0f1d33'); R(3, -5, 1, 1, '#0f1d33'); } };
function feed(u) { const [x, y] = room('feed', 2.5, 4, STONE, '#3f4d6b'); cube(x + 4, y + 26, 2, 86, 14, 10, '#33415a', '#1b2433'); for (let i = 0; i < 10; i++) F(x + 6 + (i * 8.4 + (calm.matches ? 0 : T * 10)) % 80, y + 27, 12, 2, 12, '#66758a'); cube(x + 30, y + 54, 2, 26, 14, 8, METAL[1], '#0d1220');
  const move = i => { const p = loop(8, [.04, .72, .2, .94, .62, .85][i], i / 6); return [p, i % 2 === 0]; }; for (let i = 0; i < 6; i++) { const [p] = move(i); if (p < .42) stand(() => post(i % 2), x + 8 + p * 80, y + 33, 12); }
  cube(x + 36, y + 20, 12, 20, 26, 34, '#54407f', '#8d799f'); L(x + 38, y + 46, 12, 16, 14, '#1a1428'); P(x + 56, y + 24, 12, 16, 16, '#1a1428'); stand(() => { disc(0, 0, 9, 5, '#ffffff'); disc(0, 0, 3, 3, '#b3202a'); }, x + 52, y + 46, 38);
  for (let i = 0; i < 6; i++) { const [p, calmPost] = move(i); if (p < .56) continue; if (!calmPost) stand(() => post(true), x + 8 + p * 80, y + 33, 12); else { const q = (p - .56) / .2; if (q < 1) stand(() => post(false), x + 46, y + 46 + q * 14, 12 - q * 4 + Math.sin(q * 3.14) * 6); } }
  sign('HIDDEN', x + 43, y + 68, 7, '#1f6b41'); stand(() => { R(-21, -46, 42, 38, '#0d1220'); R(-19, -44, 38, 34, '#5a2030'); [[-9, -28], [9, -28], [0, -12]].forEach(([a, b]) => { g.save(); g.translate(a, b); post(true); g.restore(); }); R(-2, -8, 5, 9, '#33415a'); }, x + 98, y + 24, 2); folk(x + 98, y + 54); if (u > 9.5 && u < 10.5) sign('PICKED FOR SAM', x + 54, y + 36, 82, '#b3202a'); }
function door() { const [x, y] = room('door', 1.5, 4, WARM, '#a06a3a', () => { L(40, 1, 2, 30, 40, WOOD[0]); L(42, 1, 2, 26, 38, '#2f6fa0'); L(46, 1, 22, 18, 13, '#25598a'); L(46, 1, 6, 18, 12, '#25598a'); L(63, 1, 19, 3, 3, '#f6c64d'); F(40, 1, 2, 30, 4, '#ffe894'); P(1, 14, 12, 40, 28, WOOD[0]); for (let i = 0; i < 36; i++) P(1, 16 + i, 14, 1, 24, ['#a94a4c', '#cf5a55', '#e07a6a', '#b9524f'][(i >> 1) & 3]); F(28, 28, 2, 50, 32, '#7d3344'); F(31, 31, 2, 44, 26, '#a94a4c'); cube(78, 34, 2, 24, 18, 13, WOOD[3], WOOD[4]); });
  glow(sx(x + 54, y + 30), sy(x + 54, y + 30, 20), 60, '#6a4a1a', .8); sign('BATHROOM', x + 55, y + 1, 54, '#0f1d33'); sign('CLOSED', x + 55, y + 2, 27, '#1f6b41'); sign('CURTAIN', x + 2, y + 34, 12, '#0f1d33'); stand(() => { paper(-17, -24, 34, 21); for (let i = 0; i < 17; i++) { R(-17 + i, -24 + i * .6, 1, 1, '#98a8b8'); R(16 - i, -24 + i * .6, 1, 1, '#98a8b8'); } disc(0, -12, 3, 3, '#b3202a'); plate('SEALED', 0, 4, '#0f1d33'); }, x + 90, y + 43, 15); }
function garage(u) { const [x, y] = room('garage', .5, 4, TEAL, '#5b6c89', () => { L(8, 1, 16, 40, 22, WOOD[2]); [['#ccd6de', 12], ['#f0605a', 21], ['#f6c64d', 30], ['#76c8e8', 39]].forEach(([c, a]) => { L(a, 1, 18, 3, 13, c); L(a - 2, 1, 29, 7, 4, mix(c, '#0d1220', .2)); }); F(30, 30, 2, 50, 30, '#f6c64d'); F(33, 33, 2, 44, 24, '#4f5f7a'); cube(82, 8, 2, 20, 26, 24, '#b3363c', '#cf5a55'); [0, 1, 2].forEach(i => { L(84, 34, 5 + i * 7, 16, 5, '#cf5a55'); L(90, 34, 7 + i * 7, 4, 1, '#ffffff'); }); [0, 1, 2].forEach(i => { cube(6, 48, 2 + i * 5, 14, 14, 4, '#1b2433', '#33415a'); }); });
  glow(sx(x + 54, y + 30), sy(x + 54, y + 30, 20), 60, '#3a6a4a', .8); stand(() => tux(0, 0, T, true), x + 92, y + 21, 26); if (u > 11.4 && u < 12.6) sign('GARAGE', x + 26, y + 1, 58, '#1f6b41');
  if (fix === 'search') stand(() => { R(-39, -46, 78, 34, '#0d1220'); R(-37, -44, 74, 30, '#f7fbfa'); R(-32, -39, 64, 9, '#dbe9ea'); text('COT?', -28, -37, '#0f1d33'); disc(26, -35, 3, 3, '#1f6b41'); text('NOT WRITTEN DOWN', -32, -24, '#1f6b41'); R(-24, -12, 3, 13, '#33415a'); R(21, -12, 3, 13, '#33415a'); }, x + 54, y + 44, 2);
  if (fix === 'phone') stand(() => { R(-22, -64, 44, 64, '#0d1220'); R(-19, -60, 38, 55, '#f7fbfa'); text('LOCATION', -16, -56, '#0f1d33'); [['MAPS', 1], ['GAME', 0], ['SHOP', 0]].forEach(([s, on], i) => { const b = -45 + i * 13; text(s, -16, b + 1, '#0f1d33'); R(4, b, 12, 7, on ? '#1f6b41' : '#98a8b8'); R(on ? 10 : 5, b + 1, 5, 5, '#ffffff'); }); }, x + 54, y + 44, 2); }
function repaired(u) { if (u < 11.5 || u > 12.5) return; const [X, Y] = spotOf(.5, 4), a = sx(X, Y), b = sy(X, Y); if (fix === 'blocker') { for (let i = 0; i < 64; i++) { const r = i / 64 * 6.2832; R(a + Math.cos(r) * 42 - 1, b + Math.sin(r) * 20 - 1, 2, 2, '#93cc52'); if (i < 33) R(a + Math.cos(r) * 42 - 1, b - Math.sin(r) * 40 - 1, 2, 2, '#d2ec7c'); } [[-1, 0], [1, .4], [-1, .7]].forEach(([d, o], i) => { const p = loop(2.4, .62 + i * .12, o), q = p < .5 ? 1 - p * 2 : (p - .5) * 2; tag(a + d * (46 + q * 34), b - 14 - q * 14 - i * 8); }); } if (fix === 'browser') deadTags([[X - 34, Y + 22], [X - 26, Y + 27], [X - 42, Y + 26], [X - 30, Y + 34]]); }
function disguise(u) { if (u < 12.4 || u > 13.6) return; const Y = 2.2 * G; if (myth !== 'cookies') { camera(-24, Y - 46, 0, Y); }
  if (myth === 'incognito') { stand(() => { R(-39, -70, 78, 60, '#0d1220'); paper(-37, -68, 74, 56); text('AT HOME', -14, -64, '#0f1d33'); [0, 1, 2].forEach(i => R(-29, -52 + i * 9, 58, 5, '#dbe9ea')); text('ALL WIPED', -18, -20, '#1f6b41'); [-30, 27].forEach(a => R(a, -10, 3, 11, WOOD[2])); }, -62, Y + 40); sign('STILL SEES SAM', -24, Y - 46, 80, '#b3202a'); }
  if (myth === 'cookies') { spy(-36, Y + 24); throwTag(-36, Y + 24, 0, Y + 8, 0); throwTag(-36, Y + 24, 0, Y - 8, .5); deadTags([[24, Y + 10], [28, Y + 18], [26, Y - 2]]); stand(() => { R(0, -40, 2, 34, WOOD[4]); R(-6, -8, 14, 9, '#c98a1c'); R(-6, -8, 14, 2, '#cf3a3f'); }, 30, Y - 12); sign('SWEPT CLEAN', 34, Y - 14, 56, '#1f6b41'); sign('AND AGAIN...', -36, Y + 24, 54, '#b3202a'); } }
function tunnel(u) { if (u < 12.4 || u > 13.6 || myth !== 'vpn') return; const y = 2.72 * G, w = 46, d = 46, h = 36; bricks(L, -23, y + d, 0, w, h, STONE.slice(1)); bricks(P, 23, y, 0, d, h, STONE); F(-23, y, h, w, d, STONE[4]); F(-19, y + 4, h, w - 8, d - 8, LEAF[2]); L(-15, y + d, 0, 30, 27, '#0d1220'); L(-13, y + d, 0, 26, 25, '#050810'); flat('VPN', -16, y + 16, h, 3, '#ffffff'); }

await breathe();
/* ---------- the rest of the town, dimmed by the night ---------- */
const TREE = [0, 1, 2].map(i => make(30, 40, (x, y) => { const X = x + .5 - 15, cy = 15 + i, r = 12 + i * .6, dx = X / r, dy = (y - cy) / (r + i); if (dx * dx + dy * dy < 1 - hash(x >> 1, (y >> 1) + i * 40) * .14) return shade(LEAF.slice(0, 5), lit(dx * .9, dy * .9) - .06, x, y); return Math.abs(X) < 2 && y > 22 && y < 39 ? WOOD[1] : ((X / 10) ** 2 + ((y - 37) / 2.6) ** 2 < 1 ? '#17382f' : null); }));
const ROOFS = ['#a94a4c', '#4f7fa8', '#c98a3a', '#6a5a9c', '#4a8a6a'];
const cottage = (x, y, k) => sprite('cot' + k, x, y, () => { const c = ROOFS[k % 5], w = 40, d = 32, h = 17; F(-3, -3, 0, w + 8, d + 8, '#17382f'); cube(0, 0, 0, w, d, h, '#d3c4a4'); L(6, d, 5, 7, 7, '#ffd76a'); L(27, d, 5, 7, 7, '#ffd76a'); L(17, d, 0, 7, 12, WOOD[1]); P(w, 11, 5, 9, 7, '#e0b04a'); for (let i = 0; i < 17; i++) { const n = d + 4 - i * 2; F(-2, -2 + i, h + i * .8, w + 4, Math.max(1, n), i > 15 ? mix(c, '#ffffff', .3) : i % 4 ? c : mix(c, '#0d1220', .25)); } cube(28, 6, h + 6, 6, 6, 10, '#7d3344'); });
const river = y => 4.35 * G + Math.sin(y / 70) * 14 + Math.sin(y / 23) * 3;
const roadAt = (x, y, m) => { for (let r = 1; r <= 4; r++) if (Math.abs(y - r * G) < m && (x > -m || r % 2 === 0) && x < 3 * G + m) return Math.abs(y - r * G); if (Math.abs(x) < m && y > G - m && y < 4 * G + m) return Math.abs(x); if (Math.abs(x - 3 * G) < m && y < 4 * G + m) return Math.abs(x - 3 * G); return -1; };
const FILL = []; for (let i = -9; i < 16; i++) for (let j = -7; j < 17; j++) { const k = i * 31 + j, x = i * 52 + hash(k, 1) * 22, y = j * 52 + hash(k, 2) * 22, inTown = x > -30 && x < 3 * G + 20 && y > .3 * G && y < 4 * G + 30, z = ((y % G) + G) % G;
  if (x > river(y) - 34 || roadAt(x, y, 26) >= 0 || roadAt(x + 36, y + 28, 26) >= 0 || (x > -120 && x < 20 && y > 1.8 * G && y < 3 * G)) continue; if (inTown) { if (x > 20 && x < 3 * G - 20 && z > 26 && z < 58 && Math.hypot(x - TOWER[0], y - TOWER[1]) > 60) FILL.push([x, y, 't', k]); } else FILL.push([x, y, hash(k, 3) > .6 ? 'h' : 't', k]); }
FILL.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
const GRASS = ['#255c3a', '#2c6a3f', '#357a46', '#3f8a4c'], WATER = ['#1f5f8a', '#2a78a6', '#3a92c0', '#76c8e8'], CROP = [['#8a7a3a', '#a08f48'], ['#4a7a3a', '#5c8f46'], ['#7a5a3a', '#8f6c46']];
function groundAt(a, b) { const x = b + a / 2, y = b - a / 2, bank = river(y); if (x > bank) return x < bank + 5 ? '#c4ae88' : WATER[clamp(Math.floor(1.2 + Math.sin(y / 5 + Math.sin(x / 13) * 2) * .7 + bay(a, b) * .9 + (hash(a >> 2, b) > .97 ? 1.4 : 0)), 0, 3)];
  const r = roadAt(x, y, 20); if (r >= 0) { if (r >= 14) return r < 15.4 ? '#5b6c89' : ((Math.floor(x / 8) + Math.floor(y / 8)) & 1 ? '#8f9cab' : '#99a6b4'); const row = Math.abs(((y + G / 2) % G + G) % G - G / 2) < 14 && y > G / 2, col = Math.abs(x) < 14 || Math.abs(x - 3 * G) < 14; if (!(row && col) && r < 1.2 && (((row ? x : y) % 16) + 16) % 16 < 8) return '#e6d28a'; return hash(a, b) > .93 ? '#434d60' : '#3b4556'; }
  const f = Math.floor(x / 150), h = Math.floor(y / 150); if ((x < -150 || y > 4.6 * G) && hash(f, h + 9) > .55) { const c = CROP[Math.floor(hash(f, h) * 3)], e = Math.min((x % 150 + 150) % 150, (y % 150 + 150) % 150); if (e > 5) return c[(Math.floor((hash(h, f) > .5 ? x : y) / 5)) & 1]; }
  for (let s = 0; s < 3; s++) if (Math.abs(x - (s + .5) * G) < 6 && y > .5 * G && y < 4 * G && (y % G) > G - 30) return '#b3a37f'; if (hash(a, b * 3) > .996) return hash(a, b) > .5 ? '#ffffff' : '#f6c64d'; return GRASS[clamp(Math.floor(noise(x / 26, y / 26) * 2.6 + bay(a, b) * .8 + .7 + ((Math.floor(x / 20) & 1) * .3)), 0, 3)]; }
const TILE = 128, tiles = {}, tile = (i, j) => tiles[i + '_' + j] ||= make(TILE, TILE, (x, y) => groundAt(i * TILE + x, j * TILE + y));
for (let j = 0; j < 5; j++) for (let i = -4; i < 4; i++) tile(i, j); // the middle of town, painted while the browser is idle

/* ---------- four routes from Sam to a website, drawn once for the Tor and I2P section ---------- */
const at2 = (a, b) => [b + a / 2, b - a / 2]; // a spot on the canvas, as a spot on the map
const hut = (a, b, c) => { const [x, y] = at2(a, b); F(x - 13, y - 13, 0, 28, 28, '#17382f'); cube(x - 11, y - 11, 0, 22, 22, 18, c); L(x - 4, y + 11, 0, 8, 12, '#0d1220'); P(x + 11, y - 4, 7, 8, 6, '#ffd76a'); };
const says = (s, a, b, c) => { g.save(); g.translate(a, b); g.scale(2, 2); plate(s, 0, 0, c); g.restore(); };
const ROUTES = { road: [[50, 110], [150, 160], [250, 110]], vpn: [[50, 110], [150, 160], [250, 110]], tor: [[50, 110], [92, 89], [134, 110], [176, 89], [230, 116]], i2p: [[50, 110], [100, 135], [150, 110], [200, 135], [150, 160], [100, 135]] };
let route = 'road';
function detour() { const cv = $('#detour'); g = pen(cv); T = 10; for (let y = 0; y < 220; y++) for (let x = 0; x < 300; x++) R(x, y, 1, 1, GRASS[clamp(Math.floor(noise(x / 22, y / 12) * 2.6 + bay(x, y) * .8 + .5), 0, 3)]);
  const way = ROUTES[route], leg = (n, c) => { for (let i = 1; i < way.length; i++) { const [a, b] = way[i - 1], [p, q] = way[i]; for (let k = 0; k <= 50; k++) { const f = k / 50; if (n || k % 4 < 2) { const [x, y] = at2(lerp(a, p, f), lerp(b, q, f)); F(x - (n || 2), y - (n || 2), 0, (n || 2) * 2, (n || 2) * 2, c); } } } };
  leg(8, '#3b4556'); leg(0, route === 'road' ? '#ff5a4e' : '#ffe894'); if (route === 'i2p') { const w = '#8d799f', p = (a, b, c, d) => { for (let k = 0; k <= 60; k++) { const [x, y] = at2(lerp(a, c, k / 60), lerp(b, d, k / 60)); cube(x - 2, y - 2, 0, 4, 4, 13, w); } }; p(8, 128, 118, 73); p(118, 73, 228, 128); }
  stand(() => page('news'), ...at2(250, route === 'i2p' ? 62 : 104)); const [x, y] = at2(50, 104); F(x - 15, y - 15, 0, 32, 32, '#17382f'); cube(x - 13, y - 13, 0, 26, 26, 22, '#5f8ba8', '#d8f0fa'); [0, 8, 17, 25].forEach(i => { L(x - 13 + i, y + 13, 0, 1, 22, '#ffffff'); P(x + 13, y - 13 + i, 0, 1, 22, '#b3d4e0'); });
  if (route === 'vpn') hut(150, 158, '#5b6c89'); if (route === 'tor') [[92, 87], [176, 87], [134, 108]].forEach(([a, b]) => hut(a, b, '#8a5cc7')); if (route === 'i2p') [[150, 108], [100, 133], [200, 133], [150, 158]].forEach(([a, b]) => hut(a, b, '#1f7a6b'));
  says('SAM', 50, 124, '#0f1d33'); const red = '#b3202a', green = '#1f6b41';
  ({ road: () => { spy(...at2(150, 172)); says('KNOWS BOTH', 150, 182, red); }, vpn: () => says('KNOWS BOTH', 150, 178, red), tor: () => { says('KNOWS SAM', 76, 34, '#7a4a10'); says('KNOWS NEITHER', 146, 130, green); says('KNOWS SITE', 172, 12, '#7a4a10'); }, i2p: () => { says('HIDDEN TOWN', 124, 184, green); says('OUTSIDE', 250, 74, '#33415a'); } })[route](); }

await breathe();
/* ---------- small signs below the story ---------- */
const SIGN = {
  drop() { for (let i = 0; i < 8; i++) R(9 - i * .6, 1 + i, 2 + i * 1.2, 1, '#cf3a3f'); disc(10, 11, 6, 6, '#cf3a3f'); disc(8, 11, 2, 2, '#ff8a7a'); },
  site() { R(0, 1, 20, 16, '#0d1220'); R(1, 2, 18, 14, '#ffffff'); R(1, 2, 18, 4, '#b3202a'); [2, 4, 6].forEach(x => R(x, 3, 1, 1, '#ffffff')); R(3, 8, 9, 6, '#3f6fb5'); R(6, 9, 1, 4, '#ffffff'); R(7, 10, 1, 2, '#ffffff'); R(14, 8, 3, 2, '#98a8b8'); R(14, 11, 3, 2, '#98a8b8'); },
  car() { R(5, 4, 9, 5, '#f6c64d'); R(6, 5, 3, 3, '#16355c'); R(10, 5, 3, 3, '#16355c'); R(1, 8, 19, 5, '#c98a1c'); R(1, 8, 19, 1, '#f6c64d'); [6, 15].forEach(x => { disc(x, 13, 3, 3, '#0d1220'); R(x - 1, 12, 2, 2, '#98a8b8'); }); },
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
$$('[data-sign]').forEach(c => unpainted.push({ paint() { this.paint = null; g = pen(c); SIGN[c.dataset.sign](); } })); // one by one, while the browser is idle

await breathe();
/* ---------- camera, labels, loop ---------- */
const stage = $('#stage'), cv = $('#world'), ctx = pen(cv), steps = $$('.step'), cards = steps.map(s => $('.card', s)), labels = $$('#labels [data-at]').map(el => ({ el, x: +el.dataset.x, y: +el.dataset.y, a: el.dataset.at.split(' ').map(Number) }));
// Where the camera looks at each step, in blocks. A third number: steps that pull back to show the whole town.
const SCENE = [[.5, 1], [1.36, 1], [2.5, 1], null, [1.62, 1.62, 1], [.5, 2], [.5, 3], [1.7, 1.75, 1], [1.5, 3], [2.5, 3], [2.5, 4], [1.5, 4], [.5, 4], [-.06, 2.42], [.5, 1]];
let W, H, vw, vh, dpr, near, far, wide, anchors, ends, focus, zooms, scale = 0, visible = true;
const upright = matchMedia('(max-width:639px),(max-width:899px) and (orientation:portrait)');
// Step 3 shows a street of four websites: the camera only leans toward the car.
function look(i) { let c, r; if (SCENE[i]) [c, r] = SCENE[i]; else { c = 1.806 + (along(there)[0] / G - 1.806) * .55; r = 2; } const x = c * G, y = r * G - (SCENE[i]?.[2] ? 0 : 30); return [x - y + (wide ? 0 : BOX[i]?.[2] || 0), (x + y) / 2 - (SCENE[i]?.[2] ? 20 : 18) + (wide ? 0 : BOX[i]?.[3] || 0)]; }
// On an upright screen the picture keeps this much room, in art pixels. A card too tall for the rest starts below it and scrolls up over it. Some scenes need more: AIR.
// On an upright screen the camera moves closer until the subject fills the space above the card. Its size in art pixels: width, height, and how far its middle lies to the right of the scene's and below it. Steps 4 and 7 show the whole map and use only the last two.
const BOX = { 4: [390, 320, 0, -95], 7: [390, 320, 0, -45], 13: [262, 190, 0, -14], 8: [175, 140, 15], 9: [165, 140, 40], 10: [170, 140, 40], 11: [200, 160, 40], 12: [190, 140, 28] };
const AIR = { 1: 190, 2: 190, 3: 190, 4: 290, 5: 200, 6: 200, 7: 250, 14: 190 };
function layout() {
  dpr = devicePixelRatio || 1; vw = innerWidth; vh = $('#view').clientHeight; wide = !upright.matches;
  near = Math.max(1, wide && vh < 520 ? Math.round(Math.max(vw * dpr / 620, vh * dpr / 300)) : wide ? Math.round(Math.max(vw * dpr / 480, vh * dpr / 330)) : Math.round(vw * dpr / 262)); // screen pixels per art pixel, up close
  const top = stage.getBoundingClientRect().top + scrollY, nav = 56, gap = 12, safeTop = nav + gap, safeBottom = vh - gap, cardTops = [];
  anchors = []; ends = []; const margins = [];
  cards.forEach((c, i) => {
    const r = c.getBoundingClientRect(), y = r.top + scrollY, h = r.height, step = c.closest('.step'), stepTop = step.getBoundingClientRect().top + scrollY;
    const clear = wide ? safeTop : clamp(nav + (AIR[i] || 165) * near / dpr, vh * .44, vh * .62); let startTop, start, end;
    if (i === 0) { start = top; end = Math.max(start, y + h - safeBottom); startTop = y - stepTop; }
    else if (h <= safeBottom - clear) { startTop = wide ? (vh + nav - h) / 2 : vh - h - gap; start = end = y - startTop; }
    else { // A tall card cannot fit below the picture. Start with its heading visible, then keep the scene still until it is read.
      startTop = clear; start = y - startTop; end = y + h - safeBottom; }
    cardTops.push(startTop); anchors.push(start); ends.push(end); margins.push(stepTop - start);
  });
  const pane = wide ? vw - cards[1].getBoundingClientRect().width - vw * .05 : vw; far = Math.max(1, wide ? Math.min(near - 1, Math.floor(pane * dpr / 560)) : Math.min(near, Math.round(pane * dpr / 390)));
  // The middle of the free space beside or above each card, in page pixels.
  focus = cards.map((c, i) => { const r = c.getBoundingClientRect(); return i === 0 ? (wide ? [vw * .76, vh * .56] : [vw / 2, (r.bottom - r.top + cardTops[0] + vh) / 2 + 10]) : wide ? [(vw - r.width - vw * .05) / 2, (vh + nav) / 2] : [vw / 2, (nav + cardTops[i]) / 2]; });
  const zoom = i => wide || !BOX[i] ? near : clamp(Math.floor(Math.min(vw * dpr / BOX[i][0], (cardTops[i] - nav) * dpr / BOX[i][1])), near, Math.floor(near * 1.75)); zooms = cards.map((_, i) => zoom(i)); scale = 0;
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
function frame(ms) { requestAnimationFrame(frame); if (!visible) return; const t = calm.matches ? 10 : ms / 1000; let u = readU(); if (calm.matches) u = Math.round(u); if (U === null || calm.matches || Math.abs(u - U) > 2) U = u; else U += (u - U) * .16; if (Math.abs(U - u) < .0005) U = u; const to = STOP[stop]; way = Math.abs(u - 3) < .3 && to < there - .02 ? -1 : 1; there = calm.matches || Math.abs(to - there) < .004 ? to : there + (to - there) * .07; until = performance.now() + (unveiled ? 6 : 3); late = false; try { draw(U, t); } catch (e) { if (e !== HALT) throw e; cv.width = W; /* also forgets half-finished settings */ } until = Infinity; if (!late && !unveiled) { unveiled = true; cv.style.opacity = 1; } }
// The night is one colour laid over the town: dusk, night, a red night while the diary is sold, then morning.
const SKY = [[0, '#a58ab4'], [1, '#6a62a0'], [2, '#454f8c'], [4, '#3f3f78'], [5, '#454888'], [7, '#6a2c4c'], [10, '#642a48'], [11, '#4c5290'], [12.4, '#b48fa4'], [13.3, '#ffdcb8'], [14, '#ffffff']];
function nightAt(u) { let i = 0; while (i < SKY.length - 2 && u > SKY[i + 1][0]) i++; return mix(SKY[i][1], SKY[i + 1][1], ramp01(u, SKY[i][0], SKY[i + 1][0])); }
const NOTES = [[1.5, .7, '8:30', '#98a8b8'], [2.5, .7, '12:40', '#e8962a'], [1.0375, 1.7, '19:05', '#5cc0a8'], [2.0625, 1.7, '23:50', '#f0605a']];
function draw(u, t) {
  g = ctx; T = t; const i = Math.min(SCENE.length - 2, Math.floor(u)), f = ease(u - i), size = n => SCENE[n]?.[2] ? far : zooms[n], S = lerp(size(i), size(i + 1), f), a = look(i), b = look(i + 1), px = S / dpr;
  if (S !== scale) { scale = S; W = Math.ceil(vw / px); H = Math.ceil(vh / px); cv.width = W; cv.height = H; cv.style.width = W * px + 'px'; cv.style.height = H * px + 'px'; }
  const cx = Math.round(lerp(a[0], b[0], f) - lerp(focus[i][0], focus[i + 1][0], f) / px), cy = Math.round(lerp(a[1], b[1], f) - lerp(focus[i][1], focus[i + 1][1], f) / px), seen = (x, y, w, h) => x + w > cx && x < cx + W && y + h > cy && y < cy + H;
  g.setTransform(1, 0, 0, 1, -cx, -cy); g.imageSmoothingEnabled = false;
  for (let j = Math.floor(cy / TILE); j * TILE < cy + H; j++) for (let k = Math.floor(cx / TILE); k * TILE < cx + W; k++) { const c = ready(tile(k, j)); if (c.paint) R(k * TILE, j * TILE, TILE, TILE, GRASS[1]); else g.drawImage(c, k * TILE, j * TILE); }
  FILL.forEach(([x, y, kind, k]) => { const X = sx(x, y), Y = sy(x, y); if (!seen(X - 40, Y - 60, 90, 110)) return; if (kind === 't') put(TREE[Math.abs(k) % 3], X - 15, Y - 37); else cottage(x, y, Math.abs(k) % 5); });
  const night = nightAt(u); if (u < 14) { g.save(); g.globalCompositeOperation = 'multiply'; R(cx, cy, W, H, night); g.restore(); }
  if (u < 12.8) FILL.forEach(([x, y, kind]) => { const X = sx(x + 20, y + 34), Y = sy(x + 20, y + 34, 8); if (kind === 'h' && seen(X - 24, Y - 24, 48, 48)) glow(X, Y, 22, '#6a4a1a', .7); });
  if (u < 12.8) FILL.forEach(([x, y, kind, k]) => { if (hash(k, 77) > clamp(u / 8) * .55) return; const X = sx(x + 14, y + 14), Y = sy(x + 14, y + 14, 4); if (seen(X - 9, Y - 9, 18, 18)) { eyes(X, Y); glow(X, Y, 10, '#8a1020', .8); } }); // eyes between the houses: more of them every step
  giant(u); trail(u); const [x, y, dx, dy] = along(odo(u)), [hx, hy] = spotOf(.5, 1);
  // Things further down the map are drawn later. Everything stands along streets, so y is enough to sort by.
  [[hy - 26, home, hx, hy], ...Object.entries(SITES).map(([k, [c, r]]) => [r * G - 26, () => site(k), c * G, r * G]), [TOWER[1], tower, ...TOWER], ...EYEPOST.map(([c, r, l], n) => [r * G - 20, () => { if (n < 3 ? u > 3.3 : u > 3.3 && u < 6.5) { const [, Y] = spotOf(c, r); camera(c * G, Y - 21, l * G, Math.round(r) * G, u < 7.6); } }, c * G, r * G]),
    [2 * G - 1, flock, .5 * G, 2 * G], [3 * G - 24, gateBack, .5 * G, 3 * G], [3 * G + 24, gateFront, .5 * G, 3 * G], [3 * G - 27, auction, 1.5 * G, 3 * G], [3 * G - 26, wallet, 2.5 * G, 3 * G], [4 * G - 28, garage, .5 * G, 4 * G], [4 * G - 27, door, 1.5 * G, 4 * G], [4 * G - 26, feed, 2.5 * G, 4 * G], [2 * G + 20, disguise, 0, 2.3 * G], [3 * G - 2, tunnel, 0, 2.9 * G],
    [y, () => { auto(x, y, dx * way, dy * way, '#f6c64d', { tags: tagsAt(u), empty: u < .3 || u > 13.7, sticker: u < 11.8, dent: u < 11.8, beam: u > .3 && u < 12.8, hat: myth === 'incognito' && u > 12.5 && u < 13.5 }); repaired(u); }, x, y], [y + 1, crowd, x, y], [y - 1, pack, x, y]]
    .sort((p, q) => p[0] - q[0]).forEach(([, fn, X, Y]) => { if (seen(sx(X, Y) - 150, sy(X, Y) - 190, 310, 260)) fn(u); });
  const web = Math.max(1 - Math.abs(u - 4) / .8, 0); if (web > 0) { g.globalAlpha = Math.min(1, web * 1.6); const [X, Y] = TOWER, to = [sx(X, Y), sy(X, Y, 118)]; EYEPOST.forEach(([c, r], n) => { const from = [sx(c * G, r * G - 21), sy(c * G, r * G - 21, 60)]; [0, 1].forEach(o => line([from[0], from[1] + o], [to[0], to[1] + o], '#ff5a4e')); for (let q = 0; q < 3; q++) { const p = loop(2.6, .25 + q * .25, 0) + (calm.matches ? 0 : q / 3 + n / 5), v = p % 1; R(lerp(from[0], to[0], v) - 3, lerp(from[1], to[1], v) - 3, 7, 7, '#ffe894'); } }); g.globalAlpha = 1; }
  overlay(u, cx, cy);
  labels.forEach(l => { const on = u >= l.a[0] && u <= l.a[1] && l.x > cx && l.x < cx + W; l.el.classList.toggle('on', on); if (!on) return; const hw = l.el.offsetWidth / 2, X = clamp((l.x - cx) * px, hw + 6, innerWidth - hw - 6); l.el.style.transform = `translate(${Math.round(X - hw)}px,${Math.round(Math.max((l.y - cy) * px - 14, 62))}px)`; });
}
// Somebody very large stands behind the town whenever the reader sees all of it.
let gloom = -1;
function giant(u) { const a = Math.max(1 - Math.abs(u - 4) * 1.6, 1 - Math.abs(u - 7) * 1.6); if (a <= 0) return; const X = sx(1.55 * G, .2 * G), Y = sy(1.55 * G, .2 * G) + 50; g.save(); g.globalAlpha = clamp(a * 2); g.translate(X, Y); g.scale(7, 7); coat(true); g.restore(); glow(X - 14, Y - 189, 70, '#b01020', a); }
// What the tracker writes on the map. It keeps its size when the map gets smaller.
function overlay(u, cx, cy) { const unit = Math.max(near, scale), r = unit / scale, big = (x, y, fn) => { g.setTransform(r, 0, 0, r, Math.round(x - cx), Math.round(y - cy)); fn(); }, at7 = 1 - Math.abs(u - 7) * 3, at4 = 1 - Math.abs(u - 4) * 3;
  if (at4 > 0) { g.globalAlpha = clamp(at4 * 2); big(sx(...TOWER), sy(...TOWER, 142), () => plate('ONE COMPANY', 0, -10, '#b3202a')); Object.values(SITES).map(([c, q, s]) => [s, c, q]).forEach(([s, c, q]) => big(sx(c * G, q * G), sy(c * G, q * G - 53, 96), () => plate(s, 0, -9, '#0f1d33'))); g.globalAlpha = 1; }
  if (at7 > 0) { g.globalAlpha = clamp(at7 * 2); const spot = ([c, q]) => [sx(c * G, q * G), sy(c * G, q * G, 40)], mid = [sx(2, 2) + 70, sy(2.3 * G, 2.3 * G) + (wide ? 26 : -66)]; g.setTransform(1, 0, 0, 1, -cx, -cy); NOTES.forEach(n => [0, 1, 2].forEach(o => { const [x, y] = spot(n); line([x, y + o], [mid[0], mid[1] + o], '#ff5a4e'); }));
    NOTES.forEach((n, i) => { const [x, y] = spot(n), what = GUESS[guess][i + 1]; big(x, y, () => { paper(-21, -30, 42, 25); R(-21, -30, 42, 9, n[3]); text(n[2], -n[2].length * 2, -28, '#0f1d33'); text(what, -what.length * 2, -16, '#0f1d33'); R(-1, -5, 2, 5, '#ffffff'); disc(0, 0, 2, 2, '#e0202c'); }); }); big(...mid, () => { const s = GUESS[guess][0], w = s.length * 8 + 14; glow(0, 0, 70, '#8a1020', .9); R(-w / 2 - 1, -21, w + 2, 42, '#0d1220'); R(-w / 2, -20, w, 40, '#b3202a'); R(-w / 2, -20, w, 1, '#ff8a7a'); text('THEIR GUESS:', -24, -14, '#ffffff'); g.save(); g.translate(-s.length * 4, 0); g.scale(2, 2); text(s, 0, 0, '#ffffff'); g.restore(); }); g.globalAlpha = 1; }
  if (u > 1.8 && u < 11.5 && at7 < 0 && Math.abs(u - 5) > .5) { const [x, y] = along(odo(u)), q = 27 + (calm.matches ? 0 : Math.round(Math.sin(T * 2) * 2)); g.globalAlpha = clamp((u - 1.8) * 4); big(sx(x, y), sy(x, y, 8), () => { [-1, 1].forEach(a => [-1, 1].forEach(b => { R(a > 0 ? q - 8 : -q, b * q - (b > 0 ? 2 : 0), 8, 2, '#ff2a2a'); R(a > 0 ? q - 2 : -q, b > 0 ? q - 8 : -q, 2, 8, '#ff2a2a'); })); plate('FOUND SAM', 0, q + 3, '#b3202a'); }); g.globalAlpha = 1; } // the watcher has locked on
  const dread = (wide ? 1 : .5) * (u < 12 ? clamp(.35 + u * .08, 0, .85) : clamp(1 - (u - 12) / 1.2)); if (dread !== gloom) { gloom = dread; $('#view').style.setProperty('--dread', dread); }
  if (u > .6 && (wide || Math.abs(u - 2.5) < 1 || u > 13.5)) { const n = tagsAt(u), end = u > 13.5; g.setTransform(r, 0, 0, r, 0, 0); const X = 8, Y = wide ? Math.floor(vh * dpr / near) - 34 : Math.ceil(56 * dpr / unit) + 6; R(X, Y, 82, 26, '#0d1220'); R(X + 1, Y + 1, 80, 24, end ? '#1b2433' : '#3a1420'); R(X + 1, Y + 1, 80, 1, end ? '#66758a' : '#b3202a'); disc(X + 8, Y + 8, 2, 2, end ? '#66758a' : calm.matches || Math.sin(T * 3) > -.4 ? '#ff5a4e' : '#7a2a35'); text(end ? 'SIGNAL LOST' : 'LIVE MAP: SAM', X + 14, Y + 6, '#ffffff'); text(end ? 'SAM: AT HOME?' : u > 5.6 && u < 7.6 ? 'TAGS: 0 STILL SAM' : 'TAGS: ' + n, X + 5, Y + 16, end ? '#93cc52' : '#ffe894'); }
  g.setTransform(1, 0, 0, 1, 0, 0); }

await breathe();
/* ---------- buttons: which stop, which use, which repair, which disguise ---------- */
const picks = { stop: v => { stop = v; }, ploy: v => { ploy = v; }, fix: v => { fix = v; }, myth: v => { myth = v; }, route: v => { route = v; detour(); }, guess: v => { guess = v; } };
Object.entries(picks).forEach(([k, set]) => $$(`button[data-${k}]`).forEach(b => b.addEventListener('click', () => { const v = b.dataset[k]; set(v); $$(`button[data-${k}]`).forEach(o => o.setAttribute('aria-pressed', o === b)); $$(`p[data-${k}]`).forEach(p => p.hidden = p.dataset[k] !== v); refit(); })));

await breathe();
/* ---------- Sam's car drives along the top to show how far you are ---------- */
await breathe(); const roll = $('#roll'); roll.width = 19; roll.height = 12; g = pen(roll); R(4, 0, 9, 5, '#f6c64d'); R(5, 1, 3, 3, '#16355c'); R(9, 1, 3, 3, '#16355c'); R(0, 4, 19, 5, '#f6c64d'); R(0, 4, 19, 1, '#fff6cf'); [5, 14].forEach(x => { disc(x, 9, 3, 2, '#0d1220'); R(x - 1, 8, 2, 2, '#ccd6de'); }); await breathe();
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
new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); detour(); } }, { rootMargin: '400px' }).observe($('#detour')); // drawn only when it is near
const refit = () => { layout(); track(); }; let size = ''; addEventListener('resize', () => { const s = [innerWidth, $('#view').clientHeight, devicePixelRatio].join(); if (s !== size) { size = s; refit(); } }); // a phone also reports a resize when its address bar slides away
let fit = 0; const refitSoon = () => { fit ||= requestAnimationFrame(() => { fit = 0; refit(); }); }; addEventListener('load', refitSoon); document.fonts?.ready.then(refitSoon);
new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(stage);
await breathe(); refit(); requestAnimationFrame(frame);
const idle = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 60)), rest = d => { const end = performance.now() + Math.min(5, d.timeRemaining()); while (unpainted.length && performance.now() < end) { const c = unpainted[0]; c.paint?.(end); if (!c.paint) unpainted.shift(); } if (unpainted.length) idle(rest); }; idle(rest);
})();
