/* One tall pixel world. Scrolling moves a camera through it; `u` is the step the reader is on
   (u = 3 means step 3 is in place, 3.5 is halfway to step 4). Every drawing is a function of u.
   World units are art pixels. y = 0 is the ground, negative is up. */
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
  const c = canvas(w, h), seen = {}; unpainted.push(c); c.at = fn; let y = 0, im; c.paint = until => { // stops between rows when its time is up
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
const CORN = ['#7a3d12', '#b8651b', '#e8962a', '#f6c64d', '#fde07a', '#fff6cf'];
const POP = ['#b9772f', '#e2b765', '#f4dfa8', '#fff6dc', '#ffffff'];
const WOOD = ['#3b2217', '#5b3520', '#7d4c2a', '#a06a3a', '#c48d52'];
const LEAF = ['#12402f', '#1c5c37', '#2f7f3f', '#57a644', '#93cc52', '#d2ec7c'];
const LEAVES = { debian: ['#4a1626', '#7a2132', '#ad3340', '#dc5650', '#f58a6e', '#ffc09a'], redhat: ['#4d2a10', '#80461a', '#b96a20', '#e8962a', '#f9c24e', '#ffe894'], suse: LEAF, arch: ['#0e2f52', '#16497a', '#2070a8', '#3a9cd0', '#76c8e8', '#bdeef6'], slackware: ['#4b5563', '#768292', '#a3aebb', '#cdd5dc', '#eef2f5', '#ffffff'], gentoo: ['#3b2a5c', '#584287', '#7d66b4', '#a593d6', '#cfc3ee', '#f1ecff'], nixos: ['#0c4146', '#13656a', '#1f8f8e', '#43b8b0', '#8adfd2', '#d0f7ef'] };
const METAL = ['#3a4656', '#66758a', '#98a8b8', '#ccd6de', '#f2f6f8'];
const BEIGE = ['#6d6454', '#948a76', '#b9af98', '#d8d0ba', '#efe9d8'];
const APPLE = ['#5c1022', '#981b2c', '#d23338', '#f0605a', '#ffb0a0'];

const kernelSprite = (w, h) => make(w, h, (x, y) => { // a dent-corn tooth: broad dented crown, straight taper, pale tip
  const t = (y + .5) / h, a = (x + .5 - w / 2) / (w / 2), crown = .04 + .035 * Math.exp(-((a / .3) ** 2)) + .2 * Math.abs(a) ** 5; if (t < crown) return null;
  const hw = t < .34 ? lerp(.95, 1, t / .34) : lerp(1, .36, ((t - .34) / .66) ** 1.5), nx = a / hw; if (Math.abs(nx) > 1) return null;
  if (t > .8 - .06 * Math.cos(nx * 1.5)) return shade(['#c9a468', '#eedcae', '#fff8e2'], .75 - nx * .4, x, y);
  const germ = Math.hypot(nx / .46, (t - .56) / .2); if (w > 14 && germ < 1) return shade(['#f6c64d', '#fde07a', '#fff0b4'], .72 - nx * .4 - (t - .56), x, y);
  return shade(CORN, .74 - nx * .3 - Math.max(0, Math.abs(nx) - .6) * .7 - (t - .3) * .34 + (t < crown + .07 ? .2 : 0), x, y, .6);
});
const balls = (w, h, list, pal, rough = 0) => make(w, h, (x, y) => { let out = null;
  for (const [bx, by, r] of list) { const dx = (x + .5 - bx) / r, dy = (y + .5 - by) / r;
    if (dx * dx + dy * dy < 1 - rough * hash(x + bx * 7, y + by * 3)) out = shade(pal, lit(dx * .9, dy * .9) + .05, x, y, .7); } return out; });
const popSprite = (s, r) => { const l = []; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.28 + s, q = r * (.5 + hash(s, i) * .16); l.push([r + 1 + Math.cos(a) * q, r + 1 + Math.sin(a) * q, r * (.42 + hash(i, s) * .16)]); }
  l.push([r + 1, r + 1, r * .5]); return balls(2 * r + 3, 2 * r + 3, l, POP); };
const KERNEL = kernelSprite(30, 36), SEED = kernelSprite(9, 11);
const DUD = make(9, 11, (x, y) => { const c = SEED.at(x, y); return c && mix(c, '#5a2a16', .5); });
const POPS = [0, 1, 2, 3, 4, 5].map(i => popSprite(i * 1.7 + 1, 7));
const SHAKER = (() => { const w = 28, h = 42, s = make(w, h, (x, y) => { const t = y / h;
  const hw = t < .3 ? lerp(8, 12, Math.sqrt(t / .3)) : t < .36 ? 12 : lerp(11, 13, (t - .36) / .64), nx = (x + .5 - w / 2) / hw; if (Math.abs(nx) > 1) return null;
  const v = lit(nx * .9, -.1); if (t < .36) { if (y > 2 && y < 9 && (y & 1) && ((x + (y >> 1) * 2) % 4 === 0) && Math.abs(nx) < .7) return '#2a3340'; return shade(METAL, v + (y === 14 ? -.25 : 0), x, y); }
  if (t > .5 && t < .82) return shade(['#5c1524', '#96202f', '#cf3a3f', '#ee6a5e'], v, x, y);
  if (t > .95) return shade(METAL, v - .2, x, y);
  return shade(['#93b4c2', '#c3dce4', '#e8f5f8', '#ffffff'], v, x, y); });
  g = pen(ready(s)); text('GNU', 9, 25, '#ffffff'); return s; })();
const appleSprite = r => { const s = balls(2 * r + 2, 2 * r + 5, [[r + 1, r + 4, r]], APPLE); g = pen(ready(s)); R(r, 1, 1, 4, WOOD[1]); R(r + 1, 1, 3, 2, LEAF[4]); return s; };
const FRUIT = appleSprite(6);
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
const island = (w, d, seed) => make(w, d, (x, y) => { const nx = (x + .5 - w / 2) / (w / 2), hw = 1 - (y / d) ** 1.35 - .16 * noise(y / 5 + seed, seed) + .1 * noise(x / 4, seed) * (y > 5); if (Math.abs(nx) > hw) return null;
  const turf = 4 + noise(x / 3, seed) * 5; if (y < turf) return shade(LEAF.slice(0, 5), .75 - y / turf * .45 - Math.abs(nx) * .15, x, y);
  const facet = noise(x / 7 + y / 19, y / 13 + seed); return shade(['#141b33', '#1f2c4a', '#304565', '#4c6785', '#7594a8'], .66 - nx * .3 - y / d * .45 + (facet - .5) * .5, x, y, .6); });
const ISLE = { hero: island(216, 84, 3), a: island(156, 66, 9), b: island(156, 66, 21) };
const cloud = (w, h, seed) => { const l = []; for (let i = 0; i < 13; i++) { const k = i / 12; l.push([w * (.13 + k * .74), h * .72 - Math.sin(k * 3.14) * h * .28 * hash(i, seed), h * (.18 + .2 * hash(seed, i) * Math.sin(k * 3.14) + .06)]); } return s => make(w, h, (x, y) => { if (y > h * .84) return null; let o = null; for (const [bx, by, r] of l) { const dx = (x - bx) / (r * 1.5), dy = (y - by) / r; if (dx * dx + dy * dy < 1) o = shade(s, lit(dx * .8, dy) + .08, x, y); } return o; }); };
const CL = [[120, 46, 1], [84, 34, 2], [156, 52, 5]].map(([w, h, s]) => { const f = cloud(w, h, s); return { night: f(['#152847', '#1d3a5c', '#2a5074', '#3f6c8e']), day: f(['#8fc3da', '#bfe3ee', '#e6f6f8', '#ffffff']) }; });
const MOON = make(66, 66, (x, y) => { const dx = (x - 32.5) / 32, dy = (y - 32.5) / 32; if (dx * dx + dy * dy > 1) return null; let v = lit(dx * .8, dy * .8) * .7 + .35;
  for (const [cx, cy, r] of [[22, 20, 8], [42, 34, 10], [24, 45, 6], [47, 16, 4], [14, 33, 3]]) if (Math.hypot(x - cx, y - cy) < r) v -= .2; return shade(['#6f8fa4', '#9dbac8', '#c9dde0', '#eef5ec', '#ffffff'], v, x, y); });

await breathe();
/* ---------- props ---------- */
function monitor(x, y, w, h, pal, face) { // x,y = top left of the glass
  R(x - 5, y - 5, w + 10, h + 11, pal[0]); R(x - 4, y - 4, w + 8, h + 8, pal[2]); R(x - 4, y - 4, w + 8, 1, pal[4]); R(x - 4, y - 4, 1, h + 8, pal[3]); R(x - 1, y - 1, w + 2, h + 2, pal[0]);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); face(x, y, w, h); g.restore();
  R(x + w / 2 - 9, y + h + 6, 18, 5, pal[1]); R(x + w / 2 - 18, y + h + 11, 36, 3, pal[2]); R(x + w / 2 - 18, y + h + 11, 36, 1, pal[3]);
}
const WALL = make(112, 66, (x, y) => { const d = Math.hypot((x - 56) / 60, (y - 46) / 44), a = Math.atan2(y - 60, x - 56); const v = clamp(1.05 - d * .75) + Math.sin(a * 9 + d * 5) * .1; return shade(['#0b4c9c', '#1668c4', '#2f8fe4', '#6fc0f6', '#c4ecff'], v, x, y); });
function windowsFace(x, y, w, h) { put(WALL, x, y); for (let i = 0; i < 4; i++) { R(x + 5, y + 5 + i * 12, 7, 6, ['#ffd76a', '#e9f6ff', '#7fd8a0', '#ffd76a'][i]); R(x + 4, y + 12 + i * 12, 9, 1, '#d8efff'); }
  R(x + 44, y + 12, 52, 34, '#0a3f80'); R(x + 43, y + 11, 52, 34, '#f4f9fc'); R(x + 43, y + 11, 52, 6, '#cfe3f0'); R(x + 90, y + 13, 3, 2, '#e25b55'); const pc = calm.matches ? 99 : Math.min(99, Math.floor((T % 9) * 24)); text('UPDATING', x + 48, y + 21, '#33506a'); R(x + 48, y + 30, 42, 5, '#cfe3f0'); R(x + 48, y + 30, 42 * pc / 100, 5, '#1668c4'); text(pc + '%', x + 48, y + 38, '#33506a');
  R(x, y + h - 7, w, 7, '#dcebf5'); [0, 4].forEach(a => [0, 3].forEach(b => R(x + 41 + a * .75, y + h - 6 + b, 2, 2, '#1668c4'))); ['#f0a63a', '#3aa0d8', '#59b36a', '#e25b55'].forEach((c, i) => R(x + 49 + i * 6, y + h - 5, 4, 4, c)); const mx = Math.round(x + 66 + Math.sin(T * .9) * 22), my = Math.round(y + 40 + Math.sin(T * 1.7) * 9); ['1', '11', '121', '1221', '12221', '122221', '1222221', '12222221', '122221111', '1221221', '121 1221', '11  1221', '1    11'].forEach((r, j) => [...r].forEach((c, i) => c !== ' ' && R(mx + i, my + j, 1, 1, c === '1' ? '#0d1220' : '#ffffff'))); }
function hero(t) { const y = -1850 + (calm.matches ? 0 : Math.round(Math.sin(t * .7) * 1.5)); put(ISLE.hero, -108, y); 
  R(-74, y - 22, 5, 25, WOOD[1]); R(68, y - 22, 5, 25, WOOD[1]); R(-84, y - 27, 168, 6, WOOD[2]); R(-84, y - 27, 168, 2, WOOD[4]); R(-84, y - 22, 168, 1, WOOD[0]);
  monitor(-62, y - 110, 112, 66, METAL.map(c => mix(c, '#22304a', .45)), windowsFace);
  R(-44, y - 31, 66, 4, METAL[2]); R(-44, y - 31, 66, 1, METAL[4]); for (let i = 0; i < 15; i++) R(-41 + i * 4, y - 30, 3, 1, METAL[1]); disc(32, y - 29, 4, 2, METAL[3]);
  R(-79, y - 38, 10, 11, '#cf3a3f'); R(-79, y - 38, 3, 11, '#ee6a5e'); R(-69, y - 35, 3, 1, '#cf3a3f'); R(-67, y - 35, 1, 5, '#cf3a3f'); R(-69, y - 31, 3, 1, '#cf3a3f');
  if (!calm.matches) for (let i = 0; i < 3; i++) { const p = (t * .35 + i / 3) % 1; if (p < .8) R(-75 + Math.round(Math.sin(p * 7 + i) * 2), y - 41 - p * 16, 2, 2, '#7794a8'); }
  glow(-6, y - 78, 110, '#1f5f9c', .8); tux(70, y - 27, t, true); put(SEED, 82, y - 60 - (calm.matches ? 0 : Math.round(Math.abs(Math.sin(t * 2)) * 4)));
}
/* three slabs: apps, operating system, hardware */
const slab = (w, th, top, side) => { const hw = w / 2, hh = w / 4; return make(w, w / 2 + th, (x, y) => { const f = (yy) => { const a = (x + .5 - hw) / hw, b = (yy + .5 - hh) / hh; return Math.abs(a) + Math.abs(b) <= 1 ? [(a + b + 1) / 2, (b - a + 1) / 2] : null; };
  const p = f(y); if (p) return top(p[0], p[1], x, y); for (let k = 1; k <= th; k++) if (f(y - k)) return k === 1 ? side[2] : x < hw ? side[1] : side[0]; return null; }); };
const inb = (u, v, a, b, c, d) => u > a && u < c && v > b && v < d;
const SLAB = {
  apps: slab(152, 7, (u, v, x, y) => { const i = Math.floor(u * 4), j = Math.floor(v * 4), a = u * 4 - i, b = v * 4 - j; if (a > .2 && a < .84 && b > .2 && b < .84) { const c = ['#f0605a', '#f6c64d', '#57a644', '#3a9cd0', '#ffffff', '#e8962a'][Math.floor(hash(i + 3, j + 5) * 6)]; return a < .3 || b < .3 ? mix(c, '#ffffff', .4) : c; } return u < .02 || v < .02 ? '#ffffff' : '#c9dbe4'; }, ['#6f8a9a', '#93afbd', '#e8f3f6']),
  win: slab(152, 12, (u, v, x, y) => inb(u, v, .16, .16, .48, .48) || inb(u, v, .52, .16, .84, .48) || inb(u, v, .16, .52, .48, .84) || inb(u, v, .52, .52, .84, .84) ? '#04060b' : shade(['#1668c4', '#2f8fe4'], .7 - u * .5, x, y), ['#0a3c7c', '#0f55a4', '#6fc0f6']),
  lin: slab(152, 12, (u, v, x, y) => { const e = Math.hypot(u - .5, v - .5); if (e < .3) return null; return e < .34 ? '#fff6cf' : shade(['#e8962a', '#f6c64d', '#fde07a'], .85 - u * .6 + noise(x / 3, y / 3) * .1, x, y); }, ['#a4591a', '#cf7f22', '#fff0a8']),
  hw: slab(152, 7, (u, v, x, y) => { if (inb(u, v, .34, .34, .66, .66)) return inb(u, v, .4, .4, .6, .6) ? '#98a8b8' : '#1b2433'; if (inb(u, v, .1, .74, .6, .8) || inb(u, v, .1, .86, .6, .92)) return '#1b2433'; if (inb(u, v, .78, .12, .92, .5)) return '#ccd6de';
    const a = (u * 22) % 1 < .24 && v > .36 && v < .64, b = (v * 22) % 1 < .24 && u > .36 && u < .74; return a || b ? '#f6c64d' : shade(['#17503c', '#1f6b49'], .6 - v * .3, x, y); }, ['#0c2b22', '#123e30', '#57a684']) };
// Windows is opaque, so it throws a shadow on the hardware. Linux has a real hole in it: you look straight through at the chip.
SLAB.shadow = slab(152, 0, (u, v, x, y) => u > .02 && v > .02 && bay(x, y) < Math.min(u, v, 1 - u, 1 - v) * 14 ? '#02040a' : null, []);
SLAB.beam = slab(152, 0, (u, v, x, y) => { const e = Math.hypot(u - .5, v - .5); return e < .34 && bay(x, y) < (.34 - e) * 9 ? '#fff0a8' : null; }, []);
function slabs(u, t) { const y = -1480, k = ease(ramp01(u, .45, .85)), s = ramp01(u, 1.0, 1.26), land = ease(ramp01(u, 1.24, 1.36)), up = lerp(12, 54, k), gap = lerp(up, 15, land), bob = calm.matches ? 0 : Math.round(Math.sin(t * 1.3)); glow(0, y, 120, '#1b4a68', .8);
  const cover = (sp, a) => { if (a > 0) { g.save(); g.globalAlpha = a; put(sp, -76, y - 38 + gap); g.restore(); } };
  put(SLAB.hw, -76, y - 38 + gap); cover(SLAB.shadow, .72 * k * (1 - ramp01(s, .1, .7))); cover(SLAB.beam, .3 * land);
  if (s < 1) put(SLAB.win, -76 - ease(s) * 330, y - 38 + bob + s * s * 60); if (s > 0) put(SLAB.lin, -76 + (1 - ease(s)) * 330, y - 38 + bob);
  if (s > 0) tux(50 + (1 - ease(s)) * 330, y + 6 + bob, t, true);
  const bounce = Math.round(Math.sin(ramp01(u, 1.33, 1.45) * 3.14) * 6); put(SLAB.apps, -76, y - 38 - up - land * 8 + bob * 2 - bounce);
}
/* ---------- the two rooms ---------- */
function person(x, y, o, t) { // seated, facing right (dir 1) or left (-1); x,y = seat
  g.save(); g.translate(x, y); g.scale(o.dir, 1); const type = calm.matches ? 0 : Math.floor(t * 6) % 2;
  R(-9, -22, 3, 24, '#2b3346'); R(-9, 0, 17, 3, '#2b3346'); R(-2, 3, 3, 10, '#1b2233'); R(-8, 13, 15, 2, '#1b2233');
  R(-5, -5, 16, 6, o.pants[1]); R(7, -5, 5, 18, o.pants[0]); R(7, 12, 9, 3, '#e8e2d0');
  R(-6, -22, 11, 18, o.shirt[1]); R(-6, -22, 3, 18, o.shirt[0]); R(3, -21, 2, 15, o.shirt[2]);
  R(-1, -18, 5, 9, o.shirt[2]); R(3, -12, 9, 4, o.shirt[2]); R(11, -12 - type, 4, 3, o.skin[1]);
  R(-3, -26, 6, 5, o.skin[0]); R(-5, -37, 12, 12, o.skin[1]); R(7, -32, 2, 3, o.skin[1]); R(4, -33, 2, 2, '#1b2233');
  if (o.beard) { R(-7, -40, 12, 6, o.hair[1]); R(-8, -38, 6, 19, o.hair[0]); R(-4, -40, 9, 2, o.hair[2]); R(0, -29, 8, 5, o.hair[0]); R(1, -25, 7, 6, o.hair[1]); R(5, -28, 3, 1, o.skin[0]); }
  else { R(-6, -40, 12, 5, o.hair[1]); R(-7, -38, 5, 8, o.hair[0]); R(-4, -40, 10, 2, o.hair[2]); R(2, -34, 5, 1, '#33415a'); R(2, -31, 5, 1, '#33415a'); R(6, -34, 1, 4, '#33415a'); R(-2, -33, 4, 1, '#33415a'); }
  g.restore(); }
const roomWall = (pal, kind) => make(140, 88, (x, y) => { if (x < 3 || x > 136 || y < 3) return pal[0]; if (y > 80) return (x + (y > 84 ? 9 : 0)) % 22 === 0 || y === 84 ? WOOD[0] : shade(WOOD.slice(1, 4), .5 + noise(x / 8, y) * .3, x, y); if (y > 76) return pal[1];
  const v = 1 - Math.hypot((x - 70) / 100, (y - 34) / 70); return shade(pal.slice(1), v * .95 + (kind ? 0 : x % 12 < 2 ? -.12 : 0), x, y); });
