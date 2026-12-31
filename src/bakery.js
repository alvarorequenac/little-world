/* The little oven and the glass shelves beside it: bake a tray, keep it, serve it, or eat one yourself. */
(function (LW) {
'use strict';
const E = LW.E, K = LW.bakery = {}, el = LW.el, btn = LW.btn, ZONE = [.6, .84];
const kinds = () => Object.keys(LW.S.baked).length;
K.known = () => Object.keys(LW.PASTRY).filter(k => (LW.PASTRY[k].after || 0) <= kinds() || LW.S.baked[k]);
K.have = () => Object.keys(LW.PASTRY).filter(k => LW.S.pastry[k] > 0);
/* one leaves the shelf only when somebody really eats it */
K.eat = id => { const S = LW.S; S.pastry[id] = Math.max(0, (S.pastry[id] || 0) - 1); LW.player.plate = null; LW.hud(); LW.save(); };
K.treat = id => { K.eat(id); LW.audio.sfx('sip'); LW.toast(LW.pick(['Gone in three bites. The third was the best.', 'You close your eyes for that one.', 'There are crumbs. Nobody is counting them.']), 'p_' + id); };
K.stock = function (id, n) {
  const S = LW.S, before = K.known(); S.pastry[id] = Math.min(24, (S.pastry[id] || 0) + n); S.baked[id] = (S.baked[id] || 0) + n;
  const fresh = K.known().filter(k => !before.includes(k)); fresh.forEach((k, i) => setTimeout(() => LW.found('pastry', LW.PASTRY[k].t, LW.tr(LW.PASTRY[k].b) + ' ' + LW.tr('You can bake it now.'), 'p_' + k), 900 + i * 500)); LW.save();
};
K.open = async function () {
  const p = LW.player, S = LW.S;
  if (p.plate) { const i = await LW.ask(null, `You are carrying something sweet: ${LW.PASTRY[p.plate].t}.`, ['Eat it yourself', 'Put it back', 'Keep it']); if (i === 0) K.treat(p.plate); else if (i === 1) { p.plate = null; LW.audio.sfx('glass'); LW.hud(); } return; }
  const some = K.have().length, i = await LW.ask(null, some ? 'Warm glass, and the smell of butter. The oven is already hot.' : 'The shelves are empty, and the oven is warm. It seems to be hinting.', some ? ['Take something out', 'Bake a tray', 'Not now'] : ['Bake a tray', 'Not now']);
  if (some && i === 0) { const k = await K.choose(); if (k) { p.plate = k; LW.audio.sfx('glass'); LW.hud(); } }
  else if (i === (some ? 1 : 0)) { const r = await K.bake(); if (r) { K.stock(r.id, r.n); LW.toast(`${LW.tr(LW.PASTRY[r.id].t)} \u00d7${r.n}`, 'p_' + r.id); } }
  void S;
};
const row = (ids, pick, count) => { const r = el('div', 'jars'); for (const k of ids) { const b = el('button', 'jar'); b.type = 'button'; b.append(LW.icon('p_' + k), el('span', '', LW.tr(LW.PASTRY[k].t) + (count ? ' \u00d7' + LW.S.pastry[k] : ''))); b.addEventListener('click', () => { LW.audio.sfx('click'); pick(k); }); r.append(b); } return r; };
K.choose = () => LW.ui.open('paper', (w, close) => {
  w.append(el('h2', '', 'On the glass shelves')); const asked = LW.cafe.list.filter(v => v.sweet).map(v => v.sweet), b = el('div', 'body'); if (asked.length) b.append(el('p', 'soft', LW.tr('Somebody is hoping for:') + ' ' + asked.map(k => LW.tr(LW.PASTRY[k].t)).join(', ') + '.'));
  b.append(row(K.have().sort((x, y) => asked.includes(y) - asked.includes(x)), close, 1)); w.append(b, btn('Not now', () => close(), 'quiet'));
});
K.bake = () => LW.ui.open('brew bake', (w, close, me) => {
  const s = { step: 'choose', fill: 0, id: null, mix: 0, heat: 0, spin: 0 }, cv = el('canvas', 'px scene'); cv.width = 176; cv.height = 112; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false; let hold = null, on = false, raf = 0, last = 0, timer = 0;
  const left = el('div', 'bench'), note = el('p', 'note'), ctl = el('div', 'ctl'), side = el('div', 'cards'); note.setAttribute('aria-live', 'polite'); left.append(cv, note, ctl); side.append(el('h3', '', 'Baking cards'));
  for (const k of K.known()) { const c = el('div', 'rcard'); c.append(el('b', '', LW.PASTRY[k].t), el('span', '', LW.PASTRY[k].b)); side.append(c); }
  const x = el('button', 'x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', LW.tr('Leave the oven')); x.addEventListener('click', () => close(null)); w.append(left, side, x);
  const say = t => { note.textContent = LW.tr(t); }, good = f => f >= ZONE[0] && f <= ZONE[1];
  const steps = {
    choose() { s.step = 'choose'; say('What shall it be today?'); ctl.textContent = ''; ctl.append(row(K.known(), k => { s.id = k; steps.mix(); })); },
    mix() {
      s.step = 'mix'; s.fill = 0; say('Hold to stir. Let go in the amber band.'); ctl.textContent = ''; const b = el('button', 'btn hold', 'Hold to stir'); b.type = 'button'; ctl.append(b); let used = false;
      const down = e => { if (e) { e.preventDefault(); if (e.pointerId !== undefined) try { b.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } } if (used) return; used = on = true; b.classList.add('sel'); };
      const up = () => { if (!on) return; on = false; hold = null; s.mix = good(s.fill) ? 1 : 0; say(s.mix ? 'Soft as a good excuse.' : s.fill < ZONE[0] ? 'A few lumps. Lumps have character.' : 'Very thoroughly stirred. It feels looked after.'); timer = setTimeout(steps.oven, 900); };
      b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); hold = { down, up }; b.focus({ preventScroll: true });
    },
    oven() { s.step = 'oven'; s.fill = 0; say('In it goes. Take the tray out when it is golden.'); LW.audio.sfx('wood'); ctl.textContent = ''; ctl.append(btn('Take it out', steps.done, 'main')); ctl.firstChild.focus({ preventScroll: true }); },
    done() {
      if (s.step !== 'oven') return; s.step = 'done'; s.heat = good(s.fill) ? 1 : 0; const n = 4 + s.mix + s.heat; LW.audio.sfx(s.heat ? 'chime' : 'cup');
      note.textContent = LW.tr(s.heat ? 'Golden. The whole street has noticed.' : s.fill < ZONE[0] ? 'A little pale, and very soft in the middle.' : 'Rather crisp. Some people ask for it like that.') + ' ' + LW.tr(`A tray of ${n}.`);
      ctl.textContent = ''; ctl.append(btn('Onto the glass shelves', () => close({ id: s.id, n }), 'main')); ctl.firstChild.focus({ preventScroll: true });
    },
  };
  const isKey = e => /^(Space|KeyE|Enter)$/.test(e.code); me.key = e => { if (hold && isKey(e)) { if (!e.repeat) hold.down(); return true; } return false; };
  const keyup = e => { if (hold && isKey(e)) { e.preventDefault(); hold.up(); } }; addEventListener('keyup', keyup);
  const loop = now => { const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (on) { s.fill = Math.min(1, s.fill + dt * .36); s.spin += dt * 7; if (s.fill >= 1) hold.up(); } if (s.step === 'oven') { s.fill = Math.min(1, s.fill + dt * .16); if (s.fill >= 1) steps.done(); } paint(g, s, now / 1000); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
  me.debug = { s, steps }; me.stop = () => { cancelAnimationFrame(raf); clearTimeout(timer); removeEventListener('keyup', keyup); }; steps.choose();
}, { outside: false });

function paint(g, s, t) {
  const W = 176, H = 112, R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  R(0, 0, W, H, '#3b1c28'); for (let y = 0; y < 80; y += 9) for (let x = (y / 9 & 1) * 9; x < W; x += 18) R(x, y, 2, 2, '#48222f'); R(0, 84, W, 28, '#5a342f'); R(0, 84, W, 3, '#7d4c3b'); for (let x = 9; x < W; x += 31) R(x, 92, 19, 1, '#4a2a28'); E.light(g, 40, 24, 70, '255,190,110', .22);
  if (s.step === 'choose' || s.step === 'mix') {   // the bowl, from the side
    R(20, 70, 14, 16, '#f0e0be'); R(20, 70, 14, 3, '#fbf4e0'); R(23, 76, 8, 4, '#7a283d'); R(142, 78, 12, 8, '#fbf4e0'); R(144, 76, 8, 2, '#fbf4e0');
    for (let i = 0; i < 34; i++) { const w = Math.sqrt(1 - (i / 40) ** 2) * 34; R(88 - w, 52 + i, w * 2, 1, i < 3 ? '#d8d3cf' : '#b3aeb3'); R(88 - w, 52 + i, 5, 1, '#e8e4e0'); } R(56, 50, 64, 3, '#e8e4e0'); R(58, 51, 60, 5, '#f0d9a8');
    const a = s.spin, sx = 88 + Math.cos(a) * 18; if (s.step === 'mix') { for (let i = 0; i < 6; i++) R(88 + Math.cos(a - i * .5) * 22 - 4, 52 + (i % 3), 8, 1, '#fbf4e0'); for (let i = 0; i < 40; i++) R(sx + i * .45, 52 - i, 4, 1, i % 9 ? '#a26e4d' : '#c69767'); }
    if (s.id) E.draw(g, 'p_' + s.id, 18, 14);
  } else {   // the oven door, or the tray when it is out
    const out = s.step === 'done', heat = s.fill; if (!out) { R(30, 6, 116, 78, '#551a2e'); R(30, 6, 116, 4, '#7a283d'); for (const x of [42, 58, 118, 134]) R(x, 12, 5, 5, '#e09a45'); R(38, 22, 100, 3, '#b3aeb3'); R(38, 28, 100, 48, '#1c1424'); R(40, 30, 96, 44, '#4a2620'); E.light(g, 88, 66, 52, '255,150,70', .5 + Math.sin(t * 7) * .04); for (let x = 42; x < 134; x += 8) R(x, 72, 5, 2, '#f5c469'); }
    R(44, out ? 78 : 62, 88, 4, '#8b8693'); R(44, out ? 78 : 62, 88, 1, '#d8d3cf'); const n = out ? 4 + s.mix + s.heat : 5;
    for (let i = 0; i < n; i++) { const x = 88 - n * 8 + i * 16, y = (out ? 63 : 47) - (out ? Math.max(0, Math.sin(t * 3 - i * .5)) * 1.5 : 0); E.draw(g, 'p_' + s.id, x, y); }
    /* dough is pale before it is golden */
    if (heat < ZONE[0]) { g.globalAlpha = .4 * (1 - heat / ZONE[0]); R(48, out ? 63 : 47, 80, 15, '#fbf4e0'); g.globalAlpha = 1; } else if (heat > ZONE[1]) { g.globalAlpha = .28; R(48, out ? 63 : 47, 80, 15, '#3b1c14'); g.globalAlpha = 1; }
    if (out) for (let i = 0; i < 4; i++) { const q = (t * .4 + i / 4) % 1; g.fillStyle = `rgba(251,244,224,${.3 * (1 - q)})`; g.fillRect(Math.round(60 + i * 18 + Math.sin(t * 2 + i) * 3), Math.round(58 - q * 30), 2, 5); }
  }
  if (s.step === 'mix' || s.step === 'oven') { const x = 158, Y = 12, h = 62; R(x - 1, Y - 1, 12, h + 2, '#1c1424'); R(x, Y, 10, h, '#2f2430'); R(x, Y + h * (1 - ZONE[1]), 10, h * (ZONE[1] - ZONE[0]), '#bd6a30'); R(x, Y + h * (1 - ZONE[1]), 10, 1, '#f5c469'); R(x, Y + h * (1 - ZONE[0]), 10, 1, '#f5c469'); const f = Math.round(h * s.fill); R(x + 3, Y + h - f, 4, f, '#f0e0be'); R(x - 3, Y + h - f - 1, 16, 2, '#fbf4e0'); }
}

/* ---------- a visitor with a sweet tooth ---------- */
K.wish = v => { const h = K.have(); if (h.length && Math.random() < .55) v.sweet = LW.pick(h); };
K.serve = async function (v) {
  const p = LW.player, id = p.plate, right = v.sweet === id, asked = v.sweet; K.eat(id); v.plate = id; v.sweet = null; v.heart = 5; if (v.stay !== undefined) v.stay += 20; LW.S.sweets = (LW.S.sweets || 0) + 1; LW.audio.sfx('cup'); LW.hud();
  await LW.say(v.id, LW.pick(right ? ['Oh, look at it. I am going to eat it very slowly.', 'You kept one for me. I could tell, from the way it sat.', 'I shall be thinking about this on Thursday.'] : asked ? ['Not the one I had my eye on. It has its eye on me, though.', 'Oh, that one! I didn\u2019t know I was allowed that one.'] : ['For me? I didn\u2019t even ask. Did I look like I was asking?', 'Well. Now it is a much better day.'])); LW.pay(right ? 5 : 3, 'left under the plate');
};
})(window.LW = window.LW || {});
