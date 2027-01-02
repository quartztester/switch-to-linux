/* A flight through a small sky. Scrolling moves the camera nearer and farther: out from one giant planet, then down to small ones.
   `u` is the step the reader is on (u = 3 means step 3 is in place, 3.5 is halfway to step 4). Every drawing is a function of u.
   The sky is measured in art pixels at full size. S(x, y) turns a place in the sky into a place on the canvas.
   The pixel helpers, the people and the scroll reading come from ../privacy-internet/world.js. */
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
let wake = () => {}; // starts the painter again when it had run out of work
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
const glowCache = {};
function glow(x, y, r, c, a = 1) { const k = c + r; let tint; const s = glowCache[k] ||= make(2 * r, 2 * r, (i, j) => { const v = clamp(1 - Math.hypot(i - r + .5, j - r + .5) / r) ** 1.6; tint ||= [0, 1, 2, 3, 4, 5, 6, 7].map(n => mix('#000000', c, Math.min(1, n / 6)));
    const q = Math.floor(v * 6 + bay(i, j) + .5); return q > 0 ? tint[q] : null; });
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; put(s, x - r, y - r); g.restore(); }
const wrap = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), a = ease(x - xi), b = ease(y - yi), h = (i, j) => hash(i % p, (j % p) + p * 31); return lerp(lerp(h(xi, yi), h(xi + 1, yi), a), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), a), b); };
const plate = (s, x, y, c = '#0f1d33', ink = '#ffffff') => { const w = s.length * 4 + 5; R(x - w / 2, y, w, 9, c); text(s, Math.round(x - w / 2) + 3, y + 2, ink); };

/* ---------- walls and people ---------- */
const WARM = ['#2a1a1c', '#4a2c22', '#74482b', '#a86d3a', '#d79a54', '#f3c67c'], STONE = ['#1a2036', '#2a3450', '#3f4d6b', '#5b6c89', '#8193a8', '#b3c1cc'], TEAL = ['#10262c', '#1a3b40', '#2a5857', '#437a70', '#74a488', '#b9d09c'], PLUM = ['#1a1428', '#2b2140', '#43335c', '#62507c', '#8d799f', '#c8b3b8'], DAYSTONE = ['#5b6c89', '#7688a0', '#94a5b5', '#b3c1cc', '#d3dde2', '#eef3f3'];
const person = (x, y, shirt, hair, skin, sit) => { x = Math.round(x); y = Math.round(y); const h = sit ? 0 : 9; if (sit) { R(x - 4, y - 5, 12, 4, '#33415a'); R(x + 5, y - 4, 3, 5, '#33415a'); R(x + 5, y, 5, 2, '#1b2433'); } else { R(x - 4, y - 9, 3, 9, '#33415a'); R(x + 1, y - 9, 3, 9, '#2a3650'); R(x - 5, y - 1, 5, 2, '#1b2433'); R(x + 1, y - 1, 5, 2, '#1b2433'); }
  const b = y - h - (sit ? 16 : 12); R(x - 5, b, 10, 13, shirt); R(x - 5, b, 10, 1, mix(shirt, '#ffffff', .35)); R(x + 3, b + 1, 2, 12, mix(shirt, '#0d1220', .3)); R(x - 1, b - 2, 3, 2, mix(skin, '#5b2a1a', .3)); R(x - 4, b - 10, 8, 8, skin); R(x + 3, b - 9, 1, 7, mix(skin, '#5b2a1a', .25)); R(x - 5, b - 12, 10, 4, hair); R(x - 5, b - 9, 2, 5, hair); R(x + 1, b - 7, 1, 2, '#1b2433'); return b; };
const handheld = (x, y, c = '#bdeef6') => { R(x, y, 6, 9, '#1b2433'); R(x + 1, y + 1, 4, 6, c); };
FONT['?'] = '71202'; FONT['#'] = 57575;
const loop = (len, still = .5, off = 0) => calm.matches ? still : (T / len + off) % 1;
const line = (a, b, c, sag = 0) => { const n = Math.ceil(Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))); for (let i = 0; i <= n; i++) R(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n) + Math.sin(i / n * 3.1416) * sag, 1, 1, c); };

await breathe();
/* ---------- the sky: a solar system is one kind of place, a planet in it is a server, a ship is a client ---------- */
FONT['@'] = 75743; FONT[','] = '00024'; FONT['+'] = '02720'; FONT["'"] = 22000;
let hold = 'friends', gate = 'limit', cross = 'good';
const TAU = Math.PI * 2, SAM = ['#3a9cd0', '#7a3d12', '#8a5a3c'], ANA = ['#f0605a', '#2a1a1c', '#c98d5e'], KIM = ['#8a5cc7', '#141c30', '#e0b088'];
const GRASS = ['#12402f', '#1c5c37', '#2f7f3f', '#57a644', '#93cc52', '#d2ec7c'];
// Each palette: [the crust everybody stands on], [land], [sea]. Dark to light.
const LOOK = {
  ana: [GRASS, ['#1b4a3c', '#26694a', '#3f8f55', '#74b85c', '#b9dc72'], ['#14305c', '#1d4a86', '#2f70b4', '#58a4d8', '#a5daee']],
  square: [['#4a2c22', '#74482b', '#a86d3a', '#d79a54', '#f3c67c', '#fff0b4'], ['#6b3a1e', '#98562a', '#c98036', '#eeb04c', '#ffe08a'], ['#4a2440', '#6e3558', '#984c6c', '#c8708a', '#f0a8ae']],
  gallery: [['#3b2a5c', '#5a3f86', '#8a5cc7', '#b38ae0', '#dcc0f6', '#f7eaff'], ['#5a2f6c', '#844692', '#b266b4', '#dc94cf', '#f8cfe6'], ['#2a2658', '#40408a', '#6266b8', '#94a0de', '#d0daf8']],
  hall: [['#10262c', '#1a3b40', '#2a5857', '#437a70', '#74a488', '#b9d09c'], ['#5b5030', '#85733e', '#b39a52', '#dcc678', '#f8ecb0'], ['#0f3a44', '#17585e', '#25807c', '#4eb09c', '#a0dcc0']],
  cinema: [['#2a1a1c', '#54222c', '#8a2f3a', '#c04a48', '#ea7a62', '#ffb890'], ['#4a1c30', '#742a3e', '#a63f48', '#d8665a', '#f8a484'], ['#1a1840', '#2a2a66', '#424690', '#6a74bc', '#a6b4e4']],
  gmail: [['#7a1f1c', '#b3302a', '#e0453a', '#f47a6c', '#ffc0b6', '#fff0ec'], ['#8a2a26', '#c23a32', '#ea5a4e', '#f89a8e', '#ffd8d0'], ['#8a8296', '#b8b2c0', '#dcd8e0', '#f4f2f6', '#ffffff']],
  outlook: [['#0c4a5a', '#127084', '#1f9cb0', '#58c4d2', '#a8e8ee', '#e6fbfc'], ['#0e5060', '#16788c', '#28a4b8', '#6cd0dc', '#c0f0f4'], ['#123a4c', '#1c566c', '#2c7c94', '#5caabc', '#a0d8e2']],
  grey: [['#1a2036', '#2a3450', '#3f4d6b', '#5b6c89', '#8193a8', '#b3c1cc'], ['#232c44', '#34405e', '#4a5a7a', '#6b7d98', '#9aabbd'], ['#1a2036', '#252f49', '#36445f', '#4d5f7d', '#7388a0']]
};
// Where the planets hang. Distances are in art pixels at full size.
const GIANT = { x: 0, y: 0, r: 300, k: 'FACEBOOK', s: 3, big: true }, HOME = { x: 789, y: 41, r: 80, k: 'ana', s: 11, name: 'LEMMY' };
// A solar system: its sun is what you do there. Its planets can run different software for the same job, such as Lemmy and PieFed.
const SYS = {
  forum: { x: 1000, y: 0, r: 40, name: 'FORUMS', born: 9, hue: ['#e8902c', '#f6c64d', '#fff0b4'], planets: [HOME, { a: -58, k: 'hall', s: 9, b: 'lemmy', name: 'LEMMY', r: 70, born: 7 }, { a: 61, k: 'cinema', s: 14, b: 'piefed', name: 'PIEFED', r: 70, born: 8 }], kinds: ['lemmy', 'piefed'] },
  short: { x: 1750, y: -520, r: 40, name: 'SHORT MESSAGES', born: 11, hue: ['#8a5cc7', '#b795ee', '#f0e4ff'], planets: [{ a: 200, k: 'square', s: 21, b: 'mastodon', name: 'MASTODON' }, { a: -35, k: 'gallery', s: 6, b: 'misskey', name: 'MISSKEY' }, { a: 80, k: 'ana', s: 4, b: 'mastodon', name: 'MASTODON' }], kinds: ['mastodon', 'misskey'] },
  photo: { x: 1800, y: 440, r: 40, name: 'PHOTOS', born: 12, hue: ['#d0508e', '#f48cba', '#ffe0ee'], planets: [{ a: 190, k: 'gallery', s: 5, b: 'pixelfed', name: 'PIXELFED' }, { a: -48, k: 'hall', s: 2, b: 'pixelfed', name: 'PIXELFED' }], kinds: ['pixelfed'] },
  video: { x: 1060, y: 860, r: 40, name: 'VIDEOS', born: 13, hue: ['#c8402c', '#f47a5c', '#ffd8c4'], planets: [{ a: 215, k: 'cinema', s: 14, b: 'peertube', name: 'PEERTUBE', ring: true }, { a: 20, k: 'square', s: 7, b: 'peertube', name: 'PEERTUBE' }], kinds: ['peertube'] }
};
// Smaller systems that only appear at the end.
const MINI = [['BOOKS', 1270, -590, '#4eb09c'], ['MUSIC', 560, 570, '#5cc0a8'], ['BLOGS', 640, -520, '#f0a860'], ['EVENTS', 2230, -30, '#e86a6a']].map(([name, x, y, c]) => ({ name, x, y, r: 24, born: 16, hue: [mix(c, '#0d0a26', .25), c, mix(c, '#ffffff', .7)], planets: [], kinds: ['post'], mini: true }));
const STRANGER = { x: 1398, y: -262, r: 58, k: 'cinema', s: 31, b: 'lemmy', born: 18 }, SUNS = [...Object.values(SYS), ...MINI], SMALL = [];
SUNS.forEach((o, n) => { o.planets.forEach(p => { if (p === HOME) return; const a = p.a * Math.PI / 180; p.r ||= 64; p.x = o.x + Math.cos(a) * 215; p.y = o.y + Math.sin(a) * 215; p.born ||= o.born; });
  (o.mini ? [[85, 3, 12, 0]] : [[325, 5, 18, 0], [405, 10, 12, 16]]).forEach(([d, many, r, born]) => { for (let i = 0; i < many; i++) { const a = (i + hash(i, n + d) * .5) / many * TAU, p = { x: o.x + Math.cos(a) * d, y: o.y + Math.sin(a) * d, r: r + hash(i, d) * 5, k: ['ana', 'square', 'gallery', 'hall', 'cinema'][(i * 2 + n) % 5], s: i + n * 9 + d, b: o.kinds[i % o.kinds.length], tilt: hash(i, 9) * 1.2 - .6, ring: i % 4 === 1, born: born || o.born }; if (Math.hypot(p.x - STRANGER.x, p.y - STRANGER.y) > STRANGER.r + 60) SMALL.push(p); } }); });
