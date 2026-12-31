/* The Forgotten Island: a different coastline and scatter each day, shells on the sand, and fishing with no hurry in it. */
(function (LW) {
'use strict';
const E = LW.E, I = LW.isle = {}, F = LW.line = { on: false };
/* what the island is dressed in today; it does not follow the village's seasons */
const MOODS = [
  { trees: ['cherry_0', 'cherry_0', 'pine_1', 'oak_0'], leaf: 0, plants: ['plant_flowers', 'plant_flowers', 'plant_grass', 'rosebush_0'] },
  { trees: ['pine_1', 'oak_1', 'oak_1', 'willow_1'], leaf: 1, plants: ['plant_grass', 'plant_grass', 'plant_lavender', 'bush_1'] },
  { trees: ['maple_2', 'maple_2', 'oak_2', 'pine_1'], leaf: 2, plants: ['plant_grass', 'shroom', 'shroom', 'bush_2'] },
];
const shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const onPath = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = LW.clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };

/* The shape depends on the day alone, so a reload never moves the ground. */
I.prepare = function () {
  const S = LW.S, day = S ? S.day : 1, seed = S ? S.seed : 1; if (I.key === seed + '/' + day && LW.MAPS.island) return;
  I.key = seed + '/' + day; const r = LW.rng(seed + day * 211); r(); const base = LW.ISLES[(seed + day) % LW.ISLES.length], d = base.slots_, at = base.at, mood = MOODS[Math.floor(r() * 3)], objs = [];
  const put = (s, x, y, o) => { const q = Object.assign({ s, x, y }, o); if (o && o.solid) q.b = [x - (o.solid[0] >> 1), y - o.solid[1] - 2, o.solid[0], o.solid[1]]; objs.push(q); return q; };
  const [jx, jy] = at.jetty, grove = [at.grove[0], at.grove[1]], way = [at.spring[0], at.spring[1] + 16];
  put('boat', jx + 46, jy + 16, { id: 'boat', ib: [jx + 10, jy - 16, 12, 22] }); put('none', jx, jy + 22, { id: 'fish', ib: [jx - 9, jy + 16, 18, 8] });
  put('spring', at.spring[0], at.spring[1] + 14, { id: 'spring', anim: 2, steam: 1, solid: [54, 20] }); put('statue', ...at.statue, { id: 'statue', solid: [24, 10] }); put('driftlog', ...at.log, { id: 'log', solid: [40, 8] }); put('cairn', ...at.cairn, { id: 'cairn', solid: [14, 8] }); put('rock1', ...at.rock, { id: 'fishrock', solid: [22, 10] });
  put('lamp_1', at.start[0] + 26, at.start[1] - 2, { lamp: 1, solid: [6, 4] });
  const T = mood.trees; shuffle(d.trees, r).slice(0, 14 + Math.floor(r() * 7)).forEach(([x, y]) => { if (onPath(x, y, way, grove) > 20) put(T[Math.floor(r() * T.length)], x, y, { solid: [10, 6], sway: 1 }); });
  d.bamboo.forEach(([x, y]) => { if (onPath(x, y, way, grove) > 17 && r() < .84) put('bamboo' + Math.floor(r() * 3), x, y, { solid: [8, 4], sway: 1, id: 'bamboo' }); });
  shuffle(d.plants, r).slice(0, 34 + Math.floor(r() * 20)).forEach(([x, y]) => { const s = mood.plants[Math.floor(r() * mood.plants.length)]; put(s, x, y, s === 'shroom' ? { glow: 1 } : { sway: 1 }); });
  const beach = shuffle(d.beach, r); beach.slice(0, 5).forEach(([x, y], i) => put('rock' + (i % 3 ? 0 : 1), x, y, { solid: [i % 3 ? 12 : 20, 6] })); put('flotsam', beach[5][0], beach[5][1], { id: 'flotsam', solid: [16, 6] }); beach.slice(6, 11).forEach(([x, y]) => put('plant_reeds', x, y, { sway: 1 }));
  LW.MAPS.island = Object.assign({}, base, { objs, leaf: mood.leaf, day, spots: { cats: [], shells: beach.slice(11), grove: d.animals, clear: d.clear } });
};
I.prepare();

/* what the tide has left today */
I.day = function () {
  const S = LW.S, D = S.daily, m = LW.MAPS.island;
  if (!D.isle || D.isle.day !== S.day) {
    const r = LW.rng(S.seed + S.day * 71), pool = []; for (const k in LW.COLLECT) if (LW.COLLECT[k].isle) for (let i = 0; i < LW.COLLECT[k].isle; i++) pool.push(k); r();
    const list = m.spots.shells.slice(0, 7).map(p => ({ k: pool[Math.floor(r() * pool.length)], x: p[0], y: p[1], got: 0 })); m.spots.grove.slice(0, 4).forEach(p => list.push({ k: 'bamboo', x: p[0], y: p[1], got: 0 })); if (r() < .6) list.push({ k: '*frag', x: m.spots.shells[8][0], y: m.spots.shells[8][1], got: 0 });
    D.isle = { day: S.day, list };
  }
  return D.isle.list;
};

/* ---------- getting there and back ---------- */
I.sail = async function () {
  const away = LW.world.id !== 'island'; const S = LW.S;
  if (away) {
    const i = await LW.ask(null, S.places.island ? 'The little green boat, rocking as if it has been thinking about you.' : 'A small green boat. Painted on the back, in white: BACK BY SUPPER. The pond is not big enough to need one, and yet.', ['Row out', 'Not now']); if (i !== 0) return;
    const first = !S.places.island; I.prepare(); const [x, y] = LW.MAPS.island.at.jetty; await LW.main.travel('island', x, y - 10, 'up'); S.flags.boat = 1;
    if (first) await LW.say(null, ['The mist closed behind you, politely, and when it opened again the pond had become the sea.', 'Nobody has drawn this island on anything. It does not keep quite the same shape from one day to the next.']);
  } else { const i = await LW.ask(null, 'The boat is where you left it.', ['Row home', 'Stay a little longer']); if (i !== 0) return; await LW.main.travel('village', 750, 558, 'down'); }
  LW.save();
};

/* ---------- fishing: cast, wait, lift. Everything goes back in the water. ---------- */
const water = (x, y) => { const g = LW.world.map.grid, r = g[Math.floor(y / 8)]; return !!r && r[Math.floor(x / 8)] === '1'; };
F.start = function (t) {
  const p = LW.player, o = t.o, dirs = o.id === 'fish' ? [[0, 1]] : [[-1, 0], [1, 0], [0, 1], [0, -1], [-1, 1], [1, 1], [-1, -1], [1, -1]]; let best = null;
  for (const [a, b] of dirs) for (let q = 14; q < 90; q += 6) if (water(p.x + a * q, p.y + b * q) && water(p.x + a * (q + 14), p.y + b * (q + 14))) { if (!best || q < best.q) best = { q, a, b }; break; }
  if (!best) best = { q: 20, a: 0, b: 1 }; const L = best.q + 22, n = Math.hypot(best.a, best.b);
  p.goal = null; p.face = best.a ? (best.a > 0 ? 'right' : 'left') : best.b > 0 ? 'down' : 'up'; Object.assign(F, { on: true, x: p.x + best.a / n * L, y: p.y + best.b / n * L, px: p.x, py: p.y, t: 0 }); F.rest(); LW.audio.sfx('drop');
  if (!LW.S.flags.fished) { LW.S.flags.fished = 1; LW.toast('Watch the float. When it goes under, lift. There is no rush, and always another fish.', 'i_rod'); }
};
F.rest = function () { F.state = 'wait'; F.wait = 2.2 + Math.random() * 4.5; F.nib = Math.random() < .6 ? F.wait * (.3 + Math.random() * .4) : -1; };
F.stop = () => { F.on = false; };
F.update = function (dt) {
  if (!F.on) return; const p = LW.player; if (LW.world.id !== 'island' || p.moving || Math.hypot(p.x - F.px, p.y - F.py) > 3 || p.sit) return F.stop(); if (LW.ui.busy()) return;
  F.t += dt; F.wait -= dt;
  if (F.state === 'wait' && F.wait < 0) { F.state = 'bite'; F.wait = 2.4; LW.audio.sfx('drop'); LW.world.puff(F.x, F.y, 'spark', 3); }
  else if (F.state === 'bite' && F.wait < 0) { LW.toast(LW.pick(['It was only being polite.', 'It changed its mind. You know the feeling.', 'Gone. The sea keeps its own appointments.']), 'i_rod'); F.rest(); }
};
F.pull = async function () {
  if (F.state !== 'bite') { F.stop(); return; }
  const S = LW.S, w = LW.world.weather, part = LW.part(); F.rest(); LW.audio.sfx('pick');
  if (Math.random() < .13) { LW.world.puff(F.x, F.y, 'spark', 5); if (Math.random() < .4) LW.give.fragment(); else LW.item(LW.pick(['button', 'seaglass', 'stone']), 1); return; }
  const pool = []; for (const k in LW.FISH) { const f = LW.FISH[k]; let q = f.w; if (f.part && !f.part.includes(part)) q = 0; if (f.wet && w !== 'rain' && w !== 'fog') q *= .25; if (!S.fish[k]) q *= 1.8; for (let i = 0; i < Math.round(q * 2); i++) pool.push(k); }
  const k = LW.pick(pool), f = LW.FISH[k], first = !S.fish[k]; S.fish[k] = (S.fish[k] || 0) + 1; LW.world.puff(F.x, F.y, 'spark', 6);
  if (first) { LW.found('fish', f.t, f.b, 'i_' + k); LW.progress('fish'); } else LW.toast(`${f.t}. You both nod, and it goes home.`, 'i_' + k); LW.save();
};
F.draw = function (g) {
  if (!F.on) return; const p = LW.player, cx = LW.cam.ix, cy = LW.cam.iy, side = p.face === 'left' ? -1 : p.face === 'right' ? 1 : F.x < p.x ? -1 : 1, hx = p.x + side * 5 - cx, hy = p.y - 11 - cy, tx = hx + side * 10, ty = hy - 14, bite = F.state === 'bite';
  const dip = bite ? 3 + Math.round(Math.sin(E.t * 16)) : F.nib > 0 && Math.abs(F.wait - F.nib) < .3 ? 2 : Math.round(Math.sin(E.t * 2)), bx = F.x - cx, by = F.y - cy + dip;
  const line = (x0, y0, x1, y1, c, sag) => { g.fillStyle = c; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const k = i / n; g.fillRect(Math.round(x0 + (x1 - x0) * k), Math.round(y0 + (y1 - y0) * k + Math.sin(k * Math.PI) * sag), 1, 1); } };
  line(hx, hy, tx, ty, '#5a342f', 0); line(hx, hy + 1, tx, ty + 1, '#a26e4d', 0); line(tx, ty, bx, by - 6, 'rgba(251,244,224,.75)', bite ? 0 : 6);
  g.fillStyle = 'rgba(211,235,230,.7)'; const q = (E.t * (bite ? 2.4 : .7)) % 1, R = Math.round(3 + q * 7); g.globalAlpha = 1 - q; g.fillRect(Math.round(bx) - R, Math.round(F.y - cy) + 1, R * 2, 1); g.globalAlpha = 1;
  g.save(); g.beginPath(); g.rect(bx - 9, by - 14, 18, 14 - Math.max(0, dip)); g.clip(); E.draw(g, 'bobber', bx - 4, by - 8); g.restore(); if (bite) E.draw(g, 'b_bite', p.x - cx - 9, p.y - cy - 66 + Math.round(Math.sin(E.t * 10)));
};
})(window.LW = window.LW || {});
