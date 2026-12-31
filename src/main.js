/* Ties it together: title, travelling, the passing of time, and the frame. */
(function (LW) {
'use strict';
const E = LW.E, W = LW.world, M = LW.main = { playing: false }, $ = id => document.getElementById(id);
const PLACE = { cafe: 'The Midnight Caf\u00e9', village: 'The Little Village', bookshop: 'Hollis & Hollis, Books', flowers: 'Vale\u2019s Flowers', library: 'The Library', museum: 'The Little Mind Museum', overlook: '', island: 'The Forgotten Island' };
const MINUTES_PER_SECOND = 1.8;     // one in-game day lasts a little over thirteen minutes

function banner(id) { const b = $('place'); b.classList.remove('on'); if (!PLACE[id]) return; b.textContent = LW.tr(PLACE[id]); void b.offsetWidth; b.classList.add('on'); }
function populate() { const id = W.id; LW.events.enter(id); LW.cats.enter(id); LW.friends.enter(id); LW.animals.enter(id); LW.items.day(); if (id === 'cafe') LW.cafe.enter(); }
M.arrive = function (id, x, y, face) {
  const S = LW.S; W.enter(id); LW.player.place(x, y, face); LW.cam.shift = 0; if (id === 'island') LW.questDone('The Green Boat', 1); S.map = id; S.x = x; S.y = y; if (!S.places[id]) S.places[id] = 1; sky(); populate(); LW.hud(); banner(id); LW.audio.scene(); LW.save();
};
M.travel = (id, x, y, face) => { LW.audio.sfx(id === 'cafe' || W.id === 'cafe' ? 'bell' : 'wood'); return LW.ui.fade(() => M.arrive(id, x, y, face), id === 'island' || W.id === 'island' ? 900 : 0); };
let hourSeen = -1;
function sky() { const w = W.forecast(LW.S.day, LW.part()); W.setWeather(w === 'snow' && W.id === 'island' ? 'clear' : w); }   // it is always a little warmer there
function newDay() { const S = LW.S, before = LW.season(); S.day++; S.daily = {}; LW.events.roll(); LW.cafe.newDay(); if (LW.season() !== before && M.playing) LW.toast(`Overnight, it has become ${LW.SEASONS[LW.season()].toLowerCase()}.`, 'i_leaf'); if (LW.events.today && M.playing) LW.toast(LW.tr(LW.events.today.t) + '.', 'u_quill'); }
function advance(min) { const S = LW.S, a = S.min; S.min += min; if (a < 300 && S.min >= 300) newDay(); if (S.min >= 1440) { S.min -= 1440; if (S.min >= 300) newDay(); } }
M.passTime = async function (h) {
  await LW.ui.fade(async () => { const S = LW.S; let d = h * 60 - S.min; if (d <= 0) d += 1440; advance(d); hourSeen = Math.floor(LW.hour()); sky(); LW.residents.reset(); const p = LW.player, sit = p.sit; populate(); p.sit = sit; LW.hud(); LW.audio.scene(); await LW.wait(500); }, 700);
  LW.toast(LW.pick(h < 12 ? ['Morning, already carrying its shoes.', 'You slept as if someone had tucked the whole sky in.'] : h < 20 ? ['The light has gone long and gold.', 'An afternoon went by. You did not have to push it.'] : ['The lamps are all lit now.', 'Night, and the kettle still warm.'])); LW.save();
};
M.unstick = function () {
  const p = LW.player, m = W.map, bad = (x, y) => x < 0 || y < 0 || x > m.w || y > m.h || W.hit(x - 5, y - 4, 10, 5); if (!bad(p.x, p.y)) return;
  for (let r = 1; r < 40; r++) for (let a = 0; a < 16; a++) { const x = p.x + Math.cos(a * .3927) * r, y = p.y + Math.sin(a * .3927) * r; if (!bad(x, y) && W.free(x, y)) { p.x = x; p.y = y; return; } }
  const d = m.doors[0], n = W.near(p.x, p.y) || (d ? W.near(d.x + d.w / 2, d.y + (m.outdoor ? 20 : -8)) : W.near(...m.at.start)); if (n) p.place(n[0], n[1]);
};
M.refresh = function () { if (!M.playing) return; sky(); W.rebuild(); LW.events.enter(W.id); LW.animals.enter(W.id); LW.hud(); };

function door() {
  const p = LW.player; if (!p.moving) return; for (const d of W.map.doors) {
    const up = W.map.outdoor && !(W.id === 'overlook'), inX = p.x > d.x - 1 && p.x < d.x + d.w + 1; if (!inX) continue;
    if (up ? p.y < d.y + d.h + 6 && p.y > d.y - 6 && LW.input.y <= 0 && p.face === 'up' : p.y > d.y + 1) { M.travel(d.to, d.tx, d.ty, up ? 'up' : 'down'); if (d.to === 'overlook' && !LW.S.places.overlook) setTimeout(() => LW.found('new', 'A place past the hedge', 'It has no name on any map.', 'i_feather'), 2600); return; }
  }
}
function tick(dt) {
  LW.input.read(); if (!M.playing) return title(dt);
  const S = LW.S, busy = LW.ui.busy();
  if (!busy) { advance(dt * MINUTES_PER_SECOND); const h = Math.floor(LW.hour()); if (h !== hourSeen) { hourSeen = h; const was = W.weather; sky(); if (was !== W.weather) LW.animals.enter(W.id); LW.audio.scene(); LW.items.day(); LW.save(); } }
  LW.player.update(dt, busy); if (!busy) { LW.residents.update(dt); door(); }
  LW.cats.update(dt); LW.friends.update(dt); LW.line.update(dt); LW.animals.update(dt); if (W.id === 'cafe') LW.cafe.update(dt); W.update(dt); LW.events.update(dt);
  const p = LW.player; if (!p.sit) { S.x = Math.round(p.x); S.y = Math.round(p.y); }
  LW.cam.update(dt, p.x, p.y, W.map.w, W.map.h);
  const act = [p, ...LW.residents.here(), ...LW.cats.list, ...LW.friends.list, ...LW.animals.list, ...LW.items.list]; if (W.id === 'cafe') act.push(...LW.cafe.list);
  W.draw(E.g, act); LW.line.draw(E.g); W.light(E.g); LW.events.draw(E.g);
  const t = LW.inter.target = busy ? null : LW.inter.find(); LW.ui.prompt(t); $('btn-act').classList.toggle('live', !!t || !!LW.ui.dlg); LW.hud(true);
}
/* ---------- title ---------- */
const petals = [];
function title(dt) {
  const g = E.g, { vw, vh } = E, k = Math.max(1, Math.ceil(Math.max(vw / 480, vh / 270) - .02)), w = 480 * k, h = 270 * k, wide = vw / vh, fx = wide < 1 ? .4 : .5, x = Math.round((vw - w) * fx), y = vh - h + (innerHeight < 460 ? Math.max(0, Math.min(h - vh, 14 * k)) : 0), t = E.t; E.el.style.transform = '';
  g.imageSmoothingEnabled = false; g.drawImage(E.img.title_sky, x, y, w, h);
  for (let i = 0; i < 34; i++) { const a = Math.sin(t * 1.2 + i * 2.4); if (a > 0) { g.globalAlpha = a; g.fillStyle = '#fbf4e0'; g.fillRect(x + (i * 97 % 480) * k, y + (i * 37 % 78) * k, k, k); } }
  for (let i = 0; i < 44; i++) { const a = Math.sin(t * 1.5 + i * 1.9); if (a > .1) { const near = i % 3 === 0; g.globalAlpha = a * .8; g.fillStyle = near ? '#fbe3b4' : '#e2aba9'; g.fillRect(x + ((near ? 306 + i * 5 % 28 : i * 71 % 480) + Math.round(Math.sin(t * .4 + i) * 3)) * k, y + (153 + i * 7 % 50) * k, (2 + (a * 4 | 0)) * k, k); } } g.globalAlpha = 1;
  g.drawImage(E.img.title_front, x, y, w, h); const fl = .5 + Math.sin(t * 8) * .03; g.globalCompositeOperation = 'lighter'; for (const [a, b, r] of [[104, 196, 40], [184, 196, 40], [241, 188, 46], [146, 204, 26]]) E.light(g, x + a * k, y + b * k, r * k, '255,184,96', fl * .7); g.globalCompositeOperation = 'source-over';
  if (LW.S.set.motion && petals.length < 26 && Math.random() < dt * 4) petals.push({ x: Math.random() * 480, y: 90 + Math.random() * 60, p: Math.random() * 6, l: 12 }); for (let i = petals.length - 1; i >= 0; i--) { const p = petals[i]; p.l -= dt; p.x += (9 + Math.sin(t + p.p) * 8) * dt; p.y += 10 * dt; if (p.l < 0) { petals.splice(i, 1); continue; } g.globalAlpha = Math.min(1, p.l); g.fillStyle = i % 2 ? '#f2c9c1' : '#dc9ea2'; g.fillRect(x + Math.round(p.x) * k, y + Math.round(p.y) * k, (Math.sin(t * 4 + p.p) > 0 ? 3 : 2) * k, (Math.sin(t * 4 + p.p) > 0 ? 1 : 2) * k); } g.globalAlpha = 1;
}
function showTitle() {
  M.playing = false; document.body.classList.remove('playing'); $('title').classList.add('on'); const m = $('menu'); m.textContent = ''; const S = LW.S;
  if (S.started) m.append(LW.btn('Come back in', () => go(false), 'main'), LW.btn('Begin again', async () => { if (await LW.confirm('Begin again from the first evening? What you have now will be forgotten.', 'Begin again')) { LW.resetSave(); wake(); await begin(); } }, 'quiet'));
  else m.append(LW.btn('Step inside', begin, 'main')); m.append(LW.btn('Settings', () => LW.journal.settings(), 'quiet'), LW.btn(LW.lang === 'es' ? 'English' : 'Espa\u00f1ol', () => { LW.setLang(LW.lang === 'es' ? 'en' : 'es'); M.relabel(); }, 'quiet lang')); LW.audio.scene(); setTimeout(() => { const b = m.querySelector('button'); if (b && !LW.input.touch) b.focus({ preventScroll: true }); }, 50);
}
M.relabel = () => { if (!M.playing) showTitle(); };
function wake() { LW.events.roll(); LW.residents.init(); LW.cafe.list = []; hourSeen = -1; LW.player.carry = LW.player.plate = null; }
async function go(first) {
  const news = !first && !LW.S.flags.news2; LW.S.flags.news2 = 1; const oven = !first && !LW.S.flags.news3; LW.S.flags.news3 = 1;
  await LW.ui.fade(() => { const S = LW.S; $('title').classList.remove('on'); document.body.classList.add('playing'); M.playing = true; const m = LW.MAPS[S.map] ? S.map : 'cafe'; M.arrive(m, S.x, S.y, first ? 'up' : 'down'); M.unstick(); });
  if (!first) LW.toast(LW.pick(['The kettle is still warm.', 'Everything is where you left it.', 'The lamp was left on for you.']));
  if (news) { await LW.wait(700); while (LW.ui.busy()) await LW.wait(200); await LW.say(null, ['Something has changed while the lamp was left on.', 'There are new paws about the village. And at the south edge of the pond, somebody has tied up a small green boat.']); LW.save(); }
  if (oven) { await LW.wait(news ? 100 : 700); while (LW.ui.busy()) await LW.wait(200); await LW.say(null, 'The caf\u00e9 smells of butter. There is a little oven beside the window now, with glass shelves, and three kinds of pastry already waiting.'); LW.save(); }
}
async function begin() {
  if (!await M.wardrobe(true)) return; const S = LW.S; S.started = true; LW.saveNow(); await go(true); await LW.wait(900); await LW.say(null, ['The door sticks, and then, as if it has recognised you, it doesn\u2019t.', 'Somebody has left the fire going, and an envelope on the counter.']); await LW.give.letter('keeper');
  LW.toast(LW.input.touch ? 'Drag anywhere to walk. Tap things, or the round button, to look closer.' : 'Walk with WASD or the arrows. Press E to look closer. J opens your journal.', 'u_book');
}
M.reset = function () { LW.resetSave(); wake(); LW.ui.fade(showTitle); };
M.pause = () => LW.ui.open('paper small', (w, close, me) => { const go2 = f => () => { close(); f(); }; const c = LW.el('div', 'col'); c.append(LW.btn('Carry on', () => close(), 'main'), LW.btn('Journal', go2(() => LW.journal.open('threads'))), LW.btn('Settings', go2(() => LW.journal.open('settings'))), LW.btn('Save, and step outside', go2(() => { LW.saveNow(); LW.ui.fade(showTitle); }), 'quiet')); w.append(LW.el('h2', '', 'Paused'), LW.el('p', 'soft', 'The world is holding still for you.'), c); me.key = e => { if (e.code === 'KeyP') { close(); return true; } }; });
LW.journal.settings = () => LW.ui.open('paper', (w, close) => { const p = LW.el('div', 'page inset'); LW.journal.close = close; w.append(p, LW.btn('Done', () => close(), 'quiet')); LW.journal.fill('settings', p); });

M.wardrobe = first => LW.ui.open('paper wardrobe', (w, close) => {
  const S = LW.S, L = LW.LOOKS, c = LW.el('canvas', 'px'); c.width = 40; c.height = 40; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; let face = 0, t = 0; const F = ['down', 'left', 'up', 'right'];
  const draw = () => { g.fillStyle = '#3b2a44'; g.fillRect(0, 0, 40, 40); g.fillStyle = '#5a342f'; g.fillRect(0, 31, 40, 9); g.fillStyle = '#7d4c3b'; g.fillRect(0, 31, 40, 1); E.light(g, 20, 14, 26, '255,190,110', .35); E.player(g, S.look, 20, 36, F[face], [1, 0, 2, 0][t % 4]); }; const iv = setInterval(() => { t++; draw(); }, 190); draw();
  const row = (n, k) => { const r = LW.el('div', 'wrow'), v = LW.el('span'); const say = x => { const [c, d] = x.split('/'); return LW.tr(c === 'lav' ? 'lavender' : c) + (d ? LW.tr(', ' + d) : ''); }; const set = d => { const a = L[k]; S.look[k] = a[(a.indexOf(S.look[k]) + d + a.length) % a.length]; v.textContent = say(S.look[k]); draw(); }; const a = LW.btn('\u2039', () => set(-1), 'arrow'), b = LW.btn('\u203a', () => set(1), 'arrow'); a.setAttribute('aria-label', LW.tr(`Previous: ${n}`)); b.setAttribute('aria-label', LW.tr(`Next: ${n}`)); r.append(LW.el('b', '', n), a, v, b); v.textContent = say(S.look[k]); return r; };
  const turn = LW.btn('Turn', () => { face = (face + 1) % 4; draw(); }, 'quiet'); const side = LW.el('div', 'pre'); side.append(c, turn); const rows = LW.el('div', 'rows'); rows.append(row('Skin', 'skin'), row('Hair', 'style'), row('Colour', 'hair'), row('Clothes', 'outfit')); const both = LW.el('div', 'both'); both.append(side, rows);
  w.append(LW.el('h2', '', first ? 'Who is at the door?' : 'The mirror'), LW.el('p', 'soft', first ? 'You can change this whenever you like, at the mirror in the caf\u00e9.' : 'It is an honest mirror, but a kind one.'), both, LW.btn(first ? 'That\u2019s me' : 'That\u2019s better', () => { clearInterval(iv); LW.save(); close(true); }, 'main')); LW.main._iv = iv;
}, { esc: true }).then(v => { clearInterval(LW.main._iv); LW.save(); return v; });

/* ---------- waking up ---------- */
async function boot() {
  LW.load(); E.init(); LW.input.init(); const bar = $('bar');
  try { await E.loadAll(p => { bar.style.transform = `scaleX(${p})`; }); }
  catch (e) { $('loading').querySelector('p').textContent = LW.tr('Some of the pictures did not arrive. Check the connection and reload.'); console.error(e); return; }
  wake(); const first = () => { LW.audio.unlock(); }; for (const k of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, first);
  $('btn-book').addEventListener('click', () => { if (!LW.ui.busy()) LW.journal.open(); }); $('btn-pause').addEventListener('click', () => { if (!LW.ui.busy()) M.pause(); }); $('dialog').addEventListener('click', () => LW.ui.tap()); $('btn-book').append(LW.icon('u_book')); for (const b of [$('btn-book'), $('btn-pause')]) b.addEventListener('pointerup', () => b.blur());
  addEventListener('blur', () => { if (M.playing) LW.saveNow(); }); $('loading').classList.add('off'); setTimeout(() => $('loading').remove(), 700); showTitle(); E.start(tick); offline();
}
function offline() {
  if (!('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  /* a new version arrived while the title was showing: open it now. Mid-visit, it waits for next time. */
  const had = navigator.serviceWorker.controller; let once = 0; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once && !M.playing && !LW.ui.busy()) { once = 1; location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(() => navigator.serviceWorker.ready).then(() => { LW.offline = true; if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); }).catch(e => console.warn('Offline play is unavailable:', e.message));
}
M.tick = tick; M.advance = advance; document.readyState === 'loading' ? addEventListener('DOMContentLoaded', boot) : boot();
})(window.LW = window.LW || {});