const ROOM = { a: roomWall(['#33211c', '#5a3527', '#7d4d33', '#a06a42', '#c08a56'], 0), b: roomWall(['#16283c', '#20425c', '#2e6078', '#458196', '#69a3b0'], 1) };
function rooms(u, t) { const y = -1090;
  // 1983
  put(ISLE.a, -162, y + 80); put(ROOM.a, -154, y); g.save(); g.translate(-154, y);
  R(8, 26, 28, 54, '#3a4656'); R(8, 26, 28, 2, '#98a8b8'); R(34, 26, 2, 54, '#222b38'); [36, 55].forEach((yy, i) => { disc(21, yy + 4, 8, 8, '#ccd6de'); disc(21, yy + 4, 6, 6, '#66758a'); disc(21, yy + 4, 2, 2, '#f2f6f8'); const a = calm.matches ? 0 : t * 2 + i; R(21 + Math.cos(a) * 5 - 1, yy + 4 + Math.sin(a) * 5 - 1, 2, 2, '#f2f6f8'); }); for (let i = 0; i < 6; i++) R(12 + i * 4, 70, 2, 2, (Math.floor(t * 3) + i) % 4 ? '#8c2b2b' : '#ff8a6a');
  R(41, 6, 41, 17, '#eae4d2'); R(41, 6, 41, 1, '#fff'); text('GNU IS', 45, 9, '#7a3d2a'); text('NOT UNIX', 45, 16, '#7a3d2a');
  R(82, 56, 52, 4, WOOD[3]); R(82, 56, 52, 1, WOOD[4]); R(85, 60, 3, 21, WOOD[1]); R(128, 60, 3, 21, WOOD[1]);
  R(88, 34, 22, 22, BEIGE[1]); R(88, 34, 22, 2, BEIGE[3]); R(91, 37, 16, 14, '#0c2a1c'); for (let i = 0; i < 4; i++) if (i < 3 || Math.floor(t * 2) % 2) R(92, 39 + i * 3, 4 + hash(i, 4) * 9, 1, '#7dff9a'); R(82, 53, 10, 3, BEIGE[3]);
  person(64, 66, { dir: 1, beard: 1, skin: ['#c98d68', '#eab690'], hair: ['#2a1a16', '#452a20', '#6a4430'], shirt: ['#7a2230', '#a83440', '#cf5a58'], pants: ['#27364e', '#354a68'] }, t); g.restore();
  glow(-56, y + 44, 40, '#2c7a4a', .7); glow(-84, y + 20, 80, '#8a5524', .35);
  // tools fly into the shaker, one after another
  const tools = ['EDITOR', 'SHELL', 'COMPILER', 'COPY', 'SEARCH']; tools.forEach((w, i) => { const p = ramp01(u, 1.3 + i * .09, 1.6 + i * .09); if (p > 0 && p < 1) { const ty = y + lerp(-46 - i * 3, 14, ease(p)), tx = -32 + lerp((i % 2 ? 1 : -1) * 16, 0, p) - w.length * 2; R(tx - 2, ty - 2, w.length * 4 + 3, 9, '#ffffff'); text(w, tx, ty, '#96202f'); } });
  // 1991
  put(ISLE.b, 6, y + 80); put(ROOM.b, 14, y); g.save(); g.translate(14, y);
  R(90, 11, 38, 33, '#e8f3f6'); R(92, 13, 34, 29, '#12264a'); for (let i = 0; i < 16; i++) { const yy = (i * 13 + (calm.matches ? 0 : t * (5 + i % 3))) % 28; R(93 + (i * 11 + Math.sin(yy / 5) * 2 + 32) % 31, 14 + yy, i % 3 ? 1 : 2, i % 3 ? 1 : 2, '#e8f6ff'); } R(108, 13, 2, 29, '#e8f3f6'); R(92, 26, 34, 2, '#e8f3f6'); R(92, 39, 34, 3, '#ffffff'); R(87, 44, 44, 3, '#ffffff');
  R(98, 62, 38, 12, '#ccd6de'); R(98, 60, 38, 4, '#f2f6f8'); R(98, 66, 38, 10, '#2f6fa0'); R(98, 66, 38, 2, '#5aa0cc'); R(98, 76, 3, 5, WOOD[1]); R(133, 76, 3, 5, WOOD[1]);
  R(6, 56, 50, 4, WOOD[3]); R(6, 56, 50, 1, WOOD[4]); R(9, 60, 3, 21, WOOD[1]); R(51, 60, 3, 21, WOOD[1]);
  R(28, 48, 28, 8, BEIGE[2]); R(28, 48, 28, 1, BEIGE[4]); R(47, 51, 6, 1, BEIGE[0]); R(30, 25, 24, 22, BEIGE[2]); R(30, 25, 24, 2, BEIGE[4]); R(33, 29, 18, 14, '#0b1626'); for (let i = 0; i < 4; i++) if (i < 3 || Math.floor(t * 2) % 2) R(34, 31 + i * 3, 3 + hash(i, 8) * 12, 1, '#e8f3f6');
  [8, 13, 17, 23].forEach((x, i) => R(x, 40 + i % 2 * 3, 4, 16 - i % 2 * 3, ['#cf3a3f', '#f6c64d', '#57a644', '#e8f3f6'][i])); R(8, 12, 18, 18, '#f6c64d'); R(9, 13, 16, 16, '#e8f3f6'); disc(17, 22, 4, 5, '#161e30'); disc(17, 23, 2, 3, '#fff'); R(16, 19, 3, 1, '#e8962a');
  person(74, 66, { dir: -1, skin: ['#d8a07c', '#f6caa6'], hair: ['#8a5a28', '#b9843c', '#e0b566'], shirt: ['#1f5a4a', '#2d7d62', '#52a884'], pants: ['#20304a', '#2c4060'] }, t); g.restore();
  glow(56, y + 36, 40, '#47708c', .8); glow(120, y + 28, 60, '#28506e', .6);
}
/* kernel + seasoning: from the rooms, through the sky, into the case */
function travellers(u, t) { if (u < 1.5 || u > 4.75) return; const f = ramp01(u, 3.05, 4), into = ramp01(u, 4.05, 4.62), bob = calm.matches ? 0 : Math.round(Math.sin(t * 2) * 2);
  const sx = lerp(-32, -4, f), sy = lerp(-1055, -706, ease(f)) + into * into * 560, kx = lerp(56, 14, f), ky = lerp(-1086, -640, ease(f)) + into * into * 560;
  const showK = ramp01(u, 2.4, 2.8); if (f > 0 && f < 1 && !calm.matches || into > 0 && into < 1) for (let i = 0; i < 5; i++) { R(kx - 10 + i * 5, ky - 34 - hash(i) * 26, 1, 12 + hash(i, 2) * 10, '#8fb8cc'); }
  if (showK > 0) { glow(kx, ky, 34, '#7a4a14', showK * .7); if (into < 1) { g.save(); g.beginPath(); g.rect(-400, -1300, 800, 1300 - 58); g.clip(); put(KERNEL, kx * (1 - into) - 14, ky - 17 + (into ? 0 : bob)); const dust = ramp01(u, 3.8, 4.02); for (let i = 0; i < 26 * dust; i++) { const a = (hash(i, 71) - .5) * 20, d = hash(i, 72) ** 2 * 15; R(kx * (1 - into) + a, ky + (into ? 0 : bob) - 14 + d + a * a * .03, hash(i, 73) > .7 ? 2 : 1, 1, i % 4 ? '#ffffff' : '#ffd9cf'); } g.restore(); } }
  g.save(); g.translate(Math.round(sx), Math.round(sy + (into ? 0 : bob))); g.rotate(ease(ramp01(u, 3.5, 4)) * 2.2 * (1)); g.globalAlpha = 1 - ramp01(u, 4.6, 4.72); g.drawImage(SHAKER, -14, -21); g.restore();
  if (u > 3.74 && into < .5) for (let i = 0; i < 34; i++) { const p = (hash(i) + (calm.matches ? 0 : t * .9)) % 1, off = hash(i, 3) - .5, q = Math.min(1, p / .82), over = Math.max(0, p - .82) / .18, x1 = kx * (1 - into) + off * 22, top = ky - 17 + off * off * 14; R(lerp(sx + 17 + off * 11, x1, q) + Math.sign(off) * over * 7, lerp(sy + 15, top, q * q) - Math.sin(over * 3.14) * 4 + over * 3, hash(i, 5) > .6 ? 2 : 1, over ? 1 : 1 + (i & 1), i % 4 ? '#ffffff' : '#ffc6b8'); }
}
function sparks(u) { const p = ramp01(u, 4.58, 4.95); if (p <= 0 || p >= 1) return; for (let i = 0; i < 26; i++) { const a = -3.0 + hash(i, 31) * 2.9, v = 40 + hash(i, 32) * 60, x = Math.cos(a) * v * p, y = -66 + Math.sin(a) * v * p + 70 * p * p, z = p < .6 ? 2 : 1; R(x, y, z, z, i % 3 ? '#fde07a' : '#ffffff'); } }
await breathe();
/* ---------- ground, PC, tree ---------- */
const landY = x => Math.round(6 - 9 * Math.exp(-((x / 120) ** 2)) + Math.sin(x / 37) * 2 + Math.sin(x / 90 + 2) * 4 * Math.min(1, Math.abs(x) / 160));
const wrap = (x, y, p) => { const xi = Math.floor(x), yi = Math.floor(y), a = ease(x - xi), b = ease(y - yi), h = (i, j) => hash(i % p, (j % p) + p * 31); return lerp(lerp(h(xi, yi), h(xi + 1, yi), a), lerp(h(xi, yi + 1), h(xi + 1, yi + 1), a), b); };
const SOIL = make(256, 256, (x, y) => { const v = wrap(x / 16, y / 16, 16) * .3 + wrap(x / 32, y / 32, 8) * .3 + .14, c = hash(x >> 1, y >> 1); return shade(['#2f1d1b', '#3b2420', '#482d25', '#57382b'], v + (c > .985 ? .4 : c < .02 ? -.3 : 0), x, y, .3); });
const STONES = Array.from({ length: 46 }, (_, i) => { const r = 3 + Math.floor(hash(i, 77) * 6); return [Math.round((hash(i, 1) - .5) * 640), 40 + Math.round(hash(i, 2) * 660), balls(r * 3 + 2, r * 2 + 2, [[r + 1, r + 1, r], [r * 2, r + 2, r * .85]], ['#2b3040', '#434d60', '#657286', '#93a0ac'])]; });
const PC = make(60, 66, (x, y) => { if (y < 5) return x > 3 && x < 56 ? (y < 2 ? BEIGE[3] : '#15161c') : null; if (x < 1 || x > 58) return BEIGE[0]; let v = .74 - x / 60 * .34 - y / 66 * .12; if (y === 5) return BEIGE[4]; if (y > 63) return BEIGE[0];
  if (x > 8 && x < 51) { if (y > 11 && y < 20) return y === 12 ? BEIGE[0] : y === 15 && x > 12 && x < 44 ? BEIGE[0] : x === 47 && y > 15 && y < 18 ? BEIGE[0] : BEIGE[3]; if (y > 22 && y < 29) return y === 23 ? BEIGE[0] : y === 26 && x > 14 && x < 38 ? '#2a2620' : BEIGE[3]; if (y > 46 && y < 60 && y % 3 === 0) return BEIGE[0]; }
  return shade(BEIGE, v, x, y, .5); });
const HGT = 380, YEARS = [[1994, .176], [2003, 5.9], [2011, 15], [2020, 27.8], [2025, 40]];
const trunkX = y => Math.sin(y / 70) * 5 * ramp01(-y, 60, 160);
// Who grew out of whom. A number in `from` is the height on the trunk; a name is the parent distro.
// Families must never touch another family's leaves: overlap reads as descent.
const NODES = [
  { id: 'debian', fam: 'debian', x: -60, y: -232, r: 21, from: [-160] }, { id: 'ubuntu', fam: 'debian', x: -100, y: -280, r: 20, from: 'debian' }, { id: 'mint', fam: 'debian', x: -88, y: -340, r: 22, from: 'ubuntu' },
  { id: 'redhat', fam: 'redhat', x: 58, y: -218, r: 20, from: [-148] }, { id: 'fedora', fam: 'redhat', x: 104, y: -254, r: 20, from: 'redhat' },
  { id: 'suse', fam: 'suse', x: -38, y: -306, r: 17, from: [-236] },
  { id: 'arch', fam: 'arch', x: 50, y: -298, r: 19, from: [-226] }, { id: 'steamos', fam: 'arch', x: 100, y: -328, r: 18, from: 'arch' },
  { id: 'slackware', fam: 'slackware', x: -40, y: -374, r: 13, from: [-318] }, { id: 'gentoo', fam: 'gentoo', x: 4, y: -400, r: 13, from: [-333] }, { id: 'nixos', fam: 'nixos', x: 48, y: -378, r: 13, from: [-325] }];
// well-known names that are not drawn by default: each buds from its real parent when asked for
const BUDS = { cachyos: ['arch', 66, -341, 'CachyOS'], bazzite: ['fedora', 112, -212, 'Bazzite'], popos: ['ubuntu', -112, -238, 'Pop!_OS'], zorin: ['ubuntu', -112, -238, 'Zorin OS'], manjaro: ['arch', 92, -286, 'Manjaro'], kali: ['debian', -92, -204, 'Kali'] };
let bud = null, budAt = -9;
const nodeOf = id => NODES.find(n => n.id === id);
const LOBE = {}; for (const f of ['plain', ...Object.keys(LEAVES)]) LOBE[f] = [2, 4, 6, 8, 10, 12].map(r => balls(2 * r + 2, 2 * r + 2, [[r + 1, r + 1, r]], f === 'plain' ? LEAF : LEAVES[f], .42));
NODES.forEach((n, k) => { n.d = Array.isArray(n.from) ? 5 - n.from[0] : nodeOf(n.from).d + 35; // trunk height at which this limb starts
  n.lobes = Array.from({ length: n.r < 15 ? 9 : n.r < 18 ? 13 : 16 }, (_, i) => { const a = hash(i, k) * 6.283, q = Math.sqrt(hash(k + 9, i)) * n.r; return { x: n.x + Math.cos(a) * q * 1.15, y: n.y + Math.sin(a) * q * .8, r: 3 + Math.floor(hash(i + 5, k) * 3), at: hash(i, k + 40), sway: hash(k, i + 3) * 6 }; }).sort((a, b) => b.y - a.y); });
const wood = canvas(260, 440); let woodKey = -1;
function limb(x0, y0, x1, y1, w0, w1, t, bend = .5, pal = WOOD) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)), cx = lerp(x0, x1, 1 - bend * .6), cy = lerp(y0, y1, bend * .5);
  for (const [k, c, ox, oy] of [[1, pal[0], 1, 1], [.86, pal[2], 0, 0], [.4, pal[3], -.25, -.25], [.14, pal[4], -.35, -.35]]) for (let i = 0; i <= n * t; i++) { const q = i / n, w = lerp(w0, w1, q) / 2 * Math.min(1, t * 1.4 - q * .4 + .2), a = 1 - q; const x = a * a * x0 + 2 * a * q * cx + q * q * x1, y = a * a * y0 + 2 * a * q * cy + q * q * y1; if (w * k >= .5) disc(x + ox * w, y + oy * w, Math.max(1, w * k), Math.max(.5, w * k), c); } }
function drawWood(grow) { const key = Math.round(grow * 240); if (key === woodKey) return; woodKey = key; const old = g; g = pen(wood); g.clearRect(0, 0, 260, 440); g.save(); g.translate(130, 430); const h = HGT * grow;
  NODES.forEach(n => { const [px, py] = Array.isArray(n.from) ? [trunkX(n.from[0]), n.from[0]] : [nodeOf(n.from).x, nodeOf(n.from).y]; const t = ramp01(h, n.d, n.d + 38); if (t > 0) limb(px, py, n.x, n.y, n.r < 15 ? 5 : Array.isArray(n.from) ? 9 : 6, n.r < 15 ? 2 : 3, t, n.r < 15 ? .25 : .5); });
  for (let y = 0; y < h; y++) { const q = y / HGT, w = Math.max(1, lerp(25, 4, Math.sqrt(q)) * clamp((h - y) / 60 + .1) * lerp(.45, 1, grow) + (y > 52 && y < 62 ? 5 * grow : 0)), x = trunkX(-y); for (let i = 0; i < w; i++) { const nx = (i + .5) / w * 2 - 1; g.fillStyle = shade(WOOD, .72 - (nx + 1) * .33 + (noise((x + i) / 2.2, y / 13) - .5) * .5, Math.round(x + i), y, .5); g.fillRect(Math.round(x - w / 2) + i, -y, 1, 1); } }
  g.restore(); g = old; }
function tree(u, t) { const grow = ease(ramp01(u, 5.12, 5.95)); if (grow <= 0) return; drawWood(grow); put(wood, -130, -430); const h = HGT * grow, colour = ramp01(u, 6.15, 6.8), focus = ramp01(u, 7.3, 7.8) * (1 - ramp01(u, 8.1, 8.4));
  NODES.forEach(n => { const p = ramp01(h, n.d + 34, n.d + 40); if (p <= 0) return; n.lobes.forEach(l => { const s = ramp01(p, l.at * .6, l.at * .6 + .4); if (s <= 0) return; const i = Math.round(l.r * s), sp = LOBE[colour > l.at * .9 + .05 ? n.fam : 'plain'][i]; const sw = calm.matches ? 0 : Math.round(Math.sin(t * 1.1 + l.sway + l.x / 40) * .8); g.globalAlpha = 1; put(sp, l.x - sp.width / 2 + sw, l.y - sp.height / 2); }); });
  if (h > 62 && h < 300) { const x = trunkX(-h), q = Math.min(3, Math.floor(h / 50)); [[-7, 6], [6, 3], [-1, -4]].forEach(([a, b], i) => { const sp = LOBE.plain[Math.max(0, q - (i & 1))]; put(sp, x + a - sp.width / 2, -h + b - sp.height / 2 + (calm.matches ? 0 : Math.round(Math.sin(t * 5 + i)))); }); }
  if (h > 378) NODES.forEach((n, i) => { if (n.r < 15 || (n.id === 'mint' && u > 8.02)) return; const q = ramp01(u, 5.95, 6.2); if (q > 0) put(FRUIT, n.x + 8 - (i % 3) * 7, n.y + 6 + (i % 2) * 3); });
  if (bud && u > 6.6 && u < 7.5) { const [from, x, y] = BUDS[bud], n = nodeOf(from), k = calm.matches ? 1 : ease(ramp01(t - budAt, 0, .7)), pal = LEAVES[n.fam], a = Math.hypot(x - n.x, y - n.y), sx = n.x + (x - n.x) / a * n.r * .7, sy = n.y + (y - n.y) / a * n.r * .6; glow(x, y, 26, '#8a6a2a', k); limb(sx, sy, x, y, 5, 2, k, .3); for (let i = 0; i < 7; i++) { const s = ramp01(k, .4 + i * .06, .6 + i * .06); if (s <= 0) continue; const b = hash(i, 90) * 6.283, q = Math.sqrt(hash(i, 91)) * 9, sp = LOBE[n.fam][Math.round((1 + (i % 3)) * s)]; put(sp, x + Math.cos(b) * q - sp.width / 2, y + Math.sin(b) * q * .8 - sp.height / 2); } }
  if (focus > 0) { g.save(); g.globalAlpha = focus * .62; g.globalCompositeOperation = 'source-over'; const m = nodeOf('mint'); g.fillStyle = '#10324c'; g.beginPath(); g.rect(-600, -760, 1200, 760); for (let j = -40; j <= 40; j++) { const w = Math.round(Math.sqrt(1600 - j * j)); g.rect(m.x + w, m.y + j, -2 * w, 1); } g.fill('evenodd'); g.restore(); }
}
const HELP = [[-41, 1, '#cf3a3f', '#2a1a16', '#c98d68'], [43, -1, '#3a9cd0', '#8a5a28', '#f6caa6'], [60, -1, '#f6c64d', '#161e30', '#8a5a3c']];
function helpers(u, t) { const k = ramp01(u, 5.08, 5.2); if (k <= 0 || u > 6.6) return; HELP.forEach(([hx, d, shirt, hair, skin], i) => { const x = Math.round(hx - d * (1 - k) * 60), y = landY(x) + 8, b = calm.matches ? 0 : Math.floor(t * 3 + i) % 2;
    R(x - 3, y - 6, 2, 6, '#27364e'); R(x + 1, y - 6, 2, 6, '#27364e'); R(x - 4, y - 14, 8, 8, shirt); R(x - 4, y - 14, 2, 8, mix(shirt, '#000000', .25)); R(x - 3, y - 21 + b, 6, 6, skin); R(x - 4, y - 23 + b, 8, 3, hair); R(x - (d > 0 ? 4 : -3), y - 22 + b, 1, 4, hair);
    R(x + (d > 0 ? 3 : -8), y - 14, 5, 2, skin); R(x + (d > 0 ? 7 : -12), y - 17, 6, 6, '#98a8b8'); R(x + (d > 0 ? 7 : -12), y - 17, 6, 1, '#f2f6f8'); const sx = x + d * 13, sy = y - 18;
    for (let j = 0; j < 9; j++) { const p = (j / 9 + (calm.matches ? 0 : t * .9)) % 1, wx = lerp(sx, d * -5, p), wy = lerp(sy, -66, p) - Math.sin(p * 3.14) * 26; R(wx, wy, 2, 2, j % 2 ? '#8fd4f2' : '#e8f8ff'); } }); }
/* leaves on the wind, birds, butterflies */
const FALL = Array.from({ length: 30 }, (_, i) => ({ x: (hash(i, 71) - .5) * 230, o: hash(i, 72) * 420, v: 9 + hash(i, 73) * 9, w: hash(i, 74) * 6 }));
function wind(u, t) { if (calm.matches || u < 5.85 || u > 9.4) return; FALL.forEach((l, i) => { const y = -390 + (l.o + t * l.v) % 400, x = l.x + Math.sin(t * .9 + l.w) * 12 + (y + 390) * .12, fam = l.x < -30 ? 'debian' : l.x > 45 ? (y < -280 ? 'arch' : 'redhat') : 'suse', c = u > 6.6 ? LEAVES[fam][3 + i % 2] : LEAF[3 + i % 2], flat = Math.sin(t * 3 + l.w) > 0; R(x, y, flat ? 3 : 1, flat ? 1 : 3, c); if (flat) R(x + 1, y + 1, 1, 1, c); });
  if (u > 7.5 && u < 8.5) { const m = nodeOf('mint'); for (let i = 0; i < 3; i++) { const x = m.x + Math.sin(t * .8 + i * 2.1) * 34, y = m.y + Math.sin(t * 1.3 + i * 1.7) * 26, o = Math.floor(t * 8 + i) % 2, c = ['#fff6cf', '#76c8e8', '#ffffff'][i]; R(x - 1 - o * 2, y - 2, 2 + o, 3, c); R(x + 1, y - 2, 2 + o, 3, c); R(x, y - 2, 1, 4, '#161e30'); } } }