const [L2, PF] = SYS.forum.planets.slice(1), [M1, , M3] = SYS.short.planets, P1 = SYS.photo.planets[0], V1 = SYS.video.planets[0];
// Step 4 to 6: the e-mail everybody knows already. They are gone before the small planets appear.
const EMAIL = [{ x: 420, y: -620, r: 70, k: 'gmail', s: 12, b: 'post', name: 'GMAIL' }, { x: 742, y: -690, r: 70, k: 'outlook', s: 17, b: 'post', name: 'OUTLOOK' }];
HOME.born = 5; EMAIL[0].born = 4; EMAIL[1].born = 4.32;

// The big planets. Each has its own color under a layer of dirt. The area grows with the number of people a month, in millions. The numbers are rough: see README.md
const BIG = [['FACEBOOK', 3000, 0, 0, '#1767f0', '#0b3f9e'], ['INSTAGRAM', 3000, -680, -90, '#d23a86', '#e0843a'], ['YOUTUBE', 2770, -330, -640, '#e0281e', '#8f1712'], ['TIKTOK', 2330, -1010, -640, '#20282a', '#25b8b2'], ['SNAPCHAT', 956, -1290, -190, '#e8de1c', '#a89a14'], ['PINTEREST', 631, -1240, 220, '#c4081f', '#7a0a18'], ['X / TWITTER', 600, -960, 420, '#33373b', '#6d757c'], ['THREADS', 500, -640, 390, '#3a3436', '#827a7c'], ['REDDIT', 450, -60, 500, '#ff5414', '#b8360a'], ['LINKEDIN', 416, -345, 440, '#0a72c8', '#0a4a82']].map(([k, n, x, y, c, c2], i) => {
  const coat = c => { const b = mix(c, '#5a544c', .34); return [mix(b, '#14110f', .72), mix(b, '#14110f', .48), mix(b, '#14110f', .22), b, mix(b, '#cfc6b8', .22), mix(b, '#cfc6b8', .42)]; }; LOOK[k] = [['#262423', '#3d3a38', '#57534f', '#716c67', '#8b867f', '#a5a098'], coat(c), coat(c2)];
  const p = k === 'FACEBOOK' ? GIANT : { x, y, r: Math.round(300 * Math.sqrt(n / 3000)), k, s: i + 4, big: true, born: 2.84 + i * .04 }; p.name = k; p.sign = mix(c, '#14110f', .45); return p; });
const PITS = [[-.52, -.46, .13], [.5, -.62, .09], [.66, .2, .15], [-.7, .22, .1], [-.2, .74, .12], [.12, -.3, .07], [.3, .62, .07]];
function ball(p, r) { const [crust, land, sea] = LOOK[p.k], big = p.big, o = p.s * 4.7 - 14.1, flip = p.s % 2 ? 1 : -1; return make(2 * r + 2, 2 * r + 2, (i, j) => { const X = (i - r - .5) / r, Y = (j - r - .5) / r, d = Math.hypot(X, Y); if (d > 1) return null;
  const deep = (1 - d) * p.r, v = lit(X, Y), a = Math.atan2(Y, X), edge = 5 + noise(a * p.r / 5 + 90, p.s) * 5;
  if (deep < edge) return shade(crust, v * .8 + (deep < 1.6 ? .3 : .06), i, j, .3);
  if (deep < edge + 1.6) return crust[0];
  // The big planet is worn out: old streets, craters, and cracks that run right across.
  if (big) { const q = noise(X * 3.1 + 31 + o, Y * 3.1 + 12) * .72 + noise(X * 11 + 15 + o, Y * 11 + 9) * .28, w = Math.max(.011, 1.6 / r), crack = Math.abs(q - .5), pit = PITS.find(([x, y, k]) => Math.hypot(X * flip - x, Y - y) < k); if (crack < w) return '#1b1918'; if (crack < w * 1.8) return '#c0bbb2';
    if (pit) { const e = Math.hypot(X * flip - pit[0], Y - pit[1]) / pit[2]; return e > .84 ? shade(land, v * .9 + (Y > pit[1] ? .22 : -.2), i, j, .3) : shade(sea, v * .7 + (Y - pit[1]) * .8, i, j, .3); }
    const gx = Math.floor(i / r * 37), gy = Math.floor(j / r * 37), street = r > 200 && ((i / r * 37) % 1 < .16 || (j / r * 37) % 1 < .16); return street && noise(X * 5 + 60, Y * 5 + 60) > .42 ? '#4a4643' : shade(q > .5 ? land : sea, v * .85 + hash(gx + 7, gy) * .14 - .02, i, j, .3); }
  const n = noise(X * 2.6 + p.s * 7.3 + 20, Y * 3.4 + p.s * 3.1 + 20) * .7 + noise(X * 7 + p.s + 20, Y * 8 + 40) * .3;
  return n > .52 ? shade(land, v * .9 + (n - .52) * .5, i, j) : n > .49 ? land[0] : shade(sea, v * .9, i, j); }); }
// While the page is moving, a big bitmap may come a moment later. Until then the caller shows something coarser.
const soon = c => { if (!c.paint || c.width < 80) return ready(c); late = true; const i = unpainted.indexOf(c); if (i > 0) unpainted.unshift(...unpainted.splice(i, 1)); wake(); return null; };
const balls = p => p.lod ||= (p.big && p !== GIANT ? [.25, .12] : [1, .5, .25, .12]).map(q => ({ q, c: ball(p, Math.max(3, Math.round(p.r * q))) }));

