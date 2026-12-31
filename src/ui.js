/* Everything drawn with HTML: dialogue, letters, shops, the coffee bench, little notices. */
(function (LW) {
'use strict';
const E = LW.E, U = LW.ui = { stack: [], locked: 0 }, $ = id => document.getElementById(id);
const el = LW.el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.textContent = LW.tr(html); return e; };
const btn = LW.btn = (label, fn, cls) => { const b = el('button', 'btn ' + (cls || ''), label); b.type = 'button'; b.addEventListener('click', e => { e.stopPropagation(); LW.audio.sfx('click'); fn(b); }); return b; };
LW.icon = function (n, cls) { const s = E.spr(n), c = el('canvas', 'px ' + (cls || '')); c.setAttribute('aria-hidden', 'true'); if (!s) { c.width = c.height = 16; return c; } c.width = s.w; c.height = s.h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; E.draw(g, n, 0, 0); return c; };
/* wide or tall sprites, fitted into a square thumbnail */
LW.thumb = function (n) { const s = E.spr(n), c = el('canvas', 'px thumb'); const z = s && Math.max(s.w, s.h) <= 18 ? 18 : 36; c.width = c.height = z; if (!s) return c; const k = Math.min(1, z / Math.max(s.w, s.h)), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(E.img[s.img], s.x, s.y, s.w, s.h, Math.round((z - s.w * k) / 2), Math.round((z - s.h * k) / 2), s.w * k, s.h * k); return c; };
U.busy = () => !!(U.locked || U.stack.length || U.dlg);

/* ---------- dialogue ---------- */
function portrait(who) {
  const c = $('d-face'), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.clearRect(0, 0, 30, 30);
  if (!who) { c.parentNode.style.display = 'none'; return; } c.parentNode.style.display = '';
  g.fillStyle = '#3b2a44'; g.fillRect(0, 0, 30, 30); g.fillStyle = '#4b3757'; for (let y = 0; y < 30; y += 6) for (let x = (y / 6 & 1) * 3; x < 30; x += 6) g.fillRect(x, y, 1, 1);
  if (who.pic) { const s = E.spr(who.pic); E.draw(g, who.pic, Math.round((30 - s.w) / 2), 29 - s.h); return; }
  if (who.cat) { E.draw(g, `cat_${who.cat}_sit`, 4, 10); return; }
  const s = LW.PEOPLE[who]; if (s) E.person(g, 'people', s[0], s[1], 15, 33, 'down', 0);
}
const line = (who, text, opts) => new Promise(done => {
  text = LW.tr(text);
  const d = $('dialog'), t = $('d-text'), o = $('d-opts'), nm = who ? (who.name || LW.NAMES[who] || '') : '';
  portrait(who); $('d-name').textContent = nm; $('d-name').style.display = nm ? '' : 'none'; d.classList.toggle('narr', !who); d.classList.add('on'); o.textContent = ''; o.style.display = 'none';
  t.textContent = ''; const full = el('span', '', ''), rest = el('span', 'ghost', text); t.append(full, rest); $('d-more').style.visibility = 'hidden';
  const st = { n: 0, sel: 0, acc: 0 }; U.dlg = st; const sp = [0, 40, 80, 99999][LW.S.set.text] || 40; let last = performance.now(), blip = 0;
  const finish = () => { full.textContent = text; rest.textContent = ''; st.full = 1; if (opts) { o.style.display = ''; opts.forEach((q, i) => { const b = el('button', 'opt', q); b.type = 'button'; b.addEventListener('click', e => { e.stopPropagation(); close(i); }); b.addEventListener('pointerenter', () => sel(i)); o.append(b); }); sel(0); } else $('d-more').style.visibility = ''; $('live').textContent = (nm ? nm + ': ' : '') + text; };
  const sel = i => { const b = o.children; if (!b.length) return; st.sel = (i + b.length) % b.length; [...b].forEach((x, k) => x.classList.toggle('sel', k === st.sel)); };
  const close = i => { if (st.closed) return; st.closed = 1; clearInterval(st.timer); U.dlg = null; d.classList.remove('on'); LW.audio.sfx('click'); done(i); };
  st.timer = setInterval(() => { const now = performance.now(); st.acc += (now - last) / 1000 * sp; last = now; const n = Math.min(text.length, Math.floor(st.acc)); if (n > st.n) { st.n = n; full.textContent = text.slice(0, n); rest.textContent = text.slice(n); if (who && !who.cat && !who.pic && n - blip > 2) { blip = n; LW.audio.voice(who); } } if (n >= text.length) { clearInterval(st.timer); finish(); } }, 24);
  st.go = () => { if (!st.full) { clearInterval(st.timer); finish(); st.at = performance.now(); } else if (!opts) close(0); else if (performance.now() - (st.at || 0) > 120) close(st.sel); };
  st.tap = () => { if (!st.full) st.go(); else if (!opts) close(0); };
  st.key = e => { const c = e.code; if (/^(KeyE|Space|Enter|NumpadEnter)$/.test(c)) { if (!e.repeat) st.go(); } else if (opts && st.full && /^(ArrowUp|KeyW)$/.test(c)) sel(st.sel - 1); else if (opts && st.full && /^(ArrowDown|KeyS)$/.test(c)) sel(st.sel + 1); else if (opts && st.full && /^Digit[1-9]$/.test(c) && +c[5] <= opts.length) close(+c[5] - 1); else if (c === 'Escape' && opts && st.full) close(-1); return true; };
});
LW.say = async function (who, text) { for (const t of [].concat(text)) await line(who, t); };
LW.ask = (who, text, opts) => line(who, text, opts);

/* ---------- windows ---------- */
U.open = function (cls, build, opt) {
  opt = opt || {}; LW.input.clear();
  return new Promise(done => {
    const back = el('div', 'back'), w = el('div', 'win ' + cls); w.setAttribute('role', 'dialog'); w.setAttribute('aria-modal', 'true'); w.tabIndex = -1; back.append(w); $('overlay').append(back);
    const prev = document.activeElement, me = { el: w, key: opt.key, esc: opt.esc !== false }; let closed = false;
    me.close = v => { if (closed) return; closed = true; U.stack = U.stack.filter(x => x !== me); back.classList.add('off'); setTimeout(() => back.remove(), 180); if (opt.onclose) opt.onclose(); if (prev && prev.focus && document.contains(prev) && prev !== document.body) prev.focus({ preventScroll: true }); done(v); };
    if (opt.outside !== false) back.addEventListener('pointerdown', e => { if (e.target === back) me.close(); });
    U.stack.push(me); build(w, me.close, me); requestAnimationFrame(() => { back.classList.add('on'); w.focus({ preventScroll: true }); });
  });
};
U.key = function (e) {
  const top = U.stack[U.stack.length - 1];
  if (U.dlg) { if (/^(INPUT)$/.test(e.target.tagName)) return false; if (e.code !== 'Tab') e.preventDefault(); return U.dlg.key(e); }
  if (top) {
    if (e.target.tagName === 'INPUT' && e.target.type === 'text') { if (e.code === 'Escape' && top.esc) top.close(); return true; }
    if (top.key && top.key(e)) { e.preventDefault(); return true; }
    if (e.code === 'Escape' && top.esc) { e.preventDefault(); top.close(); }
    else if (/^Arrow/.test(e.code) && e.target.type !== 'range') { const f = [...top.el.querySelectorAll('button:not(:disabled),input,select')].filter(x => x.offsetParent), i = f.indexOf(document.activeElement); if (f.length) { const a = e.code === 'ArrowDown' || e.code === 'ArrowRight' ? 1 : -1; f[(i + a + f.length) % f.length].focus(); e.preventDefault(); } }
    else if (e.code === 'Tab') { const f = [...top.el.querySelectorAll('button:not(:disabled),input,select,[tabindex="0"]')].filter(x => x.offsetParent); if (f.length) { const i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); } }
    return true;
  }
  if (U.locked) { if (/^(Space|Arrow)/.test(e.code)) e.preventDefault(); return true; }
  if (!LW.main || !LW.main.playing || e.repeat) return false;
  const tab = { KeyJ: 'threads', KeyI: 'bag', Tab: 'bag', KeyM: 'map', KeyC: 'collection' }[e.code];
  if (tab) { e.preventDefault(); LW.journal.open(tab); return true; }
  if (e.code === 'Escape' || e.code === 'KeyP') { e.preventDefault(); LW.main.pause(); return true; }
  return false;
};
U.tap = () => { if (U.dlg) U.dlg.tap(); };

