/* Things lying about in the world: a new scatter every in-game day, seeded so a reload changes nothing. */
(function (LW) {
'use strict';
const E = LW.E, I = LW.items = { list: [] };
class Drop {
  constructor(o) { Object.assign(this, o); this.kind = 'drop'; this.p = Math.random() * 6; }
  draw(g) {
    const x = this.x - 8 - LW.cam.ix, y = this.y - 14 - LW.cam.iy; if (x < -20 || y < -20 || x > E.vw || y > E.vh) return; const b = Math.round(Math.sin(E.t * 2 + this.p));
    if (this.hidden) { if (Math.sin(E.t * 1.6 + this.p) > .3) E.draw(g, 'sparkle', x + 4, y + 5, Math.floor(E.t * 5) % 2); return; }
    g.fillStyle = 'rgba(20,14,36,.25)'; g.fillRect(Math.round(x) + 4, Math.round(y) + 14, 8, 1); E.draw(g, this.icon, x, y + b - 1);
    if (Math.sin(E.t * 1.3 + this.p * 3) > .82) E.draw(g, 'sparkle', x + 9, y - 1, Math.floor(E.t * 8) % 2);
  }
}
/* choose today's twelve or so finds */
function roll() {
  const S = LW.S, D = S.daily, r = LW.rng(S.seed + S.day * 53), s = LW.season(), sp = LW.MAPS.village.spots.items.map((p, i) => i);
  for (let i = sp.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [sp[i], sp[j]] = [sp[j], sp[i]]; }
  const pool = []; for (const k in LW.COLLECT) if (LW.COLLECT[k].s.includes(s)) for (let i = 0; i < LW.COLLECT[k].w; i++) pool.push(k);
  const kinds = ['*frag', '*frag', r() < .5 ? '*mark' : '*frag', r() < .5 ? '*letter' : '*note']; if (LW.events.id() === 'stars') kinds.push('stardust', 'stardust', 'stardust');
  while (kinds.length < 13) kinds.push(pool[Math.floor(r() * pool.length)]);
  D.drops = kinds.map((k, i) => { const p = LW.MAPS.village.spots.items[sp[i]]; return { k, x: Math.round(p[0] + (r() - .5) * 26), y: Math.round(p[1] + (r() - .5) * 14), got: 0 }; });
  D.day = S.day;
}
I.day = function () {
  const S = LW.S; if (!S.daily.drops || S.daily.day !== S.day) roll(); I.list = [];
  if (LW.world.id === 'island') LW.isle.day().forEach((d, i) => { const n = !d.got && LW.world.near(d.x, d.y); if (n) I.list.push(new Drop({ x: n[0], y: n[1], k: d.k, i, isle: 1, icon: d.k === '*frag' ? 'i_fragment' : 'i_' + d.k })); });
  if (LW.world.id === 'village') {
    S.daily.drops.forEach((d, i) => { if (d.got || (d.k === 'stardust' && !LW.isNight())) return; const n = LW.world.near(d.x, d.y); if (!n) return; const icon = { '*frag': 'i_fragment', '*mark': 'i_mark3', '*letter': 'i_letter', '*note': 'i_note' }[d.k] || 'i_' + d.k; I.list.push(new Drop({ x: n[0], y: n[1], k: d.k, i, icon })); });
    if (S.q.ambrose === 'look' && !S.items.glasses) I.list.push(new Drop({ x: 776, y: 432, k: 'glasses', icon: 'i_glasses' }));
    if (S.q.caspian === 'look' && !S.items.bottle) I.list.push(new Drop({ x: 720, y: 562, k: 'bottle', icon: 'i_bottle' }));
    if (S.q.nell === 'look') for (const [k, x, y] of [['fountain', 446, 410], ['post', 352, 254], ['barrel', 206, 230]]) if (!S.flags.chalk[k]) I.list.push(new Drop({ x, y, k: 'chalk', which: k, hidden: 1 }));
  }
};
I.take = async function (d) {
  I.list = I.list.filter(x => x !== d); const S = LW.S; if (d.i !== undefined) (d.isle ? S.daily.isle.list : S.daily.drops)[d.i].got = 1; LW.world.puff(d.x, d.y - 8, 'spark', 5);
  if (d.k === 'chalk') { S.flags.chalk[d.which] = 1; const n = Object.keys(S.flags.chalk).length; LW.audio.sfx('chime'); LW.toast(`A tiny chalk star. That makes ${['none', 'one', 'two', 'all three'][n]}.`, 'i_stardust'); LW.save(); return; }
  if (d.k === '*frag') LW.give.fragment(); else if (d.k === '*mark') LW.give.mark(); else if (d.k === '*letter') { await LW.give.letter(); } else if (d.k === '*note') await LW.give.note(); else LW.item(d.k, 1);
  LW.save();
};
})(window.LW = window.LW || {});