/* ---------- buildings: one for each app. The slot shows what it was made for ---------- */
const wall = (x, y, w, h, pal, ch = 5, cw = 11) => { for (let r = 0; r * ch < h; r++) for (let i = -(r & 1) * (cw >> 1), k = 0; i < w; i += cw, k++) { const a = Math.max(0, i), n = Math.min(w, i + cw) - a, H = Math.min(ch, h - r * ch); R(x + a, y + r * ch, n, H, pal[1 + Math.floor(hash(k + r * 7, w + r) * 2.4)]); R(x + a, y + r * ch, n, 1, pal[3]); R(x + a, y + r * ch, 1, H, pal[1]); } };
const roof = (y, half, h, c, step = 1) => { for (let i = 0; i < h; i++) { const w = Math.round(half * (i + 1) / h); R(-w, y + i * step, w * 2, step, i % 4 === 3 ? mix(c, '#0d1220', .25) : c); } R(-half, y + h * step - 1, half * 2, 1, mix(c, '#0d1220', .5)); };
const pane = (x, y, w, h) => { R(x - 1, y - 1, w + 2, h + 2, '#3b2217'); R(x, y, w, h, '#ffd76a'); R(x, y, w, 2, '#fff0b4'); R(x + (w >> 1), y, 1, h, '#3b2217'); };
const slot = (x, y, w, h) => { R(x - 3, y - 3, w + 6, h + 6, '#7a5418'); R(x - 3, y - 3, w + 6, 1, '#fff0b4'); R(x - 2, y - 2, w + 4, h + 4, '#f6c64d'); R(x, y, w, h, '#0d1220'); };
const catPic = (x, y) => { R(x, y, 24, 18, '#7cc7e6'); R(x, y + 12, 24, 6, '#57a644'); disc(x + 12, y + 13, 7, 5, '#e8962a'); disc(x + 12, y + 8, 5, 4, '#f3ab42'); R(x + 7, y + 2, 3, 3, '#e8962a'); R(x + 14, y + 2, 3, 3, '#e8962a'); R(x + 9, y + 7, 2, 2, '#0d1220'); R(x + 14, y + 7, 2, 2, '#0d1220'); R(x + 12, y + 10, 1, 1, '#b3202a'); R(x + 18, y + 9, 2, 6, '#e8962a'); };
const paper = (x, y, w, h, c = '#ffffff') => { R(x - 1, y - 1, w + 2, h + 2, '#0d1220'); R(x, y, w, h, c); };
const DRAW = {
  // A mail office. The company's name is written over it later, so it stays sharp.
  post() { wall(-32, -38, 64, 38, DAYSTONE, 6, 13); R(-35, -42, 70, 5, '#eef3f3'); R(-24, -57, 48, 15, '#0d1220'); R(-23, -26, 14, 26, '#5b3520'); R(-21, -24, 10, 24, '#7d4c2a'); slot(4, -20, 18, 5); R(-36, -2, 72, 2, STONE[4]); },
  // A town square: a bandstand where everybody can say something short.
  mastodon() { R(-34, -5, 68, 5, STONE[4]); R(-34, -5, 68, 1, STONE[5]); R(-38, -2, 76, 2, STONE[3]); wall(-28, -17, 56, 12, PLUM); [-27, -10, 7, 24].forEach(x => { R(x, -42, 4, 26, '#c8b3b8'); R(x + 3, -42, 1, 26, '#62507c'); }); R(-23, -42, 46, 25, '#1a1428'); pane(-6, -39, 12, 10);
    R(-32, -46, 64, 4, '#62507c'); R(-32, -46, 64, 1, '#c8b3b8'); roof(-64, 32, 18, '#8a5cc7'); disc(0, -66, 3, 3, '#f6c64d'); slot(-8, -13, 16, 3); R(-22, -29, 8, 5, '#f6c64d'); R(-14, -32, 4, 11, '#f6c64d'); R(-10, -34, 2, 15, '#fff0b4'); },
  // An art gallery with a wide, flat slot for framed photos.
  pixelfed() { R(-42, -4, 84, 4, '#94a5b5'); R(-39, -7, 78, 3, '#d3dde2'); wall(-36, -43, 72, 36, DAYSTONE, 6, 14); [-36, -20, 14, 30].forEach(x => { R(x, -43, 6, 36, '#eef3f3'); R(x + 4, -43, 2, 36, '#94a5b5'); R(x - 1, -44, 8, 2, '#ffffff'); R(x - 1, -9, 8, 2, '#d3dde2'); });
    R(-40, -49, 80, 5, '#d3dde2'); R(-40, -49, 80, 1, '#ffffff'); roof(-63, 40, 14, '#b3c1cc'); disc(0, -54, 4, 3, '#e0509a'); slot(-11, -16, 22, 4); paper(-10, -39, 20, 14, '#f6c64d'); R(-8, -37, 16, 10, '#3a9ad2'); R(-8, -31, 16, 4, '#57a644'); disc(3, -34, 2, 2, '#fff0b4'); },
  // A town hall with a clock, a notice board, and a deep slot for thick folders.
  lemmy() { wall(-34, -36, 68, 36, TEAL, 6, 13); wall(-10, -66, 20, 32, TEAL, 6, 9); roof(-78, 13, 12, '#cf6a3a'); roof(-44, 37, 8, '#cf6a3a'); wall(-9, -62, 18, 20, TEAL, 5, 9); disc(0, -56, 6, 6, '#0d1220'); disc(0, -56, 5, 5, '#fff6cf'); R(0, -60, 1, 5, '#0d1220'); R(0, -56, 4, 1, '#0d1220');
    paper(-31, -31, 21, 23, '#c48d52'); [[-29, -29, '#ffffff'], [-20, -28, '#ffe894'], [-29, -19, '#bdeef6'], [-20, -18, '#ffffff']].forEach(([x, y, c], i) => { R(x, y, 7, 7, c); R(x + 1, y + 2, 5, 1, '#66758a'); R(x + 1, y + 4, 3, 1, '#66758a'); R(x + 3, y - 1, 1, 2, '#e0202c'); });
    R(-6, -24, 13, 24, '#3b2217'); R(-5, -23, 11, 23, '#7d4c2a'); R(3, -12, 2, 2, '#f6c64d'); slot(14, -24, 14, 11); R(-38, -2, 76, 2, STONE[4]); },
  // A cinema with a round slot for film reels.
  peertube() { wall(-35, -46, 70, 46, WARM, 6, 13); R(-38, -50, 76, 5, '#8a2f3a'); R(-38, -50, 76, 1, '#ff8a7a'); paper(-25, -65, 50, 16, '#fff6cf'); for (let i = 0; i < 9; i++) { R(-23 + i * 6, -63, 2, 2, '#f6c64d'); R(-23 + i * 6, -52, 2, 1, '#f6c64d'); }
    R(-30, -33, 30, 5, '#cf3a3f'); for (let i = 0; i < 5; i++) R(-30 + i * 6, -33, 3, 6, '#ffffff'); R(-27, -26, 24, 26, '#1b1320'); R(-25, -24, 9, 24, '#8a2f3a'); R(-14, -24, 9, 24, '#8a2f3a'); R(-17, -13, 1, 3, '#f6c64d'); R(-13, -13, 1, 3, '#f6c64d');
    disc(18, -19, 11, 11, '#7a5418'); disc(18, -19, 10, 10, '#f6c64d'); disc(18, -19, 7, 7, '#0d1220'); R(-38, -2, 76, 2, STONE[3]); },
  // PieFed does the same job as Lemmy: another building, but the same notice board and the same deep slot.
  piefed() { wall(-35, -34, 70, 34, WARM, 6, 13); R(-39, -38, 78, 5, '#d79a54'); R(-39, -38, 78, 1, '#fff0b4'); for (let i = 0; i < 13; i++) R(-39 + i * 6, -33, 6, 4, i & 1 ? '#ffffff' : '#cf6a3a'); R(-3, -46, 6, 9, '#74482b'); disc(0, -56, 14, 11, '#74482b'); disc(0, -57, 13, 10, '#e8a24a'); disc(0, -57, 10, 7, '#f6c64d'); [-6, 0, 6].forEach(x => R(x, -62, 2, 10, '#c97a30')); R(-9, -58, 19, 2, '#c97a30');
    paper(-31, -26, 21, 20, '#c48d52'); [[-29, -24, '#ffffff'], [-20, -23, '#bdeef6'], [-29, -15, '#ffe894'], [-20, -14, '#ffffff']].forEach(([x, y, c]) => { R(x, y, 7, 6, c); R(x + 1, y + 2, 5, 1, '#66758a'); }); R(-6, -23, 13, 23, '#3b2217'); R(-5, -22, 11, 22, '#7d4c2a'); R(3, -12, 2, 2, '#f6c64d'); slot(14, -22, 14, 11); R(-38, -2, 76, 2, STONE[4]); },
  // Misskey does the same job as Mastodon: a radio mast, with the same small slot.
  misskey() { wall(-26, -30, 52, 30, PLUM, 6, 11); R(-30, -34, 60, 5, '#e0509a'); R(-30, -34, 60, 1, '#ffc0de'); for (let i = 0; i < 6; i++) { R(-7 + i, -40 - i * 5, 2, 6, '#c8b3b8'); R(6 - i, -40 - i * 5, 2, 6, '#8d799f'); R(-7 + i, -37 - i * 5, 14 - i * 2, 1, '#c8b3b8'); } disc(0, -69, 3, 3, '#f6c64d'); [[-13, 1], [12, 1], [-18, 2], [16, 2]].forEach(([x, h]) => R(x, -69 - h * 2, 2, h * 4 + 2, '#ffc0de')); pane(-20, -24, 12, 10); pane(8, -24, 12, 10); slot(-8, -9, 16, 3); },
  tree() { R(-2, -14, 4, 14, '#5b3520'); R(-2, -14, 1, 14, '#a06a3a'); put(CROWN, -11, -31); },
  lamp() { R(-1, -26, 2, 26, '#1b2433'); R(-4, -33, 8, 8, '#1b2433'); R(-3, -32, 6, 6, '#ffe894'); },
  // The company's planet: grey blocks, and one tower that owns everything.
  // Old blocks: a broken roof line, boards on the windows, a crack down the wall.
  block() { R(-17, -46, 34, 46, '#4a4744'); R(12, -46, 5, 46, '#35322f'); [[-17, 6], [-11, 3], [-3, 8], [4, 2], [10, 5]].forEach(([x, h]) => R(x, -46 - h, 6, h, '#4a4744')); for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) { const h = hash(x + y * 5, 8); R(-13 + x * 7, -42 + y * 8, 4, 4, h > .8 ? '#b5afa4' : '#23211f'); if (h < .3) R(-14 + x * 7, -40 + y * 8, 6, 1, '#8b867f'); } [[2, -44], [3, -40], [1, -36], [2, -32], [4, -28], [3, -24]].forEach(([x, y]) => R(x, y, 1, 4, '#1b1918')); },
  dead() { R(-2, -20, 3, 20, '#4a4440'); [[-6, -18], [-8, -21], [-9, -25], [3, -15], [5, -18], [6, -22], [-1, -25], [0, -29]].forEach(([x, y]) => R(x, y, 2, 5, '#5e5751')); R(-3, -2, 6, 2, '#3d3a38'); },
  fence() { for (let x = -20; x < 20; x += 5) { R(x, -24, 2, 24, '#5b6c89'); R(x, -26, 2, 2, '#b3c1cc'); } R(-20, -20, 40, 2, '#3f4d6b'); R(-20, -6, 40, 2, '#3f4d6b'); },
  tower() { R(-52, -132, 104, 132, '#56524e'); R(40, -132, 12, 132, '#3d3a38'); R(-52, -132, 104, 3, '#8b867f'); for (let y = 0; y < 5; y++) for (let x = 0; x < 9; x++) if (Math.abs(x - 4) > 1) R(-46 + x * 10, -46 + y * 9, 6, 5, hash(x + y * 9, 5) > .35 ? '#c9c3b6' : '#2b2927'); R(-12, -26, 24, 26, '#0d1220'); R(-10, -24, 20, 24, '#a5a098'); R(0, -24, 1, 24, '#0d1220'); paper(-30, -153, 60, 15, '#b3202a');  R(-24, -138, 3, 6, '#262423'); R(21, -138, 3, 6, '#262423'); [[-44, -132], [-42, -124], [-45, -116], [-43, -108], [-40, -100], [-42, -92], [44, -70], [42, -62], [45, -54], [43, -46]].forEach(([x, y]) => R(x, y, 2, 8, '#1b1918')); R(-52, -132, 9, 5, '#0d0a26'); R(38, -132, 6, 3, '#0d0a26'); },
  // Anna's old laptop, on a table under an awning. It is the server.
  desk() { R(-36, -4, 72, 4, '#7d4c2a'); R(-36, -4, 72, 1, '#c48d52'); [-34, 31].forEach(x => R(x, -54, 3, 52, '#a06a3a')); for (let i = 0; i < 9; i++) { R(-40 + i * 9, -60, 9, 9, i & 1 ? '#ffffff' : '#2f7f3f'); R(-39 + i * 9, -51, 7, 2, i & 1 ? '#ccd6de' : '#1c5c37'); } R(-40, -61, 81, 1, '#d2ec7c'); R(-14, -18, 38, 3, '#c48d52'); R(-11, -15, 3, 11, '#7d4c2a'); R(18, -15, 3, 11, '#7d4c2a');
    paper(-8, -41, 26, 18, '#66758a'); R(-6, -39, 22, 14, '#16355c'); R(-10, -22, 30, 4, '#ccd6de'); R(-10, -19, 30, 1, '#66758a'); },
  // Every planet has two boxes: one for mail that leaves, one for mail that arrives.
  boxes() { [[-24, '#f0605a'], [24, '#3a9cd0']].forEach(([x, c]) => { R(x - 2, -18, 4, 18, '#5b3520'); R(x - 15, -40, 30, 23, mix(c, '#0d1220', .35)); R(x - 14, -40, 28, 21, c); R(x - 14, -40, 28, 2, mix(c, '#ffffff', .45)); R(x - 9, -34, 18, 3, '#0d1220'); }); },
  bench() { R(-16, -10, 32, 3, '#c48d52'); R(-16, -18, 32, 3, '#a06a3a'); R(-14, -18, 2, 18, '#5b3520'); R(12, -18, 2, 18, '#5b3520'); }
};
const CROWN = make(22, 20, (x, y) => { const X = (x - 10.5) / 11, Y = (y - 9.5) / 10; return X * X + Y * Y > 1 - hash(x >> 1, y >> 1) * .16 ? null : shade(GRASS, lit(X, Y) * 1.05 - .04 + (hash(x >> 1, y >> 1) - .5) * .16, x, y); });
const BW = 120, BH = 170, sprites = {};
const NOTHING = canvas(1, 1), sprite = k => { let c = sprites[k]; if (!c) { if (performance.now() > until) { unfinished(); return NOTHING; } c = sprites[k] = canvas(BW, BH); const old = g; g = pen(c); g.translate(BW / 2, BH - 6); const end = until; until = Infinity; DRAW[k](); until = end; g = old; } return c; };
const badge = k => { const n = k + '~'; let c = sprites[n]; if (!c) { const full = sprite(k); if (full === NOTHING) return full; c = sprites[n] = canvas(BW >> 2, BH >> 2); const q = pen(c); q.drawImage(full, 0, 0, BW >> 2, BH >> 2); } return c; }; // for planets far away

await breathe();
/* ---------- camera: scrolling flies nearer and farther ---------- */
// x and y: what the camera looks at. z: size, 1 is close. rot: how far Anna's planet has turned, so each step shows another side of it.
const PAIR = { x: 952, y: -92, z: .52, rot: -1.26 }, WIDE = { x: 1420, y: -40, z: .18 };
const SCENE = [{ x: 70, y: -70, z: .3 }, { x: 0, y: -388, z: 1 }, { x: 0, y: -388, z: 1 }, { x: -580, y: -175, z: .2, span: [1900, 1660] }, { x: 581, y: -684, z: .6 }, { x: 789, y: 3, z: 1, rot: 0 }, { x: 789, y: 3, z: 1, rot: -1.26 }, PAIR, { x: 960, y: -12, z: .42 }, { x: 1000, y: 0, z: .36 }, { x: 789, y: 3, z: .82, rot: -1.26 },
  { x: 1750, y: -540, z: .4 }, { x: 1790, y: 420, z: .4 }, { x: 1060, y: 836, z: .4 }, WIDE, WIDE, { x: 1130, y: 60, z: .155 }, { x: 789, y: -51, z: 1, rot: -2.52 }, { x: 1255, y: -248, z: .64 }, PAIR, { x: 789, y: -35, z: 1, rot: -3.78 }, { x: 1000, y: 40, z: .155, rot: -5.02 }];
