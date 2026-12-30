/* The old illustrated journal: satchel, threads, poems, map, collections, the café, settings. */
(function (LW) {
'use strict';
const J = LW.journal = {}, el = LW.el, btn = LW.btn, icon = LW.icon;
const TABS = [['bag', 'Satchel', 'u_bag'], ['threads', 'Journal', 'u_quill'], ['poems', 'Poems', 'i_fragment'], ['map', 'Map', 'u_map'], ['collection', 'Collection', 'u_star'], ['cats', 'Cats', 'u_cat'], ['decor', 'Caf\u00e9', 'cup_burgundy'], ['settings', 'Settings', 'u_gear']];
const sec = (p, t, n) => { const h = el('h3', '', t); if (n) h.append(el('small', '', n)); p.append(h); };
const grid = p => { const g = el('div', 'grid'); p.append(g); return g; };
const cell = (g, ic, t, b, n, dim) => { const c = el('button', 'cell' + (dim ? ' dim' : '')); c.type = 'button'; c.append(LW.thumb(ic)); if (n) c.append(el('em', '', '\u00d7' + n)); c.setAttribute('aria-label', dim ? 'Not found yet' : t); const show = () => { const d = J.detail; d.textContent = ''; d.append(el('b', '', dim ? 'Not found yet' : t), el('span', '', dim ? 'A pencil outline, waiting.' : b)); }; c.addEventListener('click', show); c.addEventListener('focus', show); c.addEventListener('pointerenter', show); g.append(c); return c; };
const detail = p => { J.detail = el('div', 'detail'); J.detail.append(el('span', '', 'Choose something to read about it.')); p.append(J.detail); };
const PAGES = {
  bag(p) {
    const S = LW.S, k = Object.keys(S.items).filter(i => S.items[i] > 0), fl = k.filter(i => LW.COLLECT[i] && LW.COLLECT[i].flower), tr = k.filter(i => LW.COLLECT[i] && !LW.COLLECT[i].flower), sp = k.filter(i => LW.KEEP[i]);
    detail(p); const put = (t, a) => { if (!a.length) return; sec(p, t); const g = grid(p); a.forEach(i => { const d = LW.COLLECT[i] || LW.KEEP[i]; cell(g, 'i_' + (d.icon || i), d.t, d.b, S.items[i]); }); };
    put('Particular things', sp); put('Flowers', fl); put('Small finds', tr); sec(p, 'On the coffee shelf'); const g = grid(p); cell(g, 'i_beans', 'Coffee beans', 'The good ones. They never run out here.'); cell(g, 'i_milk', 'Milk', 'Left on the step each morning. Nobody has seen by whom.'); for (const j in LW.JARS) if (S.jars[j]) cell(g, 'i_' + (LW.JAR_ICON[j] || j), LW.JARS[j], 'For the coffee shelf.');
    if (S.books && Object.keys(S.books).length) { sec(p, 'Your books'); const b = el('div', 'links'); for (const i in S.books) b.append(btn(LW.BOOKS[i].t, () => LW.read(LW.BOOKS[i].t, LW.BOOKS[i].p.join('\n\n'), LW.BOOKS[i].by), 'link')); p.append(b); }
  },
  threads(p) {
    const S = LW.S, T = S.threads || {}, open = Object.keys(T).filter(t => !T[t].done), done = Object.keys(T).filter(t => T[t].done), ev = LW.events.today; if (ev) { const d = el('div', 'today'); d.append(el('b', '', ev.t), el('span', '', ev.b)); p.append(d); }
    sec(p, 'Threads'); if (!open.length) p.append(el('p', 'soft', S.served ? 'Nothing is waiting for you. Wander, if you like. People have a way of asking.' : 'Someone may come in out of the rain. The coffee machine is at the left of the counter.')); for (const t of open) { const d = el('div', 'thread'); d.append(el('b', '', t), el('span', '', T[t].text)); p.append(d); } if (done.length) p.append(el('p', 'soft', 'Finished: ' + done.join(', ') + '.'));
    const links = (t, a) => { if (!a.length) return; sec(p, t); const b = el('div', 'links'); a.forEach(([n, f]) => b.append(btn(n, f, 'link'))); p.append(b); };
    links('Letters', Object.keys(S.letters).map(k => [LW.LETTERS[k].t, () => LW.read(LW.LETTERS[k].t, LW.LETTERS[k].b)])); links('Secret notes', Object.keys(S.notes).map(k => [LW.NOTES[k].t, () => LW.read(LW.NOTES[k].t, LW.NOTES[k].b)])); links('The Keeper\u2019s diary', LW.PAGES.slice(0, S.pages).map(d => [d.t, () => LW.read(d.t, d.b)]));
    links('From the Little Mind Museum', Object.keys(S.cards).map(k => [LW.CARDS[k].t, () => LW.ui.card(LW.CARDS[k], k)])); const L = LW.SECRET_LETTER; if (S.flags.secret && L) links('Kept', [[L.title || 'A letter', () => LW.read(L.title || 'A letter', L.lines.join('\n\n'), L.signature || '', 'secret')]]);
    const met = Object.keys(S.npc).concat(Object.keys(S.vis).filter(v => !S.npc[v])); if (met.length) { sec(p, 'People'); const g = el('div', 'people'); met.forEach(i => { const d = el('div', 'person'), c = el('canvas', 'px'); c.width = 20; c.height = 24; const x = c.getContext('2d'), s = LW.PEOPLE[i]; x.imageSmoothingEnabled = false; LW.E.person(x, 'people', s[0], s[1], 10, 28, 'down', 0); d.append(c, el('b', '', LW.NAMES[i]), el('span', '', LW.ROLES[i])); g.append(d); }); p.append(g); }
  },
  poems(p, redraw) {
    const S = LW.S; if (!Object.keys(S.frags).length) { p.append(el('p', 'soft', 'Somebody has been tearing up poems and letting the wind have them. The pieces turn up on paths, between books, and in the pockets of kind strangers.')); return; }
    for (const id in LW.POEMS) {
      const P = LW.POEMS[id], h = S.frags[id] || []; if (!h.length) continue; const d = el('div', 'poem');
      if (S.poems[id]) { d.append(el('h3', '', P.title)); P.lines.forEach(l => d.append(el('p', 'stanza', l))); p.append(d); continue; }
      d.append(el('h3', '', h.length === 4 ? 'All four pieces' : `An unfinished poem`)); d.append(el('p', 'soft', h.length === 4 ? 'Choose the pieces in the order you think they belong.' : `${h.length} of 4 pieces.`));
      if (h.length < 4) h.forEach(i => d.append(el('p', 'stanza scrap', P.lines[i])));
      else { const pick = J.pick[id] || (J.pick[id] = []), done = el('div', 'laid'); pick.forEach(i => done.append(el('p', 'stanza', P.lines[i]))); d.append(done); h.filter(i => !pick.includes(i)).forEach(i => { const b = el('button', 'stanza scrap', P.lines[i]); b.type = 'button'; b.addEventListener('click', () => { pick.push(i); LW.audio.sfx('page'); if (pick.length === 4) { if (pick.every((v, k) => v === k)) { S.poems[id] = 1; LW.audio.sfx('fanfare'); LW.toast(`\u201c${P.title}\u201d is whole again.`, 'i_fragment'); LW.pay(10, 'from someone who missed it'); LW.progress('poem'); LW.save(); } else { LW.toast('Nearly. It reads as if someone dropped it on the stairs. Try another order.', 'i_fragment'); J.pick[id] = []; } } redraw(); }); d.append(b); }); if (pick.length) d.append(btn('Lift the last piece', () => { pick.pop(); redraw(); }, 'quiet')); }
      p.append(d);
    }
    p.append(el('p', 'soft', `${Object.keys(S.poems).length} of ${Object.keys(LW.POEMS).length} poems made whole.`));
  },
  map(p) {
    const S = LW.S, m = LW.MAPS.village, k = .42, c = el('canvas', 'mapc'), g = c.getContext('2d'); c.width = m.w * k; c.height = m.h * k; g.imageSmoothingEnabled = true; g.drawImage(LW.E.img['village_' + LW.season()], 0, 0, c.width, c.height);
    for (const o of m.objs.slice().sort((a, b) => a.y - b.y)) { if (/^(plant|lily|shroom)/.test(o.s)) continue; const s = LW.E.spr(LW.E.seasonal(o.s)); if (s) g.drawImage(LW.E.img[s.img], s.x, s.y, s.w, s.h, (o.x - s.w / 2) * k, (o.y - s.h) * k, s.w * k, s.h * k); }
    g.globalCompositeOperation = 'color'; g.fillStyle = 'rgba(170,120,80,.5)'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(240,222,186,.55)'; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over';
    const wrap = el('div', 'map'); wrap.append(c); const lab = (x, y, t, on) => { const e = el('span', 'pin' + (on ? ' here' : ''), t); e.style.left = x / m.w * 100 + '%'; e.style.top = y / m.h * 100 + '%'; wrap.append(e); };
    const at = { cafe: [250, 330, 'The Midnight Caf\u00e9'], bookshop: [122, 144, 'Bookshop'], library: [488, 92, 'Library'], flowers: [705, 150, 'Flower shop'], museum: [204, 110, 'Mind Museum'], overlook: [612, 56, 'The overlook'] }; for (const i in at) if (S.places[i]) lab(...at[i], 0); lab(482, 350, 'The square', 0); lab(790, 380, 'The pond', 0);
    const h = LW.world.id === 'village' ? [LW.player.x, LW.player.y] : at[LW.world.id] ? [at[LW.world.id][0], at[LW.world.id][1] + 34] : null; if (h) lab(h[0], h[1], 'You', 1); p.append(wrap, el('p', 'soft', 'Places name themselves once you have been inside.'));
  },
  collection(p) {
    const S = LW.S, n = o => Object.keys(o).length; detail(p);
    sec(p, 'Small finds', `${Object.keys(LW.COLLECT).filter(k => S.found[k]).length} of ${n(LW.COLLECT)}`); let g = grid(p); for (const k in LW.COLLECT) cell(g, 'i_' + k, LW.COLLECT[k].t, LW.COLLECT[k].b, S.found[k] > 1 ? S.found[k] : 0, !S.found[k]);
    sec(p, 'Cups', `${n(S.cups)} of ${n(LW.CUPS)}`); g = grid(p); for (const k in LW.CUPS) { const c = cell(g, 'cup_' + k, LW.CUPS[k].t, LW.CUPS[k].b + ' Press to serve in this cup.', 0, !S.cups[k]); if (S.cups[k]) { c.classList.toggle('sel', S.cup === k); c.addEventListener('click', () => { S.cup = k; [...c.parentNode.children].forEach(x => x.classList.remove('sel')); c.classList.add('sel'); LW.audio.sfx('cup'); LW.hud(); LW.save(); }); } }
    sec(p, 'Bookmarks', `${n(S.marks)} of ${n(LW.MARKS)}`); g = grid(p); for (const k in LW.MARKS) cell(g, 'i_' + LW.MARKS[k].icon, LW.MARKS[k].t, LW.MARKS[k].b, 0, !S.marks[k]);
    sec(p, 'Recipes', `${n(S.recipes)} of ${n(LW.RECIPES)}`); const r = el('div', 'recipes'); for (const k in LW.RECIPES) { const d = el('div', 'thread'); if (S.recipes[k]) d.append(el('b', '', LW.RECIPES[k].t), el('span', '', LW.RECIPES[k].b)); else d.append(el('b', '', '\u2014'), el('span', '', LW.RECIPES[k].secret ? 'Never written on the board.' : LW.RECIPES[k].season !== undefined ? `Something for the ${LW.SEASONS[LW.RECIPES[k].season].toLowerCase()}. The jars might suggest it.` : 'Somebody in the village knows this one.')); r.append(d); } p.append(r);
    sec(p, 'Drawn in foam', `${n(S.art)} of 5`); p.append(el('p', 'soft', n(S.art) ? Object.keys(S.art).map(a => LW.ART[a]).join('. ') + '.' : 'Nothing yet but foam.'));
  },
  cats(p) {
    const S = LW.S; let any = 0; for (const id in LW.CATS) { const c = LW.CATS[id], a = S.cats[id]; if (!a || !a.met) continue; any++; const d = el('div', 'cat'), h = el('span', 'hearts'); d.append(icon(`cat_${c.coat}_sit`)); const b = el('div'); b.append(el('b', '', LW.cats.nameOf(id)), el('small', '', c.breed + (a.adopted ? ', lives at the caf\u00e9' : ', goes where they please')), el('span', '', c.trait)); for (let i = 0; i < 5; i++) h.append(icon(i < a.trust ? 'heart' : 'heart0')); h.setAttribute('aria-label', `${a.trust} of 5 hearts`); b.append(h); if (a.adopted) b.append(btn('Rename', async () => { const n = await LW.askName('What would they rather be called?', LW.cats.nameOf(id)); if (n) { a.name = n; LW.save(); J.redraw(); } }, 'link')); d.append(b); p.append(d); }
    p.append(el('p', 'soft', any ? 'Greet a cat once in a morning, a day, an evening or a night, and they grow fonder. At four hearts, you may ask them home.' : 'You have not been introduced to any cats yet. There is one very close by.'));
  },
  decor(p, redraw) {
    const S = LW.S; if (LW.world.id !== 'cafe') p.append(el('p', 'soft', 'You can plan from here. It will look this way when you get back.')); for (const s in LW.SLOTS) { const have = Object.keys(LW.DECOR).filter(k => LW.DECOR[k].slot === s && S.decor[k]); sec(p, LW.SLOTS[s]); if (!have.length) { p.append(el('p', 'soft', s === 'cat' ? 'Mrs Pim has one in her attic.' : 'Nothing for here yet. Mrs Pim\u2019s stall is in the square.')); continue; } const g = el('div', 'grid wide'); const add = (k, t) => { const b = el('button', 'cell pick' + ((S.placed[s] || '') === k ? ' sel' : '')); b.type = 'button'; if (k) b.append(s === 'wall' ? swatch(k) : LW.thumb(k)); b.append(el('span', '', t)); b.setAttribute('aria-pressed', String((S.placed[s] || '') === k)); b.addEventListener('click', () => { if (k) S.placed[s] = k; else delete S.placed[s]; LW.audio.sfx('wood'); if (LW.world.id === 'cafe') { LW.events.enter('cafe'); LW.main.unstick(); } LW.save(); redraw(); }); g.append(b); }; have.forEach(k => add(k, LW.DECOR[k].t)); if (s !== 'wall') add('', 'Leave empty'); p.append(g); }
  },
  settings(p) {
    const S = LW.S, s = S.set; const slide = (t, k) => { const l = el('label', 'set'); l.append(el('span', '', t)); const i = el('input'); i.type = 'range'; i.min = 0; i.max = 100; i.value = Math.round(s[k] * 100); i.addEventListener('input', () => { s[k] = i.value / 100; LW.audio.volumes(); LW.save(); }); if (k === 'sfx') i.addEventListener('change', () => LW.audio.sfx('chime')); l.append(i); p.append(l); };
    const sel = (t, k, o, f) => { const l = el('label', 'set'); l.append(el('span', '', t)); const i = el('select'); o.forEach(([v, n]) => { const q = el('option', '', n); q.value = v; i.append(q); }); i.value = String(s[k]); i.addEventListener('change', () => { s[k] = f(i.value); LW.main.refresh(); LW.save(); }); l.append(i); p.append(l); };
    sec(p, 'Sound'); slide('Music', 'music'); slide('Rain, wind and birds', 'amb'); slide('Small sounds', 'sfx'); const m = el('label', 'set'), c = el('input'); c.type = 'checkbox'; c.checked = s.mute; c.addEventListener('change', () => { s.mute = c.checked; LW.audio.volumes(); LW.save(); }); m.append(el('span', '', 'Mute everything'), c); p.append(m);
    sec(p, 'The world'); sel('Season', 'season', [['drift', 'Drifts by itself'], ['0', 'Always spring'], ['1', 'Always summer'], ['2', 'Always autumn'], ['3', 'Always winter']], v => v); sel('Text', 'text', [['1', 'Unhurried'], ['2', 'Brisk'], ['3', 'All at once']], v => +v); sel('Swaying and drifting', 'motion', [['true', 'On'], ['false', 'Calm']], v => v === 'true');
    sec(p, 'Keeping'); p.append(el('p', 'soft', LW.saveOK === false ? 'This browser is refusing to save. A private window may be the reason.' : 'Your place is kept by itself, in this browser, on this device.'), el('p', 'soft', LW.offline ? 'Ready to play without the internet.' : location.protocol === 'file:' ? 'Playing straight from a folder. No internet is needed.' : 'Still packing for offline play. Stay connected a moment longer.'));
    const r = el('div', 'row'); r.append(btn('Start all over', async () => { if (await LW.confirm('This forgets everything: the cats, the poems, the caf\u00e9, all of it. It cannot be undone.', 'Forget everything')) { J.close(); LW.main.reset(); } }, 'danger')); p.append(r);
  },
};
J.fill = (t, p) => PAGES[t](p, () => { p.textContent = ''; J.fill(t, p); });
J.swatch = k => swatch(k);
function swatch(k) { const c = el('canvas', 'px thumb'); c.width = c.height = 36; c.getContext('2d').drawImage(LW.E.img[k], 140, 6, 36, 36, 0, 0, 36, 36); return c; }
J.open = function (tab, jump) {
  J.pick = {}; LW.audio.sfx('page');
  return LW.ui.open('journal', (w, close) => {
    J.close = close; const nav = el('div', 'tabs'), page = el('div', 'page'); page.tabIndex = 0; nav.setAttribute('role', 'tablist'); const draw = (t, keep) => { J.tab = t; const y = keep ? page.scrollTop : 0; page.textContent = ''; const T = TABS.find(a => a[0] === t); page.append(el('h2', '', T[1])); PAGES[t](page, () => draw(t, true)); page.scrollTop = y; [...nav.children].forEach(b => { const on = b.dataset.t === t; b.classList.toggle('sel', on); b.setAttribute('aria-selected', String(on)); }); };
    J.redraw = () => draw(J.tab, true); for (const [t, n, i] of TABS) { const b = el('button', 'tab'); b.type = 'button'; b.dataset.t = t; b.setAttribute('role', 'tab'); b.append(icon(i), el('span', '', n)); b.addEventListener('click', () => { LW.audio.sfx('page'); draw(t); }); nav.append(b); }
    const x = el('button', 'x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', 'Close the journal'); x.addEventListener('click', () => close()); w.append(nav, page, x); draw(tab || J.tab || 'bag'); if (jump === 'cups') requestAnimationFrame(() => { const h = [...page.querySelectorAll('h3')].find(e => /^Cups/.test(e.textContent)); if (h) page.scrollTop = h.offsetTop - 12; });
  }, { key: e => { if (/^(KeyJ|KeyI|KeyM|KeyC)$/.test(e.code) && !e.repeat) { J.close(); return true; } } });
};
})(window.LW = window.LW || {});