/* the four desktops, small enough for the PC on the hill */
const FACES = { cinnamon(x, y, w, h) { R(x, y, w, h, '#2a3032'); disc(x + 40, y + 16, 8, 8, '#dfe9e4'); disc(x + 40, y + 16, 6, 6, '#2a3032'); R(x, y + h - 6, w, 6, '#12171a'); R(x + 1, y + h - 5, 4, 4, '#93cc52'); R(x + 7, y + h - 4, 3, 3, '#f6c64d'); R(x + 12, y + h - 4, 3, 3, '#f0605a'); R(x + 1, y + 14, 22, 23, '#3f484c'); R(x + 1, y + 14, 5, 23, '#1d2426'); for (let i = 0; i < 5; i++) R(x + 8, y + 16 + i * 4, 12, 2, i ? '#8fa0a4' : '#93cc52'); },
  kde(x, y, w, h) { for (let j = 0; j < h; j++) R(x, y + j, w, 1, ['#0f3f7a', '#1668a8', '#2f8fd0', '#6cc0e8'][Math.floor(j / h * 4)]); R(x + 14, y + 7, 34, 22, '#eff4f7'); R(x + 14, y + 7, 34, 4, '#3a4656'); R(x + 44, y + 8, 2, 2, '#f0605a'); R(x + 14, y + 11, 9, 18, '#ccd6de'); [0, 1, 2].forEach(i => R(x + 26 + i * 7, y + 15, 5, 5, '#3a9cd0')); R(x + 4, y + h - 8, w - 8, 6, '#1b2433'); R(x + 6, y + h - 7, 4, 4, '#3a9cd0'); [0, 1, 2].forEach(i => R(x + 13 + i * 6, y + h - 7, 4, 4, ['#f6c64d', '#57a644', '#f0605a'][i])); },
  gnome(x, y, w, h) { R(x, y, w, h, '#241a24'); R(x, y, w, 3, '#0d0a0d'); R(x + 26, y + 1, 8, 1, '#fff'); R(x, y + 3, 6, h - 3, '#140f14'); ['#f0605a', '#f6c64d', '#3a9cd0', '#57a644', '#fff'].forEach((c, i) => R(x + 1, y + 6 + i * 6, 4, 4, c)); R(x + 11, y + 7, 44, 30, '#8a2f56'); R(x + 14, y + 13, 18, 16, '#fff'); R(x + 14, y + 13, 18, 3, '#d9d3d9'); R(x + 35, y + 13, 18, 16, '#fff'); R(x + 35, y + 13, 18, 3, '#d9d3d9'); R(x + 17, y + 19, 5, 4, '#e8732a'); R(x + 24, y + 19, 5, 4, '#e8732a'); },
  xfce(x, y, w, h) { for (let j = 0; j < h; j++) R(x, y + j, w, 1, ['#28306a', '#4a4480', '#a8607a', '#ee9a58'][Math.floor(j / h * 4)]); R(x, y + 34, w, 10, '#171428'); R(x + 42, y + 18, 2, 17, '#171428'); disc(x + 43, y + 18, 5, 7, '#171428'); R(x, y, w, 4, '#1b2433'); R(x + 1, y + 1, 3, 2, '#76c8e8'); R(x, y + 4, 21, 24, '#eef1f3'); for (let i = 0; i < 5; i++) { R(x + 2, y + 7 + i * 4, 2, 2, ['#f6c64d', '#3a9cd0', '#57a644', '#f0605a', '#98a8b8'][i]); R(x + 6, y + 7 + i * 4, 11, 2, '#98a8b8'); } } };
function pc(u, t) { const open = u < 4.62; put(PC, -30, -65); if (open) { R(-31, -68, 4, 5, BEIGE[2]); g.save(); R(-34, -94, 4, 28, BEIGE[1]); R(-34, -94, 1, 28, BEIGE[3]); g.restore(); } else if (u < 5.15) { R(-28, -65, 54, 4, BEIGE[3]); R(-28, -65, 54, 1, BEIGE[4]); }
  R(17, -26, 4, 3, u > 4.65 ? '#7dff9a' : '#7a2a26');
  R(-124, -14, 74, 5, WOOD[3]); R(-124, -14, 74, 1, WOOD[4]); R(-120, -9, 4, 12, WOOD[1]); R(-58, -9, 4, 12, WOOD[1]);
  monitor(-117, -74, 60, 44, BEIGE, (x, y, w, h) => { R(x, y, w, h, '#0b1626'); const on = u - 4.65; if (on < 0) { R(x + 4, y + 4, 10, 1, '#1e3450'); return; } if (u < 5.3) { ['KERNEL OK', 'GNU TOOLS OK', 'HELLO WORLD'].forEach((s, i) => on > .06 + i * .1 && text(s, x + 5, y + 6 + i * 9, i === 2 ? '#f6c64d' : '#7dff9a')); if (Math.floor(t * 2) % 2) R(x + 5, y + 34, 3, 5, '#7dff9a'); } else if (u > 8.3) { const age = t - selAt; FACES[DESK[sel]](x, y, w, h); if (age < .5 && !calm.matches) for (let j = Math.floor(age * 2 * h); j < h; j++) if ((j & 1) || age < .2) R(x, y + j, w, 1, '#ffffff'); } else { R(x, y, w, h, '#57a644'); disc(x + 30, y + 46, 34, 16, '#2f7f3f'); R(x, y + h - 6, w, 6, '#1b2433'); R(x + 2, y + h - 5, 4, 4, '#93cc52'); R(x + 14, y + 8, 28, 18, '#f2f6f8'); R(x + 14, y + 8, 28, 4, '#98a8b8'); } });
  R(-86, -30 + 14, 0, 0, '#000');
}
function pcLights(u) { if (u > 4.65) glow(-87, -52, 60, u < 5.3 ? '#1f7a4c' : '#3f7a3a', .8 * (1 - ramp01(u, 5.4, 6))); const f = ramp01(u, 4.58, 4.66) * (1 - ramp01(u, 4.75, 5)); if (f > 0) glow(0, -66, 80, '#ffd070', f); }

const hills = canvas(1, 1); let hillKey; // drawn again only when the camera moves
const HILLS = [[.35, 60, 34, 70, 11], [.55, 40, 26, 46, 23], [.8, 20, 16, 30, 37]];
function backdrop(W, H, cx, cy, u, t, day) { // sky, moon, stars, clouds, far hills in screen space
  const stops = [[0, '#081226', '#0f2943', '#17405e'], [4.3, '#081226', '#11304c', '#1c4d6c'], [4.55, '#0b1d3e', '#2b3f68', '#86607e'], [4.8, '#0f2f56', '#6d5876', '#f0905c'], [5.5, '#2b78ab', '#8fb9bf', '#ffd191'], [6.2, '#3a9ad2', '#7cc4e2', '#c2ecf0'], [12, '#3a9ad2', '#7cc4e2', '#c2ecf0']]; let i = 0; while (i < stops.length - 2 && u > stops[i + 1][0]) i++;
  const q = ramp01(u, stops[i][0], stops[i + 1][0]), A = rgb(mix(stops[i][1], stops[i + 1][1], q)), M = rgb(mix(stops[i][2], stops[i + 1][2], q)), B = rgb(mix(stops[i][3], stops[i + 1][3], q)), N = 12;
  if (!sky || sky.width !== W || sky.height !== H) sky = g.createImageData(W, H); const dv = sky.data;
  const cols = Array.from({ length: N + 1 }, (_, k) => A.map((v, c) => k < N * .55 ? lerp(v, M[c], k / N / .55) : lerp(M[c], B[c], (k / N - .55) / .45)));
  const key = i + ':' + q.toFixed(3) + W + H; if (key !== skyKey) { skyKey = key; const all = new Uint32Array(dv.buffer); for (let y = 0; y < H; y++) { const four = [0, 1, 2, 3].map(x => { const c = cols[clamp(Math.floor(y / H * N + BAYER[(y & 3) * 4 + x] + .5), 0, N)].map(Math.round); return (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0; }); for (let x = 0, o = y * W; x < W; x++) all[o + x] = four[x & 3]; } } g.putImageData(sky, 0, 0);
  const night = 1 - ramp01(u, 4.4, 5.3); if (night > 0) { g.globalAlpha = night; for (let k = 0; k < 150; k++) { const sx = Math.floor(hash(k, 1) * W), sy = Math.floor((((hash(k, 2) * 1.6 * H - (cy + 1900) * .12) % (H * 1.6)) + H * 1.6) % (H * 1.6)); if (!calm.matches && hash(k, 6) > .8 && Math.sin(t * 2 + k) > .6) continue; const big = hash(k, 3) > .93; R(sx, sy, 1, 1, big ? '#fff6cf' : '#8fb8cc'); if (big) { R(sx - 1, sy, 3, 1, '#8fb8cc'); R(sx, sy - 1, 1, 3, '#8fb8cc'); R(sx, sy, 1, 1, '#fff'); } }
    const my = (wide ? 24 : H * .44) - (cy + (wide ? 1990 : 2100)) * .1, mx = W * .8; if (my > -150) { glow(mx + 33, my + 33, 90, '#2f5a72', .7); put(MOON, mx, my); } g.globalAlpha = 1; }
  if (night > .5 && !calm.matches) { const p = (t % 7) / .7, k = Math.floor(t / 7); if (p < 1) for (let j = 0; j < 14; j++) { const q = p * 90 - j * 2; if (q > 0) { g.globalAlpha = 1 - j / 14; R(W * (.1 + hash(k, 8) * .6) + q, 30 + hash(k, 9) * H * .3 + q * .4, 2, 1, '#fff6cf'); } } g.globalAlpha = 1; }
  const sun = ramp01(u, 4.9, 5.7) * (1 - ramp01(u, 9.1, 9.5)); if (sun > 0) { const sy = H * .8 - sun * H * .62; glow(W * .12, sy, 80, '#c98a40', .8); disc(W * .12, sy, 15, 15, '#fff6cf'); }
  for (let k = 0; k < 26; k++) { const c = CL[k % 3], p = .35 + hash(k, 12) * .4, wy = -2050 + k * 78, sx = ((hash(k, 14) * (W + 260) + (calm.matches ? 0 : t * (1 + p * 3)) - cx * p) % (W + 260)) - 160, sy = (wy - cy) ; if (sy > -60 && sy < H + 10 && wy < -30) { g.globalAlpha = .9; put(c.night, sx, sy); g.globalAlpha = .9 * day; put(c.day, sx, sy); g.globalAlpha = 1; } }
  if (day > .8 && u < 9.3 && !calm.matches) for (let k = 0; k < 5; k++) { const x = (t * 13 + k * 13 + (k % 2) * 4) % (W + 160) - 80, y = H * .2 + Math.abs(k - 2) * 7 + Math.sin(t + k) * 3, f = Math.floor(t * 5 + k * 1.3) % 2; R(x - 3, y - (f ? 2 : 0), 3, 1, '#1d3a5c'); R(x + 1, y - (f ? 2 : 0), 3, 1, '#1d3a5c'); R(x - 1, y - (f ? 1 : 0), 3, 1, '#1d3a5c'); }
  const gs = -cy; if (gs < H + 260 && gs > -80) { const view = [cx, cy, day, W, H].join(); if (view !== hillKey) { hillKey = view; hills.width = W; hills.height = H; const old = g; g = pen(hills); HILLS.forEach(([p, up, amp, wl, s], k) => { const base = gs * p + (H - 60) * (1 - p) - up * .45, c = mix(mix('#16344e', '#0f2a3a', k / 2), mix('#8fc4cc', '#4d9a63', k / 2), day), c2 = mix(c, '#ffffff', .12); for (let x = 0; x < W; x++) { const y = Math.round(base - noise((x + cx * p) / wl + s, s) * amp - noise((x + cx * p) / 9 + s, s) * 4); R(x, y, 1, H - y, c); R(x, y, 1, 2, c2); } }); g = old; } g.drawImage(hills, 0, 0); }
}
let sky, skyKey;
const TUFTS = Array.from({ length: 120 }, (_, i) => [Math.round((hash(i, 50) - .5) * 700), 1 + Math.floor(hash(i, 51) * 14), hash(i, 52)]);
function ground(x0, x1, y1) { for (let x = x0; x < x1; x++) { const y = landY(x); R(x, y, 1, 26, LEAF[2]); R(x, y, 1, 2, LEAF[4]); R(x, y + 2, 1, 2 + hash(x, 9) * 3, LEAF[3]); } TUFTS.forEach(([x, d, k]) => { const y = landY(x) + d; R(x, y, 1, 3, LEAF[4]); R(x + 2, y + 1, 1, 2, LEAF[3]); if (k > .8) { R(x, y - 1, 2, 2, k > .9 ? '#ffffff' : '#f6c64d'); } }); }
function soil(x0, x1, y0, y1) { if (y1 < 20) return; const top = 24; for (let ty = Math.floor(Math.max(y0, top) / 256) * 256; ty < y1; ty += 256) for (let tx = Math.floor(x0 / 256) * 256; tx < x1; tx += 256) { const cut = Math.max(0, top - ty); if (cut < 256) g.drawImage(ready(SOIL), 0, cut, 256, 256 - cut, tx, ty + cut, 256, 256 - cut); }
  for (let x = x0; x < x1; x++) R(x, top, 1, 1 + hash(x, 4) * 7, LEAF[1]); STONES.forEach(([x, y, s]) => put(s, x, y));
  for (let k = 0; k < 7; k++) { const y = 90 + k * 70; if (y < y1) { g.globalAlpha = .13; R(x0, Math.max(y, y0), x1 - x0, y1 - Math.max(y, y0), '#0b0a18'); g.globalAlpha = 1; } } }

await breathe();
/* ---------- baskets ---------- */
const BASKET = make(52, 32, (x, y) => { const t = y / 32, hw = lerp(26, 20, t), nx = (x + .5 - 26) / hw; if (Math.abs(nx) > 1) return null; if (y < 5) return shade(['#7d4c2a', '#b97c42', '#e4b06a', '#f8d79a'], lit(nx * .8, (y - 2.5) / 4) - ((x + y) % 6 < 2 ? .2 : 0), x, y); const c = Math.floor((nx * 26 + 60) / 5), r = Math.floor(y / 4), over = (c + r) & 1; return shade(['#4a2a1a', '#7d4c2a', '#a9713c', '#d49e5c', '#efc584'], lit(nx * .85, .1) + (over ? .12 : -.14) - (y % 4 === 3 ? .2 : 0), x, y); });
const DESK = ['cinnamon', 'kde', 'gnome', 'xfce', 'other'], BX = [-93, -31, 31, 93]; let sel = 0, selAt = -9;
function baskets(u, t) { const show = ramp01(u, 7.95, 8.3); if (show <= 0) return; BX.forEach((x, i) => { const y = landY(x) + 12, age = t - selAt, on = i === sel, hop = on && age > .45 && age < .75 && !calm.matches ? 2 : 0; disc(x, y + 5, 28, 3, LEAF[1]);
    const f = ramp01(u, 8.25 + i * .1, 8.6 + i * .1), fy = lerp(-330, y - 27, f * f); if (f > 0) { put(FRUIT, x - 13, Math.max(fy, f < 1 ? fy : y - 32)); if (f === 1) { put(FRUIT, x + 1, y - 34); put(FRUIT, x - 6, y - 39); } }
    if (on && f === 1) { const d = calm.matches ? 1 : ramp01(age, 0, .45); put(FRUIT, x - 1, lerp(y - 170, y - 45, d * d)); }
    put(BASKET, x - 26, y - 26 + hop); if (on && u > 8.6) { R(x - 26, y + 8, 52, 2, '#fff6cf'); } }); }

/* ---------- roots: the file system ---------- */
const DENS = { root: [0, 78, 26, 17], home: [-66, 164, 50, 31], usr: [68, 150, 44, 29], etc: [-58, 254, 38, 25], media: [60, 246, 44, 27] }; let den = 'home';
const DENART = Object.fromEntries(Object.entries(DENS).map(([k, [, , rx, ry]]) => [k, [0, 1].map(on => make(rx * 2 + 8, ry * 2 + 8, (x, y) => { const dx = (x + .5 - rx - 4), dy = (y + .5 - ry - 4), a = Math.atan2(dy, dx), n = noise(a * 3 + 9, rx) * .1, d = Math.hypot(dx / (rx + 3), dy / (ry + 3)) + n; if (d > 1.02) return null; if (d > .92) return shade(['#1c1014', '#8a5a3a'], dy > 0 ? .8 : .2, x, y); if (dy > ry * .62) return shade(on ? WOOD.slice(1) : WOOD.slice(0, 3), .7 - (dy - ry * .62) / ry, x, y); const v = 1 - Math.hypot(dx / rx, (dy + ry * .4) / ry / 1.3); return shade(on ? ['#6a3a20', '#9a5a2a', '#cf8a3c', '#f4bd62', '#ffe49a'] : ['#1a1218', '#271a20', '#36242a', '#48302f'], v * .95 + .05, x, y); }))]));
const box = (x, y, w, h, c) => { R(x, y, w, h, c); R(x, y, w, 1, mix(c, '#ffffff', .4)); R(x + w - 1, y, 1, h, mix(c, '#000000', .3)); };
const folder = (x, y, c) => { R(x, y, 6, 2, c); box(x, y + 2, 14, 9, c); };
const TRUNKROOT = [0, 0, 0, 78], WAY = { home: [[-4, 84, -66, 150], .2], usr: [[4, 84, 68, 138], .2], etc: [[-3, 88, -44, 240], .05], media: [[3, 88, 48, 236], .05] }; let rootWood;
function roots(u, t) { if (u < 8.5 || u > 11) return; const on = u > 9.4;
  if (!rootWood) { const old = g; rootWood = canvas(340, 320); g = pen(rootWood); g.translate(170, 6); const pal = ['#3a2018', '#5b3520', '#8a5a34', '#b98550', '#e0b47c']; [[-10, 10, -120, 70], [10, 10, 125, 60], [-6, 90, -10, 300], [90, 170, 150, 230], [-100, 180, -160, 220]].forEach(a => limb(a[0], a[1], a[2], a[3], 5, 1, 1, .4, pal)); limb(...TRUNKROOT, 22, 14, 1, .5, pal); for (const k in WAY) limb(...WAY[k][0], k === 'home' || k === 'usr' ? 12 : 9, k === 'home' || k === 'usr' ? 6 : 4, 1, WAY[k][1], pal); g = old; }
  put(rootWood, -170, -6);
  if (on) for (let i = 0; i < 7; i++) { const p = (i / 7 + (calm.matches ? 0 : t * .3)) % 1, [w, bend] = p < .35 ? [TRUNKROOT, .5] : WAY[den], q = p < .35 ? p / .35 : (p - .35) / .65, a = 1 - q, bx = lerp(w[0], w[2], 1 - bend * .6), by = lerp(w[1], w[3], bend * .5), x = a * a * w[0] + 2 * a * q * bx + q * q * w[2], y = a * a * w[1] + 2 * a * q * by + q * q * w[3]; glow(x, y, 9, '#c98a3c', 1); R(x - 1, y - 1, 3, 3, '#fff6cf'); }
  for (const [k, [x, y, rx, ry]] of Object.entries(DENS)) { const a = on && (k === den || k === 'root'); put(DENART[k][a ? 1 : 0], x - rx - 4, y - ry - 4); const f = Math.round(y + ry * .62), dim = c => a ? c : mix(c, '#1a1218', .4);
    if (k === 'root') { g.save(); g.translate(x, y); for (let i = 0; i < 17; i++) R(4 - i * .5 - 1, -9 + i, 4, 1, '#3a2018'); g.restore(); }
    if (k === 'home') { box(x - 40, f - 9, 26, 9, dim('#3a9cd0')); box(x - 40, f - 12, 8, 4, dim('#ffffff')); R(x - 41, f - 14, 2, 14, dim(WOOD[2])); folder(x + 12, f - 11, dim('#f6c64d')); folder(x + 27, f - 11, dim('#f6c64d')); folder(x + 19, f - 22, dim('#f6c64d')); box(x + 8, y - 20, 15, 11, dim('#e8f3f6')); R(x + 10, y - 18, 11, 7, dim('#57a644')); R(x + 10, y - 13, 11, 2, dim('#2f7f3f')); if (a) tux(x - 3, f, t, true); else { put(TUX, x - 16, f - 32);  } }
    if (k === 'usr') { ['#f0605a', '#3a9cd0', '#57a644', '#f6c64d', '#ffffff', '#e8962a', '#57a644'].forEach((c, i) => { const r = i < 4 ? 0 : 1, xx = x - 28 + (i - r * 4) * 15 + r * 7; box(xx, f - 12 - r * 13, 13, 12, dim(c)); R(xx + 4, f - 8 - r * 13, 5, 4, dim(i % 2 ? '#ffffff' : '#1b2433')); }); }
    if (k === 'etc') { [0, 1, 2].forEach(i => { R(x - 24, y - 12 + i * 9, 48, 3, dim('#5b3520')); box(x - 18 + [26, 8, 18][i], y - 15 + i * 9, 6, 8, dim(['#f0605a', '#f6c64d', '#93cc52'][i])); }); }
    if (k === 'media') { box(x - 26, f - 14, 24, 13, dim('#3a9cd0')); box(x - 2, f - 12, 9, 9, dim('#ccd6de')); R(x + 1, f - 10, 3, 2, dim('#3a4656')); R(x + 1, f - 7, 3, 2, dim('#3a4656')); box(x + 14, f - 19, 18, 19, dim('#66758a')); disc(x + 23, f - 10, 6, 6, dim('#ccd6de')); disc(x + 23, f - 10, 2, 2, dim('#66758a')); }
    if (a && k !== 'root') glow(x, y - 4, rx + 22, '#8a4c18', .75); }
}
/* ---------- popcorn: 100 games ---------- */
const HEAP = (() => { const p = []; [4, 6].forEach((n, r) => { for (let i = 0; i < n; i++) p.push({ x: (i - (n - 1) / 2) * 13 + hash(i, r) * 3, y: -9 - r * 10, dud: 1 }); }); [9, 10, 11, 12, 12, 12, 10, 8, 6].forEach((n, r) => { for (let i = 0; i < n; i++) p.push({ x: (i - (n - 1) / 2) * 13.4 + (hash(i, r + 7) - .5) * 5, y: -30 - r * 10.2 + (hash(r, i) - .5) * 4, s: Math.floor(hash(i, r) * 6) }); }); return p; })();
const bowlW = y => 34 + 60 * Math.sqrt(clamp(-y / 92)); const BOWLY = 610;
function popcorn(u, t) { if (u < 10.1) return; const cave = [0, BOWLY - 66]; disc(cave[0], cave[1], 176, 142, '#140d14'); disc(cave[0], cave[1] - 2, 168, 134, '#21141b'); disc(cave[0], cave[1] - 8, 144, 110, '#2e1b20'); glow(0, BOWLY - 80, 150, '#6a3c1c', .9);
  [-104, 98].forEach(x => R(x, BOWLY + 8, 6, 52, WOOD[1])); R(-116, BOWLY + 3, 232, 6, WOOD[2]); R(-116, BOWLY + 3, 232, 1, WOOD[4]); for (let y = -92; y < 0; y++) { const w = bowlW(y); R(-w, BOWLY + y, w * 2, 1, '#3c3038'); }
  HEAP.forEach((p, i) => { const s0 = 10.25 + i / 100 * .32 + hash(i, 61) * .18, f = ramp01(u, s0, s0 + .17); if (f <= 0) return; const y = lerp(-330, p.y, f * f), s = p.dud ? DUD : f < .55 ? SEED : POPS[p.s]; if (!p.dud && f > .53 && f < .62) { disc(p.x, BOWLY + y, 11, 11, '#fde07a'); disc(p.x, BOWLY + y, 8, 8, '#ffffff'); } const hop = f < 1 || calm.matches || i < 76 ? 0 : Math.max(0, Math.sin(t * 2.6 + i * 2.3) - .9) * 90; put(s, p.x - s.width / 2, BOWLY + y - s.height / 2 - hop); });
  for (let y = -92; y < 0; y++) { const w = Math.round(bowlW(y)); R(-w - 2, BOWLY + y, 2, 1, '#cfeaf2'); R(w, BOWLY + y, 2, 1, '#7fb0c2'); if (y > -84 && y < -22) R(-w + 5, BOWLY + y, 3, 1, 'rgba(255,255,255,.4)'); } R(-34, BOWLY, 68, 3, '#cfeaf2'); R(-96, BOWLY - 94, 194, 2, 'rgba(230,250,255,.55)');
}

await breathe();
/* ---------- camera, labels, loop ---------- */
const stage = $('#stage'), cv = $('#world'), ctx = pen(cv), steps = $$('.step'), cards = steps.map(s => $('.card', s)), labels = $$('#labels [data-at]').map(el => ({ el, x: +el.dataset.x, y: +el.dataset.y, a: el.dataset.at.split(' ').map(Number) }));
labels.forEach(l => { const y = YEARS.find(([n]) => 'y' + n === l.el.id); if (y) l.y = -y[1] * HGT / 40; const n = l.el.dataset.node && nodeOf(l.el.dataset.node); if (n) { l.x = n.x; l.y = n.y - 4; } });
const SCENE = [[8, -1866], [0, -1480], [-84, -1040], [84, -1040], [-8, -665], [-36, -48], [0, -285], [0, -306], [-60, -326], [0, -30], [0, 163], [0, 545]];
let W, H, vw, vh, dpr, px, wide, anchors, ends, cams, zooms, scale = 0, visible = true;
const upright = matchMedia('(max-width:639px),(max-width:899px) and (orientation:portrait)');
// On an upright screen the picture keeps this much room, in art pixels. A card too tall for the rest starts below it and scrolls up over it. Some scenes need more: AIR.
// On an upright screen the camera moves closer until the subject fills the space above the card. Its size in art pixels: width, height, and how far its middle lies to the right of the scene's.
const BOX = { 2: [150, 135], 3: [150, 135], 4: [95, 125], 5: [175, 120, -12], 11: [210, 175] };
const AIR = { 1: 200, 2: 180, 6: 225, 7: 200, 10: 225 };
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
  cams = cards.map((c, i) => { const r = c.getBoundingClientRect(); let [x, y] = SCENE[i], fx, fy; if (wide && vh >= 520 && (i === 2 || i === 3)) x = 0; if (i === 0) { fx = wide ? W * .73 : W / 2; fy = wide ? H * .6 : Math.max(H * .77, (r.bottom + scrollY + 14) / px + 100); } else if (wide) { fx = Math.max(130, (vw - r.width - vw * .05) / 2 / px); fy = (vh + nav) / 2 / px; } else { fx = W / 2; fy = (nav + cardTops[i]) / 2 / px; } return [x + (wide ? 0 : BOX[i]?.[2] || 0), y, fx * px, fy * px]; }); // a place in the world, and where on the screen it goes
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
let U = null, lastHash = '';
function frame(ms) { requestAnimationFrame(frame); if (!visible) return; const t = calm.matches ? 10 : ms / 1000; let u = readU(); if (calm.matches) u = Math.round(u); if (U === null || calm.matches || Math.abs(u - U) > 2) U = u; else U += (u - U) * .16; if (Math.abs(U - u) < .0005) U = u; until = performance.now() + (unveiled ? 6 : 3); late = false; try { draw(U, t); } catch (e) { if (e !== HALT) throw e; cv.width = W; /* also forgets half-finished settings */ } until = Infinity; if (!late && !unveiled) { unveiled = true; cv.style.opacity = 1; } }
// A phone shows only half the crown above the card, so the camera drifts over it and goes to the bud you ask for.
let pan = 0;
function crown(u, t) { const k = wide ? 0 : clamp(1 - Math.abs(u - 7) * 3); if (!k) return pan = 0; const to = bud ? BUDS[bud][2] - SCENE[7][1] : calm.matches ? -30 : 2 - Math.cos(t * .45) * 52; pan = calm.matches ? to : pan + (to - pan) * .07; return pan * k; }
function resize(S) { scale = S; px = S / dpr; W = Math.ceil(vw / px); H = Math.ceil(vh / px); cv.width = W; cv.height = H; cv.style.width = W * px + 'px'; cv.style.height = H * px + 'px'; ctx.imageSmoothingEnabled = false; }
function draw(u, t) { g = ctx; T = t; g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; const i = Math.min(cams.length - 2, Math.floor(u)), f = ease(i === 1 ? ramp01(u, 1.45, 2) : u - i); const S = lerp(zooms[i], zooms[i + 1], f); if (S !== scale) resize(S);
  const at = n => lerp(cams[i][n], cams[i + 1][n], f), cx = Math.round(at(0) - at(2) / px), cy = Math.round(at(1) - at(3) / px + (u > 4.6 && u < 4.75 ? Math.sin(u * 240) * 3 * (4.75 - u) / .15 : 0) + crown(u, t)), day = ramp01(u, 4.7, 5.8), near = (a, b) => cy < b && cy + H > a;
  if (cy < 30) backdrop(W, H, cx, cy, u, t, day); g.translate(-cx, -cy);
  if (near(-1990, -1760)) hero(t); if (near(-1620, -1340)) slabs(u, t); if (near(-1160, -940)) rooms(u, t);
  if (cy + H > -460 && u > 3.5) { if (cy + H > -20) { soil(cx, cx + W, cy, cy + H); if (cy < 40) ground(cx, cx + W); } if (u > 9.05) roots(u, t); if (cy < 60) { tree(u, t); pc(u, t); helpers(u, t); baskets(u, t); wind(u, t); if (day < 1) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = mix('#5b78a8', '#ffffff', day); for (let x = cx; x < cx + W; x++) { const y = landY(x); if (y < cy + H) g.fillRect(x, y, 1, cy + H - y); } g.restore(); } pcLights(u); sparks(u); } popcorn(u, t); }
  travellers(u, t); g.setTransform(1, 0, 0, 1, 0, 0);
  labels.forEach(l => { const on = u >= l.a[0] && u <= l.a[1] && l.x > cx && l.x < cx + W && (l.y - cy) * px > 40; l.el.classList.toggle('on', on); if (!on) return; const hw = l.el.offsetWidth / 2, x = clamp((l.x - cx) * px, hw + 6, innerWidth - hw - 6), y = (l.y - cy) * px; l.el.style.transform = `translate(${Math.round(x - hw)}px,${Math.round(Math.max(y - 14, 62))}px)`; });
}
// Every other desktop on the Arch Wiki's list (Dec 2026). [id, name, description, screenshot by, licence, source]
const wall = $('#wall'), make$ = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const mini = make$('canvas'); mini.width = 60; mini.height = 44; FACES.other = (x, y) => g.drawImage(mini, x, y);
function pickDesk(id) { sel = DESK.indexOf(id); selAt = performance.now() / 1000; $$('[data-desk]').forEach(o => o.setAttribute('aria-pressed', o.dataset.desk === id)); $('#others').setAttribute('aria-pressed', id === 'other'); $$('[data-shot]').forEach(f => f.hidden = f.dataset.shot !== id); refit(); }
$$('[data-desk]').forEach(b => b.addEventListener('click', () => pickDesk(b.dataset.desk)));
$$('#wall li').forEach(li => { const b = make$('button'), id = li.dataset.id, name = $('b', li).textContent, about = $('span', li).textContent; b.append(...li.childNodes); li.append(b);
  b.addEventListener('click', () => { const img = $('#othershot'); img.onload = () => { const m = pen(mini); m.imageSmoothingQuality = 'high'; m.drawImage(img, 0, 0, 60, 44); pickDesk('other'); }; img.alt = 'The ' + name + ' desktop'; img.src = `assets/desktops/${id}.webp`; $('#othertext').replaceChildren(make$('b', name + '.'), ' ' + about); wall.close(); }); });