const proceed = close => e => { if (/^(KeyE|Space|Enter|NumpadEnter)$/.test(e.code)) { if (!e.repeat) close(); return true; } };
LW.read = (title, body, by) => U.open('paper', (w, close, me) => {
  w.append(el('h2', '', title)); if (by) w.append(el('p', 'by', by));
  const b = el('div', 'body'); b.tabIndex = 0; for (const p of LW.tr(body).split('\n\n')) b.append(el('p', '', p)); w.append(b, btn('Fold it away', () => close(), 'quiet'));
  let ready = 0; setTimeout(() => ready = 1, 250); me.key = e => { if (ready) return proceed(close)(e); return /^(KeyE|Space|Enter)$/.test(e.code); };
});
U.card = (c, n) => U.open('card', (w, close, me) => { const top = el('div', 'cardtop'); top.append(LW.icon('curio' + n, 'big')); w.append(el('div', 'kicker', c.k), top, el('h2', '', c.t), el('p', '', c.b), btn('Leave it under its dome', () => close(), 'quiet')); me.key = proceed(close); });
LW.askName = (text, val) => U.open('paper small', (w, close) => { w.append(el('p', '', text)); const i = el('input'); i.type = 'text'; i.maxLength = 18; i.value = val; i.setAttribute('aria-label', LW.tr('Name')); const ok = () => close(i.value.trim() || val); i.addEventListener('keydown', e => { if (e.key === 'Enter') { e.stopPropagation(); ok(); } }); w.append(i, btn('That\u2019s the one', ok)); setTimeout(() => { i.focus(); i.select(); }, 60); }, { esc: false, outside: false });
LW.confirm = (text, yes, no) => U.open('paper small', (w, close) => { w.append(el('p', '', text)); const r = el('div', 'row'); r.append(btn(no || 'Keep it', () => close(false), 'quiet'), btn(yes, () => close(true), 'danger')); w.append(r); });

