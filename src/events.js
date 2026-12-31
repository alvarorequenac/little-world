/* What makes today different from yesterday. Nothing here is ever missed for good. */
(function (LW) {
'use strict';
const V = LW.events = { today: null, extra: [] };
const LIST = {
  stars: { t: 'A night of falling stars', b: 'Look for something bright in the grass after dark.' },
  lanterns: { t: 'Lantern evening', b: 'Somebody has hung paper lanterns around the square.' },
  parade: { t: 'The cats are up to something', b: 'They have been seen walking in a line.' },
  gift: { t: 'A parcel on the counter', b: 'No name on it. Just a ribbon.' },
  market: { t: 'Bunting day', b: 'Mrs Pim is halving her prices, for reasons she will not give.' },
};
V.LIST = LIST;
V.roll = function () { const d = LW.S.day; if (d === 1) { V.today = null; return; } if (d === 2) { V.today = Object.assign({ id: 'parade' }, LIST.parade); return; } const r = LW.rng(LW.S.seed + d * 977); r(); const v = r(), k = Object.keys(LIST); V.today = v < .62 ? Object.assign({ id: k[Math.floor(v / .62 * k.length)] }, LIST[k[Math.floor(v / .62 * k.length)]]) : null; };
V.id = () => V.today && V.today.id;
V.enter = function (map) {
  const W = LW.world, part = LW.part(); W.extra = [];
  if (map === 'village' && V.id() === 'lanterns') for (const [x, y, l] of [[430, 330, 40], [470, 316, 48], [510, 316, 50], [548, 330, 42], [400, 370, 38], [576, 380, 40], [452, 450, 44], [520, 450, 42]]) W.extra.push({ s: 'paperlantern', x, y, lift: l, anim: 3, lantern: 1, wall: 0 });
  if (map === 'village' && V.id() === 'market') for (const [x, y] of [[250, 330], [580, 290]]) W.extra.push({ s: 'garland_paper', x, y: y + 4, lift: 0, z: 2 });
  if (map === 'cafe' && V.id() === 'gift' && !LW.S.daily.gift) W.extra.push({ s: 'i_gift', x: 96, y: 88.6, lift: 20, id: 'gift', ib: [82, 84, 30, 12] });
  /* the seasons come indoors by themselves, unless something has been hung there already */
  if (map === 'cafe' && !LW.S.placed.garland) { const k = [null, null, 'garland_leaves', 'garland_lights'][LW.season()]; if (k) W.extra.push({ s: k, x: 194, y: 14, wall: 1, z: 3 }); }
  W.rebuild(); void part;
};
V.parade = function () {
  const ids = Object.keys(LW.CATS).slice(0, 5), loop = [[400, 300], [560, 300], [600, 380], [560, 440], [400, 440], [366, 390]]; let lead = null;
  LW.cats.list = LW.cats.list.filter(c => !ids.includes(c.id));
  ids.forEach((id, i) => { const c = new LW.Cat(id, 400 - i * 17, 300); c.trail = []; const me = lead; c.leg = 0;
    c.update = function (dt) { this.t += dt; if (this.love > 0) { this.love -= dt; return; } let tx, ty; if (!me) { [tx, ty] = loop[this.leg]; if (Math.hypot(tx - this.x, ty - this.y) < 4) this.leg = (this.leg + 1) % loop.length; } else { const p = me.trail[me.trail.length - 34]; if (!p) { this.pose = 'sit'; return; } [tx, ty] = p; }
      const dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy); if (d > 1) { const v = Math.min(d, (me ? 60 : 26) * dt); this.x += dx / d * v; this.y += dy / d * v; if (Math.abs(dx) > Math.abs(dy) * .7) { this.pose = 'walk'; this.left = dx < 0; } else this.pose = dy > 0 ? 'down' : 'up'; } this.trail.push([this.x, this.y]); if (this.trail.length > 80) this.trail.shift(); };
    lead = c; LW.cats.list.push(c); });
};
let shoot = 0, star = null;
V.update = function (dt) {
  if (V.id() !== 'stars' || !LW.isNight() || !LW.world.map.outdoor) { star = null; return; }
  shoot -= dt; if (shoot < 0) { shoot = 2 + Math.random() * 5; star = { x: Math.random() * LW.E.vw, y: -6, t: 0 }; if (Math.random() < .4) LW.audio.sfx('chime'); }
  if (star) { star.t += dt; star.x += 190 * dt; star.y += 110 * dt; if (star.t > 1.1) star = null; }
};
V.draw = function (g) { if (!star) return; g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 22; i++) { g.globalAlpha = (1 - i / 22) * (1 - star.t / 1.1); g.fillStyle = i < 3 ? '#fde6a4' : '#b9a8d8'; g.fillRect(Math.round(star.x - i * 2.2), Math.round(star.y - i * 1.27), 2, 1); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; };
})(window.LW = window.LW || {});