$('#others').addEventListener('click', () => { wall.showModal(); wall.scrollTop = 0; }); $('#wallclose').addEventListener('click', () => wall.close());
// side trips: a link to a .side dialog opens it as a popup; without this script it is an ordinary part of the page
const openSide = hash => { const d = hash.length > 1 && document.getElementById(hash.slice(1))?.closest('.side'); if (d && !d.open) { d.showModal(); d.scrollTop = 0; snap(); } return d; };
addEventListener('click', e => { const a = e.target.closest?.('a[href^="#"]'); if (a && !a.closest('.side') && openSide(a.hash)) e.preventDefault(); if (e.target.matches?.('.shut')) e.target.closest('dialog').close(); });
$$('[data-den]').forEach(b => b.addEventListener('click', () => { den = b.dataset.den; $$('[data-den]').forEach(o => o.setAttribute('aria-pressed', o === b)); $$('[data-path]').forEach(f => f.hidden = f.dataset.path !== b.dataset.den); $$('#labels [data-den0]').forEach(l => l.classList.toggle('hot', l.dataset.den0 === den)); refit(); }));

await breathe();
/* ---------- the three install pictures ---------- */
function stick(x, y) { box(x, y, 20, 11, '#cf3a3f'); box(x + 20, y + 2, 8, 7, '#ccd6de'); put(SEED, x + 5, y); }
function linuxFace(x, y, w, h) { R(x, y, w, h, '#57a644'); disc(x + w * .3, y + h, 44, 24, '#2f7f3f'); disc(x + w * .85, y + h, 36, 30, '#3d9145'); R(x, y + h - 7, w, 7, '#1b2433'); R(x + 3, y + h - 6, 5, 5, '#93cc52'); R(x + 12, y + h - 5, 4, 3, '#f6c64d'); R(x + 18, y + h - 5, 4, 3, '#3a9cd0'); }
const PICS = { usb(t) { monitor(24, 24, 112, 66, METAL, windowsFace); const p = calm.matches ? 1 : ease(ramp01(t % 5, .4, 1.6)); stick(lerp(-34, 122, p) - 16, 94); },
  live(t) { monitor(24, 24, 112, 66, METAL, (x, y, w, h) => { linuxFace(x, y, w, h); tux(x + 58, y + h - 8, t, true); }); stick(118, 94); R(8, 98, 30, 18, '#66758a'); R(8, 98, 30, 1, '#ccd6de'); disc(20, 107, 6, 6, '#ccd6de'); disc(20, 107, 2, 2, '#66758a'); R(27, 104, 9, 8, '#f6c64d'); R(29, 100, 5, 1, '#fff6cf'); R(29, 100, 1, 4, '#fff6cf'); R(33, 100, 1, 4, '#fff6cf'); },
  both(t) { const k = calm.matches ? 0 : Math.floor(t / 1.6) % 2; monitor(24, 24, 112, 66, METAL, (x, y, w, h) => { R(x, y, w, h, '#0b1626'); text('START WHICH ONE', x + 26, y + 9, '#ccd6de'); [['LINUX MINT', '#57a644'], ['WINDOWS', '#2f8fe4']].forEach(([s, c], i) => { R(x + 16, y + 21 + i * 19, 80, 14, i === k ? c : '#1e2d42'); if (i === k) R(x + 16, y + 21 + i * 19, 80, 1, '#fff'); text(s, x + 24, y + 26 + i * 19, '#ffffff'); }); }); } };