/* ---------- notices ---------- */
LW.toast = function (text, icon) { const t = el('div', 'toast'); if (icon) t.append(LW.icon(icon)); t.append(el('span', '', text)); const b = $('toasts'); b.append(t); while (b.children.length > 3) b.firstChild.remove(); requestAnimationFrame(() => t.classList.add('on')); setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); }, 3200 + text.length * 26); };
const KIND = { new: 'New for your collection', poem: 'Poetry fragment', mark: 'Bookmark', jar: 'Ingredient', recipe: 'New recipe', cup: 'New cup', decor: 'For the caf\u00e9', cat: 'A cat', dog: 'A dog', duck: 'A duck', panda: 'A panda', redpanda: 'A red panda', fish: 'Met, and let go', song: 'Music', pastry: 'New to bake', diary: 'Found', book: 'New book' };
LW.found = function (kind, title, text, icon) { const t = el('div', 'toast found'); t.append(LW.icon(icon, 'big')); const d = el('div'); d.append(el('small', '', KIND[kind] || ''), el('b', '', title), el('span', '', text)); t.append(d); const b = $('toasts'); b.append(t); while (b.children.length > 3) b.firstChild.remove(); requestAnimationFrame(() => t.classList.add('on')); LW.audio.sfx('found'); setTimeout(() => { t.classList.remove('on'); setTimeout(() => t.remove(), 300); }, 5200 + text.length * 24); };

