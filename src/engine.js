/* Loading, the low-resolution canvas, sprites, and the frame loop. */
(function (LW) {
'use strict';
const E = LW.E = { img: {}, vw: 400, vh: 225, scale: 3, t: 0 };
const FILES = { world: 'art/sprites/world.png', small: 'art/sprites/small.png', people: 'art/sprites/people.png', player: 'art/sprites/player.png' };
for (const b of ['village_0', 'village_1', 'village_2', 'village_3', 'cafe', 'cafe_green', 'cafe_night', 'bookshop', 'flowers', 'library', 'museum', 'overlook', 'island_0', 'island_1', 'island_2', 'title_sky', 'title_front']) FILES[b] = `art/backgrounds/${b}.png`;

E.loadAll = function (progress) {
  const names = Object.keys(FILES); let done = 0;
  return Promise.all(names.map(n => new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => { E.img[n] = i; progress(++done / names.length); ok(); };
    i.onerror = () => no(new Error('Could not load ' + FILES[n]));
    i.src = FILES[n];
  })));
};
E.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return g; };

E.init = function () {
  E.el = document.getElementById('view'); E.g = E.el.getContext('2d', { alpha: false }); E.lg = E.canvas(8, 8);
  const fit = () => {
    const W = innerWidth, H = innerHeight, dpr = Math.min(3, devicePixelRatio || 1);
    /* Upright phones see a narrower, closer slice of the world. */
    /* Aim for about 225 art-pixels on the short side, at a whole number of device pixels each. */
    const s = Math.max(1, Math.round(Math.min(W * dpr / (H > W * 1.2 ? 205 : 330), H * dpr / 215, Math.max(W, H) * dpr / 400))) / dpr;
    E.scale = s; E.vw = Math.ceil(W / s) + 2; E.vh = Math.ceil(H / s) + 2;
    E.el.width = E.vw; E.el.height = E.vh; E.lg.canvas.width = E.vw; E.lg.canvas.height = E.vh;
    E.el.style.width = E.vw * s + 'px'; E.el.style.height = E.vh * s + 'px';
    E.g.imageSmoothingEnabled = false; E.lg.imageSmoothingEnabled = false;
    if (LW.cam) LW.cam.snap = true;
  };
  addEventListener('resize', fit); fit();
};

const info = {};
E.spr = function (n) {
  if (info[n] !== undefined) return info[n];
  const w = LW.ATLAS.world[n], s = LW.ATLAS.small[n], a = w || s;
  return info[n] = a ? { img: w ? 'world' : 'small', x: a[0], y: a[1], w: a[2], h: a[3], n: a[4] } : null;
};
/* "oak_*" picks the sprite for the current season, falling back to the evergreen version. */
E.seasonal = function (n) {
  if (!n.endsWith('*')) return n;
  const b = n.slice(0, -1), s = LW.season();
  return E.spr(b + s) ? b + s : E.spr(b + '1') ? b + '1' : b + '3';
};
E.draw = function (g, n, x, y, f, flip) {
  const s = E.spr(n); if (!s) return;
  x = Math.round(x); y = Math.round(y); f = f ? f % s.n : 0;
  if (flip) { g.save(); g.translate(x + s.w, y); g.scale(-1, 1); g.drawImage(E.img[s.img], s.x + f * s.w, s.y, s.w, s.h, 0, 0, s.w, s.h); g.restore(); }
  else g.drawImage(E.img[s.img], s.x + f * s.w, s.y, s.w, s.h, x, y, s.w, s.h);
};
/* Leaves and branches lean in slices, more at the top than at the root. */
E.drawSway = function (g, n, x, y, t, amp) {
  const s = E.spr(n); if (!s) return; x = Math.round(x); y = Math.round(y);
  const step = s.h > 30 ? 8 : 4;
  for (let j = 0; j < s.h; j += step) {
    const k = 1 - j / s.h, dx = Math.round(Math.sin(t + j * .05) * amp * k * k), h = Math.min(step, s.h - j);
    g.drawImage(E.img[s.img], s.x, s.y + j, s.w, h, x + dx, y + j, s.w, h);
  }
};
const ROW = { down: 0, up: 1, side: 2 };
E.person = function (g, sheet, sx, sy, x, y, face, frame, clip) {
  const P = LW.PERSON, flip = face === 'left', r = ROW[face === 'left' || face === 'right' ? 'side' : face];
  const h = clip || P.h; x = Math.round(x - P.w / 2); y = Math.round(y - P.h);
  if (flip) { g.save(); g.translate(x + P.w, y); g.scale(-1, 1); x = 0; y = 0; }
  g.drawImage(E.img[sheet], sx + frame * P.w, sy + r * P.h, P.w, h, x, y, P.w, h);
  if (flip) g.restore();
};
E.player = function (g, look, x, y, face, frame) {
  for (const k of ['body:' + look.skin, 'outfit:' + look.outfit, 'hair:' + look.style + '/' + look.hair]) {
    const p = LW.PLAYER_LAYERS[k]; if (p) E.person(g, 'player', p[0], p[1], x, y, face, frame);
  }
};
/* Soft light, drawn in visible steps so that it still belongs to the pixels. */
const glows = {};
E.glow = function (r, rgb) {
  const k = r + rgb; if (glows[k]) return glows[k];
  const g = E.canvas(r * 2, r * 2), d = g.createImageData(r * 2, r * 2), c = rgb.split(',').map(Number);
  for (let y = 0; y < r * 2; y++) for (let x = 0; x < r * 2; x++) {
    const q = Math.hypot(x - r + .5, (y - r + .5) * 1.12) / r; if (q >= 1) continue;
    const v = Math.pow(1 - q, 1.35), n = 9, a = Math.floor(v * n + ((x & 1) * 2 + (y & 1) * 3) % 4 / 4) / n, i = (y * r * 2 + x) * 4;
    d.data[i] = c[0]; d.data[i + 1] = c[1]; d.data[i + 2] = c[2]; d.data[i + 3] = Math.min(255, a * 255);
  }
  g.putImageData(d, 0, 0); return glows[k] = g.canvas;
};
E.light = (g, x, y, r, rgb, a) => { g.globalAlpha = a === undefined ? 1 : Math.max(0, Math.min(1, a)); g.drawImage(E.glow(r, rgb), Math.round(x - r), Math.round(y - r)); g.globalAlpha = 1; };

E.start = function (tick) {
  let last = performance.now();
  const loop = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; E.t += dt;
    try { tick(dt); } catch (err) { console.error(err); }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
};
/* small helpers used everywhere */
LW.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
LW.lerp = (a, b, t) => a + (b - a) * t;
LW.pick = a => a[Math.floor(Math.random() * a.length)];
LW.rng = function (seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
LW.wait = ms => new Promise(r => setTimeout(r, ms));
})(window.LW = window.LW || {});