const tick = (x, y, c = '#ffffff') => { [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1], [7, 0]].forEach(([a, b]) => R(x + a, y + b, 2, 2, c)); };
const cross = (x, y, c = '#ffffff') => { for (let i = 0; i < 7; i++) { R(x + i, y + i, 2, 2, c); R(x + 6 - i, y + i, 2, 2, c); } };
const cycle = (t, len) => calm.matches ? .99 : (t % len) / len;
const crate = (x, y, c, w = 14) => { box(x, y, w, 13, c); R(x + w / 2 - 3, y + 4, 6, 5, mix(c, '#000000', .45)); };
const key = (x, y) => { disc(x, y, 5, 5, '#e8962a'); disc(x, y - 1, 5, 5, '#f6c64d'); disc(x, y - 1, 2, 2, '#7a3d12'); R(x + 4, y - 2, 12, 3, '#f6c64d'); R(x + 11, y + 1, 2, 3, '#f6c64d'); R(x + 15, y + 1, 2, 4, '#f6c64d'); };
Object.assign(PICS, {
  update(t) { const p = cycle(t, 5), q = ramp01(p, .08, .7); monitor(24, 24, 112, 66, METAL, (x, y, w, h) => { linuxFace(x, y, w, h); R(x + 18, y + 9, 76, 44, '#f7fbfa'); R(x + 18, y + 9, 76, 7, '#1b2433'); text('UPDATES', x + 21, y + 10, '#ffffff'); ['SYSTEM', 'APPS', 'DRIVERS'].forEach((n, i) => { text(n, x + 23, y + 21 + i * 10, '#0f1d33'); R(x + 56, y + 22 + i * 10, 24, 4, '#ccd6de'); const f = ramp01(q, i * .3, i * .3 + .36); R(x + 56, y + 22 + i * 10, 24 * f, 4, '#57a644'); if (f === 1) tick(x + 83, y + 19 + i * 10, '#2f7f3f'); }); }); },
  driver(t) { const p = cycle(t, 5), k = ease(ramp01(p, .1, .35)), on = p > .4, a = on && !calm.matches ? t * 9 : 0; R(16, 92, 128, 14, '#1f6b49'); R(16, 92, 128, 2, '#57a684'); for (let i = 0; i < 9; i++) R(24 + i * 13, 98, 8, 2, '#f6c64d'); R(38, 86, 84, 7, '#161e30');
    const y = Math.round(lerp(4, 40, k)); box(32, y, 98, 44, '#33415a'); R(44, y + 44, 70, 6, '#f6c64d'); for (let i = 0; i < 14; i++) R(48 + i * 5, y + 44, 1, 6, '#8a5a18'); [56, 104].forEach(cx => { disc(cx, y + 22, 18, 18, '#161e30'); for (let b = 0; b < 5; b++) for (let r = 4; r < 16; r++) R(cx + Math.cos(a + b * 1.257 + r * .05) * r - 1, y + 22 + Math.sin(a + b * 1.257 + r * .05) * r - 1, 3, 3, r > 11 ? '#98a8b8' : '#66758a'); disc(cx, y + 22, 4, 4, '#ccd6de'); }); R(77, y + 5, 6, 3, on ? '#7dff9a' : '#7a2a26'); },
  snap(t) { const p = cycle(t, 7), bad = p > .3 && p < .62, back = ramp01(p, .62, .78); R(0, 104, 160, 4, LEAF[4]); R(0, 107, 160, 17, LEAF[2]); const lobes = (x, y, drop, fam) => { limb(x, 106, x + 1, 62, 11, 4, 1); for (let i = 0; i < 15; i++) { const sp = LOBE[fam][2 + Math.floor(hash(i, 4) * 3)], a = hash(i, 5) * 6.28, q = Math.sqrt(hash(i, 6)) * 23; put(sp, x + Math.cos(a) * q * 1.1 - sp.width / 2, Math.min(98, y + Math.sin(a) * q * .8 + drop * (40 + hash(i, 7) * 60)) - sp.height / 2); } };
    lobes(50, 48, bad ? ramp01(p, .3, .42) : p >= .62 ? 1 - ease(back) : 0, 'suse'); box(100, 40, 46, 52, '#f7fbfa'); R(104, 44, 38, 36, '#3a9ad2'); R(104, 72, 38, 8, LEAF[3]); R(121, 60, 4, 14, WOOD[2]); disc(123, 57, 10, 9, LEAF[3]); disc(120, 54, 6, 5, LEAF[4]); text(bad ? 'OH NO' : p >= .62 ? 'UNDO' : 'SAVED', bad ? 113 : p >= .62 ? 115 : 113, 84, bad ? '#b02a34' : '#1f6b41'); if (p > .12 && p < .16) { R(100, 40, 46, 52, '#ffffff'); } },
  store(t) { const milk = (x, y, c) => { R(x + 3, y, 6, 2, '#ccd6de'); R(x + 1, y + 2, 10, 3, '#ffffff'); R(x, y + 5, 12, 13, '#f7fbfa'); R(x + 11, y + 5, 1, 13, '#b4c2cd'); R(x, y + 9, 12, 5, c); }, p = cycle(t, 7), n = p < .5 ? 0 : 1, k = ease(ramp01(p * 2 % 1, .2, .6)), S = [['MINT', 40, '#57a644'], ['FLATHUB', 72, '#3a9cd0']]; R(10, 8, 140, 70, WOOD[1]); R(10, 8, 140, 2, WOOD[4]);
    S.forEach(([s, y, c], i) => { R(14, y, 132, 4, WOOD[3]); R(14, y, 132, 1, WOOD[4]); plate(s, 32, y - 16, c === '#57a644' ? '#1f6b3f' : '#1f5f8f'); milk(60, y - 18, c); [84, 104, 124].forEach((x, q) => crate(x, y - 13, ['#e8962a', '#f0605a', '#f6c64d', '#76c8e8', '#e8762a', '#ffffff'][q + i * 3])); });
    milk(lerp(60, 74, k), lerp(S[n][1] - 18, 74, k * k) - Math.sin(k * 3.14) * 12, S[n][2]); put(BASKET, 54, 88); },
  belt(t) { const p = cycle(t, 6) * 1.25 - .12, x = lerp(-16, 126, clamp(p)), ok = p > .5; R(0, 92, 160, 6, '#66758a'); R(0, 92, 160, 1, '#ccd6de'); for (let i = -1; i < 14; i++) R(i * 12 + (calm.matches ? 0 : t * 24 % 12), 94, 5, 2, '#3a4656'); for (let i = 0; i < 8; i++) disc(10 + i * 20, 103, 4, 4, '#98a8b8');
    R(52, 28, 52, 64, '#2f6fa0'); R(52, 28, 52, 2, '#76c8e8'); R(52, 28, 2, 64, '#5aa0cc'); text('CHECKED', 65, 38, '#ffffff'); R(58, 66, 40, 26, '#0b1626'); disc(78, 53, 7, 7, ok ? '#93cc52' : '#f6c64d'); if (ok) tick(74, 50, '#0f1d33'); const c = ['#f0605a', '#f6c64d', '#57a644'][Math.floor(t / 6) % 3]; if (x < 48 || x > 92) { crate(x, 79, c); if (ok) { disc(x + 13, 79, 5, 5, '#1f6b41'); tick(x + 9, 76); } } tux(142, 92, t, x > 92); },
  root(t) { const p = cycle(t, 6), k = ease(ramp01(p, .1, .4)), open = ease(ramp01(p, .5, .7)) * (1 - ramp01(p, .92, 1)); R(0, 104, 160, 20, WOOD[1]); R(0, 104, 160, 2, WOOD[3]); R(84, 20, 68, 84, '#3a4656'); R(84, 20, 68, 2, '#98a8b8'); R(90, 26, 56, 78, '#120d14'); if (open > 0) glow(118, 66, 40, '#c98a3c', open); [0, 1, 2].forEach(i => { R(98, 48 + i * 16, 40, 3, '#8a5a34'); box(104 + [22, 6, 14][i], 44 + i * 16, 6, 8, ['#f0605a', '#f6c64d', '#93cc52'][i]); }); const w = Math.round(56 * (1 - open)); if (w > 1) { R(90, 26, w, 78, '#66758a'); R(90, 26, w, 1, '#ccd6de'); for (let i = 0; i < 5; i++) R(90, 34 + i * 15, w, 2, '#4a586c'); if (w > 40) { disc(118, 62, 9, 9, '#3a4656'); R(116, 58, 4, 5, '#120d14'); R(117, 62, 2, 5, '#120d14'); } } const x = Math.round(lerp(26, 58, k)); tux(x, 104, t, false); if (open < .2) key(x + 14, 80 + (calm.matches ? 0 : Math.round(Math.sin(t * 4)))); text('SYSTEM SETTINGS', 88, 12, '#ffffff'); },
  names(t) { const k = Math.floor(cycle(t, 4) * 2); [['Cat.jpg', 12, '#f6c64d'], ['cat.jpg', 88, '#3a9cd0']].forEach(([n, x, c], i) => { const y = 24 + (k === i && !calm.matches ? -3 : 0); box(x, y, 60, 64, '#f7fbfa'); R(x + 5, y + 5, 50, 40, c); disc(x + 30, y + 31, 13, 11, '#33415a'); [[-12, 0], [7, 0]].forEach(([a]) => { for (let q = 0; q < 6; q++) R(x + 30 + a + 2 - q / 2, y + 16 + q, 1 + q, 1, '#33415a'); }); R(x + 24, y + 27, 3, 3, '#93cc52'); R(x + 34, y + 27, 3, 3, '#93cc52'); R(x + 29, y + 32, 3, 2, '#f0605a'); g.save(); g.translate(x + 3, y + 50); g.scale(2, 2); text(n, 0, 0, '#0f1d33'); g.restore(); }); text('2 FILES', 66, 104, '#ffffff'); }
});
/* backups, Macs and the start-up relay. In the relay one light passes from picture to picture. */
const sheet = (x, y, c) => { box(x, y, 15, 17, '#f7fbfa'); R(x + 2, y + 2, 11, 8, c); R(x + 2, y + 12, 9, 1, '#8fa0b3'); R(x + 2, y + 14, 6, 1, '#8fa0b3'); };
const RELAY = ['boot', 'wake', 'crew', 'paint', 'ready'], TOMAC = ['bsd78', 'cube', 'buy', 'osx', 'pocket'], leg = (t, name, L = RELAY, [on, off, bar] = ['#4b3d73', '#251c3b', '#1a132b']) => { const n = L.indexOf(name), p = calm.matches ? 9 : t % 8 - n * 1.2; R(0, 0, 96, 72, p > 0 ? on : off); R(0, 68, 96, 4, bar); R(0, 68, 96 * clamp(p / 1.2), 4, '#f6c64d'); return p; };
Object.assign(PICS, {
  backup(t) { const p = cycle(t, 6), C = ['#3a9cd0', '#f6c64d', '#57a644', '#f0605a']; monitor(10, 26, 72, 50, METAL, (x, y, w, h) => { R(x, y, w, h, '#1668c4'); disc(x + w / 2, y + h, 34, 22, '#2f8fe4'); R(x, y + h - 7, w, 7, '#d8ecf8'); }); C.forEach((c, i) => sheet(14 + i * 17, 38, c)); box(104, 58, 48, 42, '#33415a'); R(104, 58, 48, 2, '#8fa0b3'); R(110, 90, 20, 3, '#1b2433'); disc(144, 92, 2, 2, p > .75 ? '#93cc52' : '#f6c64d'); R(56, 96, 48, 2, '#1b2433');
    C.forEach((c, i) => { const k = ease(ramp01(p, .06 + i * .13, .3 + i * .13)); if (k > 0 && k < 1) sheet(lerp(14 + i * 17, 120, k), lerp(38, 62, k) - Math.sin(k * 3.14) * 40, c); }); const n = C.filter((_, i) => p > .3 + i * .13).length; for (let i = 0; i < n; i++) R(110 + i * 9, 66, 7, 9, C[i]); if (p > .75) { disc(128, 38, 14, 14, '#ffffff'); disc(128, 38, 12, 12, '#2f7f3f'); tick(124, 34); } },
  macstack(t) { const p = cycle(t, 5), k = calm.matches ? -1 : Math.floor(p * 4); [['MAC', 6, ['APPLE LOOK', 'BSD TOOLS', 'XNU KERNEL'], ['#98a8b8', '#7c8b99', '#66758a']], ['LINUX', 84, ['GNOME LOOK', 'GNU TOOLS', 'LINUX KERNEL'], ['#3a7fc0', '#b3363c', '#c98a1c']]].forEach(([n, x, L, C]) => { plate(n, x + 35, 8, '#0f1d33'); L.forEach((s, i) => { const y = 24 + i * 27 - (k === i ? 3 : 0); box(x, y, 70, 22, C[i]); R(x, y, 70, 2, mix(C[i], '#ffffff', .4)); plate(s, x + 35, y + 7); }); }); [0, 1].forEach(i => { for (let j = 0; j < 3; j++) R(77 + j * 3, 60 + i * 27, 2, 2, '#0f1d33'); }); R(6, 106, 148, 8, '#5b3a22'); plate('IDEAS FROM UNIX', 80, 106, '#f6c64d', '#0f1d33'); },
  macgnome(t) { const p = cycle(t, 5), k = calm.matches ? 1 : ease(ramp01(p, .15, .35)) * (1 - ease(ramp01(p, .85, 1))); monitor(20, 16, 120, 76, METAL, (x, y, w, h) => { R(x, y, w, h, '#2b4c8c'); disc(x + 30, y + h, 50, 30, '#3f6fb5'); disc(x + 100, y + h, 46, 40, '#5a8fd0'); [['#f0605a', 14, 18, 8, 16], ['#f6c64d', 34, 24, 45, 16], ['#93cc52', 54, 14, 82, 16]].forEach(([c, a, b, a2, b2]) => { const s = lerp(46, 31, k), q = lerp(34, 24, k), X = x + lerp(a, a2, k), Y = y + lerp(b, b2, k); R(X, Y, s, q, '#f7fbfa'); R(X, Y, s, 5, c); R(X + 3, Y + 9, s - 12, 1, '#98a8b8'); R(X + 3, Y + 12, s - 18, 1, '#98a8b8'); }); R(x, y, w, 7, '#0b0f18'); text('MON 9.41', x + 45, y + 1, '#ffffff'); const d = Math.round(lerp(14, 0, k)); if (k > .1) { R(x + 28, y + h - 14 + d, 64, 12, '#161e30'); C5.forEach((c, i) => R(x + 32 + i * 12, y + h - 12 + d, 8, 8, c)); } }); },
  macchip(t) { const a = calm.matches ? .8 : t * .9, x = 104 + Math.cos(a) * 10, y = 80 + Math.sin(a) * 5; for (let i = 0; i < 7; i++) { R(48 + i * 10, 14, 4, 88, '#c98a1c'); R(36, 26 + i * 10, 88, 4, '#c98a1c'); } box(44, 22, 72, 72, '#1b2433'); R(50, 28, 60, 60, '#33415a'); g.save(); g.scale(2, 2); text('INTEL', 30, 17, '#ffffff'); text('M1 M2', 30, 24, '#f6c64d'); g.restore(); for (let q = 0; q < 22; q++) R(x + 13 + q, y + 13 + q, 5, 5, WOOD[1]); g.globalAlpha = .35; disc(x, y, 17, 17, '#c4ecff'); g.globalAlpha = 1; for (let q = 0; q < 90; q++) R(x + Math.cos(q / 14.3) * 18 - 1, y + Math.sin(q / 14.3) * 18 - 1, 3, 3, '#ccd6de'); },
  boot(t) { const p = leg(t, 'boot'); R(14, 10, 68, 46, '#0b1626'); if (p > .1) { R(20, 18, 56, 11, '#57a644'); text('LINUX MINT', 28, 21, '#ffffff'); R(20, 34, 56, 11, '#1e2d42'); text('WINDOWS', 34, 37, '#ccd6de'); } },
  wake(t) { const p = leg(t, 'wake'), on = p > .1; R(12, 30, 72, 28, '#1f6b49'); [18, 66].forEach(x => { R(x, 36, 12, 14, '#161e30'); R(x + 2, 38, 3, 3, on ? '#7dff9a' : '#33415a'); }); for (let i = 0; i < 5; i++) R(16 + i * 14, 54, 8, 2, on ? '#f6c64d' : '#57a684'); if (on) glow(48, 34, 30, '#c98a3c', .9); put(KERNEL, 33, 14); },
  crew(t) { const p = leg(t, 'crew'); ['WIFI', 'SOUND', 'CLOCK'].forEach((s, i) => { const on = p > .15 + i * .3; box(40, 6 + i * 20, 48, 16, on ? '#2f7f3f' : '#3a3158'); text(s, 45, 12 + i * 20, on ? '#ffffff' : '#a99fc6'); disc(81, 14 + i * 20, 2, 2, on ? '#93cc52' : '#1a132b'); }); tux(17, 64, t, p > 0 && p < 1.3); R(29, 34, 8, 2, '#f6c64d'); },
  paint(t) { const p = leg(t, 'paint'); R(10, 8, 76, 52, '#2b4c8c'); [['#f0605a', 14, 13], ['#f6c64d', 30, 22], ['#93cc52', 46, 31]].forEach(([c, x, y], i) => { if (p > .15 + i * .3) { R(x + 1, y + 1, 36, 26, '#16264a'); R(x, y, 36, 26, '#f7fbfa'); R(x, y, 36, 5, c); R(x + 4, y + 10, 22, 1, '#98a8b8'); R(x + 4, y + 14, 16, 1, '#98a8b8'); } }); },
  ready(t) { const p = leg(t, 'ready'); monitor(16, 8, 64, 42, METAL, (x, y, w, h) => { if (p > .1) { linuxFace(x, y, w, h); tux(x + 32, y + h - 7, t, p < 3); } else R(x, y, w, h, '#0b1626'); }); }
});
const DUSK = ['#6b8f9c', '#56707c', '#24160f'], lens = (x, y, c) => { for (let q = 0; q < 18; q++) R(x + 13 + q, y + 13 + q, 5, 5, WOOD[1]); disc(x, y, 17, 17, c); for (let q = 0; q < 90; q++) R(x + Math.cos(q / 14.3) * 18 - 1, y + Math.sin(q / 14.3) * 18 - 1, 3, 3, '#ffffff'); };
const card = (x, y, w, h) => { R(x + 2, y + 2, w, h, '#5b8a99'); R(x, y, w, h, '#ffffff'); R(x, y, w, 3, '#cf3a3f'); };
Object.assign(PICS, {
  runany() { disc(80, 112, 70, 6, '#7fb6c6'); monitor(12, 12, 126, 80, METAL, (x, y, w, h) => { R(x, y, w, h, '#16355c'); R(x + 8, y + 8, w - 16, h - 16, '#f7fbfa'); text('YOUR APPS', x + 43, y + 13, '#1b2433'); const cx = x + w / 2, cy = y + h / 2 + 5; disc(cx, cy, 23, 23, '#2f7f3f'); for (let i = -10; i <= 10; i++) R(cx - 5, cy + i, Math.round((10 - Math.abs(i)) * 1.4), 1, '#ffffff'); }); put(TUX, 127, 84); },
  passcopy() { disc(80, 112, 74, 6, '#7fb6c6'); [8, 100].forEach(x => { card(x, 12, 52, 76); text('APP', x + 20, 20, '#1b2433'); [32, 26, 34, 22].forEach((w, i) => R(x + 10, 36 + i * 10, w, 3, i === 2 ? '#f6c64d' : '#98a8b8')); }); sheet(72, 30, '#f6c64d'); R(64, 50, 32, 3, '#1b2433'); R(88, 45, 3, 3, '#1b2433'); R(91, 48, 3, 3, '#1b2433'); R(94, 51, 3, 3, '#1b2433'); R(91, 54, 3, 3, '#1b2433'); R(88, 57, 3, 3, '#1b2433'); put(TUX, 0, 80); put(TUX, 134, 80); },
  sealed(t) { const a = calm.matches ? .6 : t * .8; disc(80, 108, 44, 6, '#7fb6c6'); R(44, 24, 72, 82, '#98a8b8'); R(44, 24, 10, 82, '#ccd6de'); R(106, 24, 10, 82, '#66758a'); for (let y = 32; y < 104; y += 8) R(44, y, 72, 1, '#7a899a'); disc(80, 24, 36, 7, '#66758a'); disc(80, 23, 34, 5, '#ccd6de'); R(44, 42, 72, 44, '#33415a'); R(44, 42, 72, 2, '#f6c64d'); R(44, 84, 72, 2, '#f6c64d'); g.save(); g.scale(2, 2); text('APP', 25, 30, '#ffffff'); g.restore(); R(88, 54, 2, 10, '#f6c64d'); R(98, 54, 2, 10, '#f6c64d'); R(88, 52, 12, 2, '#f6c64d'); R(84, 63, 20, 14, '#f6c64d'); R(93, 67, 2, 6, '#1b2433'); lens(112 + Math.cos(a) * 12, 84 + Math.sin(a) * 6, '#04060b'); },
  recipe(t) { const p = cycle(t, 6), k = ramp01(p, .25, .6), ok = k >= 1; disc(74, 112, 60, 5, '#7fb6c6'); card(28, 10, 76, 100); text('RECIPE', 54, 18, '#1b2433'); [58, 48, 60, 52, 60, 40].forEach((w, i) => { const y = 32 + i * 12; R(34, y, 3, 3, '#f6c64d'); R(41, y, w - 4, 3, i === 3 ? '#f0605a' : '#98a8b8'); }); R(41, 68, 48 * k, 3, '#2f7f3f'); if (!ok) { const x = 41 + 48 * k; for (let i = 0; i < 14; i++) R(x + i, 66 - i, 4, 4, i < 3 ? '#1b2433' : i > 11 ? '#f0605a' : '#e8962a'); } else tick(93, 65); tux(130, 112, t, ok); },
  passon(t) { const p = cycle(t, 7), C = ['#3a7fc0', '#e8962a', '#8a5cc7'], n = p < .3 ? 1 : p < .6 ? 2 : 3; for (let i = 0; i < 3; i++) { const x = 4 + i * 54, on = i < n; disc(x + 22, 88, 8, 8, '#e8b58a'); disc(x + 22, 83, 8, 4, '#5b3a22'); R(x + 9, 97, 27, 20, C[i]); if (!on) continue; card(x, 14, 44, 62); for (let j = 0; j < 3 + i; j++) R(x + 6, 24 + j * 7, 30 - (j % 2) * 7, 3, j < 3 ? '#98a8b8' : C[j - 2]); plate('GPL', x + 22, 63, '#1f6b49'); if (i < n - 1) { R(x + 45, 43, 6, 3, '#1b2433'); R(x + 48, 41, 2, 7, '#1b2433'); R(x + 50, 43, 2, 3, '#1b2433'); } } },
  bsd78(t) { const p = leg(t, 'bsd78', TOMAC, DUSK), a = p > 0 && !calm.matches ? t * 3 : 0; box(30, 6, 36, 60, '#ccd6de'); R(33, 9, 30, 32, '#33415a'); [[41, 18], [55, 31]].forEach(([x, y]) => { disc(x, y, 6, 6, '#98a8b8'); disc(x, y, 2, 2, '#1b2433'); R(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 1, 1, '#1b2433'); }); for (let i = 0; i < 6; i++) R(35 + i * 4, 46, 2, 2, p > 0 && hash(i, Math.floor(calm.matches ? 1 : t * 3)) > .4 ? '#f6c64d' : '#66758a'); plate('BSD', 48, 53, '#cf3a3f'); },
  cube(t) { const p = leg(t, 'cube', TOMAC, DUSK); box(10, 34, 32, 32, '#10141c'); R(14, 40, 24, 2, '#33415a'); for (let i = 0; i < 4; i++) R(14, 48 + i * 4, 24, 1, '#33415a'); monitor(50, 16, 38, 28, ['#1b2433', '#10141c', '#33415a'], (x, y, w, h) => { R(x, y, w, h, p > .1 ? '#98a8b8' : '#0b1626'); if (p > .3) { R(x + 3, y + 3, w - 14, h - 8, '#ffffff'); R(x + 3, y + 3, w - 14, 3, '#1b2433'); } }); },
  buy(t) { const p = leg(t, 'buy', TOMAC, DUSK), k = ease(ramp01(p, .1, 1)), x = 6 + k * 14; disc(62, 44, 14, 16, '#cf3a3f'); disc(74, 44, 14, 16, '#cf3a3f'); disc(58, 38, 3, 4, '#f59a90'); R(67, 20, 2, 9, '#5b3a22'); disc(74, 22, 5, 3, '#57a644'); box(x, 36, 24, 24, '#10141c'); R(x + 4, 41, 16, 2, '#33415a'); R(x + 4, 48, 16, 1, '#33415a'); },
  osx(t) { const p = leg(t, 'osx', TOMAC, DUSK); monitor(14, 8, 68, 44, METAL, (x, y, w, h) => { R(x, y, w, h, p > .1 ? '#3a7fc0' : '#0b1626'); if (p < .1) return; disc(x + 40, y + h, 40, 16, '#76b2e8'); R(x, y, w, 4, '#ffffff'); if (p > .4) { R(x + 14, y + 9, 32, 17, '#f7fbfa'); R(x + 14, y + 9, 32, 4, '#ccd6de'); } R(x + 14, y + h - 7, 36, 7, '#ccd6de'); C5.slice(0, 4).forEach((c, i) => R(x + 17 + i * 8, y + h - 6, 5, 5, c)); }); },
  pocket(t) { const p = leg(t, 'pocket', TOMAC, DUSK), on = i => p > .1 + i * .3; box(8, 14, 36, 48, '#1b2433'); R(11, 18, 30, 40, on(1) ? '#76c8e8' : '#0b1626'); box(50, 24, 20, 38, '#1b2433'); R(52, 28, 16, 29, on(0) ? '#93cc52' : '#0b1626'); if (on(0)) for (let i = 0; i < 6; i++) R(54 + i % 3 * 5, 31 + (i >> 1 & 2) * 3, 3, 3, C5[i % 4]); R(79, 26, 8, 36, '#cf3a3f'); box(76, 36, 14, 16, '#1b2433'); R(78, 38, 10, 12, on(2) ? '#f6c64d' : '#0b1626'); }
});
/* the web twice: every house tied to one tower, or the houses tied to each other */
Object.assign(PICS, {
  mine(t) { const p = cycle(t, 6); monitor(26, 6, 108, 66, METAL, (x, y, w, h) => { R(x, y, w, h, '#16355c'); C5.slice(0, 4).forEach((c, i) => { const k = ease(ramp01(p, .05 + i * .12, .2 + i * .12)); if (k > 0) box(x + 8 + i * 24, y + 10 - (1 - k) * 14, 18, 18, c); }); [0, 1, 2].forEach(i => { if (p > .55 + i * .08) sheet(x + 20 + i * 24, y + 38, C5[i]); }); }); },
  theirs(t) { monitor(6, 40, 46, 30, METAL, (x, y, w, h) => { R(x, y, w, h, '#3a7fc0'); R(x + 5, y + 5, w - 10, h - 10, '#f7fbfa'); R(x + 5, y + 5, w - 10, 4, '#f0605a'); }); R(56, 64, 40, 2, '#1b2433'); box(96, 6, 54, 86, '#33415a'); for (let i = 0; i < 3; i++) { R(101, 12 + i * 26, 44, 21, '#1b2433'); C5.slice(0, 2).forEach((c, j) => sheet(104 + j * 17, 14 + i * 26, C5[(i + j) % 4])); disc(141, 17 + i * 26, 1, 1, '#93cc52'); } for (let i = 0; i < 2; i++) { const q = calm.matches ? .3 + i * .45 : (t * .3 + i / 2) % 1; R(56 + q * 34, 58, 8, 8, '#ffffff'); R(57 + q * 34, 59, 6, 4, C5[i]); } }
});
/* what goes wrong with proprietary software: six real cases, and one rescue */
const eye = (x, y, a, r = 9) => { disc(x, y, r + 5, r - 2, '#ffffff'); disc(x + Math.cos(a) * 4, y + Math.sin(a) * 2, r - 4, r - 4, '#b3202a'); disc(x + Math.cos(a) * 5, y + Math.sin(a) * 2, 2, 2, '#1b2433'); };
const wall160 = c => R(0, 0, 160, 100, c), page = (x, y) => { R(x, y, 11, 13, '#ffffff'); R(x + 2, y + 3, 7, 1, '#3a7fc0'); R(x + 2, y + 6, 7, 1, '#98a8b8'); R(x + 2, y + 9, 4, 1, '#98a8b8'); };
const browser = (x, y, w, h, c) => { R(x + 2, y + 2, w, h, '#00000040'); R(x, y, w, h, c); R(x, y, w, 9, '#ccd6de'); ['#f0605a', '#f6c64d', '#93cc52'].forEach((k, i) => R(x + 4 + i * 6, y + 3, 3, 3, k)); R(x + 24, y + 2, w - 30, 5, '#ffffff'); };
const bigX = (x, y, n, c) => { for (let i = 0; i < n; i++) { R(x + i, y + i, 4, 4, c); R(x + n - 1 - i, y + i, 4, 4, c); } };
const jigsaw = (x, y, c) => { R(x, y, 26, 26, c); disc(x + 13, y - 3, 5, 5, c); disc(x + 29, y + 13, 5, 5, c); disc(x + 13, y + 24, 5, 5, '#ccd6de'); disc(x + 1, y + 13, 5, 5, '#ccd6de'); };
const hop = (x, y, w, h, t) => { R(x, y, w, h, '#76c8e8'); R(x, y + h - 10, w, 10, '#57a644'); const s = calm.matches ? .5 : t * .6 % 1, X = x + 26, Y = y + h - 20 - Math.round(Math.sin(s * 3.14) * 14); R(X, Y, 9, 10, '#e8762a'); R(X + 5, Y + 2, 2, 2, '#ffffff'); R(x + w - 14 - s * (w - 30), y + h - 16, 6, 6, '#b3202a'); [0, 1, 2].forEach(i => disc(x + 44 + i * 14, y + 14, 2, 2, '#f6c64d')); };
const waddle = (x, y, c, t) => { const b = calm.matches ? 0 : Math.round(Math.sin(t * 5 + x)); disc(x, y - 7, 6, 8, c); disc(x, y - 5, 4, 5, '#ffffff'); disc(x, y - 15, 5, 5, c); R(x - 2, y - 17, 1, 2, '#ffffff'); R(x + 2, y - 17, 1, 2, '#ffffff'); R(x - 2, y - 14, 5, 2, '#f6a23a'); R(x - 5 + b, y, 4, 2, '#f6a23a'); R(x + 2 + b, y, 4, 2, '#f6a23a'); };
Object.assign(PICS, {
  spyweb(t) { wall160('#33415a'); browser(8, 14, 74, 66, '#f7fbfa'); for (let i = 0; i < 5; i++) R(14, 30 + i * 9, 60 - i % 2 * 16, 3, i ? '#ccd6de' : '#3a7fc0'); for (let i = 0; i < 3; i++) { const p = calm.matches ? .2 + i * .3 : (t * .22 + i / 3) % 1, x = 78 + p * 58, y = 62 + Math.sin(p * 3.14) * -8; p < .7 ? page(x, y) : (disc(x + 5, y + 7, 5, 5, '#8a5a12'), disc(x + 5, y + 7, 4, 4, '#fde07a')); } for (let i = 0; i < 4; i++) { disc(142, 88 - i * 4, 11, 3, '#8a5a12'); disc(142, 87 - i * 4, 11, 3, '#f6c64d'); } R(92, 8, 40, 26, '#e8762a'); for (let i = 0; i < 14; i++) R(92 + i * 1.5, 34 + i, 40 - i * 3, 1, '#e8762a'); eye(112, 24, calm.matches ? 2.6 : 3.1 + Math.sin(t) * .9); },
  spytv(t) { wall160('#4a3358'); R(0, 84, 160, 16, '#2c1d36'); R(46, 80, 68, 5, '#1b2433'); monitor(26, 22, 108, 52, METAL, (x, y, w, h) => { R(x, y, w, h, '#76c8e8'); disc(x + 82, y + 14, 8, 8, '#f6c64d'); disc(x + 20, y + h, 36, 14, '#57a644'); disc(x + 84, y + h, 40, 18, '#93cc52'); const b = calm.matches ? 0 : Math.abs(Math.sin(t * 3)) * 5; disc(x + 48, y + 34 - b, 9, 9, '#e8762a'); R(x + 44, y + 31 - b, 2, 3, '#ffffff'); R(x + 50, y + 31 - b, 2, 3, '#ffffff'); const s = calm.matches ? .6 : t * .4 % 1; R(x, y + s * (h - 2), w, 2, '#f0605a'); }); eye(80, 11, calm.matches ? 1.5 : 1.57 + Math.sin(t * 1.2), 10); if (calm.matches || t % 1 < .6) disc(142, 12, 3, 3, '#f0605a'); },
  olddisc(t) { wall160('#8fb9c9'); R(0, 84, 160, 16, '#7d4c2a'); const p = cycle(t, 6), k = ease(ramp01(p, .1, .4)), bad = p > .5, x = 28 + k * 30; disc(x, 62, 19, 19, '#98a8b8'); disc(x, 62, 18, 18, '#e2e9ee'); const a = calm.matches ? 1 : t * 4; for (let i = 5; i < 17; i++) { R(x + Math.cos(a) * i, 62 + Math.sin(a) * i, 2, 2, '#76c8e8'); R(x - Math.cos(a) * i, 62 - Math.sin(a) * i, 2, 2, '#f59ac0'); } disc(x, 62, 4, 4, '#98a8b8'); disc(x, 62, 2, 2, '#8fb9c9'); box(58, 38, 24, 46, '#66758a'); R(58, 60, 3, 5, '#1b2433'); R(64, 44, 13, 2, '#33415a'); disc(76, 78, 1, 1, bad ? '#f0605a' : '#93cc52'); monitor(90, 20, 60, 44, METAL, (x, y, w, h) => { R(x, y, w, h, bad ? '#1b2433' : '#3a7fc0'); bad ? (bigX(x + 21, y + 6, 14, '#f0605a'), text('GAME BLOCKED', x + 7, y + h - 12, '#ffffff')) : text('LOADING', x + 16, y + 20, '#ffffff'); }); },
  offcar(t) { wall160('#2b3a52'); R(0, 84, 160, 16, '#1b2433'); const p = cycle(t, 6), off = p > .55; monitor(12, 12, 96, 60, METAL, (x, y, w, h) => { if (off) { R(x, y, w, h, '#0b0f18'); text('SERVER OFF', x + 29, y + 27, '#f0605a'); return; } R(x, y, w, 30, '#f59a6a'); disc(x + 70, y + 26, 12, 12, '#fde07a'); R(x, y + 30, w, h - 30, '#57a644'); for (let j = 30; j < h; j++) { const q = 6 + (j - 30) * 1.3; R(x + 48 - q, y + j, q * 2, 1, '#475a6c'); if ((j + Math.floor(t * 24)) % 10 < 5) R(x + 47, y + j, 2, 1, '#ffffff'); } R(x + 38, y + 43, 20, 6, '#cf3a3f'); R(x + 41, y + 39, 14, 5, '#cf3a3f'); R(x + 43, y + 40, 10, 3, '#76c8e8'); R(x + 38, y + 49, 5, 4, '#10141c'); R(x + 53, y + 49, 5, 4, '#10141c'); }); box(124, 24, 26, 60, '#66758a'); for (let i = 0; i < 3; i++) { R(128, 29 + i * 9, 18, 5, '#1b2433'); R(143, 31 + i * 9, 2, 2, off ? '#f0605a' : '#93cc52'); } R(131, 60, 12, 18, '#1b2433'); R(133, off ? 69 : 62, 8, 7, off ? '#f0605a' : '#93cc52'); },
  noflash(t) { wall160('#3a7fc0'); const p = cycle(t, 6), dead = p > .5; browser(20, 8, 120, 84, '#ccd6de'); if (!dead) hop(24, 20, 112, 68, t); else { jigsaw(66, 32, '#7a899a'); R(48, 68, 64, 13, '#b3202a'); text('BLOCKED', 67, 72, '#ffffff'); } },
  iceout(t) { wall160('#a5dcf2'); disc(34, 74, 44, 30, '#d8f0fa'); disc(124, 76, 52, 36, '#c4e6f4'); R(0, 72, 160, 28, '#ffffff'); disc(40, 72, 22, 18, '#e4eef4');  for (let i = 0; i < 4; i++) R(22 + i, 60 + i % 2 * 5, 34, 1, '#b8ccd8'); disc(40, 72, 7, 9, '#33415a'); R(17, 73, 47, 18, '#ffffff'); const p = cycle(t, 8); [['#3a7fc0', 76, 80], ['#e8762a', 94, 90], ['#8a5cc7', 60, 93], ['#57a644', 112, 82], ['#e45a9a', 28, 90]].forEach(([c, x, y], i) => { const gone = i > 3 ? 2 : .3 + i * .1; if (p < gone) waddle(x, y, c, t); else { R(x - 5, y + 1, 4, 1, '#b8ccd8'); R(x + 2, y + 1, 4, 1, '#b8ccd8'); if (p < gone + .05) disc(x, y - 8, 7, 7, '#e4eef4'); } }); R(137, 64, 3, 26, WOOD[2]); R(120, 50, 37, 17, WOOD[1]); R(121, 51, 35, 15, WOOD[3]); text(p > .3 ? 'CLOSED' : 'WELCOME', p > .3 ? 127 : 125, 56, '#ffffff'); for (let i = 0; i < 24; i++) R(hash(i, 95) * 160 + Math.sin(t + i) * 3, (hash(i, 96) * 100 + (calm.matches ? 0 : t * 9)) % 100, 1, 1, '#ffffff'); },
  ruffle(t) { const p = cycle(t, 6), on = p > .35; browser(8, 14, 120, 84, '#ccd6de'); if (on) hop(12, 26, 112, 68, t); else { jigsaw(54, 40, '#7a899a'); for (let i = 0; i < 5; i++) { const a = t * 3 + i * 1.257; R(68 + Math.cos(a) * 30, 53 + Math.sin(a) * 24, 3, 3, '#f6c64d'); } } if (on) { disc(124, 20, 11, 11, '#ffffff'); disc(124, 20, 9, 9, '#2f7f3f'); tick(120, 17); } tux(142, 116, t, on); }
});
const C5 = ['#f0605a', '#f6c64d', '#93cc52', '#76c8e8', '#e8762a'];
/* where apps come from: a parcel follows the road from its source to the PC */
const DEPOT = (x, y, w, name, c) => { R(x, y + 12, w, 32, mix(c, '#000000', .25)); for (let i = 0; i < 12; i += 2) R(x - 1 + i / 2, y + 10 - i, w + 2 - i, 2, i % 4 ? c : mix(c, '#ffffff', .25)); R(x, y + 12, w, 11, '#0f1d33'); text(name, Math.round(x + (w - name.length * 4 + 1) / 2), y + 15, '#ffffff'); R(x + w / 2 - 11, y + 27, 22, 17, '#1b2433'); [-10, 0].forEach((a, i) => crate(Math.round(x + w / 2 + a), y + 31, C5[i], 9)); },
  ROAD = (pts, on, c = '#f6c64d') => pts.slice(1).forEach(([x, y], i) => { const [a, b] = pts[i], n = Math.max(Math.abs(x - a), Math.abs(y - b)); R(Math.min(a, x) - 3, Math.min(b, y) - 3, Math.abs(x - a) + 7, Math.abs(y - b) + 7, on ? mix(c, '#000000', .45) : '#4a3a3a'); for (let k = 2; k < n; k += 6) R(lerp(a, x, k / n), lerp(b, y, k / n), 2, 2, on ? c : '#76625e'); }),
  ALONG = (pts, p) => { const L = pts.slice(1).map(([x, y], i) => Math.abs(x - pts[i][0]) + Math.abs(y - pts[i][1])); let d = p * L.reduce((a, b) => a + b); for (let i = 0; i < L.length; i++) { if (d <= L[i]) return [lerp(pts[i][0], pts[i + 1][0], d / L[i]), lerp(pts[i][1], pts[i + 1][1], d / L[i])]; d -= L[i]; } return pts.at(-1); },
  PARCEL = (pts, p, c) => { if (p <= 0 || p >= 1) return; const [x, y] = ALONG(pts, p); box(x - 6, y - 6, 13, 12, c); R(x - 1, y - 6, 2, 12, '#ffffff'); };
