/* The current place: its objects, what is solid, who can walk where, time, light and weather. */
(function (LW) {
'use strict';
const E = LW.E, W = LW.world = { id: null, map: null, objs: [], solids: [], parts: [], weather: 'clear', wet: 0, flash: 0 };
const CELL = 8;

/* ---------- time ---------- */
LW.season = function () { const s = LW.S && LW.S.set.season; return s && s !== 'drift' ? +s : [2, 3, 0, 1][Math.floor((LW.S.day - 1) / 5) % 4]; };
LW.SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
LW.hour = () => LW.S.min / 60;
LW.part = h => { h = h === undefined ? LW.hour() : h; return h < 5 ? 'night' : h < 11 ? 'morning' : h < 17 ? 'day' : h < 21 ? 'evening' : 'night'; };
LW.isNight = () => { const h = LW.hour(); return h >= 20 || h < 5.6; };
LW.lampsOn = () => { const h = LW.hour(); return h >= 17.4 || h < 6.4 || W.weather === 'fog' || W.weather === 'rain'; };
const TINT = [[0, 78, 76, 142], [4.5, 82, 78, 144], [6, 168, 140, 178], [7.5, 240, 214, 206], [9.5, 255, 252, 244], [15.5, 255, 248, 232], [17.3, 255, 218, 184], [18.7, 236, 168, 164], [20, 150, 116, 176], [21.5, 92, 84, 152], [24, 78, 76, 142]];
function tint(h) { let i = 0; while (h >= TINT[i + 1][0]) i++; const a = TINT[i], b = TINT[i + 1], t = (h - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(k => LW.lerp(a[k], b[k], t)); }

/* ---------- weather, decided by the day so that a reload does not change the sky ---------- */
W.forecast = function (day, part) {
  if (day === 1) return { morning: 'clear', day: 'clear', evening: LW.hour() < 18 ? 'wind' : 'rain', night: 'rain' }[part];
  const r = LW.rng(LW.S.seed + day * 97 + { morning: 1, day: 2, evening: 3, night: 4 }[part] * 13); r(); const v = r(), s = LW.season();
  const ev = LW.events && LW.events.today; if (ev && (ev.id === 'stars' || ev.id === 'lanterns') && (part === 'evening' || part === 'night')) return 'clear';
  if (v < .36) return s === 3 ? 'snow' : 'rain';
  if (v < .48) return part === 'morning' || part === 'night' ? 'fog' : 'clear';
  if (v < .64) return s === 3 ? 'snow' : 'wind';
  return 'clear';
};
W.setWeather = w => { if (w !== W.weather) { W.weather = w; W.parts.length = 0; LW.audio && LW.audio.scene(); } };

/* ---------- loading a place ---------- */
W.enter = function (id) {
  if (id === 'island') LW.isle.prepare(); const m = LW.MAPS[id]; W.id = id; W.map = m; W.parts = []; W.extra = [];
  W.objs = m.objs.map(o => Object.assign({}, o)); W.rebuild();
  if (LW.cam) LW.cam.snap = true;
};
W.bg = function () { const m = W.map; if (W.id === 'cafe') return LW.S.placed.wall || 'cafe'; return m.bg.endsWith('*') ? m.bg.slice(0, -1) + LW.season() : m.bg; };
W.decor = function () {
  const out = [], P = LW.S.placed, s = W.map.slots; if (!s) return out;
  const put = (k, x, y, o) => out.push(Object.assign({ s: k, x, y, decor: 1 }, o));
  if (P.rug) put(P.rug, ...s.rug, { flat: 1 });
  if (P.picA) put(P.picA, ...s.picA, { wall: 1 });
  if (P.plantA) put(P.plantA, ...s.plantA, { b: [s.plantA[0] - 7, s.plantA[1] - 7, 14, 6] });
  if (P.plantB) put(P.plantB, ...s.plantB, { b: [s.plantB[0] - 7, s.plantB[1] - 7, 14, 6], id: P.plantB === 'globe' ? 'globe' : undefined });
  if (P.lamp) put(P.lamp, ...s.lamp, { b: [s.lamp[0] - 4, s.lamp[1] - 6, 8, 5], glowlamp: 1 });
  if (P.chairs) for (const c of s.chairs) put(P.chairs, ...c, { b: [c[0] - 14, c[1] - 12, 28, 10], id: 'sit' });
  if (P.bed) put(P.bed, ...s.bed, {});
  if (P.cat) put(P.cat, ...s.cat, { b: [s.cat[0] - 11, s.cat[1] - 10, 22, 8] });
  if (P.garland) put(P.garland, ...s.garland, { wall: 1, z: 3 });
  return out;
};
const WINTER_HIDE = /^plant_(flowers|grass|lavender)|^lily|^shroom/;
W.rebuild = function () {
  const m = W.map; W.objs = m.objs.map(o => Object.assign({}, o)).concat(W.decor(), W.extra);
  if (W.id === 'village' && LW.season() === 3) W.objs = W.objs.filter(o => !WINTER_HIDE.test(o.s));
  W.solids = [];
  for (const o of W.objs) if (o.b) W.solids.push(o.b);
  if (m.wallh) W.solids.push([0, 0, m.w, m.wallh + 2], [0, 0, 9, m.h], [m.w - 9, 0, 9, m.h]);
  if (m.wallh) { const d = m.doors[0]; W.solids.push([0, m.h - 8, d.x + 1, 20], [d.x + d.w - 1, m.h - 8, m.w - d.x - d.w + 1, 20]); }
  else W.solids.push([-20, 0, 20, m.h], [m.w, 0, 20, m.h], [0, m.h, m.w, 20], [0, -20, m.w, 20]);
  /* navigation cells, for everyone who is not the player */
  const gw = W.gw = Math.ceil(m.w / CELL), gh = W.gh = Math.ceil(m.h / CELL); W.nav = new Uint8Array(gw * gh);
  for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) { const x = i * CELL + 4, y = j * CELL + 6; if (W.hit(x - 5, y - 4, 10, 5)) W.nav[j * gw + i] = 1; }
};
W.hit = function (x, y, w, h) {
  for (const s of W.solids) if (x < s[0] + s[2] && x + w > s[0] && y < s[1] + s[3] && y + h > s[1]) return true;
  const g = W.map.grid;
  if (g) for (let j = Math.floor(y / CELL); j <= Math.floor((y + h - .01) / CELL); j++) for (let i = Math.floor(x / CELL); i <= Math.floor((x + w - .01) / CELL); i++) if (!g[j] || g[j][i] !== '0') return true;
  return false;
};
W.free = (x, y) => { const i = Math.floor(x / CELL), j = Math.floor(y / CELL); return i >= 0 && j >= 0 && i < W.gw && j < W.gh && !W.nav[j * W.gw + i]; };
W.near = function (x, y) { if (W.free(x, y)) return [x, y]; for (let r = 1; r < 9; r++) for (let a = 0; a < 16; a++) { const X = x + Math.cos(a * .393) * r * 8, Y = y + Math.sin(a * .393) * r * 8; if (W.free(X, Y)) return [X, Y]; } return null; };
/* breadth-first over 8 px cells; places are small, so this is plenty */
W.path = function (x0, y0, x1, y1) {
  const a = W.near(x0, y0), b = W.near(x1, y1); if (!a || !b) return null;
  const w = W.gw, S = Math.floor(a[1] / 8) * w + Math.floor(a[0] / 8), T = Math.floor(b[1] / 8) * w + Math.floor(b[0] / 8), prev = new Int32Array(w * W.gh).fill(-1), q = [S]; prev[S] = S;
  for (let h = 0; h < q.length && prev[T] < 0; h++) {
    const c = q[h], cx = c % w, cy = (c - cx) / w;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      const x = cx + dx, y = cy + dy, n = y * w + x; if (x < 0 || y < 0 || x >= w || y >= W.gh || W.nav[n] || prev[n] >= 0) continue;
      if (dx && dy && (W.nav[cy * w + x] || W.nav[y * w + cx])) continue; prev[n] = c; q.push(n);
    }
  }
  if (prev[T] < 0) return null; const out = []; for (let c = T; c !== S; c = prev[c]) out.push([c % w * 8 + 4, Math.floor(c / w) * 8 + 6]); out.reverse(); return out;
};

/* ---------- particles: rain, snow, leaves, petals, smoke, fireflies ---------- */
const P = W.parts; let spawn = 0;
function weatherParts(dt) {
  const { vw, vh } = E, c = LW.cam, s = LW.season(), out = W.map.outdoor, list = W.parts, w = W.map.dusk ? 'clear' : W.weather;
  spawn += dt; const n = Math.min(3, Math.floor(spawn * 60)); spawn -= n / 60;
  if (!out) return;
  for (let i = 0; i < n; i++) {
    const X = c.ix + Math.random() * (vw + 60) - 30, Y = c.iy - 8;
    if (w === 'rain') for (let k = 0; k < 3; k++) list.push({ k: 'rain', x: c.ix + Math.random() * (vw + 80), y: c.iy + Math.random() * vh - 60, vx: -46, vy: 330, l: .18 + Math.random() * .3 });
    if (w === 'snow' && Math.random() < .5) list.push({ k: 'snow', x: X, y: Y, vx: -8 + Math.random() * 10, vy: 18 + Math.random() * 18, l: 14, p: Math.random() * 6, b: Math.random() < .3 });
    const leafy = W.id === 'overlook' ? 0 : W.map.isle ? W.map.leaf : s; const rate = w === 'wind' ? .22 : .035;
    if ((leafy === 2 || leafy === 0) && Math.random() < rate) list.push({ k: 'leaf', x: X + (w === 'wind' ? 60 : 0), y: c.iy + Math.random() * vh * .6 - 10, vx: w === 'wind' ? -50 - Math.random() * 40 : -9, vy: 14 + Math.random() * 12, l: 7, p: Math.random() * 6, c: leafy === 0 ? LW.pick(['#f2c9c1', '#dc9ea2', '#fbf4e0']) : LW.pick(['#bd6a30', '#9d3f4e', '#e09a45', '#7a283d']) });
  }
  if ((W.map.isle || W.id === 'village' && s !== 3) && LW.isNight() && w !== 'rain' && list.length < 90 && Math.random() < dt * 5) list.push({ k: 'fly', x: c.ix + Math.random() * vw, y: c.iy + Math.random() * vh, l: 6 + Math.random() * 5, p: Math.random() * 6, T: 0 });
  if (W.id === 'overlook' && list.length < 30 && Math.random() < dt * 3) list.push({ k: 'fly', x: c.ix + Math.random() * vw, y: 130 + Math.random() * 130, l: 7, p: Math.random() * 6, T: 0 });
}
W.puff = (x, y, kind, n) => { for (let i = 0; i < (n || 6); i++) W.parts.push({ k: kind || 'spark', x: x + (Math.random() - .5) * 14, y: y + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 16, vy: -12 - Math.random() * 16, l: .7 + Math.random() * .5, p: Math.random() * 6 }); };
W.update = function (dt) {
  weatherParts(dt);
  const t = E.t;
  if (W.id === 'village' && Math.random() < dt * 3) for (const [x, y, h] of [[290, 316, 9], [138 - 58, 130, 7], [300, 138, 18], [806, 146, 6]]) if (Math.random() < .5) W.parts.push({ k: 'smoke', x, y, vx: 3 + Math.random() * 3, vy: -9, l: 3.2, p: Math.random() * 6 });
  if (LW.S.set.motion) for (const o of W.objs) if (o.steam && Math.random() < dt * 5) W.parts.push({ k: 'steam', x: o.x, y: o.y - 24, vx: 0, vy: -9, l: 1.2, p: 0 });
  const L = W.parts;
  for (let i = L.length - 1; i >= 0; i--) {
    const p = L[i]; p.l -= dt; if (p.l <= 0) { if (p.k === 'rain' && Math.random() < .35) L.push({ k: 'drop', x: p.x, y: p.y, vx: 0, vy: 0, l: .2 }); L[i] = L[L.length - 1]; L.pop(); continue; }
    if (p.k === 'fly') { p.T += dt; p.x += Math.cos(p.p + p.T * .7) * 9 * dt; p.y += Math.sin(p.p * 2 + p.T * .9) * 7 * dt; }
    else { p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'leaf' || p.k === 'snow') p.x += Math.sin(t * 2 + p.p) * 12 * dt; if (p.k === 'smoke') p.x += dt * 4; }
  }
  if (L.length > 700) L.splice(0, L.length - 700);
};
function drawParts(g, glowPass) {
  const cx = LW.cam.ix, cy = LW.cam.iy, t = E.t;
  for (const p of W.parts) {
    const x = Math.round(p.x - cx), y = Math.round(p.y - cy); if (x < -4 || y < -8 || x > E.vw + 4 || y > E.vh + 4) continue;
    if (p.k === 'fly') { if (glowPass) { const a = Math.max(0, Math.sin(p.T * 1.7 + p.p)) * Math.min(1, p.l); if (a > .1) { E.light(g, x, y, 9, '224,214,120', a * .55); g.globalAlpha = a; g.fillStyle = '#fde6a4'; g.fillRect(x, y, 1, 1); g.globalAlpha = 1; } } continue; }
    if (glowPass) continue;
    if (p.k === 'rain') { g.fillStyle = 'rgba(190,206,232,.42)'; g.fillRect(x, y, 1, 5); g.fillRect(x - 1, y + 5, 1, 2); }
    else if (p.k === 'drop') { g.fillStyle = 'rgba(200,216,240,.5)'; g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); if (p.l < .1) g.fillRect(x, y - 1, 1, 1); }
    else if (p.k === 'snow') { g.fillStyle = 'rgba(250,250,255,.9)'; g.fillRect(x, y, p.b ? 2 : 1, p.b ? 2 : 1); }
    else if (p.k === 'leaf') { g.fillStyle = p.c; const f = Math.sin(t * 5 + p.p); g.fillRect(x, y, f > 0 ? 3 : 2, f > 0 ? 1 : 2); }
    else if (p.k === 'smoke') { g.fillStyle = `rgba(214,206,222,${Math.min(.34, p.l * .16)})`; const r = p.l > 2 ? 2 : p.l > 1 ? 4 : 5; g.fillRect(x - (r >> 1), y - (r >> 1), r, r); }
    else if (p.k === 'steam') { g.fillStyle = `rgba(251,244,224,${p.l * .3})`; g.fillRect(x + Math.round(Math.sin(p.l * 6)), y, 1, 2); }
    else if (p.k === 'heart') E.draw(g, 'heart', x - 5, y - 4);
    else if (p.k === 'spark') E.draw(g, 'sparkle', x - 3, y - 3, p.l > .5 ? 0 : 1);
  }
}