const stage = $('#stage'), cv = $('#world'), ctx = pen(cv), steps = $$('.step'), cards = steps.map(s => $('.card', s)), labels = $$('#labels [data-at]').map(el => ({ el, x: +el.dataset.x, y: +el.dataset.y, a: el.dataset.at.split(' ').map(Number) }));
let W, H, vw, vh, dpr, px, wide, anchors, ends, focus, fits, visible = true;
let cx = 0, cy = 0, z = 1, fx = 0, fy = 0, homeRot = 0; // the camera now, and where its middle is on the canvas
const upright = matchMedia('(max-width:639px),(max-width:899px) and (orientation:portrait)');
const flight = (a, b, f) => { const e = ease(f), d = Math.hypot(a.x - b.x, a.y - b.y) * Math.min(a.z, b.z) / 300; return { x: lerp(a.x, b.x, e), y: lerp(a.y, b.y, e), z: Math.exp(lerp(Math.log(a.z), Math.log(b.z), e)) / (1 + Math.sin(f * Math.PI) * Math.min(1.4, d * .6)) }; };
const look = i => { const s = SCENE[i]; return { x: s.x, y: s.y, z: s.z * fits[i] }; };
const S = (x, y) => [fx + (x - cx) * z, fy + (y - cy) * z];
// On an upright screen the picture keeps this much room, in art pixels. A card too tall for the rest starts below it and scrolls up over it. Some scenes need more: AIR.
const AIR = { 3: 192, 9: 165, 14: 165, 21: 160 };
function layout() {
  dpr = devicePixelRatio || 1; vw = innerWidth; vh = $('#view').clientHeight; wide = !upright.matches;
  const near = Math.max(1, wide && vh < 520 ? Math.round(Math.max(vw * dpr / 620, vh * dpr / 300)) : wide ? Math.round(Math.max(vw * dpr / 480, vh * dpr / 330)) : Math.round(vw * dpr / 216)); // screen pixels per art pixel
  px = near / dpr; const top = stage.getBoundingClientRect().top + scrollY, nav = 56, gap = 12, safeTop = nav + gap, safeBottom = vh - gap, cardTops = [];
  anchors = []; ends = []; const margins = [];
  cards.forEach((c, i) => {
    const r = c.getBoundingClientRect(), y = r.top + scrollY, h = r.height, step = c.closest('.step'), stepTop = step.getBoundingClientRect().top + scrollY;
    const clear = wide ? safeTop : clamp(nav + (AIR[i] || 140) * px, vh * .44, vh * .62); let startTop, start, end;
    if (i === 0) { start = top; end = Math.max(start, y + h - safeBottom); startTop = y - stepTop; }
    else if (h <= safeBottom - clear) { startTop = wide ? (vh + nav - h) / 2 : vh - h - gap; start = end = y - startTop; }
    else { startTop = clear; start = y - startTop; end = y + h - safeBottom; } // a tall card: start at its heading, then hold the scene until it is read
    cardTops.push(startTop); anchors.push(start); ends.push(end); margins.push(stepTop - start);
  });
  // The free space beside or above each card: its middle, and how much of the 290 x 270 scene fits in it.
  focus = []; fits = [];
  cards.forEach((c, i) => { const r = c.getBoundingClientRect(), a = wide ? [i ? 0 : r.width + vw * .05, nav, i ? vw - r.width - vw * .05 : vw, vh] : i ? [0, nav, vw, Math.max(nav + 120, cardTops[i])] : [0, cardTops[0] + r.height, vw, vh];
    focus.push([(a[0] + a[2]) / 2 / px, (a[1] + a[3]) / 2 / px]); const fit = Math.min((a[2] - a[0]) / px / 290, (a[3] - a[1]) / px / 270); const { span, z } = SCENE[i]; fits.push(span ? Math.min((a[2] - a[0]) / px / span[0], (a[3] - a[1]) / px / span[1]) / z : fit > .92 ? 1 : Math.max(.3, fit)); });
  W = Math.ceil(vw / px); H = Math.ceil(vh / px); cv.width = W; cv.height = H; cv.style.width = W * px + 'px'; cv.style.height = H * px + 'px';
  // Measure everything first: changing one step while measuring the next makes the browser lay out the page again each time.
  cards.forEach((c, i) => { c.closest('.step').style.scrollMarginTop = `${margins[i]}px`; });
}
function readU() {
  const s = scrollY; if (s <= ends[0]) return 0;
  for (let i = 1; i < anchors.length; i++) {
    if (s < anchors[i]) { const a = ends[i - 1], b = anchors[i], f = b > a ? clamp((s - a) / (b - a)) : 1; return i - 1 + ramp01(f, .1, .92); }
    if (s <= ends[i]) return i;
  }
  return anchors.length - 1;
}

/* ---------- one thing at a time: a planet is not there until its step comes, then it grows ---------- */
// p.born is the step at which it appears.
const born = (p, u) => { const n = p.born, late = n === 16 ? hash(p.s | 0, 77) * .35 : 0; return ramp01(u, n - .72 + late, n - .42 + late) * (EMAIL.includes(p) ? 1 - ramp01(u, 4.25, 4.5) : 1); };
function reveal(p, u, fn) { const k = born(p, u); if (k <= 0) return; if (k >= 1) return fn(); const q = ease(k) * (1 + Math.sin(k * Math.PI) * .18), [x, y] = S(p.x, p.y); g.save(); g.translate(x, y); g.scale(q, q); g.translate(-x, -y); fn(); g.restore(); }

/* ---------- drawing one planet and what stands on it ---------- */
const inView = (p, m = 90) => { const [x, y] = S(p.x, p.y), r = (p.r + m) * z; return x + r > 0 && x - r < W && y + r > 0 && y - r < H; };
// Runs fn with (0, 0) on the ground of planet p, at angle a from the top.
const on = (p, a, fn, lift = 0) => { const [x, y] = S(p.x, p.y); g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); g.translate(0, -Math.round((p.r - 3 + lift) * z)); g.scale(z, z); fn(); g.restore(); };
const stand = (p, a, k, s = 1) => on(p, a, () => { const small = z * s < .4, c = small ? badge(k) : sprite(k); g.imageSmoothingEnabled = small || z * s < .72; g.scale(s, s); g.drawImage(c, -BW / 2, 6 - BH, BW, BH); g.imageSmoothingEnabled = false; });
// Half of a ring: the far half (0) goes behind the planet, the near half (1) in front.
function band(p, half) { const [x, y] = S(p.x, p.y), c = LOOK[p.k][0]; for (let k = 0; k < (z < .3 ? 1 : 3); k++) { const a = p.r * z * (1.42 + k * .13), n = Math.ceil(a * (z < .3 ? 1.6 : 3)); for (let i = 0; i <= n; i++) { const q = i / n * Math.PI + (half ? 0 : Math.PI), X = Math.cos(q) * a, Y = Math.sin(q) * a * .26; R(x + X * .97 + Y * .24, y - X * .24 + Y * .97, z < .5 ? 1 : 2, z < .5 ? 1 : 2, c[5 - k]); } } }
function globe(p, dark = 0) { if (p.ring) band(p, 0); const [x, y] = S(p.x, p.y), r = p.r * z, l = balls(p), b = l.find((o, i) => i === l.length - 1 || l[i + 1].q < z * .99), w = Math.max(4, Math.round(r * 2 + 2 * z)), c = soon(b.c) || ready(l[l.length - 1].c); g.drawImage(c, Math.round(x - w / 2), Math.round(y - w / 2), w, w);
  if (p.ring) band(p, 1);
  if (dark) { g.save(); g.globalAlpha = dark; disc(x, y, r, r, '#0b0920'); g.restore(); } }
// Moons go round their planet. The ones of the big planet belong to the same company.
const MOONS = [[L2, 116, .6, 11, 'gallery', 3]].map(([o, d, a, r, k, s, name]) => ({ o, d, a, r, k, s, name }));
function moons(u) { MOONS.forEach(m => { if (born(m.o, u) < 1) return; const a = m.a + (calm.matches ? 0 : T * 6 / m.d); m.x = m.o.x + Math.cos(a) * m.d; m.y = m.o.y + Math.sin(a) * m.d; if (!inView(m, 4)) return; globe(m); if (m.name && near(u, 3)) { const [x, y] = S(m.x, m.y + m.r); g.globalAlpha = near(u, 3); plate(m.name, x, y + 3, '#07368f'); g.globalAlpha = 1; } }); }
function orbits(u) { const ring = (o, d, c, a) => { const n = Math.ceil(d * z * TAU / (z < .3 ? 10 : 6)), [x, y] = S(o.x, o.y); if (a <= 0 || x + d * z < 0 || x - d * z > W || y + d * z < 0 || y - d * z > H) return; g.globalAlpha = a; g.fillStyle = c; for (let i = 0; i < n; i++) { const q = i / n * TAU; g.fillRect(Math.round(x + Math.cos(q) * d * z), Math.round(y + Math.sin(q) * d * z), 2, 1); } g.globalAlpha = 1; };
  SUNS.forEach(o => { const a = born(o, u) * .8; (o.mini ? [85] : [215, 325]).forEach(d => ring(o, d, mix(o.hue[0], '#0d0a26', .35), a)); }); }
function sun(o, u) { reveal(o, u, () => { if (!inView(o, 60)) return; const [x, y] = S(o.x, o.y), r = Math.max(4, o.r * z); glow(Math.round(x), Math.round(y), Math.max(8, Math.round(r / 6) * 18), mix(o.hue[0], '#000000', .35), .9); disc(x, y, r, r, o.hue[0]); disc(x - r * .08, y - r * .08, r * .82, r * .82, o.hue[1]); disc(x - r * .18, y - r * .18, r * .45, r * .45, o.hue[2]); });
}
// Names go on top of everything that flies past.
function sunName(o, u) { const a = o.mini ? ramp01(u, 15.8, 16) : ramp01(born(o, u), .8, 1); if (a > 0 && z < .6) { const [x, y] = S(o.x, o.y + o.r); g.globalAlpha = a; plate(o.name, x, y + 3, '#ffffff', '#0f1d33'); g.globalAlpha = 1; } }
function planet(p, a = 0) { if (!inView(p)) return; const s = p.r < 40 ? p.r / 55 : p.r < 70 ? .8 : 1; if (z * s > .1) { if (p.r > 40) { stand(p, a - 1, 'tree', s); stand(p, a + 1.05, 'tree', s); stand(p, a + 2.4, 'tree', s); stand(p, a - 2.2, 'lamp', s); } stand(p, a, p.b, s); } globe(p); }
const bubble = (x, b) => { g.save(); g.globalAlpha *= .12; disc(x, b - 7, 9, 9, '#bdeef6'); g.restore(); for (let i = 0; i < 40; i++) { const q = i / 40 * TAU; R(x + Math.cos(q) * 9.4 - .5, b - 7 + Math.sin(q) * 9.4 - .5, 1, 1, '#d6f4ff'); } R(x - 6, b - 12, 2, 4, '#ffffff'); R(x - 5, b, 10, 2, '#ccd6de'); };
const body = (p, a, who, held, sit) => on(p, a, () => { const b = person(0, 2, ...who, sit); bubble(0, b); if (held) handheld(6, b + 1, held); });
const near = (u, n, w = .42) => clamp((w - Math.abs(u - n)) / w * 2.4);