/* ---------- the corner of the screen ---------- */
let hudKey = '';
LW.hud = function (soft) {
  const S = LW.S, h = Math.floor(S.min / 60), m = Math.floor(S.min % 60 / 10) * 10, w = LW.world.weather, ic = w === 'clear' ? (LW.isNight() ? 'wx_night' : 'wx_clear') : 'wx_' + w, k = [h, m, ic, S.pennies, S.day, LW.season(), LW.lang].join(); if (soft && k === hudKey) return; hudKey = k;
  const wx = $('h-wx'); wx.textContent = ''; wx.append(LW.icon(ic)); $('h-time').textContent = `${(h + 11) % 12 + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; $('h-day').textContent = LW.tr(`${LW.SEASONS[LW.season()]}, day ${S.day}`); const p = $('h-coin'); p.textContent = ''; p.append(LW.icon('i_penny'), el('span', '', String(S.pennies)));
  const t = $('tickets'), c = LW.player.carry; t.textContent = ''; for (const v of LW.cafe.waiting()) { const d = el('div', 'ticket'); d.append(el('b', '', LW.NAMES[v.id].split(' ')[0]), el('span', '', [v.state === 'wait' && LW.RECIPES[v.want].t, v.sweet && LW.PASTRY[v.sweet].t].filter(Boolean).map(a => LW.tr(a)).join(' + '))); t.append(d); } if (LW.player.plate) { const d = el('div', 'ticket carry'); d.append(LW.icon('p_' + LW.player.plate), el('span', '', LW.PASTRY[LW.player.plate].t)); t.append(d); } if (c) { const d = el('div', 'ticket carry'); d.append(LW.icon('cup_' + S.cup), el('span', '', c.name)); t.append(d); }
};
U.prompt = function (t) {
  const p = $('prompt'); if (!t || U.busy()) { p.classList.remove('on'); return; } if (p.dataset.l !== t.label) { p.dataset.l = t.label; p.textContent = ''; if (!LW.input.touch) p.append(el('kbd', '', 'E')); p.append(el('span', '', t.label)); }
  const s = E.scale, x = (t.x - LW.cam.x) * s, y = Math.max(46, (t.y - LW.cam.y) * s), w = p.offsetWidth / 2 + 6; p.style.transform = `translate(${Math.round(LW.clamp(x, w, innerWidth - w))}px,${Math.round(y)}px) translate(-50%,-100%)`; p.classList.add('on');
};
U.fade = async function (fn, ms) { U.locked++; const f = $('fade'); f.classList.add('on'); await LW.wait(ms || 320); try { await fn(); } finally { await LW.wait(90); f.classList.remove('on'); U.locked--; } };

/* ---------- the coffee bench ---------- */
U.brew = () => U.open('brew', (w, close, me) => {
  const S = LW.S, s = { shot: 0, milk: 0, milkFill: 0, adds: [], fill: 0, qs: 0, qm: 0 }; let step = 'shot', hold = false, held = false, raf = 0, last = 0, holdFn = null, artT = 0;
  const cv = el('canvas', 'px scene'); cv.width = 176; cv.height = 112; const g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
  const left = el('div', 'bench'), ctl = el('div', 'ctl'), note = el('p', 'note'); note.setAttribute('aria-live', 'polite'); left.append(cv, note, ctl);
  const side = el('div', 'cards'); side.append(el('h3', '', 'Recipe cards')); const tick = LW.cafe.ticket().map(v => v.want);
  const ids = Object.keys(LW.RECIPES).filter(r => S.recipes[r]).sort((a, b) => tick.includes(b) - tick.includes(a)); for (const r of ids) { const R = LW.RECIPES[r], c = el('div', 'rcard' + (tick.includes(r) ? ' want' : '')); c.append(el('b', '', R.t), el('span', '', ['One shot', ['no milk', 'a little foam', 'plenty of milk'][R.milk]].map(a => LW.tr(a)).concat(R.add.map(a => LW.tr(LW.JARS[a]).toLowerCase())).join(' \u00b7 '))); if (tick.includes(r)) c.append(el('i', '', `Ordered by ${LW.cafe.ticket().filter(v => v.want === r).map(v => LW.NAMES[v.id].split(' ')[0]).join(', ')}`)); side.append(c); }
  const x = el('button', 'x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', LW.tr('Leave the machine')); x.addEventListener('click', () => close(null)); w.append(left, side, x);
  const inZone = f => f >= LW.cafe.ZONE[0] && f <= LW.cafe.ZONE[1];
  const holder = (label, during, after) => { ctl.textContent = ''; const b = el('button', 'btn hold', label); b.type = 'button'; ctl.append(b); hold = held = false; const on = e => { if (e) { e.preventDefault(); if (e.pointerId !== undefined) try { b.setPointerCapture(e.pointerId); } catch (_) { /* fine */ } } if (held) return; hold = held = true; b.classList.add('sel'); }, off = () => { if (hold) { hold = false; b.classList.remove('sel'); after(); } }; b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); holdFn = { on, off, during }; b.focus({ preventScroll: true }); };
  const choose = (list) => { holdFn = null; ctl.textContent = ''; list.forEach(([t, f, c]) => ctl.append(btn(t, f, c))); const f = ctl.querySelector('button'); if (f) f.focus({ preventScroll: true }); };
  const steps = {
    shot() { step = 'shot'; s.meter = 'shot'; note.textContent = LW.tr('Hold to pull the shot. Let go in the amber band.'); holder('Hold to pour', dt => { if (!s.pour) LW.audio.pour(true); s.pour = 'shot'; s.fill = Math.min(1, s.fill + dt * .42); s.shot = s.fill; if (s.fill >= 1) holdFn.off(); }, () => { s.pour = null; LW.audio.pour(false); s.qs = inZone(s.fill) ? 1 : 0; note.textContent = LW.tr(s.qs ? 'Just right. The colour of an old violin.' : s.fill < .3 ? 'A very short shot. Modest, but sincere.' : s.fill < .6 ? 'Short and bright.' : 'Long and dark, like a good corridor.'); s.meter = null; setTimeout(steps.milk, 700); }); },
    milk() { note.textContent += ' ' + LW.tr('Milk?'); choose([['None', () => { s.milk = 0; steps.add(); }], ['A little, foamy', () => { s.milk = 1; steps.pour(); }], ['Plenty', () => { s.milk = 2; steps.pour(); }]]); },
    pour() { s.meter = 'milk'; s.fill = 0; note.textContent = LW.tr('Hold to pour the milk. The amber band again.'); holder('Hold to pour', dt => { if (!s.pour) LW.audio.pour(true, 1); s.pour = 'milk'; s.fill = Math.min(1, s.fill + dt * (s.milk === 1 ? .55 : .4)); s.milkFill = s.fill; if (s.fill >= 1) holdFn.off(); }, () => { s.pour = null; LW.audio.pour(false); s.qm = inZone(s.fill) ? 1 : 0; s.milkFill = Math.max(.35, s.fill); s.meter = null; note.textContent = LW.tr(s.qm ? 'Smooth as a well-kept secret.' : 'Generous, in one direction or the other.'); setTimeout(steps.add, 650); }); },
    add() { s.meter = null; note.textContent = LW.tr('Anything from the shelf? Up to two.'); holdFn = null; ctl.textContent = ''; const row = el('div', 'jars'); for (const j of Object.keys(LW.JARS).filter(j => S.jars[j])) { const b = el('button', 'jar'); b.type = 'button'; b.append(LW.icon('i_' + (LW.JAR_ICON[j] || j)), el('span', '', LW.JARS[j])); b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { const i = s.adds.indexOf(j); if (i >= 0) s.adds.splice(i, 1); else if (s.adds.length < 2) { s.adds.push(j); LW.audio.sfx('glass'); } else { note.textContent = LW.tr('Two is plenty. The cup is only so deep.'); return; } b.classList.toggle('sel', s.adds.includes(j)); b.setAttribute('aria-pressed', String(s.adds.includes(j))); }); row.append(b); } ctl.append(row, btn(s.milk ? 'On to the foam' : 'Serve it', () => s.milk ? steps.art() : steps.done(), 'main')); ctl.lastChild.focus({ preventScroll: true }); },
    art() { s.top = 1; const k = Object.keys(LW.ART); let i = Math.floor(Math.random() * 5); s.art = null; note.textContent = LW.tr('Hold and swirl. Let go when it looks like something.'); holder('Hold to swirl', dt => { artT += dt; s.swirl = (s.swirl || 0) + dt * 6; if (artT > .5) { artT = 0; i = (i + 1) % 5; } s.art = k[i]; s.artA = .35 + .65 * Math.sin(Math.min(1, artT / .5) * Math.PI); }, () => { s.artA = 1; s.art = s.art || k[i]; const fresh = !S.art[s.art]; S.art[s.art] = 1; note.textContent = LW.tr(LW.ART[s.art]) + (fresh ? '. ' + LW.tr('Your first one.') : '.'); LW.audio.sfx('chime'); LW.progress('art'); setTimeout(steps.done, 750); }); },
    done() { const id = LW.cafe.match(s.milk, s.adds), R = id && LW.RECIPES[id], fine = s.qs && (s.qm || !s.milk), name = R ? R.t : 'Something New', isNew = id && !S.recipes[id]; step = 'done'; note.textContent = R ? (isNew ? LW.tr(`You have invented something that already had a name: ${name}.`) : `${LW.tr(name)}. ${LW.tr(R.b)}`) : LW.tr(LW.pick(['It isn\u2019t in any book. It is rather brave of you both.', 'An experiment. Someone will love it. Possibly a badger.'])); if (fine) note.textContent += ' ' + LW.tr('Beautifully made.'); choose([['Carry it out', () => close({ id, name, fine: !!fine, art: s.art }), 'main'], ['Start again', () => { Object.assign(s, { shot: 0, milk: 0, milkFill: 0, adds: [], fill: 0, qs: 0, qm: 0, top: 0, art: null }); steps.shot(); }, 'quiet']]); LW.audio.sfx('cup'); },
  };
  me.key = e => { if (holdFn && /^(Space|KeyE|Enter)$/.test(e.code)) { if (!e.repeat) holdFn.on(); return true; } return false; };
  const up = e => { if (holdFn && /^(Space|KeyE|Enter)$/.test(e.code)) { e.preventDefault(); holdFn.off(); } }; addEventListener('keyup', up);
  const loop = now => { const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; if (hold && holdFn) holdFn.during(dt); LW.cafe.paint(g, s, now / 1000); raf = requestAnimationFrame(loop); }; raf = requestAnimationFrame(loop);
  me.debug = { s, steps }; me.stop = () => { cancelAnimationFrame(raf); removeEventListener('keyup', up); LW.audio.pour(false); }; steps.shot();
}, { outside: false });
/* make sure the bench's loop and listeners end with its window, however it is closed */
const openRaw = U.open; U.open = function (c, build, opt) { let mine; const p = openRaw(c, (w, close, me) => { mine = me; build(w, close, me); }, opt); return p.then(v => { if (mine && mine.stop) mine.stop(); return v; }); };

/* ---------- playing the piano ---------- */
U.piano = () => U.open('piano', (w, close, me) => {
  const N = [0, 2, 4, 5, 7, 9, 11, 12], K = el('div', 'keys'), hit = i => { LW.audio.note(60 + N[i], 'piano', .8); const b = K.children[i]; b.classList.add('sel'); setTimeout(() => b.classList.remove('sel'), 140); LW.world.puff(LW.player.x, LW.player.y - 44, 'spark', 1); };
  N.forEach((n, i) => { const b = el('button', 'pkey', String(i + 1)); b.type = 'button'; b.setAttribute('aria-label', LW.tr(`Note ${'CDEFGABC'[i]}`)); b.addEventListener('pointerdown', e => { e.preventDefault(); hit(i); }); b.addEventListener('click', e => { if (e.detail === 0) hit(i); }); K.append(b); });
  w.append(K, btn('Close the lid', () => close(), 'quiet')); me.key = e => { const m = /^Digit([1-8])$/.exec(e.code); if (m) { if (!e.repeat) hit(m[1] - 1); return true; } };
});

/* ---------- shops ---------- */
LW.shop = kind => U.open('shop', (w, close) => {
  const S = LW.S, half = LW.events.id() === 'market' && kind === 'decor', cost = c => half ? Math.ceil(c / 2) : c;
  const head = el('div', 'head'), purse = el('span', 'purse'), list = el('div', 'list'); head.append(el('h2', '', { books: 'Hollis & Hollis, Books', flowers: 'Vale\u2019s Flowers', decor: 'Mrs Pim\u2019s Curios' }[kind]), purse);
  const row = (ic, t, b, price, fn, done) => { const r = el('div', 'item'), d = el('div', 'd'); d.append(el('b', '', t), el('span', '', b)); r.append(typeof ic === 'string' ? LW.thumb(ic) : ic, d); if (done) r.append(el('em', '', done)); else { const q = btn(price < 0 ? `Sell, ${-price}` : String(cost(price)), () => { if (price > 0 && S.pennies < cost(price)) { LW.toast('Not quite enough pennies. Serve a coffee or two?', 'i_penny'); return; } if (price < 0) { LW.pay(-price); } else { S.pennies -= cost(price); LW.audio.sfx('coin'); LW.hud(); } fn(); LW.save(); draw(); }); q.prepend(LW.icon('i_penny')); r.append(q); } list.append(r); };
  const draw = () => {
    const at = list.scrollTop; list.textContent = ''; purse.textContent = ''; purse.append(LW.icon('i_penny'), el('span', '', String(S.pennies)));
    if (kind === 'books') for (const k in LW.BOOKS) { const B = LW.BOOKS[k]; row('i_' + B.icon, B.t, B.by, 10, () => { S.books[k] = 1; LW.found('book', B.t, 'Read it from your journal, whenever you like.', 'i_' + B.icon); }, S.books[k] && 'Yours'); }
    if (kind === 'flowers') {
      const fl = Object.keys(LW.COLLECT).filter(k => LW.COLLECT[k].flower), r = LW.rng(S.seed + S.day), today = fl.slice().sort((a, b) => a.length * 7 % 5 - b.length * 7 % 5 + r() - .5).slice(0, 3);
      for (const k of today) row('i_' + k, LW.COLLECT[k].t, LW.COLLECT[k].b, 3, () => LW.item(k, 1)); row('i_rosejar', 'Dried rose petals', 'For the coffee shelf.', 12, () => LW.give.jar('rose'), S.jars.rose && 'On your shelf');
      for (const k of fl) if (S.items[k] > 0) row('i_' + k, `${LW.tr(LW.COLLECT[k].t)} \u00d7${S.items[k]}`, 'Juniper will find it a vase.', -2, () => LW.item(k, -1));
    }
    if (kind === 'decor') {
      row('i_treat', 'Fish treat', 'Makes friends quickly.', 2, () => LW.item('treat', 1)); row('i_biscuit', LW.KEEP.biscuit.t, LW.KEEP.biscuit.b, 2, () => LW.item('biscuit', 1)); for (const k in LW.DECOR) { const D = LW.DECOR[k]; if (D.cost) row(D.slot === 'wall' ? LW.journal.swatch(k) : LW.decorIcon(k), D.t, LW.SLOTS[D.slot], D.cost, () => { S.decor[k] = 1; const free = !S.placed[D.slot]; if (free) S.placed[D.slot] = k; LW.toast(free ? `${D.t}: sent over to the caf\u00e9 and put in its place.` : `${D.t}: sent to the caf\u00e9. Swap it in from your journal, under Caf\u00e9.`, LW.decorIcon(k)); }, S.decor[k] && 'Yours'); }
    } list.scrollTop = at;
  };
  if (kind === 'decor') { const j = [null, 'peach', 'pumpkin', 'ginger'][LW.season()]; if (j && !S.jars[j]) { LW.give.jar(j); if (j !== 'ginger' && !S.jars.cinnamon) LW.give.jar('cinnamon'); if (j === 'ginger') LW.give.jar('cinnamon'); LW.toast('\u201cIn season, dear. On the house.\u201d', 'i_' + j); } }
  draw(); w.append(head, list, btn('Goodbye for now', () => close(), 'quiet'));
});
})(window.LW = window.LW || {});