/* ---------- drawing ---------- */
function drawWindow(g, o, x, y) {        // what is on the other side of the glass
  const h = LW.hour(), c = tint(h), s = E.spr('window'), X = Math.round(x + 4), Y = Math.round(y + 4), w = s.w - 8, H = s.h - 11, t = E.t;
  const top = [70, 82, 128], bot = [214, 176, 178];
  for (let i = 0; i < H; i += 4) { const k = i / H, q = a => Math.round(LW.lerp(top[a], bot[a], k) * c[a] / 255); g.fillStyle = `rgb(${q(0)},${q(1)},${q(2)})`; g.fillRect(X, Y + i, w, Math.min(4, H - i)); }
  g.fillStyle = `rgb(${c.map((v, i) => Math.round(v * [.2, .3, .3][i])).join()})`;
  for (let i = 0; i < w; i += 3) g.fillRect(X + i, Y + H - 7 - Math.round(3 * Math.sin(i * .4 + o.x) + 2 * Math.sin(i * .17)), 3, 14);
  g.save(); g.beginPath(); g.rect(X, Y, w, H); g.clip();
  if (LW.isNight() && W.weather !== 'rain') { g.fillStyle = '#fbf4e0'; for (let i = 0; i < 7; i++) if (Math.sin(t * 1.3 + i * 2) > -.6) g.fillRect(X + (i * 13 + o.x) % w, Y + (i * 7) % 14, 1, 1); }
  if (W.weather === 'rain') {
    g.fillStyle = 'rgba(200,214,240,.5)'; for (let i = 0; i < 14; i++) { const q = (t * (60 + i * 7) + i * 31) % (H + 10); g.fillRect(X + (i * 17 + 5) % w, Y + q - 6, 1, 4); }
    g.fillStyle = 'rgba(226,234,250,.6)'; for (let i = 0; i < 6; i++) { const q = (t * (3 + i) + i * 11) % H; g.fillRect(X + (i * 23 + o.x) % w, Y + q, 1, 2); }
  } else if (W.weather === 'snow') { g.fillStyle = '#f6f3f4'; for (let i = 0; i < 12; i++) g.fillRect(X + (i * 17 + Math.round(Math.sin(t + i) * 3)) % w, Y + (t * (9 + i) + i * 13) % H, 1, 1); }
  else if (LW.season() === 2) { g.fillStyle = '#bd6a30'; for (let i = 0; i < 2; i++) { const q = (t * 12 + i * 40) % 60; g.fillRect(X + w - q * .8, Y + q * .6 + Math.sin(t * 3 + i) * 2, 2, 1); } }
  if (W.weather === 'fog') { g.fillStyle = 'rgba(200,196,214,.45)'; g.fillRect(X, Y, w, H); }
  g.restore();
}
function objFrame(o) { const s = E.spr(o.sn); if (!o.anim) return 0; return Math.floor(E.t * o.anim + o.x) % s.n; }
W.drawObj = function (g, o) {
  const s = E.spr(o.sn = E.seasonal(o.s)); if (!s) return;
  const x = o.x - Math.floor(s.w / 2) - LW.cam.ix, y = Math.floor(o.y) - s.h - (o.lift || 0) - LW.cam.iy;
  if (x > E.vw || y > E.vh || x + s.w < 0 || y + s.h < 0) return;
  let f = objFrame(o);
  if (o.window) drawWindow(g, o, x, y);
  if (o.win) f = LW.lampsOn() ? 1 : 0;
  if (o.lamp) f = o.lamp === 2 ? (LW.S.flags.alley ? 1 : 0) : W.map.dusk || LW.lampsOn() ? 1 : 0;
  if (o.id === 'ivydoor') f = LW.S.flags.alley ? 1 : 0;
  if (o.glow) f = LW.isNight() ? 1 : 0;
  const pl = LW.player, fade = pl && !o.win && s.h > 44 && !o.wall && pl.y < o.y - 4 && pl.y > o.y - s.h + 6 && Math.abs(pl.x - o.x) < s.w / 2 - 2 && !/^(shelf|lamp|fountain)/.test(o.s);
  o.a = LW.lerp(o.a === undefined ? 1 : o.a, fade ? .42 : 1, .15); if (o.a < .99) g.globalAlpha = o.a;
  if (o.sway && LW.S.set.motion) E.drawSway(g, o.sn, x, y, E.t * (W.weather === 'wind' ? 2.4 : 1.1) + o.x, W.weather === 'wind' ? 2.6 : 1.4);
  else E.draw(g, o.sn, x, y, f, o.flip);
  g.globalAlpha = 1;
  if (o.id === 'bakery') LW.bakery.have().slice(0, 6).forEach((k, i) => E.draw(g, 'p_' + k, x + 2 + (i % 3) * 13, y + 3 + Math.floor(i / 3) * 13));
  if (o.id === 'cupshelf') { let i = 0; for (const c in LW.CUPS) { if (LW.S.cups[c]) E.draw(g, 'cup_' + c, x + 3 + (i % 5) * 11, y - 5 + Math.floor(i / 5) * 12); i++; } }
};
W.draw = function (g, actors) {
  const { vw, vh } = E, cx = LW.cam.ix, cy = LW.cam.iy, t = E.t, m = W.map;
  g.fillStyle = m.outdoor ? '#14231f' : '#120d1a'; g.fillRect(0, 0, vw, vh);
  if (m.isle) { g.fillStyle = '#24406a'; g.fillRect(0, 0, vw, vh); }
  if (W.id === 'overlook') { g.fillStyle = '#2b2857'; g.fillRect(0, 0, vw, Math.max(0, -cy) + 1); g.fillStyle = '#2f3c69'; }
  g.drawImage(E.img[W.bg()], -cx, -cy);
  if (m.water && (m.isle || LW.season() !== 3)) for (let i = 0; i < m.water.length; i++) {
    const [x, y] = m.water[i], a = Math.sin(t * 1.1 + i * 1.7); if (a < .1) continue; const X = x - cx + Math.round(Math.sin(t * .6 + i) * 2), Y = y - cy; if (X < -9 || Y < 0 || X > vw || Y > vh) continue;
    g.fillStyle = i % 3 ? '#5a8dab' : '#93bfca'; g.globalAlpha = a * .7; g.fillRect(X, Y, 3 + Math.round(a * 5), 1); g.globalAlpha = 1;
    if (W.weather === 'rain' && i % 2) { const q = (t * 2 + i * .37) % 1; g.fillStyle = `rgba(211,235,230,${.6 * (1 - q)})`; const r = Math.round(q * 4); g.fillRect(X - r, Y, 1, 1); g.fillRect(X + r, Y, 1, 1); g.fillRect(X, Y - (r >> 1), 1, 1); g.fillRect(X, Y + (r >> 1), 1, 1); }
  }
  if (W.id === 'overlook') { for (let i = 0; i < 80; i++) { const a = Math.sin(t * 1.4 + i * 2.1); if (a > .2) { g.fillStyle = i % 4 ? 'rgba(242,201,193,.5)' : 'rgba(253,230,164,.8)'; const near = i % 4 === 0; g.fillRect((near ? 328 + (i * 7) % 24 : (i * 53) % 640) - cx + Math.round(Math.sin(t * .5 + i) * 3), 82 + (i * 11) % 32 - cy, 2 + Math.round(a * 4), 1); } } }
  if (m.wallh === 64 && W.weather === 'rain') { /* rain light sliding over the floor */ }
  const flats = [], walls = [], tall = [];
  for (const o of W.objs) (o.flat ? flats : o.wall ? walls : tall).push(o);
  flats.forEach(o => W.drawObj(g, o)); walls.sort((a, b) => (a.z || 0) - (b.z || 0)).forEach(o => W.drawObj(g, o));
  const all = tall.concat(actors); all.sort((a, b) => a.y - b.y); for (const o of all) o.draw ? o.draw(g) : W.drawObj(g, o);
  if (m.hang) for (const h of m.hang) { const s = E.spr(h[0]); E.draw(g, h[0], h[1] - s.w / 2 - cx, h[2] - cy); }
  if (m.lamps && !m.dark) for (const [x, y] of m.lamps) { E.draw(g, 'hanglamp', x - 10 - cx, y - 60 - cy); }
  drawParts(g, false);
  if (W.weather === 'fog' && m.outdoor && !m.dusk) { g.fillStyle = 'rgba(196,190,214,.2)'; g.fillRect(0, 0, vw, vh); for (let i = 0; i < 9; i++) { const x = ((i * 173 + t * (6 + i % 3 * 3)) % (vw + 260)) - 200, y = (i * 61 - cy * .4) % vh; g.fillStyle = 'rgba(214,208,228,.12)'; g.fillRect(Math.round(x), Math.round((y + vh) % vh), 190, 9); g.fillRect(Math.round(x + 24), Math.round((y + vh) % vh) - 5, 120, 19); } }
};
/* The light map: start with the colour of the hour, add every lamp, multiply over the picture. */
W.light = function (g) {
  const l = E.lg, { vw, vh } = E, cx = LW.cam.ix, cy = LW.cam.iy, m = W.map, t = E.t; let c = tint(LW.hour());
  if (m.dusk) c = [214, 184, 208];
  else if (m.outdoor) { if (W.weather === 'rain') c = [c[0] * .78, c[1] * .82, c[2] * .94]; if (W.weather === 'fog' || W.weather === 'snow') c = [c[0] * .92, c[1] * .93, c[2]]; }
  else if (m.dark) c = [126, 112, 186];
  else { const d = (c[0] + c[1] + c[2]) / 765; c = [LW.lerp(122, 236, d), LW.lerp(94, 222, d), LW.lerp(120, 214, d)]; if (W.weather === 'rain') c = c.map((v, i) => v * [.9, .92, 1][i]); }
  l.globalCompositeOperation = 'source-over'; l.globalAlpha = 1; l.fillStyle = `rgb(${c.map(Math.round).join()})`; l.fillRect(0, 0, vw, vh); l.globalCompositeOperation = 'lighter';
  const dark = 1 - (c[0] + c[1] + c[2]) / 765, on = m.dusk || LW.lampsOn(), fl = Math.sin(t * 9) * .04 + Math.sin(t * 23) * .03, warm = '255,190,110', K = LW.clamp(dark * 2.1, 0, 1), glow = [];
  const add = (x, y, r, rgb, a) => { x -= cx; y -= cy; if (x < -r || y < -r || x > vw + r || y > vh + r) return; E.light(l, x, y, r, rgb, a * K); glow.push([x, y, r, rgb, a * K]); };
  for (const o of W.objs) {
    if (o.lamp === 1 && on) add(o.x, o.y - 34, 74, warm, .85); if (o.lamp === 2 && LW.S.flags.alley) add(o.x, o.y - 34, 78, warm, .95);
    if (o.win && on) for (const [a, b] of o.win) { const s = E.spr(E.seasonal(o.s)); add(o.x - s.w / 2 + a, o.y + b + 4, 34, '255,184,96', .62); }
    if (o.win && on) add(o.x, o.y + 6, 56, '255,180,100', .4);
    if (o.fire) add(o.x, o.y - 12, 110, '255,160,84', .95 + fl * 2); if (o.candle) add(o.x, o.y - o.lift - 12, 40, warm, .62 + fl); if (o.glowlamp) add(o.x, o.y - 34, 72, warm, .85);
    if (o.glow && LW.isNight()) add(o.x, o.y - 7, 26, '140,190,230', .6 + Math.sin(t * 1.4 + o.x) * .12); if (o.id === 'ivydoor' && LW.S.flags.alley) add(o.x, o.y - 32, 44, '190,150,255', .7);
    if (o.id === 'orrery') add(o.x, o.y - 32, 96, '255,196,120', .8 + fl); if (o.id === 'exhibit') add(o.x, o.y - 24, 30, LW.S.cards[o.n] ? '255,206,140' : '150,150,230', .5);
    if (o.window) { const d = LW.hour() > 7 && LW.hour() < 18; add(o.x, o.y + 6, 52, d ? '236,220,210' : '110,120,190', d ? .5 : .32); }
    if (o.s === 'garland_lights') for (let i = 0; i < 5; i++) add(o.x - 48 + i * 24, o.y - 6, 22, i % 2 ? '255,170,150' : '255,214,140', .5 + Math.sin(t * 2 + i) * .15);
    if (o.lantern) add(o.x, o.y - (o.lift || 0) - 9, 40, '255,176,96', .7);
  }
  if (m.lamps) for (const [x, y] of m.lamps) add(x, y - 36, m.dark ? 80 : 104, m.dark ? '150,130,240' : warm, m.dark ? .5 : .62);
  if (LW.player && !m.dusk) { const p = LW.player; add(p.x, p.y - 12, 40, '180,160,200', .3); }
  if (LW.lightExtra) LW.lightExtra(add);
  l.globalCompositeOperation = 'source-over'; l.globalAlpha = 1;
  g.globalCompositeOperation = 'multiply'; g.drawImage(l.canvas, 0, 0); g.globalCompositeOperation = 'lighter';
  for (const [x, y, r, rgb, a] of glow) if (rgb !== '180,160,200') E.light(g, x, y, Math.round(r * .62), rgb, a * .2);
  drawParts(g, true); g.globalCompositeOperation = 'source-over';
};
W.tint = tint;
})(window.LW = window.LW || {});
