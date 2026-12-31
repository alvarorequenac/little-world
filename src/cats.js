/* Nine cats with minds of their own, and one that belongs to nobody. */
(function (LW) {
'use strict';
const E = LW.E, C = LW.cats = { list: [] };
const st = id => LW.S.cats[id] || (LW.S.cats[id] = { trust: LW.CATS[id].start || 0, adopted: id === 'inkwell' ? 1 : 0, met: 0, pets: 0, last: '', fed: 0 });
C.state = st; C.nameOf = id => LW.petName(LW.S.cats[id], LW.CATS[id].name);
C.coatOf = id => { const c = LW.S.cats[id] && LW.S.cats[id].coat; return LW.CAT_COATS.includes(c) ? c : LW.CATS[id].coat; }; C.nextCoat = id => { const a = LW.CAT_COATS; st(id).coat = a[(a.indexOf(C.coatOf(id)) + 1) % a.length]; LW.save(); };
/* favourite places to sleep in the café; lift = height above the floor */
const PERCH = [
  { x: 296, y: 128, l: 0 }, { x: 270, y: 124.3, l: 13, need: 'chairs' }, { x: 322, y: 124.3, l: 13, need: 'chairs' }, { x: 306, y: 220.3, l: 6, need: 'bed' }, { x: 345, y: 230.3, l: 37, need: 'cat' }, { x: 359, y: 230.4, l: 21, need: 'cat' },
  { x: 38, y: 196.3, l: 39 }, { x: 158, y: 66, l: 13 }, { x: 236, y: 66, l: 13 }, { x: 372, y: 73, l: 55 }, { x: 118, y: 88.4, l: 20 }, { x: 150, y: 216, l: 0 }, { x: 38, y: 216.3, l: 11 },
];
class Cat {
  constructor(id, x, y) { this.id = id; this.coat = id === 'nobody' ? 'nobody' : C.coatOf(id); this.x = x; this.y = y; this.lift = 0; this.kind = 'cat'; this.pose = LW.pick(['sit', 'loaf', 'sleep']); this.t = Math.random() * 9; this.left = Math.random() < .5; this.wait = 4 + Math.random() * 10; this.route = null; }
  update(dt) {
    this.t += dt; const p = LW.player, d = Math.hypot(p.x - this.x, p.y - this.y);
    if (this.love > 0) { this.love -= dt; return; }
    if (this.id === 'nobody') return this.wander(dt, d);
    if (this.route) {
      const n = this.route[0], dx = n[0] - this.x, dy = n[1] - this.y, q = Math.hypot(dx, dy), sp = this.fast ? 60 : 30;
      if (q < 2) { this.route.shift(); if (!this.route.length) { this.route = null; this.settle(); } return; }
      this.x += dx / q * sp * dt; this.y += dy / q * sp * dt; this.pose = Math.abs(dx) > Math.abs(dy) * .8 ? 'walk' : dy > 0 ? 'down' : 'up'; if (this.pose === 'walk') this.left = dx < 0; return;
    }
    if ((this.wait -= dt) < 0) {
      this.wait = 8 + Math.random() * 16; const r = Math.random();
      if (this.lift) { if (r < .3) this.hop(); else this.pose = LW.pick(['sleep', 'loaf', 'sleep', 'sit']); }
      else if (r < .22 && this.pose !== 'sleep') this.pose = 'groom';
      else if (r < .45) this.pose = LW.pick(['sit', 'loaf', 'sleep']);
      else if (LW.world.id === 'cafe' && r < .72) this.toPerch();
      else if (st(this.id).trust >= 3 && r < .82 && d < 150) this.walk(p.x + (Math.random() - .5) * 30, p.y + 8);
      else this.walk(this.x + (Math.random() - .5) * 110, this.y + (Math.random() - .5) * 80);
    }
    if (d < 34 && !this.lift && (this.pose === 'sleep') && this.t % 7 < .02) this.pose = 'loaf';
  }
  wander(dt, d) {                                 // the lavender-eyed cat keeps a little ahead of you
    if (this.gone) { this.fade = Math.max(0, (this.fade === undefined ? 1 : this.fade) - dt * 1.4); if (this.fade <= 0) C.list = C.list.filter(c => c !== this); }
    if (this.route) { const n = this.route[0], dx = n[0] - this.x, dy = n[1] - this.y, q = Math.hypot(dx, dy); if (q < 2.5) { this.route.shift(); if (!this.route.length) { this.route = null; this.pose = 'sit'; if (this.y < 130) this.gone = true; } } else { this.x += dx / q * 74 * dt; this.y += dy / q * 74 * dt; this.pose = Math.abs(dx) > Math.abs(dy) ? 'walk' : dy > 0 ? 'down' : 'up'; this.left = dx < 0; } return; }
    if (d < 46 && !this.gone) { this.stop = (this.stop || 0) + 1; const to = [[612, 206], [612, 150], [612, 104]][this.stop - 1]; if (!to || LW.world.id !== 'village') this.gone = true; else { this.route = LW.world.path(this.x, this.y, ...to); if (!this.route || !this.route.length) { this.route = null; this.gone = true; } LW.audio.sfx('chime'); } }
  }
  walk(x, y) { const q = LW.world.near(x, y); const r = q && LW.world.path(this.x, this.y, q[0], q[1]); if (r && r.length && r.length < 60) { this.route = r; this.perch = null; } }
  hop() { const q = LW.world.near(this.x, this.y + 12); this.lift = 0; if (q) { this.x = q[0]; this.y = q[1]; } this.pose = 'sit'; }
  toPerch() { const used = C.list.map(c => c.perch), o = PERCH.filter(p => !used.includes(p) && (!p.need || LW.S.placed[p.need])); if (!o.length) return; const p = LW.pick(o), n = LW.world.near(p.x, p.y + 4); const r = n && LW.world.path(this.x, this.y, n[0], n[1]); if (r) { this.route = r.length ? r : [[n[0], n[1]]]; this.perch = p; } }
  settle() { this.wait = 6 + Math.random() * 14; if (this.perch) { const p = this.perch; this.x = p.x; this.y = p.y; this.lift = p.l; this.pose = LW.pick(['sleep', 'loaf', 'sleep', 'sit']); } else this.pose = LW.pick(['sit', 'sit', 'loaf', 'groom']); }
  draw(g) {
    const x = this.x - 11 - LW.cam.ix, y = Math.floor(this.y) - 18 - this.lift - LW.cam.iy; if (x < -30 || y < -30 || x > E.vw + 10 || y > E.vh + 10) return;
    if (this.fade !== undefined) g.globalAlpha = this.fade;
    if (!this.lift) { g.fillStyle = 'rgba(20,14,36,.26)'; g.fillRect(Math.round(x) + 4, Math.round(y) + 16, 14, 2); }
    const T = this.t, p = this.love > 0 ? (this.pose === 'sleep' ? 'loaf' : 'sit') : this.pose;
    const f = p === 'walk' || p === 'down' || p === 'up' ? Math.floor(T * 8) % 4 : p === 'sit' ? (T % 6 > 5.8 ? 3 : Math.floor(T * 1.6) % 3) : p === 'sleep' ? Math.floor(T * .9) % 2 : p === 'loaf' ? (this.love > 0 || T % 5 > 3.4 ? 1 : 0) : Math.floor(T * 4) % 2;
    E.draw(g, `cat_${this.coat}_${p}`, x, y, f, this.left && p !== 'down' && p !== 'up');
    if (p === 'sleep' && T % 4 < 2.2) { const k = T % 4; g.globalAlpha = 1 - k / 2.2; g.fillStyle = '#ddd0ec'; const zx = Math.round(x + (this.left ? 15 : 5) + Math.sin(k * 3) * 2), zy = Math.round(y - k * 6); g.fillRect(zx, zy, 3, 1); g.fillRect(zx + 1, zy + 1, 1, 1); g.fillRect(zx, zy + 2, 3, 1); }
    g.globalAlpha = 1;
  }
}
LW.Cat = Cat;
C.enter = function (map) {
  C.list = []; const S = LW.S, r = LW.rng(S.seed + S.day * 131 + { morning: 0, day: 1, evening: 2, night: 3 }[LW.part()] * 17), spots = (LW.MAPS[map].spots.cats || []).slice();
  for (const id in LW.CATS) {
    const c = LW.CATS[id], a = st(id), v = r(), w = r();
    const where = a.adopted ? (v < .82 ? 'cafe' : c.home[0] === 'cafe' ? 'village' : c.home[0]) : c.home[Math.floor(v * 1.3) % c.home.length];
    if (where !== map || (!a.adopted && !c.near && w < .22)) continue;
    const q = spots.splice(Math.floor(r() * spots.length), 1)[0]; if (!q) continue; const n = LW.world.near(q[0], q[1]) || q, cat = new Cat(id, n[0], n[1]);
    if (map === 'cafe' && r() < .7) { const o = PERCH.filter(p => !C.list.some(k => k.perch === p) && (!p.need || S.placed[p.need])); const p = o[Math.floor(r() * o.length)]; cat.perch = p; cat.x = p.x; cat.y = p.y; cat.lift = p.l; cat.pose = r() < .7 ? 'sleep' : 'loaf'; }
    C.list.push(cat);
  }
  if (LW.events && LW.events.today && LW.events.today.id === 'parade' && map === 'village' && LW.part() !== 'night') LW.events.parade();
  if (map === 'village' && !S.places.overlook && S.day > 1 && (LW.part() === 'evening' || LW.part() === 'night')) C.list.push(Object.assign(new Cat('nobody', 612, 262), { pose: 'sit' }));
  if (map === 'overlook') C.list.push(Object.assign(new Cat('nobody', 320, 158.3), { pose: 'sit', lift: 9, stop: 9, calm: 1, update(dt) { this.t += dt; } }));
};
C.update = dt => { for (const c of C.list.slice()) c.update(dt); };
C.interact = async function (cat) {
  const p = LW.player;
  if (cat.id === 'nobody') { LW.audio.sfx('meow', 1.5); return LW.say(null, cat.calm ? 'The lavender-eyed cat looks at the horizon, then at you, as if introducing you.' : 'It looks at you, and then very deliberately at the gap in the hedge.'); }
  const S = LW.S, c = LW.CATS[cat.id], a = st(cat.id), key = S.day + LW.part(); p.face = cat.x < p.x - 6 ? 'left' : cat.x > p.x + 6 ? 'right' : cat.y - cat.lift < p.y ? 'up' : 'down';
  if (!a.met) { a.met = 1; LW.found('cat', c.name, `${LW.tr(c.breed)}. ${LW.tr(c.trait)}`, 'u_cat'); LW.progress('cat'); }
  const opts = [`Pet ${C.nameOf(cat.id)}`]; const canTreat = S.items.treat > 0, canAdopt = !a.adopted && a.trust >= 4;
  if (canTreat) opts.push('Offer a fish treat'); if (canAdopt) opts.push(`Ask ${C.nameOf(cat.id)} to come home with you`); 
  let i = 0; if (opts.length > 1) { opts.push('Leave them be'); i = await LW.ask({ cat: cat.coat, name: C.nameOf(cat.id) }, a.trust >= 4 && !a.adopted ? 'They have started waiting for you. You can tell.' : c.trait, opts); }
  const what = opts[i]; if (i < 0 || what === 'Leave them be') return;
  const wasLift = cat.lift; cat.route = null; cat.love = 2.6; cat.wait = 7;
  if (i === 0) {
    LW.world.puff(cat.x, cat.y - 14 - wasLift, 'heart', 3); LW.audio.sfx('purr'); if (Math.random() < .5) LW.audio.sfx('meow', cat.coat === 'siamese' ? .8 : 1.1 + Math.random() * .3);
    a.pets++; if (a.last !== key) { a.last = key; a.trust = Math.min(5, a.trust + 1); } LW.toast(LW.pick(c.pet), 'heart'); LW.save();
  } else if (what === 'Offer a fish treat') {
    S.items.treat--; a.fed++; a.trust = Math.min(5, a.trust + 1); LW.world.puff(cat.x, cat.y - 14 - wasLift, 'heart', 6); LW.audio.sfx('meow', 1.3); LW.audio.sfx('purr'); LW.toast(`${C.nameOf(cat.id)} eats it in one bite and pretends it never happened.`, 'i_treat'); LW.save();
  } else {
    a.adopted = 1; a.trust = 5; LW.audio.sfx('fanfare'); LW.world.puff(cat.x, cat.y - 14, 'heart', 12);
    await LW.say({ cat: cat.coat, name: C.nameOf(cat.id) }, `${C.nameOf(cat.id)} considers the matter for exactly as long as it takes to stand up and stretch.`);
    const n = await LW.askName(`Every cat keeps a secret name. Would you like to give this one another?`, C.nameOf(cat.id)); if (n) a.name = n;
    await LW.say(null, `${C.nameOf(cat.id)} lives at the caf\u00e9 now. They were probably going to anyway.`); LW.progress('adopt'); LW.save();
  }
};
})(window.LW = window.LW || {});
