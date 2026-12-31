/* Dogs, ducks, pandas and red pandas. They come home if you ask them kindly, and one at a time will walk with you. */
(function (LW) {
'use strict';
const E = LW.E, N = LW.friends = { list: [] };
const KIND = { dog: { base: { sit: 18, walk: 18, sleep: 19 }, w: 26, sp: 40, food: 'biscuit', voice: 'woof' }, duck: { base: { sit: 17, walk: 17, sleep: 17 }, w: 20, sp: 24, food: 'biscuit', voice: 'quack' }, panda: { base: { sit: 23, walk: 21, sleep: 23 }, w: 28, sp: 20, food: 'bamboo', voice: 'huff' }, redpanda: { base: { sit: 19, walk: 19, sleep: 21 }, w: 30, sp: 34, food: 'bamboo', voice: 'chirp' } };
const st = id => { const F = LW.S.friends; return F[id] || (F[id] = { trust: LW.FRIENDS[id].start || 0, adopted: 0, met: 0, last: '' }); };
N.state = st; N.KIND = KIND; N.nameOf = id => LW.petName(LW.S.friends[id], LW.FRIENDS[id].name);
N.coatOf = id => { const c = LW.S.friends[id] && LW.S.friends[id].coat, a = LW.FRIEND_COATS[LW.FRIENDS[id].kind]; return a.includes(c) ? c : LW.FRIENDS[id].coat; };
/* room to lie about in the café and around the village */
const ROOM = { cafe: [[150, 214], [62, 126], [256, 200], [330, 186], [100, 222]], dog: [[420, 316], [250, 474], [520, 420], [300, 300], [600, 440], [380, 480]], duck: [[680, 548], [820, 578], [630, 500], [790, 420], [880, 572], [610, 410]], panda: [[300, 550], [560, 560], [690, 600], [400, 520]], redpanda: [[430, 520], [250, 640], [660, 606], [350, 600]] };

class Friend {
  constructor(id, x, y) { const d = LW.FRIENDS[id]; this.id = id; this.k = KIND[d.kind]; this.sort = d.kind; this.x = x; this.y = y; this.kind = 'friend'; this.pose = LW.pick(['sit', 'sit', 'sleep']); this.t = Math.random() * 9; this.left = Math.random() < .5; this.wait = 3 + Math.random() * 9; this.route = null; }
  update(dt) {
    this.t += dt; const p = LW.player; if (this.love > 0) { this.love -= dt; this.pose = 'sit'; return; }
    if (LW.S.walk === this.id) return this.follow(dt, p);
    if (this.route) { const n = this.route[0], dx = n[0] - this.x, dy = n[1] - this.y, q = Math.hypot(dx, dy); if (q < 2) { this.route.shift(); if (!this.route.length) { this.route = null; this.pose = LW.pick(['sit', 'sit', 'sleep']); this.wait = 5 + Math.random() * 12; } return; } this.x += dx / q * this.k.sp * dt; this.y += dy / q * this.k.sp * dt; this.pose = 'walk'; if (Math.abs(dx) > 1) this.left = dx < 0; return; }
    if ((this.wait -= dt) < 0) { this.wait = 6 + Math.random() * 12; const r = Math.random(); if (r < .3) this.pose = 'sleep'; else if (r < .55) this.pose = 'sit'; else { const near = st(this.id).trust >= 3 && r < .7 && Math.hypot(p.x - this.x, p.y - this.y) < 140, x = near ? p.x + (Math.random() - .5) * 34 : this.x + (Math.random() - .5) * 90, y = near ? p.y + 10 : this.y + (Math.random() - .5) * 60, q = LW.world.near(x, y), w = q && LW.world.path(this.x, this.y, q[0], q[1]); if (w && w.length && w.length < 30) this.route = w; } }
  }
  /* a companion walks exactly where you walked, a little behind */
  follow(dt, p) {
    const T = this.trail || (this.trail = []), l = T[T.length - 1]; if (!l || Math.hypot(l[0] - p.x, l[1] - p.y) > 3) T.push([p.x, p.y]);
    let len = 0, a = [this.x, this.y]; for (const b of T) { len += Math.hypot(b[0] - a[0], b[1] - a[1]); a = b; }
    if (len > 26 && T.length) { let go = Math.min(len - 24, Math.max(50, Math.min(150, len * 2.6)) * dt); while (go > 0 && T.length) { const n = T[0], dx = n[0] - this.x, dy = n[1] - this.y, q = Math.hypot(dx, dy); if (q <= go) { this.x = n[0]; this.y = n[1]; go -= q; T.shift(); } else { this.x += dx / q * go; this.y += dy / q * go; go = 0; } if (Math.abs(dx) > .6) this.left = dx < 0; } this.pose = 'walk'; this.idle = 0; }
    else { this.idle = (this.idle || 0) + dt; if (this.idle > .18) this.pose = this.idle > 14 || p.sit && this.idle > 5 ? 'sleep' : 'sit'; }
  }
  draw(g) {
    const P = this.pose, b = this.k.base[P], x = this.x - this.k.w / 2 - LW.cam.ix, y = Math.floor(this.y) - b - LW.cam.iy + 1; if (x < -40 || y < -40 || x > E.vw + 10 || y > E.vh + 10) return; const T = this.t;
    g.fillStyle = 'rgba(20,14,36,.26)'; g.fillRect(Math.round(x) + 4, Math.round(y) + b - 1, this.k.w - 8, 2);
    E.draw(g, `${this.sort}_${N.coatOf(this.id)}_${P}`, x, y, P === 'walk' ? Math.floor(T * (this.sort === 'panda' ? 5 : 8)) % 4 : P === 'sleep' ? Math.floor(T * .9) % 2 : T % 6 > 5.8 ? 3 : Math.floor(T * (this.love > 0 && this.sort === 'dog' ? 9 : 1.8)) % 3, this.left);
    if (P === 'sleep' && T % 4 < 2.2) { const k = T % 4; g.globalAlpha = 1 - k / 2.2; g.fillStyle = '#ddd0ec'; const zx = Math.round(x + this.k.w / 2 + Math.sin(k * 3) * 2), zy = Math.round(y + 6 - k * 6); g.fillRect(zx, zy, 3, 1); g.fillRect(zx + 1, zy + 1, 1, 1); g.fillRect(zx, zy + 2, 3, 1); g.globalAlpha = 1; }
  }
}
LW.Friend = Friend;
N.enter = function (map) {
  N.list = []; const S = LW.S, p = LW.player, r = LW.rng(S.seed + S.day * 163 + { morning: 0, day: 1, evening: 2, night: 3 }[LW.part()] * 29), used = new Set(); let inside = 0;
  for (const id in LW.FRIENDS) {
    const d = LW.FRIENDS[id], a = st(id), v = r(), w = r(); let q = null;
    if (S.walk === id && a.adopted) { const f = new Friend(id, p.x, p.y); f.pose = 'sit'; N.list.push(f); continue; }
    let where = a.adopted ? (v < .6 ? 'cafe' : 'village') : d.home; if (a.adopted && where === 'cafe' && ++inside > ROOM.cafe.length) where = 'village'; if (where !== map) continue;
    const list = map === 'cafe' ? ROOM.cafe : map === 'island' ? LW.MAPS.island.spots.clear.concat(LW.MAPS.island.spots.grove.slice(4)) : ROOM[d.kind];
    for (let i = 0, k = Math.floor(w * list.length); i < list.length && !q; i++, k = (k + 1) % list.length) if (!used.has(list[k])) { used.add(list[k]); q = LW.world.near(...list[k]); }
    if (q) N.list.push(new Friend(id, Math.floor(q[0] / 8) * 8 + 4, Math.floor(q[1] / 8) * 8 + 6));
  }
};
N.update = dt => { for (const f of N.list) f.update(dt); };
N.interact = async function (f) {
  const S = LW.S, d = LW.FRIENDS[f.id], a = st(f.id), p = LW.player, key = S.day + LW.part(), who = () => ({ pic: `${d.kind}_${N.coatOf(f.id)}_sit`, name: N.nameOf(f.id) }); p.face = f.x < p.x - 6 ? 'left' : f.x > p.x + 6 ? 'right' : f.y < p.y ? 'up' : 'down';
  if (!a.met) { a.met = 1; LW.found(d.kind, d.name, d.trait, 'u_paw'); LW.save(); }
  const opts = [`Pet ${N.nameOf(f.id)}`], did = ['pet'], add = (t, k) => { opts.push(t); did.push(k); }; const food = f.k.food;
  if (S.items[food] > 0) add(food === 'bamboo' ? 'Offer some bamboo' : 'Offer a biscuit', 'food'); if (!a.adopted && a.trust >= 4) add(`Ask ${N.nameOf(f.id)} to come home with you`, 'adopt'); if (a.adopted) add(S.walk === f.id ? 'Stay here for now' : 'Come for a walk with me', 'walk');
  let i = 0; if (opts.length > 1) { add('Leave them be', ''); i = await LW.ask(who(), !a.adopted && a.trust >= 4 ? 'They have started waiting for you. You can tell.' : d.trait, opts); } const what = did[i]; if (!what) return;
  f.route = null; f.love = 2.4; f.wait = 6; f.left = p.x < f.x; const up = n => LW.world.puff(f.x, f.y - 16, 'heart', n);
  if (what === 'pet') { up(3); LW.audio.sfx(f.k.voice); if (a.last !== key) { a.last = key; a.trust = Math.min(5, a.trust + 1); } LW.toast(LW.pick(d.pet), 'heart'); }
  else if (what === 'food') { LW.item(food, -1); a.trust = Math.min(5, a.trust + 1); up(6); LW.audio.sfx(f.k.voice); LW.toast(food === 'bamboo' ? 'A long, thoughtful crunch.' : 'Gone before it touched the ground.', 'i_' + food); }
  else if (what === 'walk') { if (S.walk === f.id) { S.walk = ''; f.trail = null; LW.toast(`${N.nameOf(f.id)} finds a good spot, and turns round in it twice.`, 'u_paw'); } else { S.walk = f.id; f.trail = []; up(4); LW.audio.sfx(f.k.voice); LW.toast(`${N.nameOf(f.id)} falls in beside you.`, 'u_paw'); } }
  else {
    a.adopted = 1; a.trust = 5; LW.audio.sfx('fanfare'); up(12); await LW.say(who(), LW.ADOPT[d.kind]); const n = await LW.askName('Would you like to give them another name, or keep this one?', N.nameOf(f.id)); if (n) a.name = n;
    await LW.say(null, `${N.nameOf(f.id)} has a home now. Look for them at the caf\u00e9 and around the village. You can ask them along on a walk.`); LW.progress('adopt');
  }
  LW.save();
};
/* another coat, for anyone who knows exactly what theirs should look like */
N.nextCoat = id => { const a = LW.FRIEND_COATS[LW.FRIENDS[id].kind]; st(id).coat = a[(a.indexOf(N.coatOf(id)) + 1) % a.length]; LW.save(); };
})(window.LW = window.LW || {});
