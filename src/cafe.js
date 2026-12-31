/* The Midnight Café: who comes in, what they ask for, and making it by hand. */
(function (LW) {
'use strict';
const E = LW.E, F = LW.cafe = { list: [], next: 6 };
class Visitor extends LW.Person {
  constructor(id, seat) { const d = LW.MAPS.cafe.doors[0]; super(id, d.x + 14, d.y - 4); this.at = seat; this.state = 'enter'; this.fade = 0; this.sp = 36; this.bubble = () => this.state === 'order' ? 'b_order' : this.state === 'drink' && this.heart > 0 ? 'b_heart' : null; }
  update(dt) {
    this.t += dt; if (this.heart > 0) this.heart -= dt;
    if (this.state === 'enter' || this.state === 'leave') {
      this.fade = LW.clamp((this.fade === undefined ? 1 : this.fade) + dt * (this.gone ? -2.5 : 2.5), 0, 1); if (this.gone && this.fade <= 0) F.list = F.list.filter(v => v !== this);
      super.update(dt); return;
    }
    if (this.state === 'drink' && !this.talking && (this.stay -= dt) < 0) this.leave();
  }
  sitDown() { const s = this.at; this.x = s.x; this.y = s.y; this.face = s.f ? 'left' : 'right'; this.seat = s; this.state = 'order'; this.fade = undefined; }
  leave() { const s = this.at, d = LW.MAPS.cafe.doors[0]; this.seat = null; this.cup = this.plate = this.sweet = null; this.state = 'leave'; this.y = s.y + 9; this.fade = 1; this.go(d.x + 14, d.y - 5, () => { this.gone = true; LW.audio.sfx('bell'); }); }
}
const season = () => LW.season();
function wants(id) { const S = LW.S, v = LW.VISITORS[id], ok = r => S.recipes[r] && (LW.RECIPES[r].season === undefined || LW.RECIPES[r].season === season()); const a = v.likes.filter(ok); return a.length && Math.random() < .75 ? LW.pick(a) : LW.pick(Object.keys(LW.RECIPES).filter(r => ok(r) && !LW.RECIPES[r].secret)); }
F.arrive = function (instant) {
  const S = LW.S, used = F.list.map(v => v.at), free = LW.MAPS.cafe.seats.filter(s => !used.includes(s) && !used.some(u => u && LW.MAPS.cafe.seats.indexOf(u) >> 1 === LW.MAPS.cafe.seats.indexOf(s) >> 1 && Math.random() < .7)); if (!free.length) return;
  const D = S.daily, been = D.been || (D.been = []); let pool = Object.keys(LW.VISITORS).filter(i => !F.list.some(v => v.id === i) && (i !== 'isolde' || (S.places.museum && LW.world.weather === 'rain' && LW.isNight()))); const fresh = pool.filter(i => !been.includes(i)); if (fresh.length) pool = fresh; if (!pool.length) return;
  const id = pool.includes('isolde') && Math.random() < .6 ? 'isolde' : LW.pick(pool), seat = LW.pick(free), v = new Visitor(id, seat); been.push(id); F.list.push(v);
  if (instant) v.sitDown(); else { LW.audio.sfx('bell'); if (!v.go(seat.x, seat.y + 8, () => v.sitDown())) v.sitDown(); }
};
F.enter = function () { F.list = F.list.filter(v => v.seat); F.next = F.list.length ? 12 : 4; if (LW.S.open && LW.S.served > 0 && !F.list.length && Math.random() < .6) F.arrive(true); };
F.newDay = () => { F.list = []; };
F.update = function (dt) { for (const v of F.list.slice()) v.update(dt); if (!LW.S.open || LW.ui.busy()) return; F.next -= dt; if (F.next < 0) { F.next = 22 + Math.random() * 30; if (F.list.length < 3) F.arrive(); } };
F.waiting = () => F.list.filter(v => v.state === 'wait' || v.sweet && v.state === 'drink');
F.ticket = () => F.list.filter(v => v.state === 'wait');

F.talk = async function (v) {
  const S = LW.S, id = v.id, d = LW.VISITORS[id], m = S.vis[id] || (S.vis[id] = { n: 0, beat: 0 }), p = LW.player; v.talking = true; p.face = v.x < p.x ? 'left' : 'right';
  try {
    if (v.state === 'order') {
      v.want = wants(id); LW.bakery.wish(v); const hi = m.n === 0 ? d.hi[0] : d.hi[Math.min(m.n, d.hi.length - 1)]; m.n++;
      await LW.say(id, [hi, LW.pick(LW.ORDER[v.want])].concat(v.sweet ? `${LW.pick(LW.SWEET)} ${LW.PASTRY[v.sweet].t}?` : [])); v.state = 'wait'; LW.hud(); if (!S.flags.brewed) LW.toast('The espresso machine is at the far left of the counter.', 'cup_plain'); LW.save(); return;
    }
    if (p.plate && !v.plate) { await LW.bakery.serve(v); if (v.state !== 'wait' || !p.carry) return; }
    if (v.state === 'wait') {
      if (!p.carry) { await LW.say(id, `No hurry at all. ${LW.RECIPES[v.want].t}, whenever you\u2019re ready.`); return; }
      const c = p.carry, right = c.id === v.want; p.carry = null; v.cup = S.cup; v.state = 'drink'; v.heart = 5; v.stay = 40 + Math.random() * 30 + (v.sweet ? 60 : 0); S.served++; LW.audio.sfx('cup'); LW.hud();
      await LW.say(id, right ? LW.pick(c.fine ? LW.THANKS.fine : LW.THANKS.right) : LW.pick(LW.THANKS.wrong));
      const beat = d.beats[m.beat]; if (beat) { m.beat++; await LW.say(id, beat[0]); if (beat[1]) await LW.story.gift(beat[1]); }
      else if (S.served % 4 === 0) await LW.story.gift(LW.pick(['*frag', '*mark', '*frag']));
      LW.pay(right ? (c.fine ? 9 : 7) : 4, 'left under the saucer'); LW.progress('serve'); return;
    }
    await LW.say(id, LW.pick(['It\u2019s nice here. I keep meaning to leave and then not doing it.', 'Shh. Listen. Hear that? Neither do I. Lovely.', 'That cat has been looking at me as if I owe her rent.', 'I think this is the best chair in the world. Don\u2019t tell the other chair.']));
    v.stay += 8;
  } finally { v.talking = false; }
};

/* ---------------------------------------------------------------- making coffee */
const ZONE = [.6, .84];
F.brew = async function () {
  const p = LW.player, S = LW.S;
  if (p.carry) { const i = await LW.ask(null, `You are already carrying ${/^[AEIOU]/.test(p.carry.name) ? 'an' : 'a'} ${p.carry.name}.`, ['Drink it yourself', 'Keep it']); if (i === 0) { p.carry = null; LW.audio.sfx('sip'); LW.toast('Quality control.', 'cup_' + S.cup); LW.hud(); } return; }
  const r = await LW.ui.brew(); if (!r) return; S.flags.brewed = 1;
  p.carry = r; S.made[r.id || 'new'] = (S.made[r.id || 'new'] || 0) + 1; if (r.id && !S.recipes[r.id]) LW.give.recipe(r.id); LW.hud(); LW.save();
};
F.match = function (milk, adds) { const k = adds.slice().sort().join(); return Object.keys(LW.RECIPES).find(r => LW.RECIPES[r].milk === milk && LW.RECIPES[r].add.slice().sort().join() === k) || null; };

/* the close-up of the glass, drawn straight onto a small canvas */
const COL = { shot: '#2b1512', shot2: '#4a2620', milk: '#f0e0be', foam: '#fbf4e0' }, TONE = { chocolate: '#3b2226', vanilla: '#e0bd8c', cinnamon: '#a26e4d', honey: '#e09a45', lavender: '#9482bd', rose: '#dc9ea2', ginger: '#c69767', pumpkin: '#bd6a30', peach: '#e8a786' };
F.paint = function (g, s, t) {
  const W = 176, H = 112; g.fillStyle = '#3b1c28'; g.fillRect(0, 0, W, H);
  for (let y = 0; y < 70; y += 9) for (let x = (y / 9 & 1) * 9; x < W; x += 18) { g.fillStyle = '#48222f'; g.fillRect(x, y, 2, 2); }
  g.fillStyle = '#5a342f'; g.fillRect(0, 84, W, 28); g.fillStyle = '#7d4c3b'; g.fillRect(0, 84, W, 3); g.fillStyle = '#4a2a28'; for (let x = 9; x < W; x += 31) g.fillRect(x, 92, 19, 1);
  E.light(g, 40, 24, 60, '255,190,110', .22);
  /* machine */
  g.fillStyle = '#551a2e'; g.fillRect(48, 0, 80, 22); g.fillStyle = '#7a283d'; g.fillRect(48, 0, 80, 16); g.fillStyle = '#bf6262'; g.fillRect(48, 0, 80, 1); g.fillStyle = '#b3aeb3'; g.fillRect(48, 20, 80, 4); g.fillStyle = '#d8d3cf'; g.fillRect(48, 20, 80, 1);
  g.fillStyle = '#656172'; g.fillRect(74, 24, 28, 6); g.fillStyle = '#8b8693'; g.fillRect(74, 24, 28, 2); g.fillStyle = '#444154'; g.fillRect(84, 30, 3, 4); g.fillRect(90, 30, 3, 4); g.fillStyle = '#5a342f'; g.fillRect(100, 25, 22, 4);
  g.fillStyle = '#b3aeb3'; g.fillRect(122, 22, 2, 30); g.fillRect(118, 50, 6, 2);
  /* gauge */
  g.fillStyle = '#f0e0be'; g.beginPath(); g.arc(62, 9, 6, 0, 7); g.fill(); g.fillStyle = '#1c1424'; const a = -2.4 + (s.fill || 0) * 4.6; for (let i = 0; i < 5; i++) g.fillRect(Math.round(62 + Math.cos(a) * i), Math.round(9 + Math.sin(a) * i), 1, 1);
  /* glass */
  const gx = 70, gy = 42, gw = 36, gh = 44, inner = gh - 5; g.fillStyle = 'rgba(200,220,235,.16)'; g.fillRect(gx, gy, gw, gh);
  let y = gy + gh - 3; const lay = (h, c, c2) => { h = Math.round(h); if (h < 1) return; y -= h; g.fillStyle = c; g.fillRect(gx + 2, y, gw - 4, h); if (c2) { g.fillStyle = c2; g.fillRect(gx + 2, y, gw - 4, 1); } };
  for (const j of s.adds || []) lay(3, TONE[j], '#fff3');
  lay((s.shot || 0) * inner * .32, COL.shot, COL.shot2);
  if (s.milkFill) { const m = s.milkFill * inner * (s.milk === 1 ? .52 : .56); if (s.milk === 1) { lay(m * .35, '#a26e4d', '#b58258'); lay(m * .65, COL.foam, '#fff'); } else { lay(m * .85, '#c69767', '#d8b083'); lay(m * .15, COL.foam, '#fff'); } }
  g.fillStyle = 'rgba(226,238,246,.6)'; g.fillRect(gx, gy, 1, gh); g.fillRect(gx + gw - 1, gy, 1, gh); g.fillRect(gx + 1, gy + gh - 2, gw - 2, 2); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(gx + 5, gy + 4, 2, gh - 14); g.fillStyle = 'rgba(226,238,246,.6)'; g.fillRect(gx + gw, gy + 10, 6, 2); g.fillRect(gx + gw + 5, gy + 11, 2, 16); g.fillRect(gx + gw, gy + 26, 6, 2);
  if (s.pour === 'shot') { g.fillStyle = '#4a2620'; const o = Math.floor(t * 20) % 2; g.fillRect(85, 34, 1 + o, Math.max(0, y - 34)); g.fillRect(91, 34, 2 - o, Math.max(0, y - 34)); }
  if (s.pour === 'milk') { g.fillStyle = '#fbf4e0'; g.fillRect(96, 38, 3, Math.max(0, y - 38)); g.fillStyle = '#b3aeb3'; g.fillRect(94, 28, 26, 14); g.fillStyle = '#d8d3cf'; g.fillRect(94, 28, 26, 2); g.fillRect(92, 34, 4, 5); }
  if (s.shot > .2) for (let i = 0; i < 3; i++) { const q = (t * .5 + i / 3) % 1; g.fillStyle = `rgba(251,244,224,${.3 * (1 - q)})`; g.fillRect(Math.round(80 + i * 8 + Math.sin(t * 2 + i) * 3), Math.round(38 - q * 26), 2, 4); }
  /* the measure at the side */
  if (s.meter) { const x = 140, Y = 12, h = 62; g.fillStyle = '#1c1424'; g.fillRect(x - 1, Y - 1, 12, h + 2); g.fillStyle = '#2f2430'; g.fillRect(x, Y, 10, h); g.fillStyle = '#bd6a30'; g.fillRect(x, Y + h * (1 - ZONE[1]), 10, h * (ZONE[1] - ZONE[0])); g.fillStyle = '#f5c469'; g.fillRect(x, Math.round(Y + h * (1 - ZONE[1])), 10, 1); g.fillRect(x, Math.round(Y + h * (1 - ZONE[0])), 10, 1); g.fillStyle = s.meter === 'milk' ? '#f0e0be' : '#a26e4d'; const f = Math.round(h * s.fill); g.fillRect(x + 3, Y + h - f, 4, f); g.fillStyle = '#fbf4e0'; g.fillRect(x - 3, Y + h - f - 1, 16, 2); }
  if (s.top) {   // looking down at the foam
    g.fillStyle = 'rgba(20,12,24,.72)'; g.fillRect(0, 0, W, H); const c = 88, d = 56, disc = (r, col) => { g.fillStyle = col; for (let j = -r; j <= r; j++) { const w = Math.floor(Math.sqrt((r + .4) * (r + .4) - j * j) - .4); g.fillRect(c - w, d + j, w * 2, 1); } };
    disc(46, '#8f7466'); disc(44, '#f0e0be'); disc(38, '#5a342f'); disc(37, '#a26e4d'); g.fillStyle = '#b58258'; for (let i = 0; i < 40; i++) { const r = 8 + (i * 7) % 28, q = i * 2.4 + (s.swirl || 0); g.fillRect(Math.round(c + Math.cos(q) * r), Math.round(d + Math.sin(q) * r), 3, 1); }
    F.art(g, s.art, c, d, s.artA === undefined ? 1 : s.artA);
  }
};
const ART = {
  heart: ['..xxx...xxx..', '.xxxxx.xxxxx.', 'xxxxxxxxxxxxx', 'xxxoxxxxxoxxx', 'xxxxoxxxoxxxx', '.xxxxoxoxxxx.', '..xxxxoxxxx..', '...xxxxxxx...', '....xxxxx....', '.....xxx.....', '......x......'],
  fern: ['......x......', '.....xxx.....', '...x.xxx.x...', '..xxx.x.xxx..', '...xxxxxxx...', '.xx..xxx..xx.', '..xxxxxxxxx..', '....xxxxx....', 'xxx...x...xxx', '.xxxxxxxxxxx.', '...xxxxxxx...', '......x......', '......x......'],
  moon: ['....xxxxx....', '..xxxxx......', '.xxxxx.......', '.xxxx.....x..', 'xxxxx........', 'xxxxx........', 'xxxxx......x.', '.xxxx........', '.xxxxx.......', '..xxxxxx..x..', '....xxxxxx...'],
  cat: ['.x.........x.', '.xx.......xx.', '.xxx.....xxx.', '.xxxxxxxxxxx.', 'xxxxxxxxxxxxx', 'xxoxxxxxxxoxx', 'xxoxxxxxxxoxx', 'xxxxxxoxxxxxx', 'xxxxxoxoxxxxx', '.xxxxxxxxxxx.', '...xxxxxxx...'],
  star: ['......x......', '......x......', '.....xxx.....', '.....xxx.....', 'xxxxxxxxxxxxx', '..xxxxxxxxx..', '...xxxxxxx...', '...xxxxxxx...', '..xxxx.xxxx..', '..xxx...xxx..', '.xx.......xx.'],
};
F.art = function (g, k, x, y, a) { const m = ART[k]; if (!m) return; g.globalAlpha = a; const s = 4; m.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') { g.fillStyle = r[i] === 'o' ? '#a26e4d' : (i + j) % 5 ? '#fbf4e0' : '#f0e0be'; g.fillRect(x - r.length * s / 2 + i * s, y - m.length * s / 2 + j * s, s, s); } }); g.globalAlpha = 1; };
F.ZONE = ZONE;
})(window.LW = window.LW || {});