await breathe();
/* ---------- the mail ---------- */
// A mail rocket: a small ship with an envelope on its side. a is the way it flies, k how large it is drawn.
const mail = (x, y, k = 1, a = 0, c = '#f7fbfa') => { x = Math.round(x); y = Math.round(y); if (k < .6) { R(x - 3, y - 1, 6, 3, c); R(x - 5, y, 2, 1, '#ff8a3a'); R(x - 1, y - 1, 2, 2, '#e0202c'); return; }
  g.save(); g.translate(x, y); g.rotate(a); if (Math.cos(a) < 0) g.scale(1, -1); const f = calm.matches ? 4 : 3 + Math.round(Math.sin(T * 17 + x) * 2); R(-16 - f, -1, f + 3, 3, '#ff8a3a'); R(-15 - (f >> 1), 0, f, 1, '#fff0b4');
  R(-14, -9, 6, 5, '#e0202c'); R(-14, 5, 6, 5, '#b3202a'); R(-14, -5, 25, 11, '#0d1220'); R(-13, -4, 24, 9, c); R(-13, 3, 24, 2, '#a9b8cc'); R(11, -3, 3, 7, '#e0202c'); R(14, -1, 3, 3, '#b3202a'); R(-14, -4, 2, 9, '#66758a');
  R(-8, -3, 13, 8, '#0d1220'); R(-7, -2, 11, 6, '#ffe894'); [0, 1, 2, 3].forEach(i => { R(-7 + i, -2 + i, 2, 1, '#8a6a20'); R(3 - i, -2 + i, 2, 1, '#8a6a20'); }); disc(8, 0, 1, 1, '#3a9cd0'); g.restore(); };
// Sam's own ship, standing on its fins. (0, 0) is the ground.
const RED = ['#e0202c', '#b3202a', '#8a1a26', '#ff8a7a'], ship = (burn, [c0, c1, c2, c3] = RED) => { if (burn) { const f = calm.matches ? 9 : 8 + Math.round(Math.sin(T * 19) * 3); R(-5, -4, 10, f, '#ff8a3a'); R(-3, -4, 6, f - 3, '#fff0b4'); } R(-14, -16, 7, 15, c1); R(7, -16, 7, 15, c2); R(-14, -16, 7, 2, c3); R(-6, -7, 12, 4, '#66758a');
  for (let i = 0; i < 40; i++) { const w = Math.round(10 * Math.sqrt(Math.sin(Math.min(1, (i + 3) / 30) * 1.571))); R(-w, -46 + i, w * 2, 1, i < 11 ? c0 : '#f7fbfa'); R(w - 4, -46 + i, 4, 1, i < 11 ? c1 : '#a9b8cc'); } R(-10, -15, 20, 2, '#f6c64d'); disc(0, -26, 6, 6, '#0d1220'); disc(0, -26, 5, 5, '#8fd0ee'); R(-3, -29, 2, 2, '#ffffff'); };
// A road through the sky from planet p to planet q, bending to one side. Returns the place at t (0 to 1) in the world.
const road = (p, q, bend = .22) => { const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), a = [p.x + dx / d * p.r, p.y + dy / d * p.r], b = [q.x - dx / d * q.r, q.y - dy / d * q.r], m = [(a[0] + b[0]) / 2 + dy * bend, (a[1] + b[1]) / 2 - dx * bend]; return t => [0, 1].map(i => (1 - t) ** 2 * a[i] + 2 * t * (1 - t) * m[i] + t * t * b[i]); };
function dots(way, c, a = 1, upto = 1, gap = 6) { g.save(); g.globalAlpha = a; g.fillStyle = c; const [p, q] = [S(...way(0)), S(...way(1))], n = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / gap); for (let i = 0; i <= n * upto; i++) { const [x, y] = S(...way(i / n)); g.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); } g.restore(); }
const heading = (way, t, back) => { const p = way(t - .01), q = way(t + .01); return Math.atan2(q[1] - p[1], q[0] - p[0]) + (back ? Math.PI : 0); };
const LINKS = []; { const all = [...Object.values(SYS).flatMap(o => o.planets), ...SMALL]; all.forEach((p, i) => all.map((q, j) => [Math.hypot(p.x - q.x, p.y - q.y), j]).filter(([, j]) => j > i).sort((a, b) => a[0] - b[0]).slice(0, 2).forEach(([, j]) => LINKS.push(road(p, all[j], .12)))); [[M1, L2], [M3, P1], [P1, V1], [PF, V1], [HOME, M1]].forEach(([p, q]) => LINKS.push(road(p, q, .1))); }

await breathe();
/* ---------- the background: stars at three depths ---------- */
const HAZE = make(256, 256, (x, y) => { const v = wrap(x / 32, y / 32, 8) * .6 + wrap(x / 16, y / 16, 16) * .3; return shade(['#0b0920', '#0f0c2a', '#151036', '#1e1547', '#2a1c5a'], (v - .2) * 1.15, x, y, .9); });
const CLOUD = make(256, 256, (x, y) => { const v = wrap(x / 64 + 3, y / 64 + 5, 4) * .7 + wrap(x / 16, y / 16, 16) * .3 + bay(x, y) * .12; return v > .72 ? '#5a2a72' : v > .64 ? '#43246a' : v > .57 ? '#2e1c58' : null; });
function sky(u) { const ox = Math.round(cx * .04), oy = Math.round(cy * .04); for (let y = -((oy % 256 + 256) % 256); y < H; y += 256) for (let x = -((ox % 256 + 256) % 256); x < W; x += 256) { if (soon(HAZE)) g.drawImage(HAZE, x, y); g.globalAlpha = lerp(.18, 1, ramp01(u, 6, 16)); if (soon(CLOUD)) g.drawImage(CLOUD, x, y); g.globalAlpha = 1; }
  const M = 700; for (let i = 0; i < 260; i++) { const d = i % 3, k = [.05, .1, .2][d] * Math.pow(z, .5), s = Math.pow(z, [.05, .12, .22][d]), x = ((hash(i, 11) * M - cx * k) % M + M) % M - M / 2, y = ((hash(i, 12) * M - cy * k) % M + M) % M - M / 2, X = W / 2 + x * s, Y = H / 2 + y * s; if (X < 0 || Y < 0 || X > W || Y > H) continue; const c = ['#6a5ea8', '#a99be0', '#fff6cf'][d]; R(X, Y, 1, 1, c); if (i % 17 === 0) { R(X - 1, Y, 3, 1, c); R(X, Y - 1, 1, 3, c); } }
  if (u < 6.5) return; const t = loop(13, .2) * 1.6, X = W * 1.05 - t * W, Y = H * .1 + t * H * .3; for (let i = 0; i < 26; i++) { g.globalAlpha = 1 - i / 26; R(X + i * 2, Y - i * .6, 2, i < 8 ? 2 : 1, i < 4 ? '#ffffff' : '#8fd0ee'); } g.globalAlpha = 1; } // a comet

/* ---------- scenes ---------- */
const CROWD = [['#57a644', '#5b3520', '#e0b088'], ['#e8962a', '#1b2433', '#8a5a3c'], ['#e0509a', '#d9a24a', '#f0c8a0'], ['#5cc0a8', '#2a1a1c', '#6b4430']];
// Step 3: every big platform, and one bright dot for the Fediverse, at the same scale.
const DOT = { x: 190, y: -600 };
function giants(u) { if (u < 2 || u > 3.9) return; BIG.slice(1).forEach(p => reveal(p, u, () => { if (!inView(p, 60)) return; const n = Math.round(p.r / 11); for (let i = 0; i < n; i++) stand(p, (i + hash(i, p.s) * .5) / n * TAU, i % 4 ? 'block' : 'dead', .7 + hash(i, p.s + 4) * .5); globe(p); })); }
function giantNames(u) { const a = near(u, 3, .5); if (!a) return; g.globalAlpha = a; BIG.forEach(p => { const [x, y] = S(p.x, p.y + (p.r > 200 ? 0 : p.r)); plate(wide ? p.name : p.name.split(' /')[0], Math.round(x), Math.round(y) - 4, p.sign); });
  const [x, y] = S(DOT.x, DOT.y).map(Math.round), k = calm.matches ? 0 : Math.round(Math.sin(T * 3) * 1.4); glow(x, y, 14, '#6a4fb8', a); R(x - 1, y - 1, 2, 2, '#fff6cf'); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([i, j]) => { const X = x + i * (8 + k), Y = y + j * (8 + k); R(X - (i > 0 ? 3 : 0), Y, 4, 1, '#f6c64d'); R(X, Y - (j > 0 ? 3 : 0), 1, 4, '#f6c64d'); }); g.globalAlpha = 1; }
function giant(u) { if (!inView(GIANT, 160)) return; const close = z > .45;
  for (let i = 0; i < 30; i++) { const a = i / 30 * TAU + .1; if (Math.abs(a) > .36 && Math.abs(a - TAU) > .36 && (close ? Math.abs(Math.sin(a / 2)) < .5 : true)) stand(GIANT, a, i % 3 ? 'block' : 'dead', i % 3 ? .8 + hash(i, 4) * .5 : 1.2); }
  stand(GIANT, 0, 'tower'); if (close && u < 2.2) on(GIANT, -.335, () => ship(false)); globe(GIANT); if (!close) return; { const [x, y] = S(0, -297 - 145); plate('FACEBOOK', x, y - 4, '#b3202a'); }
  // The big screen on the tower shows what holds Sam here.
  on(GIANT, 0, () => { paper(-34, -126, 68, 64, '#16203c'); g.save(); g.beginPath(); g.rect(-34, -126, 68, 64); g.clip();
    if (u < 1.5 || hold === 'friends') { CROWD.forEach((c, i) => { const x = -23 + (i & 1) * 34, y = -121 + (i >> 1) * 30; paper(x - 6, y, 24, 24, ['#a9dcea', '#ffe894', '#c8b3e8', '#b9dc72'][i]); R(x, y + 8, 12, 11, c[2]); R(x - 1, y + 4, 14, 6, c[1]); R(x + 2, y + 12, 2, 2, '#0d1220'); R(x + 8, y + 12, 2, 2, '#0d1220'); R(x - 2, y + 19, 16, 5, c[0]); }); }
    else if (hold === 'feed') { const o = loop(9, .3) * 128; for (let i = 0; i < 5; i++) { const y = -126 + ((i * 32 - o + 160) % 160) - 30, ad = i % 2; paper(-28, y, 56, 27, ad ? '#f6c64d' : '#ffffff'); if (ad) { R(-28, y, 56, 9, '#b3202a'); text('AD', -4, y + 2, '#ffffff'); text('BUY NOW!', -15, y + 14, '#0d1220'); } else { disc(-21, y + 7, 4, 4, '#3a9cd0'); R(-14, y + 4, 26, 2, '#66758a'); R(-24, y + 14, 46, 2, '#98a8b8'); R(-24, y + 19, 34, 2, '#98a8b8'); } } }
    else { paper(-26, -121, 52, 54, '#ffffff'); R(-26, -121, 52, 11, '#b3202a'); text('NEW RULES', -17, -118, '#ffffff'); [0, 1, 2, 3].forEach(i => { R(-21, -104 + i * 7, 42 - i * 5, 2, '#66758a'); }); R(-12, -78, 24, 9, '#2b3a66'); text('AGREE', -9, -76, '#ffffff'); } g.restore(); });
  const mates = [-.2, .16, .235, .31]; mates.forEach((a, i) => body(GIANT, a, CROWD[i], '#bdeef6')); body(GIANT, -.105 - .2 * 0, SAM, '#bdeef6');
  const h = u > 1.5 && hold === 'friends' ? near(u, 2, .5) : 0; if (h) { g.globalAlpha = h; const q = a => { const r = GIANT.r + 16; return S(Math.sin(a) * r, -Math.cos(a) * r); }; mates.forEach(a => { const p = q(-.105), e = q(a); line(p, e, '#ff8a7a', 9); line([p[0], p[1] + 1], [e[0], e[1] + 1], '#b3202a', 9); }); g.globalAlpha = 1; } }