const WINROADS = [[[46, 52], [46, 88], [100, 88], [100, 118]], [[154, 52], [154, 88], [100, 88], [100, 118]]];
Object.assign(PICS, {
  winmap(t) { const k = calm.matches ? 1 : Math.floor(t / 3) % 2, p = calm.matches ? 1 : ramp01(t % 3 / 3, .05, .75), r = WINROADS[k]; WINROADS.forEach(a => ROAD(a, calm.matches)); if (!calm.matches) ROAD(r, true, k ? '#f0605a' : '#76c8e8'); DEPOT(8, 6, 76, 'MICROSOFT STORE', '#3a9cd0'); [[112, 6], [142, 14], [170, 4]].forEach(([x, y], i) => { box(x, y, 28, 36, '#f7fbfa'); R(x, y, 28, 7, '#98a8b8'); R(x + 2, y + 2, 2, 2, '#f0605a'); R(x + 4, y + 11, 20, 2, '#ccd6de'); R(x + 4, y + 15, 14, 2, '#ccd6de'); R(x + 4, y + 22, 20, 9, C5[(i * 2) % 5]); text('.EXE', x + 7, y + 24, '#0f1d33'); });
    PARCEL(r, p, k ? '#f0605a' : '#76c8e8'); monitor(70, 118, 60, 38, METAL, (x, y, w, h) => { put(WALL, x - 26, y - 12); R(x, y + h - 6, w, 6, '#dcebf5'); [0, 3].forEach(a => [0, 3].forEach(b => R(x + 27 + a, y + h - 6 + b, 2, 2, '#1668c4'))); if (p >= 1) { box(x + 24, y + 10, 13, 12, k ? '#f0605a' : '#76c8e8'); R(x + 29, y + 10, 2, 12, '#ffffff'); } }); },
});

// Three neighbouring plots, 240x160 each. Side by side they join into one garden: the Unix root and its sparks run across all three.
const plotArt = {};
const plot = (name, front) => { const save = g, c = plotArt[name] ||= (() => { const c = document.createElement('canvas'); c.width = 240; c.height = 160; g = pen(c); R(0, 0, 240, 160, '#a9dcea'); const hill = (h, base, col) => { for (let x = 0; x < 240; x++) R(x, base - Math.round(Math.sin(x / 240 * 6.283 * h) * 7), 1, 60, col); }; hill(1, 86, '#8fcbd0'); hill(2, 95, '#79b98f'); R(0, 104, 240, 56, '#3a2419'); for (let i = 0; i < 260; i++) R(hash(i, 60) * 240, 110 + hash(i, 61) * 50, 2, 1, hash(i, 62) > .5 ? '#4b3022' : '#2c1a12'); R(0, 102, 240, 6, LEAF[2]); R(0, 102, 240, 1, LEAF[4]); for (let x = 0; x < 240; x += 2) R(x, 108, 1, 1 + hash(x, 63) * 3, LEAF[2]); front(); g = save; return c; })(); g = save; g.drawImage(c, 0, 0); };
const foliage = (x, y, r, fam, n) => { for (let i = 0; i < n; i++) { const a = hash(i, x) * 6.283, q = Math.sqrt(hash(x + 1, i)) * r, sp = LOBE[fam][2 + Math.floor(hash(i, x + 2) * 3)]; put(sp, x + Math.cos(a) * q * 1.2 - sp.width / 2, y + Math.sin(a) * q * .75 - sp.height / 2); } };
const plate = (s, x, y, c = '#0f1d33', ink = '#ffffff') => { const w = s.length * 4 + 5; R(x - w / 2, y, w, 9, c); text(s, Math.round(x - w / 2) + 3, y + 2, ink); };
const sparks2 = (from, to, t) => { for (let x = from; x < to; x += 6) R(x, 140, 3, 1, '#a9824a'); for (let y = 138; y > 110; y -= 6) R(120, y, 1, 3, '#a9824a'); for (let i = 0; i < 4; i++) { const p = calm.matches ? i / 4 : (t * .12 + i / 4) % 1, len = 120 + 28, d = p * len; if (d < 120) R(d - 1, 139, 3, 3, '#ffe894'); else R(119, 140 - (d - 120), 3, 3, '#ffe894'); } };
Object.assign(PICS, {
  bsd(t) { plot('bsd', () => { limb(120, 142, 120, 104, 6, 12, 1, .5); limb(120, 142, 76, 128, 4, 1, 1, .4); limb(120, 142, 168, 130, 4, 1, 1, .4); limb(120, 106, 120, 48, 15, 6, 1, .5); limb(118, 82, 56, 52, 7, 3, 1, .3); limb(122, 76, 186, 50, 7, 3, 1, .3); foliage(56, 44, 22, 'debian', 22); foliage(186, 42, 22, 'redhat', 22); foliage(120, 28, 20, 'suse', 20); disc(120, 143, 13, 9, '#7a4a14'); disc(118, 141, 10, 6, '#d8952c'); disc(116, 139, 5, 3, '#ffe08a'); });
    const s = i => calm.matches ? 0 : Math.round(Math.sin(t * 1.4 + i)); R(40, 60, 1, 12, WOOD[2]); { const x = 40 + s(0), y = 72; R(x - 11, y + 2, 22, 7, '#1b2433'); R(x - 12, y + 5, 6, 8, '#1b2433'); R(x + 6, y + 5, 6, 8, '#1b2433'); R(x - 8, y + 4, 1, 3, '#ffffff'); R(x - 9, y + 5, 3, 1, '#ffffff'); R(x + 6, y + 4, 1, 1, '#f0605a'); R(x + 8, y + 5, 1, 1, '#76c8e8'); R(x + 6, y + 6, 1, 1, '#93cc52'); }
    R(196, 58, 1, 12, WOOD[2]); { const x = 196 + s(2), y = 70; R(x - 10, y, 20, 13, '#66758a'); R(x - 9, y + 1, 18, 11, '#76c8e8'); R(x - 9, y + 8, 18, 4, '#3a9ad2'); R(x - 13, y + 13, 26, 2, '#ccd6de'); }
    plate('FREEBSD', 56, 36); plate('OPENBSD', 186, 34); plate('NETBSD', 120, 20); plate('UNIX', 120, 151, '#f6c64d', '#0f1d33'); for (let x = 136; x < 240; x += 6) R(x, 140, 3, 1, '#a9824a'); },
  tree(t) { plot('tree', () => { limb(120, 98, 120, 38, 30, 10, 1, .5); limb(116, 82, 40, 52, 11, 4, 1, .3); limb(124, 78, 202, 50, 11, 4, 1, .3); limb(118, 56, 84, 34, 7, 3, 1, .3); limb(122, 54, 158, 32, 7, 3, 1, .3); R(98, 105, 44, 12, '#3a2419'); R(98, 105, 44, 3, LEAF[2]); for (let x = 98; x < 142; x += 2) R(x, 108, 1, 1 + hash(x, 63) * 3, LEAF[2]); foliage(38, 46, 23, 'debian', 30); foliage(204, 44, 23, 'redhat', 30); foliage(80, 28, 19, 'suse', 24); foliage(162, 27, 19, 'arch', 24); foliage(120, 25, 15, 'nixos', 16); });
    sparks2(0, 240, t); plate('LINUX', 120, 66, '#f6c64d', '#0f1d33'); tux(168, 104, t, true); },
  hurd(t) { plot('hurd', () => { for (let y = 6; y < 62; y++) { const w = Math.round(58 * Math.sqrt(1 - (1 - Math.min(1, (y + 4) / 40)) ** 2)); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(120 - w, 42 + y, 2 * w, 1); R(120 - w, 42 + y, 1, 1, '#ffffff'); R(119 + w, 42 + y, 1, 1, '#ffffff'); } R(62, 102, 116, 2, '#ffffff'); });
    sparks2(0, 120, t); const n = [['FILES', 82, 84], ['DISK', 100, 66], ['NET', 140, 66], ['USERS', 158, 84]]; n.forEach(([s, x, y], i) => { const p = calm.matches ? .5 : (t * .5 + i * .25) % 1; for (let j = 1; j < 6; j++) R(lerp(120, x, j / 6), lerp(94, y, j / 6), 1, 1, '#0f1d33'); R(lerp(120, x, p) - 1, lerp(94, y, p) - 1, 2, 2, '#ffffff'); }); n.forEach(([s, x, y], i) => { const b = calm.matches ? 0 : Math.round(Math.sin(t * 2 + i)); put(LOBE.plain[1], x - 5, y - 10 + b); plate(s, x, y - 2); });
    put(SEED, 116, 90); const p = calm.matches ? .6 : (t % 5) / 5, on = p > .3 && p < .8, x = 130; box(x, 18 - (on ? 1 : 0), 14, 11, '#6d8296'); R(x - 7, on ? 22 : 18, 7, 2, '#6d8296'); R(x + 14, 19, 3, 7, '#4a586c'); if (on) for (let i = 0; i < 5; i++) { const f = (t * 1.6 + i / 5) % 1; R(x - 9 - (i % 2) * 2, 25 + f * 62, 1, 2, '#2070a8'); } R(26, 76, 2, 28, WOOD[2]); plate('SINCE 1990', 34, 72, '#8a5a34'); } });
/* packages as gems: dug up raw, cut in a workshop, sold in a shop. A case around a gem means it brings its own parts */
const GEM = (x, y, c) => { [5, 9, 11, 11, 9, 7, 5, 3, 1].forEach((w, j) => { R(x - (w - 1) / 2, y - 4 + j, w, 1, j < 2 ? mix(c, '#ffffff', .45) : c); if (j > 1 && w > 2) R(x + (w - 1) / 2 - (w > 5 ? 2 : 0), y - 4 + j, w > 5 ? 3 : 1, 1, mix(c, '#000000', .3)); }); R(x - 3, y - 2, 2, 2, '#ffffff'); },
  RAWGEM = (x, y, c) => { disc(x, y, 6, 5, '#4a586c'); disc(x - 1, y - 1, 5, 4, '#7c8a9c'); R(x - 3, y - 2, 3, 2, c); R(x + 1, y, 3, 2, c); R(x - 2, y + 2, 2, 1, mix(c, '#ffffff', .4)); },
  CASED = (x, y, c, rim) => { R(x - 9, y - 8, 18, 17, rim); R(x - 8, y - 7, 16, 15, '#e8f5f8'); GEM(x, y, c); R(x - 9, y + 7, 18, 2, mix(rim, '#000000', .3)); };
// Lit masonry, after the pixelcore method: courses of blocks (material), one tilt per block (form), and lamps that reach what faces them (light).
// mat(x, y) names the stuff there or null. A lamp is [x, y, reach, strength]. Every block takes one whole step of its ramp, so there is no speckle.
const STUFF = { rock: [['#1a2136', '#242e47', '#313e5a', '#435270', '#5a6b88', '#7787a0'], ['#241f2e', '#40333c', '#6b4d41', '#9a6c45', '#c9934f', '#f0c46c'], 9, 15], back: [['#0d1220', '#121929', '#182134', '#202b41', '#2a3750', '#35445f'], ['#17131d', '#2c2028', '#4f362d', '#7d5434', '#ad783d', '#dba850'], 7, 11],
  loam: [['#23150f', '#302018', '#3f2a1f', '#513728', '#664633', '#7d5941'], ['#2a1810', '#47291a', '#6e4224', '#9a6230', '#c98a42', '#eebb62'], 8, 13], clay: [['#22131a', '#301c25', '#402733', '#523341', '#674252', '#7f5465'], ['#2c141a', '#4c2424', '#78402c', '#a56034', '#cf8843', '#f0b862'], 9, 14], deep: [['#1d0b10', '#2c1016', '#3f151c', '#561b22', '#70242a', '#8c3032'], ['#2f0d0f', '#551614', '#872619', '#b9401f', '#e4682a', '#ffa045'], 10, 16] },
  lamplit = (w, h, mat, lamps, day = () => 0) => make(w, h, (x, y) => { const m = mat(x, y); if (!m) return null; if (m[0] === '#') return m; const [cold, warm, ch, cw] = STUFF[m], row = Math.floor((y + noise(x / 26, ch) * 5) / ch), off = Math.floor(hash(row, ch) * cw), col = Math.floor((x + off) / cw), yy = (y + noise(x / 26, ch) * 5) - row * ch, xx = x + off - col * cw;
    const cx = (col + .5) * cw - off, cy = (row + .5) * ch, tx = (hash(col, row) - .5) * .9, ty = (hash(row, col + 9) - .5) * .9 - (yy < 2 ? .7 : yy >= ch - 1 ? -.7 : 0), albedo = .2 + hash(col + 3, row + 5) * .1 + day(cx, cy); let l = 0;
    for (const [lx, ly, reach, power] of lamps) { const dx = lx - cx, dy = ly - cy, d = Math.hypot(dx, dy); if (d < reach) l += power * (1 - d / reach) ** 1.4 * clamp((dx * tx + dy * ty) / (d + 6) + .75, .1, 1.3); }
    const joint = (yy >= ch - 1 || xx < 1) ? .13 : 0, v = albedo + l * .8 - joint - ty * .1; return (l > .2 ? warm : cold)[clamp(Math.floor(v * 6), 0, 5)]; }),
  LANTERN = (x, y) => { R(x, y - 7, 1, 4, METAL[1]); R(x - 3, y - 3, 7, 2, METAL[1]); R(x - 2, y - 1, 5, 6, '#ffd76a'); R(x - 1, y, 3, 4, '#fff6cf'); R(x - 3, y + 5, 7, 2, METAL[0]); },
  POST = (x, y, h, side) => { R(x, y, 5, h, WOOD[2]); R(side > 0 ? x + 3 : x, y, 2, h, WOOD[4]); R(side > 0 ? x : x + 4, y, 1, h, WOOD[0]); };
const LANES = [['SNAP', 24, '#e8762a', 'SNAP', 'SNAP', '#e8762a'], ['UBUNTU', 72, '#c0508a', 'APT'], ['MINT', 120, '#57a644', 'APT'], ['FLATHUB', 168, '#3a9cd0', 'FLATPAK', 'FLAT', '#3a9cd0'], ['FEDORA', 216, '#5a78d8', 'DNF']],
  SHOPS = [['ubuntu', 'APP CENTER', 48, 84, [0, 1], '#c0508a'], ['mint', 'SOFTWARE MANAGER', 132, 74, [2, 3], '#57a644'], ['fedora', 'SOFTWARE', 204, 62, [3, 4], '#5a78d8']];