function home(u) { if (!inView(HOME)) return; const r = homeRot, gone = ramp01(u, 18.5, 18.95) * (1 - ramp01(u, 19.2, 19.8)), night = ramp01(u, 19.4, 20) * (1 - ramp01(u, 20.2, 20.8));
  stand(HOME, r - .72, 'tree'); stand(HOME, r + .63, 'lamp'); stand(HOME, r + 1.9, 'tree'); if (u > 4.95 && u < 18.6 && Math.abs(u - 10) > .45 || u > 19.6) on(HOME, r + 3.14, () => ship(false)); stand(HOME, r + 4.5, 'tree'); stand(HOME, r, 'desk'); stand(HOME, r + 1.26, 'lemmy'); stand(HOME, r + 2.52, 'boxes'); stand(HOME, r + 3.78, 'bench');
  on(HOME, r, () => { const n = calm.matches ? 5 : Math.floor(T * 3) % 7; for (let i = 0; i < 5; i++) R(-3, -37 + i * 2.6, 6 + hash(i, n > i ? 1 : 2) * 10, 1, i < n ? '#93cc52' : '#2f70b4'); if (!gone) R(16, -21, 2, 1, '#93cc52'); });
  body(HOME, r - .33, ANA); if (u < 18.6 || u > 19.6) body(HOME, r + 1.26 - .5, SAM, u > 5.5 && u < 16 ? '#bdeef6' : null); body(HOME, r + 1.26 + .46, CROWD[0]);
  body(HOME, r + 3.78 - .02, ANA, null, true); globe(HOME, Math.max(gone * .72, night * .35)); if (night) on(HOME, r + 3.78 + .3, () => glow(0, -28, 26, '#8a7030', night)); if (gone > .1) { const [x, y] = S(HOME.x, HOME.y); g.globalAlpha = gone; plate('CLOSING', x, y - (wide ? 4 : 16), '#b3202a'); g.globalAlpha = 1; } }
const ITEM = { mastodon(x, y) { paper(x - 9, y - 6, 18, 12); R(x - 6, y - 3, 12, 1, '#66758a'); R(x - 6, y, 9, 1, '#66758a'); R(x + 4, y + 2, 3, 2, '#8a5cc7'); }, pixelfed(x, y) { paper(x - 15, y - 12, 30, 24, '#c48d52'); catPic(x - 12, y - 9); }, lemmy(x, y) { paper(x - 10, y - 9, 20, 17, '#e8b04c'); R(x - 10, y - 12, 9, 3, '#e8b04c'); [0, 1, 2].forEach(i => R(x - 8, y - 7 + i * 2, 17, 1, '#ffffff')); R(x + 3, y + 1, 6, 6, '#93cc52'); R(x + 5, y + 2, 2, 4, '#0d1220'); R(x + 4, y + 3, 4, 1, '#0d1220'); }, peertube(x, y) { disc(x, y, 9, 9, '#0d1220'); disc(x, y, 8, 8, '#98a8b8'); [[0, -4], [4, 0], [0, 4], [-4, 0]].forEach(([a, b]) => disc(x + a, y + b, 1, 1, '#0d1220')); disc(x, y, 1, 1, '#0d1220'); } };
// Cargo flies between planets. Its shape shows what the system is for: folders, postcards, framed photos, reels.
const CARGO = { forum: 'lemmy', short: 'mastodon', photo: 'pixelfed', video: 'peertube' };
const cargo = (kind, x, y, a, k = 1) => { g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a); const f = calm.matches ? 4 : 3 + Math.round(Math.sin(T * 17) * 2); R(-18 - f, -2, f + 5, 4, '#ff8a3a'); R(-16 - f, -1, f, 2, '#fff0b4'); g.rotate(-a); g.scale(k, k); ITEM[kind](0, 0); g.restore(); };
const ROUTES = Object.entries(SYS).flatMap(([k, o]) => o.planets.flatMap((p, i) => o.planets.slice(i + 1).map((q, j) => ({ k, w: road(p, q, i + j ? -.18 : .2), n: Math.max(p.born, q.born) }))));
function net(u) { if (u > 15.9) return; const many = 1 - near(u, 14, .6) - near(u, 15, .6); if (many <= 0) return; ROUTES.forEach(({ k, w, n }, i) => { const a = ramp01(u, n - .4, n - .15) * many * (u > 9.6 && u < 10.4 ? 0 : 1); if (a <= 0) return; dots(w, '#b9a7f0', a * .7); const t = loop(4.6, .5, i * .29), q = i % 2 ? 1 - t : t, near1 = Math.min(1, z / .4); g.save(); g.globalAlpha = a; cargo(CARGO[k], ...S(...w(q)), heading(w, q, i % 2), Math.max(.55, near1 * .8)); g.restore(); }); }
function systems(u) { orbits(u); SUNS.forEach(o => sun(o, u)); SMALL.forEach(p => reveal(p, u, () => planet(p, p.tilt)));
  Object.values(SYS).forEach(o => o.planets.forEach(p => { if (p === HOME) return; reveal(p, u, () => { if (!inView(p)) return; planet(p); if (z > .3) [-.62, .6].forEach((q, i) => { if (p === L2 && i && near(u, 7)) return; body(p, q, CROWD[(p.s + i) % 4]); }); }); }));
  reveal(STRANGER, u, () => planet(STRANGER)); }
// The name of the software, written under each big planet.
function names(u) { const show = Math.max(near(u, 8), near(u, 9), near(u, 11), near(u, 12), near(u, 13)); if (show > 0) Object.values(SYS).forEach(o => o.planets.forEach(p => { const a = show * ramp01(born(p, u), .8, 1); if (!a || !inView(p, 0)) return; const [x, y] = S(p.x, p.y + p.r); g.globalAlpha = a; plate(p.name, x, y - 5, { LEMMY: '#17585e', PIEFED: '#8a3a1a', MASTODON: '#4a2f86', MISSKEY: '#8a2560', PIXELFED: '#6a2a8a', PEERTUBE: '#8a2f3a' }[p.name]); g.globalAlpha = 1; })); }
// A client is a ship. Three of them wait above Anna's planet: same planet, another cockpit.
const FLEET = [[-132, -62, ['#8a5cc7', '#5a35a6', '#402578', '#c8a8f4'], 'WEBSITE'], [128, -112, ['#2f9c5a', '#1f6b41', '#164a2e', '#8fe0ac'], 'VOYAGER'], [138, 22, ['#e8962a', '#a85a10', '#7a3e08', '#ffd08a'], 'INTERSTELLAR']];
function fleet(u) { if (Math.abs(u - 10) > .7) return; const out = 1 - ramp01(u, 10.2, 10.45); FLEET.forEach(([dx, dy, c, name], i) => { const a = ramp01(u, 9.55 + i * .13, 9.68 + i * .13) * out; if (!a) return; const [x, y] = S(HOME.x + dx, HOME.y + dy).map(Math.round), b = calm.matches ? 0 : Math.round(Math.sin(T * 1.5 + i * 2) * 2), lift = Math.round((1 - ease(a)) * -40), [ex, ey] = S(HOME.x + dx * .6, HOME.y + dy * .5); g.globalAlpha = a; for (let j = 0; j < 12; j++) R(lerp(x, ex, j / 12), lerp(y, ey, j / 12), 2, 1, c[3]);
  g.save(); g.translate(x, y + b + lift + 20); ship(true, c); g.restore(); plate(name, x, y + 27, c[2]); g.globalAlpha = 1; }); }
// Step 14: what gets from one system to another. Step 15: which systems a ship can visit.
const ROADS = { good: [road(M3, P1, .12), 'OPEN', '#1f6b41', 'pixelfed'], part: [road(L2, M1, .12), 'NARROW', '#8a5208', 'lemmy'], no: [road(HOME, M1, .22), 'NO ROAD', '#b3202a', 'mastodon'] };
function crossing(u) { let a = near(u, 14); if (a > 0) Object.entries(ROADS).forEach(([k, [w, sign, c, kind]]) => { const on = k === cross, b = a * (on ? 1 : .25); dots(w, on ? mix(c, '#ffffff', .45) : '#6f5fc0', b, k === 'no' ? .5 : 1); if (!on) return; const t = loop(4.5, k === 'no' ? .42 : .7), q = k === 'no' ? Math.min(t, .46) : t, [x, y] = S(...w(q)), [mx, my] = S(...w(.5)); g.save(); g.globalAlpha = b * (k === 'no' && t > .8 ? 0 : 1); k === 'part' && q > .5 ? cargo('mastodon', x, y, heading(w, q)) : cargo(kind, x, y, heading(w, q)); g.restore(); g.globalAlpha = b; plate(sign, mx, my - 26, c); g.globalAlpha = 1; });
  a = near(u, 15); if (a > 0) [[[L2, PF], FLEET[1][2], 'VOYAGER', .1], [[M3, P1], ['#3a9cd0', '#1f5f8a', '#143f5e', '#a9dcea'], 'FEDILAB', .68]].forEach(([[p, q], c, name, off]) => { const w = road(p, q, name === 'VOYAGER' ? -.5 : .12), v = loop(9, .32, off), t = v < .5 ? v * 2 : 2 - v * 2, back = v >= .5, [x, y] = S(...w(ease(t))); dots(w, c[3], a); g.save(); g.globalAlpha = a; g.translate(Math.round(x), Math.round(y)); g.save(); g.rotate(heading(w, clamp(ease(t), .02, .98), back) + Math.PI / 2); g.scale(.7, .7); g.translate(0, 22); ship(true, c); g.restore(); plate(name, 0, 20, c[2]); g.restore(); }); }
const letter = (way, u, n, len, off, still) => { const a = near(u, n); if (!a) return; dots(way, '#b9a7f0', a * .7); const t = loop(len, still, off); g.save(); g.globalAlpha = a; mail(...S(...way(t)), 1, heading(way, t)); g.restore(); };
const LETTERS = [road(...EMAIL, .3), road(EMAIL[1], EMAIL[0], .3)], REPLY = road(L2, HOME, .2), CROSS = road(STRANGER, L2, .1), MOVE = road(HOME, L2, .3);
function draw(u, t) {
  g = ctx; T = t; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false;
  const i = Math.min(SCENE.length - 2, Math.floor(u)), f = u - i, c = flight(look(i), look(i + 1), f), e = ease(f); cx = c.x; cy = c.y; z = Math.abs(c.z - 1) < .004 ? 1 : c.z; fx = Math.round(lerp(focus[i][0], focus[i + 1][0], e)); fy = Math.round(lerp(focus[i][1], focus[i + 1][1], e));
  if (z === 1 && f === 0) { cx = Math.round(cx); cy = Math.round(cy); }
  const turn = n => { while (n > 0 && SCENE[n]?.rot === undefined) n--; return SCENE[n]?.rot ?? 0; }; homeRot = lerp(turn(i), turn(i + 1), e);
  sky(u);
  const all = ramp01(u, 15.6, 16), far = clamp((.42 - z) * 6) * all; if (far > 0) { LINKS.forEach((w, n) => { const [x, y] = S(...w(.5)); if (x < -60 || x > W + 60 || y < -60 || y > H + 60) return; dots(w, '#6f5fc0', far * .7, 1, 11); if (n % 3 === 0) { const q = loop(5 + n % 4, .5, n * .37); g.globalAlpha = far; mail(...S(...w(n % 4 ? q : 1 - q)), .3); g.globalAlpha = 1; } }); }
  moons(u); systems(u); giants(u); giant(u); giantNames(u);
  EMAIL.forEach(p => reveal(p, u, () => { if (!inView(p)) return; planet(p); if (z > .4) { const [x, y] = S(p.x, p.y - p.r - 46); plate(p.name, x, y - 5, p.k === 'gmail' ? '#b3302a' : '#0e5060'); } }));
  reveal(HOME, u, () => home(u)); net(u); names(u); fleet(u); crossing(u);
  SUNS.forEach(o => sunName(o, u)); voyage(u); scenes(u);
  labels.forEach(l => { const show = u >= l.a[0] && u <= l.a[1]; l.el.classList.toggle('on', show); if (!show) return; const hw = l.el.offsetWidth / 2, [x, y] = S(l.x, l.y), X = clamp(x * px, hw + 6, innerWidth - hw - 6); l.el.style.transform = `translate(${Math.round(X - hw)}px,${Math.round(Math.max(y * px - 14, 62))}px)`; });
}
// Sam's ship: where it is at each step, until it lands on Anna's planet at step 5.
const PATH = [[430, -290], [330, -300], [290, -190], [310, -400], [590, -526], [789, -100]];
function voyage(u) { if (u > .9 && u < 2.15 || u > 4.95) return; const v = Math.max(u, 0), i = Math.min(4, Math.floor(v)), place = q => { const j = clamp(Math.floor(q), 0, 4), f = ease(clamp(q - j)); return [0, 1].map(n => lerp(PATH[j][n], PATH[j + 1][n], f)); }, p = place(v), a0 = place(Math.max(0, i + .45)), a1 = place(i + .55), f = v - i, fly = ramp01(f, .08, .3) * (1 - ramp01(f, .75, .95)), rest = u < .9 ? .85 : i >= 3 ? .35 : .6, k = Math.max(.62, Math.min(1, z)), [x, y] = S(...p);
  let turn = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]) + Math.PI / 2; if (i === 4) turn = lerp(turn, 0, ramp01(f, .7, 1)); g.save(); g.globalAlpha = u < .9 ? clamp((.9 - u) * 5) : ramp01(u, 2.15, 2.3); g.translate(Math.round(x), Math.round(y + (calm.matches ? 0 : Math.sin(T * 1.6) * 2))); g.rotate(lerp(rest, turn, u < 1 ? 0 : fly)); g.scale(k, k); g.translate(0, 20); ship(true); g.restore(); }
function scenes(u) {
  let a;
  if ((a = near(u, 17)) > 0) { g.globalAlpha = a; [[-24, 'OUT', '#b3202a'], [24, 'IN', '#1f5f8a']].forEach(([d, k, c]) => { const [X, Y] = S(HOME.x + d, HOME.y - HOME.r - 21); plate(k, X, Y - 4, c); }); const x = fx - 58, y = Math.round(S(0, HOME.y - HOME.r - 122)[1]) - (calm.matches ? 0 : Math.round(Math.sin(T * 1.4) * 2)); paper(x, y, 116, 68, '#fff6cf'); R(x, y + 66, 116, 2, '#d9c07a'); for (let i = 0; i < 10; i++) R(x + i * 12, y, 6, 2, i & 1 ? '#3a9cd0' : '#f0605a'); [['FROM', '@SAM@ANNA.EXAMPLE'], ['TO', 'ALL FOLLOWERS'], ['WHAT', 'NEW PICTURE']].forEach(([k, v], i) => { text(k, x + 6, y + 10 + i * 14, '#b3202a'); text(v, x + 6, y + 17 + i * 14, '#0f1d33'); }); paper(x + 86, y + 8, 22, 22, '#8a5cc7'); [[4, 9], [15, 4], [15, 15]].forEach(([p, q]) => R(x + 86 + p, y + 8 + q, 4, 4, '#ffffff')); line([x + 92, y + 19], [x + 103, y + 14], '#ffffff'); line([x + 92, y + 19], [x + 103, y + 25], '#ffffff'); g.globalAlpha = 1; }
  LETTERS.forEach((w, n) => letter(w, u, 4, 3.8, n * .5, .5));
  if ((a = near(u, 7)) > 0) { on(L2, .56, () => { g.globalAlpha = a; bubble(0, person(0, 2, ...KIM)); g.globalAlpha = 1; }); g.globalAlpha = a; const [x, y] = S(L2.x + 62, L2.y - 128).map(Math.round); paper(x - 26, y - 12, 52, 20, '#fff6cf'); R(x - 6, y + 8, 5, 4, '#fff6cf'); text('GOOD CAT!', x - 17, y - 4, '#0f1d33'); const w = MOVE, t = loop(4.4, .5); dots(w, '#b9a7f0', a * .7); g.save(); g.globalAlpha = a; cargo('pixelfed', ...S(...w(t)), heading(w, t), .85); g.restore(); letter(REPLY, u, 7, 4, .3, .5); }
  if ((a = near(u, 18)) > 0) { const t = loop(5, .42), stop = .56, limit = gate === 'limit', shut = gate === 'suspend', q = shut ? Math.min(t * 1.4, stop) : t; g.globalAlpha = a; dots(CROSS, '#b9a7f0', a * .7, shut ? stop : 1); const [x, y] = S(...CROSS(stop)), m = S(...CROSS(q));
    if (gate !== 'self') { R(x - 3, y - 24, 6, 50, '#0d1220'); for (let i = 0; i < 12; i++) R(x - 2, y - 23 + i * 4, 4, 4, i & 1 ? '#ffffff' : shut ? '#e0202c' : '#e8962a'); plate(shut ? 'CLOSED' : 'QUIET', x, y - 36, shut ? '#b3202a' : '#7a4a10'); } else { const [X, Y] = S(L2.x + 52, L2.y - 72); plate('NOT FOR ME', X, Y - 34, '#4a2f86'); }
    g.globalAlpha = a * (limit && q > stop ? .45 : shut && t > .8 ? 0 : 1); mail(...m, 1, heading(CROSS, q), shut && q >= stop ? '#ff8a7a' : '#f7fbfa'); g.globalAlpha = 1; }
  if ((a = near(u, 19)) > 0) { dots(MOVE, '#f6c64d', a * .8); const t = calm.matches ? .5 : ease(clamp(loop(7) * 1.3)); g.save(); g.globalAlpha = a; { const [x, y] = S(...MOVE(t)); g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(heading(MOVE, clamp(t, .02, .98)) + Math.PI / 2); g.scale(.85, .85); g.translate(0, 22); ship(true); disc(0, -25, 3, 3, SAM[2]); R(-3, -29, 7, 3, SAM[1]); g.restore(); } g.restore(); const [x, y] = S(HOME.x + 46, HOME.y + 40); g.globalAlpha = a; ITEM.pixelfed(Math.round(x), Math.round(y)); g.globalAlpha = 1; }
  if ((a = near(u, 20)) > 0) { g.globalAlpha = a; const [X, Y] = S(HOME.x, HOME.y - HOME.r - 62), x = Math.round(X) - 48, y = Math.round(Y) - 36; paper(x, y, 96, 52, '#fff6cf'); R(x + 48, y + 5, 1, 42, '#d9c07a'); text('PRIVATE', x + 6, y + 6, '#b3202a'); ['HI KIM,', 'MY CODE', 'IS 4711'].forEach((s, i) => text(s, x + 6, y + 18 + i * 9, '#0f1d33')); paper(x + 76, y + 6, 13, 15, '#8a5cc7'); disc(x + 82, y + 13, 3, 3, '#f6c64d'); [0, 1, 2].forEach(i => R(x + 56, y + 30 + i * 6, 32 - i * 6, 1, '#66758a')); g.globalAlpha = 1; }
  // The border around the big planet: its mail gets no farther.
  if ((a = near(u, 21, .6)) > 0) { g.globalAlpha = a; for (let i = 0; i < 25; i++) { const q = -1.05 + i / 24 * 2.1, [x, y] = S(Math.cos(q) * 455, Math.sin(q) * 455); R(x - 2, y - 3, 4, 6, i & 1 ? '#ffffff' : '#e0202c'); } [-.5, .02, .52].forEach((q, i) => { const t = loop(5, .8, i * .33), d = Math.min(330 + t * 190, 425), [x, y] = S(Math.cos(q) * d, Math.sin(q) * d); g.globalAlpha = a * (t > .85 ? 0 : 1); mail(x, y, 1, q, t > .5 ? '#ff8a7a' : '#f7fbfa'); }); g.globalAlpha = a; const [x, y] = S(455, 0); plate('CLOSED', x + 22, y - 4, '#b3202a'); g.globalAlpha = 1; }
}
let U = null;
function frame(ms) { requestAnimationFrame(frame); if (!visible) return; const t = calm.matches ? 10 : ms / 1000; let u = readU(); if (calm.matches) u = Math.round(u); if (U === null || calm.matches || Math.abs(u - U) > 2) U = u; else U += (u - U) * .16; if (Math.abs(U - u) < .0005) U = u; until = performance.now() + (unveiled ? 6 : 3); late = false; try { draw(U, t); } catch (e) { if (e !== HALT) throw e; cv.width = W; /* also forgets half-finished settings */ } until = Infinity; if (!late && !unveiled) { unveiled = true; cv.style.opacity = 1; } }