let mapSel = 'all', mineArt;
const FINISHED = (l, x, y) => l[4] ? CASED(x, y, '#f6c64d', l[5]) : GEM(x, y, l[2]);
const mineTop = x => 8 + Math.round(noise(x / 14, 5) * 9), mineHole = (x, y) => y < 82 && y > 38 && ((x - 120) / 47) ** 2 + ((y - 82) / 44) ** 2 < 1;
const mineRock = lamplit(240, 88, (x, y) => y < mineTop(x) || y > 79 + noise(x / 9, 8) * 8 ? null : mineHole(x, y) ? ((x - 120) / 30) ** 2 + ((y - 82) / 28) ** 2 < 1 ? '#0a0d18' : 'back' : 'rock', [[146, 51, 58, 1.2], [30, 50, 34, .3], [208, 48, 34, .3]], (x, y) => clamp(.34 - (y - 10) / 60));
const mineFace = () => { if (mineArt) return mineArt; const old = g; mineArt = canvas(240, 88); g = pen(mineArt); put(mineRock, 0, 0);
  for (let x = 0; x < 240; x += 2) { const top = mineTop(x), n = 3 + Math.floor(hash(x >> 2, 4) * 3); R(x, top - 1, 2, n, LEAF[2]); R(x, top - 1, 2, 1, LEAF[4]); R(x, top + n - 1, 2, 1, LEAF[0]); }
  POST(74, 41, 41, 1); POST(161, 41, 41, -1); R(70, 35, 100, 6, WOOD[2]); R(70, 35, 100, 1, WOOD[4]); R(100, 39, 66, 2, WOOD[4]); R(70, 41, 100, 1, WOOD[0]); for (let x = 72; x < 168; x += 9) R(x, 83, 6, 2, WOOD[1]); R(70, 81, 100, 2, METAL[1]); R(112, 81, 52, 1, METAL[3]);
  [[16, 34, 0], [40, 60, 3], [20, 70, 2], [52, 28, 4], [186, 30, 1], [204, 60, 2], [226, 38, 0], [186, 71, 4], [228, 71, 3]].forEach(([x, y, i]) => { disc(x + 1, y + 1, 7, 6, '#161c2e'); RAWGEM(x, y, C5[i]); }); LANTERN(146, 49); g = old; return mineArt; };
let depthArt; const depthRock = lamplit(240, 196, (x, y) => { const a = y + 44, room = [64, 124, 184].findIndex(r => x > 84 && x < 226 && a >= r && a < r + 42); return x >= 100 && x < 122 && room < 0 ? (a < 60 ? '#3f2a1f' : '#120c0e') : (room >= 0 ? ['loam', 'clay', 'deep'][room] : a < 114 ? 'loam' : a < 174 ? 'clay' : 'deep'); }, [[146, 32, 62, 1], [146, 92, 62, 1], [186, 176, 74, 1.05]], (x, y) => clamp(.2 - y / 90) - (x > 84 && x < 226 && [64, 124, 184].some(r => y + 44 >= r && y + 44 < r + 42) ? .16 : 0));
Object.assign(PICS, {
  gems(t) { const still = calm.matches, p = (t % 7) / 7, on = shop => mapSel === 'all' || mapSel === shop[0], laneOn = i => SHOPS.some(s => on(s) && s[4].includes(i)) || i === 1 && on(SHOPS[1]), fade = yes => { g.globalAlpha = yes ? 1 : .22; };
    g.drawImage(mineFace(), 0, 0); [[16, 32], [226, 36], [54, 28], [204, 60]].forEach(([x, y], i) => { if (still || Math.sin(t * 2 + i * 1.7) > .5) { R(x + 3, y - 7, 1, 5, '#ffffff'); R(x + 1, y - 5, 5, 1, '#ffffff'); } });
    R(95, 80, 24, 2, '#0a0d18'); tux(106, 80, t); R(98, 47, 16, 4, '#f6c64d'); R(104, 44, 5, 4, '#fff6cf'); { const hit = !still && Math.sin(t * 5) > 0 ? 3 : 0; R(119, 58 + hit, 2, 18, WOOD[3]); R(114, 56 + hit, 13, 3, METAL[3]); } RAWGEM(140, 62, C5[1]); RAWGEM(151, 61, C5[3]); R(134, 66, 24, 11, METAL[1]); R(134, 66, 12, 4, METAL[2]); R(134, 75, 24, 2, METAL[0]); R(132, 64, 28, 3, METAL[2]); R(136, 64, 16, 1, '#ffe894'); disc(139, 79, 2, 2, METAL[3]); disc(153, 79, 2, 2, METAL[3]); plate('THE MINE: RAW CODE', 120, 27, '#f6c64d', '#0f1d33');
    LANES.forEach((l, i) => { const [n, x, c, tool] = l; fade(laneOn(i)); ROAD([[x, 86], [x, 110]], true, c);
      if (i === 1) { const road = [[x, 146], [x, 160], [104, 160], [104, 178]], q = ramp01(p, .4, .68); fade(on(SHOPS[1])); ROAD(road, true, c); if (still) FINISHED(l, 90, 160); else if (q > 0 && q < 1) FINISHED(l, ...ALONG(road, q)); } // Mint takes most of its packages from Ubuntu
      SHOPS.forEach(s => { const k = s[4].indexOf(i); if (k < 0) return; fade(on(s)); const sx = s[2] + (k ? 1 : -1) * (s[0] === 'ubuntu' ? 24 : s[0] === 'mint' ? 12 : 12), road = sx === x ? [[x, 146], [x, 178]] : [[x, 146], [x, 168], [sx, 168], [sx, 178]]; ROAD(road, true, c); if (still) return FINISHED(l, x, 156); const q = ramp01(p, .4, .68); if (q > 0 && q < 1) { const [a, b] = ALONG(road, q); FINISHED(l, a, b); } });
      fade(laneOn(i)); const q = still ? .4 : ramp01(p, 0, .26); if (q > 0 && q < 1) RAWGEM(x, lerp(86, 108, q), c);
      for (let j = 0; j < 6; j++) R(x - 21 + j * 7, 116, 7, 30, mix(c, '#000000', [.44, .36, .4, .33, .42, .48][j])); R(x - 21, 116, 42, 2, mix(c, '#000000', .62)); R(x - 22, 146, 44, 2, '#0f0a10'); R(x - 15, 127, 30, 19, mix(c, '#ffd76a', .45)); for (let j = 0; j < 4; j++) R(x - 23 + j * 2, 114 - j * 2, 46 - j * 4, 2, j % 2 ? c : mix(c, '#ffffff', .3)); plate(n, x, 117); R(x - 13, 128, 26, 18, '#2a2230'); R(x - 13, 141, 26, 5, '#4a3630'); R(x - 1, 128, 3, 2, '#fff6cf'); disc(x - 4, 138, 6, 6, METAL[1]); disc(x - 4, 137, 5, 5, METAL[2]); disc(x - 3, 136, 3, 3, METAL[3]); const a = still ? 0 : t * 6 + i; R(x - 4 + Math.cos(a) * 3, 136 + Math.sin(a) * 3, 2, 2, '#4a586c'); GEM(x + 7, 138, l[4] ? '#f6c64d' : c); if (!still && p > .26 && p < .4) for (let j = 0; j < 4; j++) R(x + 1 + hash(j, Math.floor(t * 12)) * 9, 129 + hash(Math.floor(t * 12), j) * 8, 1, 1, '#ffffff'); });
    LANES.forEach((l, i) => { fade(laneOn(i)); if (!still) plate(l[3], l[1], 151, '#fff6e8', '#0f1d33'); });
    SHOPS.forEach(s => { const [, name, x, w, lanes, c] = s; fade(on(s)); ROAD([[x, 213], [x, 220]], true, c); R(x - w / 2, 178, w, 33, '#fff6e8'); for (let i = 0; i < w; i += 6) R(x - w / 2 + i, 178, Math.min(6, w - i), 6, i % 12 ? '#ffffff' : c); R(x - w / 2, 184, w, 9, mix(c, '#000000', .5)); R(x - w / 2, 193, w, 2, '#d8c6a8'); R(x - w / 2, 208, w, 3, WOOD[3]); R(x - w / 2, 208, w, 1, WOOD[4]); R(x - w / 2, 211, w, 1, '#0f0a10'); text(name, Math.round(x - name.length * 2) + 1, 186, '#ffffff'); FINISHED(LANES[lanes[0]], x - 14, 200); FINISHED(LANES[lanes[1]], x + 14, 200); if (s[0] === 'mint') FINISHED(LANES[1], 104, 200);
      monitor(x - 19, 226, 38, 22, METAL, (a, b, wd, h) => { R(a, b, wd, h, mix(c, '#ffffff', .72)); const k = still ? 1 : Math.floor(t / 7) % 2; FINISHED(LANES[lanes[still || p > .8 ? k : 1 - k]], x, 237); }); if (!still) { const q = ramp01(p, .7, .8); if (q > 0 && q < 1) FINISHED(LANES[lanes[Math.floor(t / 7) % 2]], x, lerp(206, 224, q)); } }); g.globalAlpha = 1; },
  cutnative(t) { const p = cycle(t, 4), y = calm.matches ? 52 : lerp(12, 52, ease(ramp01(p, .1, .5))); R(24, 100, 116, 4, '#9dbac8'); R(26, 46, 108, 56, METAL[1]); for (let i = 0; i < 9; i++) R(28, 48 + i * 6, 104, 6, i % 3 ? METAL[3] : '#bcc9d3'); R(28, 48, 104, 2, METAL[4]); R(28, 98, 104, 3, METAL[2]); [[31, 51], [127, 51], [31, 94], [127, 94]].forEach(([a, b]) => { R(a, b, 3, 3, METAL[1]); R(a, b, 2, 2, METAL[4]); }); [[50, '#76c8e8'], [110, '#f0605a']].forEach(([x, c]) => { disc(x, 76, 14, 13, METAL[4]); disc(x, 75, 14, 13, METAL[1]); g.save(); g.translate(x, 75); g.scale(2, 2); GEM(0, 0, c); g.restore(); }); disc(80, 76, 14, 13, METAL[4]); disc(80, 75, 14, 13, METAL[0]); g.save(); g.translate(80, y + 23); g.scale(2, 2); GEM(0, 0, '#57a644'); g.restore(); if (p > .5) [[62, 60], [98, 60], [80, 55]].forEach(([x, b]) => { R(x, b - 2, 1, 5, '#ffffff'); R(x - 2, b, 5, 1, '#ffffff'); }); plate('YOUR SYSTEM', 80, 108); },
  cutflat(t) { const k = calm.matches ? 1 : Math.floor(t / 2) % 3; [['MINT', 28, '#57a644'], ['UBUNTU', 80, '#c0508a'], ['FEDORA', 132, '#5a78d8']].forEach(([n, x, c], i) => { monitor(x - 18, 70, 36, 24, METAL, (a, b, w, h) => R(a, b, w, h, mix(c, '#ffffff', .6))); if (calm.matches || i === k) CASED(x, 82, '#f6c64d', '#3a9cd0'); plate(n, x, 112); }); R(58, 6, 44, 42, '#3a9cd0'); R(60, 8, 40, 38, '#e8f5f8'); g.save(); g.translate(80, 24); g.scale(2, 2); GEM(0, 0, '#f6c64d'); g.restore(); [66, 76, 86].forEach((x, i) => R(x, 38, 8, 6, ['#98a8b8', '#ccd6de', '#98a8b8'][i])); [28, 80, 132].forEach(x => { for (let i = 0; i < 4; i++) R(lerp(80, x, (i + 1) / 5) - 1, 51 + i * 3, 2, 2, '#3a9cd0'); }); },
  cutsnap(t) { const p = cycle(t, 4), x = calm.matches ? 118 : lerp(52, 118, ease(ramp01(p, .1, .6))); R(6, 22, 64, 82, '#7a3410'); R(8, 24, 60, 78, '#e8762a'); R(8, 24, 60, 14, '#7a3410'); text('SNAP STORE', 18, 29, '#ffffff'); R(20, 46, 36, 56, '#1b2433'); for (let i = 0; i < 6; i++) R(20, 48 + i * 9, 36, 7, i % 2 ? '#2a3348' : '#323d55'); R(20, 46, 36, 3, '#0f1523'); R(33, 60, 10, 10, METAL[3]); R(35, 62, 6, 8, '#1b2433'); R(30, 67, 16, 13, '#e8962a'); R(30, 67, 14, 11, '#f6c64d'); R(30, 67, 14, 1, '#fff6cf'); R(37, 71, 2, 5, '#1b2433'); R(4, 104, 152, 4, METAL[1]); for (let i = 0; i < 19; i++) R(6 + i * 8 + (calm.matches ? 0 : Math.floor(t * 8) % 8), 105, 3, 2, METAL[3]); g.save(); g.translate(x, 84); g.scale(2, 2); CASED(0, 0, '#f6c64d', '#e8762a'); g.restore(); R(82, 24, 68, 26, '#fff6e8'); text('ONE OWNER', 98, 29, '#0f1d33'); text('ONE STORE', 98, 39, '#0f1d33'); },
  cutloose(t) { const s = calm.matches ? 0 : Math.round(Math.sin(t * 2)); R(0, 104, 160, 6, LEAF[2]); R(0, 104, 160, 1, LEAF[4]); R(30, 34, 4, 70, WOOD[2]); R(126, 34, 4, 70, WOOD[2]); for (let i = 0; i < 12; i++) R(24 + i * 10, 24, 10, 14, i % 2 ? '#ffffff' : '#f0605a'); R(26, 80, 108, 8, WOOD[4]); R(26, 88, 108, 3, WOOD[1]); g.save(); g.translate(58, 66); g.scale(2, 2); GEM(0, 0, '#a593d6'); g.restore(); box(86, 54, 32, 25, '#f7fbfa'); R(86, 54, 32, 6, '#98a8b8'); text('.DEB', 95, 66, '#0f1d33'); plate('ASK WHO MADE IT', 80, 44 + s, '#f6c64d', '#0f1d33'); },
  depths(t) { // how deep you dig decides how much can fall on you
    const L = [[20, 'APPS AND UPDATES'], [86, 'SETTINGS AND THEMES'], [146, 'EXTRA SOURCES'], [206, 'SYSTEM FILES']], k = calm.matches ? 0 : Math.floor(t / 3) % 4, m = ease(ramp01(t % 3, 0, .8)), y = calm.matches ? 44 : lerp([44, 104, 164, 224][(k + 3) % 4], [44, 104, 164, 224][k], m);
    if (!depthArt) { const old = g; depthArt = canvas(240, 240); g = pen(depthArt); R(0, 0, 240, 44, '#a9dcea'); R(0, 0, 240, 12, '#8fcfe2'); disc(212, 14, 9, 9, '#fff0a8'); disc(212, 14, 7, 7, '#f6c64d'); for (let x = 0; x < 240; x++) { R(x, 34 - Math.round(Math.sin(x / 34) * 5 + noise(x / 9, 3) * 4), 1, 14, '#8fcbd0'); R(x, 40 - Math.round(Math.sin(x / 21 + 2) * 3), 1, 8, '#79b98f'); }
      put(depthRock, 0, 44); for (let x = 0; x < 240; x += 2) { R(x, 44, 2, 3 + hash(x >> 2, 6) * 4, LEAF[2]); R(x, 44, 2, 1, LEAF[4]); } R(100, 44, 22, 5, '#5c4636');
      [64, 124, 184].forEach((a, i) => { POST(84, a, 40, 1); POST(222, a, 40, -1); R(82, a - 3, 147, 5, WOOD[2]); R(82, a - 3, 147, 1, WOOD[4]); R(82, a + 2, 147, 1, WOOD[0]); R(84, a + 40, 143, 4, WOOD[1]); R(124, a + 40, 98, 1, i < 2 ? WOOD[4] : '#e4682a'); if (i < 2) LANTERN(146, a + 11); }); for (let a = 48; a < 226; a += 7) { R(103, a, 16, 2, WOOD[3]); R(103, a + 2, 16, 1, WOOD[0]); } R(101, 44, 3, 184, WOOD[2]); R(118, 44, 3, 184, WOOD[2]); R(118, 44, 1, 184, WOOD[4]);
      monitor(160, 10, 36, 20, METAL, (a, b, w, h) => { R(a, b, w, h, '#57a644'); R(a, b, w, 5, '#93cc52'); tick(a + 13, b + 6); }); R(158, 44, 42, 1, LEAF[1]); // a panel of sliders, two crates from elsewhere, a sheet of code with lines struck out
      box(166, 78, 46, 26, '#ccd6de'); [[84, 12, 0], [90, 26, 3], [96, 18, 2]].forEach(([a, v, i]) => { R(171, a, 36, 2, METAL[1]); R(171, a, v, 2, C5[i]); R(170 + v, a - 1, 4, 4, C5[i]); }); [[160, 151, '#e8762a', 18], [186, 151, '#3a9cd0', 18], [172, 138, '#a593d6', 18]].forEach(a => crate(...a));
      R(164, 194, 44, 30, '#e8dcc8'); R(164, 194, 44, 1, '#fff6e8'); R(206, 194, 2, 30, '#b99c86'); [199, 204, 209, 214, 219].forEach((a, i) => R(168, a, [30, 22, 34, 16, 27][i], 2, i === 2 ? '#e4682a' : '#4a3630')); g = old; } g.drawImage(depthArt, 0, 0); if (!calm.matches) for (let i = 0; i < 2; i++) if (Math.floor(t * 3 + i * 2) % 5 === 0) R(145, 74 + i * 60, 3, 4, '#ffd76a');
    L.forEach(([a, s], i) => plate(s, i ? 41 : 48, i ? a : 24, ['#1f6b41', '#8a5a12', '#a8420f', '#b3202a'][i])); for (let i = 0; i < 6; i++) { const f = calm.matches ? 1 : ramp01((t * .5 + i * .37) % 1, 0, .7) ** 2; R(130 + (i * 37) % 32, 188 + f * 32, 4, 4, '#8c3032'); R(130 + (i * 37) % 32, 188 + f * 32, 3, 1, '#e4682a'); }
R(126, 32, 4, 13, WOOD[2]); R(126, 32, 1, 13, WOOD[4]); R(124, 35, 8, 3, '#f6c64d'); const foot = Math.round(y); for (let a = 38; a < Math.max(56, foot - 16); a += 3) R(126 - ramp01(a, 38, 50) * 10, a, 2, 2, a % 2 ? '#f6c64d' : '#e8962a'); tux(111, y, t); },
});

const pics = $$('canvas[data-pic]'), seen = new Set(); let ptick = 0;
const drawPic = (c, t) => { T = t; g = pen(c); g.clearRect(0, 0, c.width, c.height); PICS[c.dataset.pic](t); };
const drawPics = ms => { requestAnimationFrame(drawPics); if (calm.matches || ms - ptick < 48) return; ptick = ms; seen.forEach(c => c === end ? animEnd(ms / 1000) : drawPic(c, ms / 1000)); };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { seen.add(e.target); if (e.target !== end) drawPic(e.target, performance.now() / 1000); } else seen.delete(e.target); }), { rootMargin: '80px' });

const end = $('#endstrip'); let endArt, endC, endN, endKey; function drawEnd() { if (endKey === (endKey = innerWidth + '/' + devicePixelRatio)) return; const dpr = devicePixelRatio || 1, k = Math.max(1, Math.round(innerWidth * dpr / (innerWidth < 900 ? 262 : 480))), w = Math.ceil(innerWidth * dpr / k), h = 120; end.width = w; end.height = h; end.style.width = w * k / dpr + 'px'; end.style.height = h * k / dpr + 'px'; endC = Math.round(w / 2); endN = Math.ceil(w / 2); const n = endN; endArt = canvas(w, h); g = pen(endArt); g.translate(endC, 96);
  for (let x = -n; x < n; x++) { const y = landY(x); R(x, y, 1, 40, LEAF[2]); R(x, y, 1, 2, LEAF[4]); R(x, y + 2, 1, 2 + hash(x, 9) * 3, LEAF[3]); } const fams = ['debian', 'suse', 'arch', 'redhat']; for (let i = 0, x = -n + 14; x < n; x += 58, i++) { if (Math.abs(x) < 46) continue; const y = landY(x) + 2; limb(x, y, x + 2, y - 44, 9, 4, 1); for (let j = 0; j < 14; j++) { const s = LOBE[fams[i % 4]][2 + Math.floor(hash(j, i) * 3)], a = hash(i, j) * 6.28, q = Math.sqrt(hash(j + 4, i)) * 20; put(s, x + Math.cos(a) * q * 1.1 - s.width / 2, y - 56 + Math.sin(a) * q * .8 - s.height / 2); } put(FRUIT, x - 9, y - 52); put(FRUIT, x + 6, y - 62); }
  animEnd(calm.matches ? 0 : performance.now() / 1000); }
function animEnd(t) { g = pen(end); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, end.width, end.height); g.drawImage(endArt, 0, 0); g.translate(endC, 96); tux(-12, 4, t, true); POPS.concat(POPS).forEach((s, i) => put(s, 9 + (i % 6) * 7 - (i > 5 ? -4 : 0), -30 - (i > 5 ? 7 : 0))); put(BASKET, 8, -21);
  if (!calm.matches) { for (let i = 0; i < 3; i++) { const p = (t * .55 + i / 3) % 1, x = lerp(30, -8, p), y = lerp(-36, -26, p) - Math.sin(p * 3.14) * 34; if (p < .95) put(POPS[i], x - 8, y - 8); } for (let i = 0; i < 16; i++) { const p = (t * .09 + hash(i, 80)) % 1; R(-endN + ((hash(i, 81) * endN * 2 + t * 9) % (endN * 2)), -70 + p * 76, Math.sin(t * 3 + i) > 0 ? 3 : 1, 1, [LEAVES.debian, LEAF, LEAVES.arch, LEAVES.redhat][i % 4][4]); } } }
$$('#work li').forEach(li => { const k = li.closest('[data-ready]').dataset.ready, c = canvas(17, 17); g = pen(c); if (k === 'no') put(SEED, 4, 3); else { put(POPS[li.textContent.length % 6], 0, 0); if (k === 'half') { g.clearRect(0, 9, 17, 8); put(SEED, 4, 6); } } li.prepend(c); });
io.observe(end); pics.forEach(c => io.observe(c));
$$('[data-map]').forEach(b => b.addEventListener('click', () => { mapSel = b.dataset.map; $$('[data-map]').forEach(o => o.setAttribute('aria-pressed', o === b)); const c = $('canvas[data-pic="gems"]'); if (calm.matches && c) drawPic(c, 10); }));

await breathe();
/* ---------- find a famous name on the tree ---------- */
$$('[data-bud]').forEach(b => b.addEventListener('click', () => { bud = b.dataset.bud; budAt = performance.now() / 1000; const [, x, y, name] = BUDS[bud], l = labels.find(l => l.el.id === 'budname'); l.el.textContent = name; l.x = x; l.y = y - 14; l.a = [6.75, 7.4]; $$('[data-note]').forEach(p => p.hidden = p.dataset.note !== bud); $$('[data-bud]').forEach(o => o.setAttribute('aria-pressed', o === b)); refit(); }));

/* ---------- Windows names and Mint names ---------- */
const SIGN = { menu() { R(2, 1, 16, 16, '#1b2433'); [0, 1, 2, 3].forEach(i => { R(4, 3 + i * 3, 2, 2, ['#93cc52', '#f6c64d', '#f0605a', '#76c8e8'][i]); R(8, 3 + i * 3, 8, 2, '#8fa0a4'); }); },
  store() { R(6, 1, 8, 2, '#a4591a'); R(5, 2, 2, 5, '#a4591a'); R(13, 2, 2, 5, '#a4591a'); R(2, 6, 16, 11, '#e8962a'); R(2, 6, 16, 1, '#f9c24e'); R(2, 16, 16, 1, '#a4591a'); R(9, 8, 2, 5, '#ffffff'); R(7, 11, 6, 1, '#ffffff'); R(8, 12, 4, 1, '#ffffff'); R(6, 14, 8, 1, '#ffffff'); },
  update() { disc(10, 9, 8, 8, '#2f9e55'); disc(10, 8, 6, 6, '#57b96f'); tick(6, 6, '#ffffff'); },
  gear() { [[9, 0, 3, 18], [1, 8, 18, 3]].forEach(r => R(...r, '#66758a')); [[3, 2], [14, 2], [3, 13], [14, 13]].forEach(p => R(...p, 3, 3, '#66758a')); disc(10, 9, 6, 6, '#8fa0b3'); disc(10, 9, 2, 2, '#ffffff'); },
  bin() { R(8, 0, 4, 2, '#66758a'); R(3, 2, 14, 2, '#66758a'); R(4, 5, 12, 12, '#a9b6c2'); [6, 9, 12].forEach(x => R(x, 7, 1, 8, '#66758a')); R(4, 16, 12, 1, '#66758a'); },
  find() { R(12, 11, 3, 3, '#8a5a34'); R(14, 13, 4, 4, '#8a5a34'); disc(8, 7, 7, 7, '#66758a'); disc(8, 7, 5, 5, '#d8f0fa'); R(5, 4, 3, 1, '#ffffff'); },
  spread() { R(0, 1, 20, 15, '#2b4c8c'); [[2, 3, '#f0605a'], [11, 3, '#f6c64d'], [2, 10, '#93cc52'], [11, 10, '#76c8e8']].forEach(([x, y, c]) => { R(x, y, 7, 5, '#ffffff'); R(x, y, 7, 2, c); }); },
  keys() { [[0, 'C'], [11, 'C']].forEach(([x]) => { R(x, 5, 9, 11, '#1b2433'); R(x, 4, 9, 9, '#66758a'); R(x, 4, 9, 1, '#98a8b8'); }); [[2, 6], [5, 6], [2, 9], [5, 9]].forEach(([x, y]) => R(x, y, 2, 2, '#ffffff')); R(4, 7, 1, 3, '#ffffff'); R(3, 8, 3, 1, '#ffffff'); text('C', 14, 6, '#ffffff'); },
  zero() { disc(9, 9, 8, 8, '#ffffff'); disc(9, 9, 6, 6, '#1f6b49'); disc(9, 9, 3, 4, '#ffffff'); disc(9, 9, 1, 2, '#1f6b49'); },
  coin() { disc(9, 9, 8, 8, '#8a5a12'); disc(9, 9, 7, 7, '#fde07a'); R(6, 5, 7, 2, '#8a5a12'); R(6, 5, 2, 4, '#8a5a12'); R(6, 8, 7, 2, '#8a5a12'); R(11, 8, 2, 5, '#8a5a12'); R(6, 12, 7, 2, '#8a5a12'); R(9, 3, 1, 13, '#8a5a12'); },
  locked() { R(5, 1, 10, 2, '#ffffff'); R(5, 1, 2, 8, '#ffffff'); R(13, 1, 2, 8, '#ffffff'); R(2, 8, 16, 10, '#ffffff'); R(3, 9, 14, 8, '#1b2433'); R(9, 11, 2, 4, '#ffffff'); },
  unlocked() { R(9, 0, 10, 2, '#ffffff'); R(9, 0, 2, 8, '#ffffff'); R(17, 0, 2, 5, '#ffffff'); R(0, 8, 16, 10, '#ffffff'); R(1, 9, 14, 8, '#93cc52'); R(7, 11, 2, 4, '#1b2433'); },
  shield() { R(3, 1, 14, 9, '#57a644'); for (let i = 0; i < 7; i++) R(3 + i, 10 + i, 14 - i * 2, 1, '#57a644'); tick(6, 4); },
  sprout() { R(9, 7, 2, 7, '#57a644'); disc(6, 5, 4, 3, '#93cc52'); disc(14, 4, 4, 3, '#57a644'); R(4, 13, 12, 4, '#a4591a'); R(4, 13, 12, 1, '#e8a66a'); },
  task() { R(1, 1, 18, 15, '#1b2433'); [3, 7, 5, 10, 8].forEach((v, i) => R(3 + i * 3, 14 - v, 2, v, ['#93cc52', '#93cc52', '#f6c64d', '#f0605a', '#93cc52'][i])); },
  undo() { disc(10, 9, 8, 8, '#2f6fa8'); disc(10, 9, 6, 6, '#ffffff'); R(9, 5, 2, 5, '#1b2433'); R(9, 9, 5, 2, '#1b2433'); R(0, 6, 5, 2, '#f0605a'); R(1, 5, 2, 4, '#f0605a'); } };
$$('[data-sign]').forEach(c => unpainted.push({ paint() { this.paint = null; const k = c.dataset.sign; g = pen(c); k === 'dir' ? g.drawImage(icon('dir'), 0, 0) : SIGN[k](); } })); // while the browser is idle
$$('.pairs').forEach(pairs => { [...pairs.children].forEach((li, i) => li.style.setProperty('--n', i)); if (calm.matches) return; pairs.classList.add('wait'); const see = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { pairs.classList.remove('wait'); see.disconnect(); } }, { threshold: .25 }); see.observe(pairs); });

await breathe();
/* ---------- a pretend terminal: nothing here touches a real computer ---------- */
// Every command changes `disk`, and the window beside the terminal shows the same change as a file manager would.
const log = $('#termlog'), gui = $('#guibody'), cow = m => ` ${'_'.repeat(m.length + 2)}\n< ${m} >\n ${'-'.repeat(m.length + 2)}\n    \\   ^__^\n     \\  (oo)\\_______\n        (__)\\       )\\/\\\n            ||----w |\n            ||     ||`;
const freshDisk = () => ({ '.config': {}, Desktop: {}, Documents: { 'budget.xlsx': 1, 'cv.docx': 1 }, Downloads: { 'beach.jpg': 1, 'dog.jpg': 1, 'sunset.jpg': 1, 'tickets.pdf': 1, 'old-setup.exe': 1 }, Music: { 'song.mp3': 1 }, Pictures: {} });
let disk = freshDisk(), at = [], shown = false;
const here = (p = at) => p.reduce((d, n) => d[n], disk), isDir = v => typeof v === 'object', names = () => Object.keys(here()).filter(n => shown || n[0] !== '.').sort((a, b) => a.toLowerCase() < b.toLowerCase() ? -1 : 1);
const where = () => ['~', ...at].join('/'), missing = (c, n) => `${c}: '${n}': No such file or directory` + (Object.keys(here()).some(k => k.toLowerCase() === n.toLowerCase()) ? '\n(Capital letters count.)' : '');
function icon(kind) { const c = document.createElement('canvas'); c.width = 20; c.height = 18; const old = g; g = pen(c);
  const paper = col => { R(3, 0, 14, 18, '#ffffff'); R(3, 0, 14, 1, '#c5d2da'); R(3, 17, 14, 1, '#9fb1bd'); R(3, 4, 14, 6, col); R(6, 12, 8, 1, '#9fb1bd'); R(6, 14, 6, 1, '#9fb1bd'); };
  if (kind === 'dir' || kind === 'hidden') { const p = kind === 'dir' ? ['#b97a14', '#e8a62c', '#f6c64d', '#ffe08a'] : ['#8a94a0', '#b3bdc7', '#ccd5dc', '#e6ecf0']; R(1, 2, 8, 4, p[1]); R(1, 4, 18, 13, p[1]); R(1, 7, 18, 9, p[2]); R(1, 7, 18, 1, p[3]); R(1, 16, 18, 1, p[0]); }
  else if (kind === 'jpg') { R(1, 1, 18, 16, '#ffffff'); R(2, 2, 16, 12, '#76c8e8'); disc(13, 5, 2, 2, '#ffe894'); R(2, 10, 16, 4, '#57a644'); R(5, 8, 5, 3, '#57a644'); R(1, 16, 18, 1, '#9fb1bd'); }
  else if (kind === 'exe') { R(2, 3, 16, 13, '#a9b6c2'); R(2, 3, 16, 3, '#2f6fa8'); R(8, 7, 4, 4, '#1b2433'); R(6, 9, 8, 1, '#1b2433'); R(9, 11, 2, 3, '#1b2433'); R(2, 15, 16, 1, '#6d7c8a'); }
  else if (kind === 'vlc') { R(3, 14, 14, 3, '#e8762a'); R(6, 9, 8, 5, '#f28c3a'); R(7, 5, 6, 4, '#ffffff'); R(8, 1, 4, 4, '#f28c3a'); R(6, 11, 8, 2, '#ffffff'); }
  else paper({ pdf: '#d8453e', xlsx: '#2f9e55', docx: '#2f6fc0', mp3: '#8a5cc7' }[kind] || '#7c8b99');
  g = old; c.setAttribute('aria-hidden', 'true'); return c; }
const move$ = (e, frames, o) => calm.matches ? Promise.resolve() : e.animate(frames, { easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards', ...o }).finished.catch(() => 0);
function files(note = '') { $('#guititle').textContent = at.length ? at.at(-1) : 'Home'; $('#guiup').disabled = !at.length; const ul = make$('ul'); names().forEach((n, i) => { const li = make$('li'), dir = isDir(here()[n]), b = make$(dir ? 'button' : 'span'); b.append(icon(dir ? (n[0] === '.' ? 'hidden' : 'dir') : n.split('.').pop()), make$('span', n)); if (dir) { b.type = 'button'; b.addEventListener('click', () => run('cd ' + n)); } li.dataset.name = n; li.append(b); ul.append(li); });
  gui.replaceChildren(names().length ? ul : make$('p', 'This folder is empty.')); if (note === 'all') $$('#guibody li').forEach((li, i) => move$(li, [{ transform: 'scale(0)' }, { transform: 'none' }], { duration: 260, delay: i * 60 })); else if (note) $$('#guibody li').filter(li => li.dataset.name === note).forEach(li => { li.classList.add('new'); move$(li, [{ transform: 'scale(0)' }, { transform: 'scale(1.15)' }, { transform: 'none' }], { duration: 450 }); }); }
// play the change on the old picture first, then draw the new one
let turn = 0;
async function leave(gone, to) { const mine = ++turn, tiles = $$('#guibody li'), end = tiles.find(li => li.dataset.name === to); await Promise.all(tiles.filter(li => gone.includes(li.dataset.name)).map((li, i) => { const a = li.getBoundingClientRect(), b = end && end.getBoundingClientRect(); return move$(li, [{ transform: 'none', opacity: 1 }, { transform: b ? `translate(${b.left - a.left}px,${b.top - a.top}px) scale(.3)` : 'scale(0) rotate(20deg)', opacity: b ? 1 : 0 }], { duration: 650, delay: i * 130, fill: 'both' }); })); if (mine === turn) files(to); }
function panel(title, ...kids) { $('#guititle').textContent = title; $('#guiup').disabled = true; gui.replaceChildren(...kids); }
function bar(name, pct, label, i = 0) { const p = make$('div', '', 'gbar'), track = make$('i'), fill = make$('i'); fill.style.width = pct + '%'; track.append(fill); p.append(make$('b', name), track, make$('span', label)); move$(fill, [{ width: 0 }, { width: pct + '%' }], { duration: 900, delay: i * 350 }); return p; }
const CMD = {
  help: () => 'ls   cd Downloads   cd ..   mkdir Trip   mv *.jpg Trip\nrm old-setup.exe   df -h   sudo apt install vlc\nwhoami   date   cowsay hello   reset   clear',
  ls: a => { shown = a.some(x => /^-\w*a/.test(x)); ++turn; files('all'); return names().join('  '); },
  cd: ([n = '~']) => { const p = n.replace(/\/$/, '').split('/'); let to = p[0] === '~' ? (p.shift(), []) : [...at]; for (const x of p) { if (x === '..') to.pop(); else if (x !== '.' && x) { const d = here(to); if (!Object.hasOwn(d, x)) return 'cd: ' + missing('', x).slice(2); if (!isDir(d[x])) return `cd: ${x}: Not a directory`; to.push(x); } } at = to; shown = false; ++turn; files('all'); return ''; },
  mkdir: ([n]) => { if (!n || /[/\\]/.test(n)) return 'mkdir: give the new folder one name, like: mkdir Trip'; if (Object.hasOwn(here(), n)) return `mkdir: cannot create directory '${n}': File exists`; here()[n] = {}; ++turn; files(n); return ''; },
  mv: a => { const to = a.at(-1), d = here(), set = match(a.slice(0, -1)); if (a.length < 2) return 'mv: say what to move, then where: mv *.jpg Trip'; if (typeof set === 'string') return missing('mv', set); if (!Object.hasOwn(d, to) || !isDir(d[to])) { if (set.length > 1) return `mv: target '${to}' is not a folder`; if (/\//.test(to)) return missing('mv', to); d[to] = d[set[0]]; if (to !== set[0]) delete d[set[0]]; ++turn; files(to); return ''; } const go = set.filter(n => n !== to); files(); leave(go, to); go.forEach(n => { d[to][n] = d[n]; delete d[n]; }); return ''; },
  rm: a => { const set = match(a.filter(x => x[0] !== '-')), d = here(); if (typeof set === 'string') return missing('rm', set); if (!set.length) return 'rm: say what to delete: rm old-setup.exe'; const dir = set.find(n => isDir(d[n])); if (dir && !a.some(x => /^-\w*r/.test(x))) return `rm: cannot remove '${dir}': Is a directory`; files(); leave(set); set.forEach(n => delete d[n]); return ''; },
  df: () => { ++turn; panel('Disks', bar('Your disk', 38, '182 GB used of 480 GB'), bar('USB stick', 9, '3 GB used of 32 GB', 1)); return 'Filesystem  Size  Used  Avail  Use%\n/dev/sda2   480G  182G   298G   38%\n/dev/sdb1    32G    3G    29G    9%'; },
  sudo: a => { const pw = '[sudo] password for you: ******\n'; if (a[0] !== 'apt') return a.length ? pw + 'This pretend terminal only knows sudo apt.' : 'sudo runs the next command as the administrator.'; ++turn;
    if (a[1] === 'update') return pw + 'Checking for new versions... 3 packages can be upgraded.';
    if (a[1] === 'upgrade') { panel('Update Manager', bar('Linux itself', 100, 'updated'), bar('Firefox', 100, 'updated', 1), bar('LibreOffice', 100, 'updated', 2)); return 'Upgrading linux, firefox, libreoffice... done.'; }
    if (a[1] === 'install' && a[2]) { const n = a[2].slice(0, 20), box = make$('div', '', 'gapp'), ic = icon(n === 'vlc' ? 'vlc' : 'exe'); box.append(ic, make$('b', n === 'vlc' ? 'VLC media player' : n), make$('span', 'Installed. It is in your menu now.')); panel('Software Manager', box); move$(ic, [{ transform: 'translateY(-90px)' }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.3,1.6,.6,1)' }); return pw + `Downloading ${n}... Installing ${n}... done.`; }
    return pw + 'Try: sudo apt upgrade, or sudo apt install vlc'; },
  whoami: () => 'you', pwd: () => ['/home/you', ...at].join('/'), date: () => new Date().toString().slice(0, 24), cowsay: a => cow((a.join(' ') || 'moo').slice(0, 24)), reset: () => { disk = freshDisk(); at = []; shown = false; ++turn; files('all'); return 'Everything is back where it was.'; } };
function match(list) { const out = []; for (const p of list) { const re = new RegExp('^' + p.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'), hit = Object.keys(here()).filter(n => n[0] !== '.' && re.test(n)); if (!hit.length) return p; out.push(...hit); } return [...new Set(out)]; }
// what each command means, and the same job on Windows
const TELL = Object.fromEntries($$('[data-tell]').map(tr => [tr.dataset.tell, $$('td', tr).map(td => td.textContent)]));
function run(line) { line = line.trim().slice(0, 80); if (!line) return; if (line === 'clear') { log.textContent = ''; return; } let out = `you@mint:${where()}$ ${line}`, key = '';
  for (const part of line.split('&&')) { const [c, ...a] = part.trim().split(/\s+/), ok = Object.hasOwn(CMD, c), r = ok ? CMD[c](a) : `${c.slice(0, 30)}: command not found. Type help.`; if (r) out += '\n' + r; key = !ok ? '' : c === 'sudo' ? a[1] : c === 'ls' && shown ? 'ls -a' : c; }
  const more = log.textContent; log.textContent += (more ? '\n' : '') + out; if (more) log.scrollTop = log.scrollHeight; /* measuring an empty log would force a slow layout at start-up */ $('#termpath').textContent = `you@mint:${where()}$`; const t = Object.hasOwn(TELL, key) && TELL[key]; $('#told').hidden = !t; if (t) { $('#means').textContent = t[0]; $('#onwin').textContent = t[1]; } }
// The buttons work in any order: each first puts the pretend disk in the state its command needs.
const inDownloads = () => at.join('/') === 'Downloads' || run('cd ~/Downloads'), NEED = { 'cd Downloads': () => at.length && run('cd ~'), 'mkdir Trip': () => { if (disk.Downloads?.Trip || !disk.Downloads) run('reset'); inDownloads(); }, 'mv *.jpg Trip': () => { if (!disk.Downloads?.['beach.jpg']) run('reset'); inDownloads(); if (!disk.Downloads.Trip) run('mkdir Trip'); }, 'rm old-setup.exe': () => { if (!disk.Downloads?.['old-setup.exe']) run('reset'); inDownloads(); } };
$('#termform').addEventListener('submit', e => { e.preventDefault(); const i = $('#termin'); run(i.value); i.value = ''; }); $('#guiup').addEventListener('click', () => run('cd ..'));
$$('[data-cmd]').forEach(b => b.addEventListener('click', () => { NEED[b.dataset.cmd]?.(); run(b.dataset.cmd); $$('[data-cmd]').forEach(o => o.setAttribute('aria-pressed', o === b)); })); run('ls');

await breathe();
/* ---------- a kernel rolls along the top to show how far you are ---------- */
await breathe(); const roll = $('#roll'); roll.width = 9; roll.height = 11; pen(roll).drawImage(ready(SEED), 0, 0); await breathe();
// Stop at each visible section link; hide the kernel when that link is inside a closed phone menu.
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
  const a = stops[i], b = stops[i + 1] || a, p = a === b || a.y === b.y ? 0 : clamp((scrollY - a.y) / (b.y - a.y)), x = lerp(a.x, b.x, p), progress = max ? clamp(scrollY / max) : 0;
  roll.style.transform = `translateX(${x}px) rotate(${calm.matches ? 0 : Math.round(progress * 48) * 45}deg)`;
};
addEventListener('scroll', track, { passive: true }); $('#links').addEventListener('toggle', track);
const ownSize = new Set(pics.filter(c => c.closest('.plots,.relay,.backup,.versus,.woes,.flat,.freedoms,.tin-intro,.maprow,.cuts,.depth')));
const snap = () => { const dpr = devicePixelRatio || 1, big = innerWidth >= 900; pics.filter(c => !ownSize.has(c)).map(c => { const w = c.parentElement.clientWidth, n = Math.floor(w * dpr / c.width); return [c, n * c.width > w * dpr * .8 || (n >= 1 && big) ? n * c.width / dpr + 'px' : '100%']; }).forEach(([c, w]) => { c.style.width = w; c.style.height = 'auto'; }); };

const pause = $('#motion'); function setMotion() { const off = calm.matches; document.documentElement.classList.toggle('calm', off); $('span', pause).textContent = pause.title = off ? 'Play motion' : 'Pause motion'; seen.forEach(c => { if (c !== end) drawPic(c, 10); }); }
pause.addEventListener('click', () => { choice = calm.matches ? 'on' : 'off'; store.set(choice); setMotion(); track(); }); quiet.addEventListener('change', setMotion); setMotion();

$('#links').addEventListener('click', e => { if (e.target.closest('a')) $('#links').hidePopover?.(); });
const send = $('#send'); if (navigator.share) { send.hidden = false; send.addEventListener('click', () => navigator.share({ title: document.title, url: location.href.split('#')[0] + '#start' }).catch(() => { /* closed without sending */ })); }

const refit = () => { snap(); layout(); drawEnd(); track(); }; let size = ''; addEventListener('resize', () => { const s = [innerWidth, $('#view').clientHeight, devicePixelRatio].join(); if (s !== size) { size = s; refit(); } }); // a phone also reports a resize when its address bar slides away
openSide(location.hash);
 let fit = 0; const refitSoon = () => { fit ||= requestAnimationFrame(() => { fit = 0; refit(); }); }; addEventListener('load', refitSoon); document.fonts?.ready.then(refitSoon); $$('.card img').forEach(i => i.addEventListener('load', refitSoon));
new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(stage);
await breathe(); refit(); requestAnimationFrame(frame); requestAnimationFrame(drawPics);
const idle = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 60)), rest = d => { const end = performance.now() + Math.min(5, d.timeRemaining()); while (unpainted.length && performance.now() < end) { const c = unpainted[0]; c.paint?.(end); if (!c.paint) unpainted.shift(); } if (unpainted.length) idle(rest); }; idle(rest);
})();