await breathe();
/* ---------- small signs below the story ---------- */
const SIGN = {
  talk() { R(1, 2, 14, 9, '#b38ae0'); R(4, 11, 3, 3, '#b38ae0'); R(3, 5, 10, 1, '#1b1340'); R(3, 8, 7, 1, '#1b1340'); R(9, 8, 10, 6, '#f6c64d'); R(14, 14, 2, 2, '#f6c64d'); },
  board() { R(2, 1, 16, 13, '#a06a3a'); R(4, 3, 5, 4, '#ffffff'); R(11, 3, 5, 5, '#ffe894'); R(4, 9, 5, 3, '#bdeef6'); R(11, 10, 5, 2, '#ffffff'); R(4, 14, 2, 4, '#5b3520'); R(14, 14, 2, 4, '#5b3520'); },
  people() { [[5, '#3a9cd0', '#8a5a3c'], [14, '#f0605a', '#e0b088']].forEach(([x, c, s]) => { disc(x, 5, 3, 3, s); R(x - 4, 9, 8, 8, c); }); R(8, 11, 4, 2, '#f6c64d'); },
  frame() { R(1, 2, 18, 14, '#c48d52'); R(3, 4, 14, 10, '#7cc7e6'); R(3, 10, 14, 4, '#57a644'); disc(13, 7, 1, 1, '#fff0b4'); },
  reel() { disc(10, 9, 8, 8, '#98a8b8'); [[10, 4], [15, 9], [10, 14], [5, 9]].forEach(([x, y]) => disc(x, y, 1, 1, '#0d1220')); disc(10, 9, 1, 1, '#0d1220'); },
  note() { R(7, 2, 10, 3, '#5cc0a8'); R(7, 2, 2, 12, '#5cc0a8'); R(15, 2, 2, 10, '#5cc0a8'); disc(5, 14, 3, 2, '#5cc0a8'); disc(13, 12, 3, 2, '#5cc0a8'); },
  book() { R(2, 3, 8, 12, '#fff6cf'); R(10, 3, 8, 12, '#ffffff'); R(9, 3, 2, 13, '#b3202a'); [6, 8, 10].forEach(y => { R(4, y, 4, 1, '#98a8b8'); R(12, y, 4, 1, '#98a8b8'); }); R(1, 15, 18, 2, '#b3202a'); },
  pen() { for (let i = 0; i < 11; i++) R(5 + i, 13 - i, 3, 3, i > 8 ? '#f0605a' : '#f6c64d'); R(3, 14, 3, 3, '#ffffff'); R(2, 17, 14, 1, '#98a8b8'); },
  day() { R(2, 3, 16, 14, '#ffffff'); R(2, 3, 16, 4, '#e0202c'); R(5, 1, 2, 4, '#98a8b8'); R(13, 1, 2, 4, '#98a8b8'); R(11, 11, 4, 4, '#f6c64d'); R(5, 9, 2, 2, '#98a8b8'); R(9, 9, 2, 2, '#98a8b8'); R(5, 13, 2, 2, '#98a8b8'); }
};
$$('[data-sign]').forEach(c => unpainted.push({ paint() { this.paint = null; g = pen(c); SIGN[c.dataset.sign](); } })); // one by one, while the browser is idle

await breathe();
/* ---------- small pictures below the story: how to sign up ---------- */
// Every picture stands on a small planet under the same sky as the story.
const ground = (w, h, top) => { R(0, 0, w, h, '#0d0a26'); for (let i = 0; i < 46; i++) R(hash(i, 90) * w, hash(i, 91) * h, 1, 1, i % 5 ? '#4a3a8a' : '#fff6cf'); for (let x = 0; x < w; x++) { const y = Math.round(top + (x - w / 2) ** 2 / (w * 2.6)); R(x, y, 1, h - y, GRASS[2]); R(x, y, 1, 3, GRASS[4]); if (hash(x, 92) > .7) R(x, y + 4 + hash(x, 93) * 12, 2, 1, GRASS[1]); } };
const button = (x, y, w, s, on) => { R(x, y + (on ? 1 : 0), w, 12, on ? '#1f6b41' : '#57a644'); if (!on) R(x, y + 11, w, 1, '#1f6b41'); text(s, Math.round(x + (w - s.length * 4 + 1) / 2), y + (on ? 5 : 4), on ? '#ffffff' : '#0d1220'); };
const spaceman = (x, y, who) => bubble(x, person(x, y, ...who));
const PICS = {
  rules() { ground(160, 124, 100); [58, 128].forEach(x => R(x, 70, 4, 34, '#5b3520')); paper(48, 12, 94, 70, '#fff6cf'); text('OUR RULES', 78, 18, '#b3202a'); const n = calm.matches ? 3 : Math.min(3, Math.floor(T % 5)); [0, 1, 2].forEach(i => { const y = 30 + i * 10; R(56, y, 6, 6, '#ffffff'); R(56, y, 6, 1, '#66758a'); R(68, y + 1, [60, 46, 54][i], 2, '#66758a'); if (i < n) { R(57, y + 3, 2, 2, '#2f7f3f'); R(59, y + 1, 2, 3, '#2f7f3f'); R(61, y - 1, 2, 3, '#2f7f3f'); } }); button(72, 63, 46, 'ACCEPT', n === 3); spaceman(26, 106, SAM); },
  form() { ground(160, 124, 108); paper(30, 8, 100, 92); R(30, 8, 100, 9, '#8a5cc7'); text('SIGN UP', 35, 10, '#ffffff'); const n = calm.matches ? 99 : Math.floor(T % 6 * 5); [['NAME', 'SAM'], ['E-MAIL', 'SAM@MAIL.EXAMPLE'], ['PASSWORD', '........']].forEach(([a, b], i) => { const y = 21 + i * 20, k = clamp(n - [0, 3, 19][i], 0, b.length); text(a, 36, y, '#5a35a6'); R(36, y + 7, 88, 10, '#66758a'); R(37, y + 8, 86, 8, '#ffffff'); if (i < 2) text(b.slice(0, k), 40, y + 10, '#0d1220'); else for (let j = 0; j < k; j++) R(40 + j * 5, y + 11, 3, 3, '#0d1220'); }); button(58, 83, 44, 'CREATE', n > 27); },
  confirm() { ground(160, 124, 104); paper(44, 24, 84, 62, '#fff6cf'); for (let x = 44; x < 128; x += 8) R(x, 24, 4, 2, (x - 44) % 16 ? '#3a9cd0' : '#e0202c'); text('HELLO SAM!', 50, 32, '#0d1220'); R(50, 42, 66, 2, '#98a8b8'); R(50, 47, 52, 2, '#98a8b8'); button(58, 60, 54, 'CONFIRM', calm.matches || T % 4 > 2); mail(loop(5, .45) * 200 - 20, 13, 1); spaceman(20, 108, SAM); },
  address() { ground(160, 124, 82); stand2('lemmy', 112, 92); spaceman(44, 86, SAM); const tag = (s, x, y, c) => { g.save(); g.translate(x, y); g.scale(2, 2); plate(s, 0, 0, c, c === '#f6c64d' ? '#0d1220' : '#ffffff'); g.restore(); }; tag('@SAM', 44, 30, '#f6c64d'); tag('@ANNA.EXAMPLE', 84, 102, '#1f6b41'); },
  follow() { ground(160, 124, 100); g.save(); g.translate(52, 14); g.scale(2, 2); paper(-3, -3, 30, 24, '#c48d52'); catPic(0, 0); g.restore(); const k = calm.matches || T % 3 > 1.2; plate('#CATS', 62, 62, k ? '#1f6b41' : '#5a35a6'); plate('#GARDENING', 132, 72, '#5a35a6'); R(131, 81, 2, 24, '#5b3520'); if (k) { R(106, 8, 5, 5, '#e0202c'); R(112, 8, 5, 5, '#e0202c'); R(106, 11, 11, 3, '#e0202c'); R(108, 14, 7, 2, '#e0202c'); R(110, 16, 3, 2, '#e0202c'); } spaceman(26, 106, SAM); spaceman(92, 104, KIM); },
  listing() { ground(240, 160, 146); paper(30, 12, 180, 126); put(ball({ k: 'ana', s: 11, r: 80 }, 20), 37, 24); const line2 = (n, s, y, c) => { disc(92, y + 5, 7, 7, '#f6c64d'); g.save(); g.translate(89, y); g.scale(2, 2); text(String(n), 0, 0, '#0d1220'); g.restore(); g.save(); g.translate(106, y); if (c) { R(-3, -4, 40, 18, c); } g.scale(2, 2); text(s, 0, 0, c ? '#ffffff' : '#0d1220'); g.restore(); }; line2(1, 'ANNA.EXAMPLE', 26); line2(2, 'GARDENS', 54); line2(3, '1200 PEOPLE', 82); line2(4, 'OPEN', 110, '#1f6b41'); }
};
const stand2 = (k, x, y) => put(sprite(k), x - BW / 2, y - BH + 6);
const pics = $$('canvas[data-pic]'), seenPics = new Set(); let ptick = 0;
const drawPic = (c, t) => { T = t; g = pen(c); g.clearRect(0, 0, c.width, c.height); PICS[c.dataset.pic](); };
const drawPics = ms => { requestAnimationFrame(drawPics); if (calm.matches || ms - ptick < 48) return; ptick = ms; seenPics.forEach(c => drawPic(c, ms / 1000)); };
const picWatch = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seenPics.add(e.target); drawPic(e.target, performance.now() / 1000); } else seenPics.delete(e.target); }), { rootMargin: '80px' });
pics.forEach(c => picWatch.observe(c)); requestAnimationFrame(drawPics);
// A link to a closed answer opens it.
const openCase = () => { if (location.hash === '#case') { $('#case').open = true; $('#case').scrollIntoView(); } }; addEventListener('hashchange', openCase); $$('a[href="#case"]').forEach(a => a.addEventListener('click', () => { $('#case').open = true; })); openCase();

await breathe();
/* ---------- buttons: what holds Sam, which border, which road ---------- */
const picks = { hold: v => { hold = v; }, gate: v => { gate = v; }, cross: v => { cross = v; } };
Object.entries(picks).forEach(([k, set]) => $$(`button[data-${k}]`).forEach(b => b.addEventListener('click', () => { const v = b.dataset[k]; set(v); $$(`button[data-${k}]`).forEach(o => o.setAttribute('aria-pressed', o === b)); $$(`p[data-${k}]`).forEach(p => p.hidden = p.dataset[k] !== v); refit(); })));

await breathe();
/* ---------- a mail rocket flies along the top to show how far you are ---------- */
await breathe(); const roll = $('#roll'); roll.width = 36; roll.height = 19; g = pen(roll); { const c = calm.matches; T = 0; mail(16, 9, 1); } await breathe();
// Stop at each visible section link; hide the letter when that link is inside a closed phone menu.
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
let fit = 0; const refitSoon = () => { fit ||= requestAnimationFrame(() => { fit = 0; refit(); }); }; addEventListener('load', refitSoon); document.fonts?.ready.then(refitSoon);
new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(stage);
await breathe(); refit(); requestAnimationFrame(frame);
const idle = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 60)), rest = d => { const end = performance.now() + Math.min(5, d.timeRemaining()); while (unpainted.length && performance.now() < end) { const c = unpainted[0]; c.paint?.(end); if (!c.paint) unpainted.shift(); } if (unpainted.length) idle(rest); else busy = false; }; let busy = false; wake = () => { if (!busy) { busy = true; idle(rest); } }; wake();
})();
