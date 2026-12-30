/* What is in front of the player, and what happens when they look at it. */
(function (LW) {
'use strict';
const X = LW.inter = { target: null };
const LABEL = { machine: 'Make coffee', counter: 'Choose a cup', chalkboard: 'Menu and sign', fire: 'Warm your hands', cafebooks: 'Look along the shelf', piano: 'Play', mirror: 'Mirror', gramophone: 'Records', sit: 'Sit down', bench: 'Sit a while', lastbench: 'Sit a while', shelf: 'Look along the shelf', libshelf: 'Look along the shelf', stack: 'Look through the pile', readtable: 'Read', libdesk: 'Desk', globe: 'Spin', flowerstand: 'Smell', bucket: 'Smell', flowercounter: 'Shop', bookcounter: 'Shop', fountain: 'Make a wish', stall: 'Browse', signpost: 'Read', ivydoor: 'Look closer', alleylamp: 'Look closer', barrel: 'Peer in', crate: 'Look', postbox: 'Look', exhibit: 'Look', orrery: 'Watch', letterbox: 'Open', gift: 'Unwrap', arch: 'Look' };
const distRect = (px, py, b) => Math.hypot(Math.max(b[0] - px, 0, px - b[0] - b[2]), Math.max(b[1] - py, 0, py - b[1] - b[3]));
const AHEAD = { up: [0, -7], down: [0, 7], left: [-7, 0], right: [7, 0] };
X.find = function () {
  const p = LW.player, [ax, ay] = AHEAD[p.face], x = p.x + ax, y = p.y - 2 + ay; let best = null, bd = 99;
  const offer = (o, d, max, bonus) => { if (d < max && d - (bonus || 0) < bd) { bd = d - (bonus || 0); best = o; } };
  if (p.sit) return p.sit.actions ? { kind: 'seat', x: p.x, y: p.y - 30, label: p.sit.label } : null;
  for (const o of LW.world.objs) { if (!o.id || !LABEL[o.id]) continue; const b = o.ib || o.b || [o.x - 12, o.y - 10, 24, 10]; const d = distRect(x, y, b); offer({ kind: 'obj', o, id: o.id, x: o.x, y: o.y - (o.lift || 0) - Math.min(52, (LW.E.spr(o.sn || LW.E.seasonal(o.s)) || { h: 20 }).h) - 3, label: LABEL[o.id] }, d, 12); }
  for (const v of (LW.cafe && LW.world.id === 'cafe' ? LW.cafe.list : [])) if (v.seat) offer({ kind: 'visitor', o: v, x: v.x, y: v.y - 34, label: v.state === 'order' ? 'Take order' : v.state === 'wait' && p.carry ? 'Serve' : 'Talk' }, Math.hypot(v.x - x, v.y - y), 30, 9);
  for (const n of LW.residents.here()) offer({ kind: 'npc', o: n, x: n.x, y: n.y - 32, label: 'Talk to ' + LW.NAMES[n.id].split(' ')[0] }, Math.hypot(n.x - x, n.y - y), 24, 8);
  for (const c of LW.cats.list) if (!c.gone) offer({ kind: 'cat', o: c, x: c.x, y: c.y - c.lift - 20, label: c.id === 'nobody' ? 'Hello, you' : LW.S.cats[c.id] && LW.S.cats[c.id].met ? LW.cats.nameOf(c.id) : 'Say hello' }, Math.hypot(c.x - x, c.y - y), c.lift ? 26 : 21, 7);
  for (const d of LW.items.list) offer({ kind: 'drop', o: d, x: d.x, y: d.y - 18, label: d.hidden ? 'Look' : 'Pick up' }, Math.hypot(d.x - x, d.y - y), 20, 9);
  return best;
};
const sitDown = (x, y, face, back, opt) => { const p = LW.player; p.sit = Object.assign({ back }, opt); p.x = x; p.y = y; p.face = face; };
const shelfSearch = async function (o) {
  const S = LW.S, D = S.daily, k = LW.world.id + Math.round(o.x) + '_' + Math.round(o.y); D.shelves = D.shelves || {};
  if (LW.world.id === 'library' && S.q.theo === 'look' && !S.items.sheet) { D.theoTries = (D.theoTries || 0) + 1; if (D.theoTries >= 3) { await LW.say(null, 'Between a history of bells and a book about bees, a loose sheet of music slides out. Eight bars, and a pencilled question mark.'); LW.item('sheet', 1); LW.save(); return; } }
  if (LW.world.id === 'library' && S.items.key && !S.flags.diary) { S.flags.diary = 1; await LW.say(null, 'Behind the taller books is a small diary with a brass lock. The key from the fountain turns as if it had been oiled yesterday.'); S.pages = 6; LW.item('key', -1); for (const p of LW.PAGES) await LW.read(p.t, p.b); LW.found('diary', 'The Keeper\u2019s Diary', 'Six pages, kept in your journal.', 'i_journalpage'); LW.save(); return; }
  if (!D.shelves[k]) {
    D.shelves[k] = 1; const n = Object.keys(D.shelves).length, r = LW.rng(S.seed + S.day * 7 + o.x * 3 + o.y)(); LW.save();
    if (r < .3 && n < 7) { await LW.say(null, 'Something slips out from between two spines.'); return LW.give.fragment(); }
    if (r < .42) { await LW.say(null, 'Somebody has left their place marked, and never come back for it.'); return LW.give.mark(); }
    if (r < .5) return LW.give.note();
  }
  LW.audio.sfx('page'); await LW.say(null, LW.pick(['A treatise on teaspoons, in four volumes. Someone has read all four.', 'You open one at random. \u201cAnd that,\u201d it says, \u201cwas the last anyone saw of the goose.\u201d', 'The smell of old paper. Vanilla, dust, and a little bit of rain.', 'A dictionary with one word circled: \u201clull.\u201d', 'A cookery book. The page for soup is almost transparent with use.', 'This one has never been opened. You open it, a little, to be polite.', 'Someone has drawn a small cat in the corner of every page. If you flick through, it stretches.', 'A field guide to clouds. The last page says: \u201cor just look up.\u201d']));
};
const rest = async function (who) {
  const p = LW.part(), opts = [], to = []; const add = (t, h) => { opts.push(t); to.push(h); };
  if (p === 'morning' || p === 'day') add('Until the evening', 18); if (p === 'evening') add('Until nightfall', 21.2); if (p !== 'morning') add('Until morning', 7.5); opts.push('Only a minute');
  const i = await LW.ask(null, who || 'You could let a little time go by.', opts); if (i < 0 || i >= to.length) return; await LW.main.passTime(to[i]);
};
const DO = {
  machine: () => LW.cafe.brew(), counter: () => LW.journal.open('collection', 'cups'),
  chalkboard: async () => { const S = LW.S, known = Object.keys(LW.RECIPES).filter(r => S.recipes[r]); const i = await LW.ask(null, `On the board today: ${known.map(r => LW.RECIPES[r].t).join(', ')}.\nThe sign on the door says ${S.open ? 'OPEN' : 'CLOSED'}.`, [S.open ? 'Turn it to CLOSED, for some quiet' : 'Turn it to OPEN', 'Leave it']); if (i === 0) { S.open = !S.open; LW.audio.sfx('click'); LW.toast(S.open ? 'Open. Someone will be along.' : 'Closed. The rain can have the place to itself.'); LW.save(); } },
  fire: () => LW.say(null, LW.pick(['The fire rearranges itself and goes on talking.', 'Pine, and a little orange peel. Somebody taught this fire manners.', 'You hold out your hands. The warmth takes them like an old friend.'])),
  cafebooks: shelfSearch, shelf: shelfSearch, libshelf: shelfSearch,
  stack: () => LW.say(null, LW.pick(['The pile is structural. Best not.', 'Seven books and a sandwich. The sandwich is a bookmark.', 'All of these have a slip saying \u201cnext.\u201d'])),
  piano: async () => { const p = LW.player; sitDown(38, 214, 'up', [38, 224], { noact: 1 }); LW.audio.sfx('click'); const opts = LW.S.flags.song ? ['Theo\u2019s piece', 'Something of your own'] : ['Something of your own']; const i = opts.length > 1 ? await LW.ask(null, 'The keys are cool, and slightly out of tune.', opts) : 0; if (i === 0 && opts.length > 1) { LW.audio.play('question'); await LW.say(null, 'It goes along beautifully, and arrives at a door, and leaves it open.'); } else await LW.ui.piano(); p.stand(); },
  mirror: () => LW.main.wardrobe(),
  gramophone: async () => { const S = LW.S, t = [['', 'Whatever suits the hour'], ['cafe', 'Slow Steam'], ['night', 'The Lamp Stays On'], ['village', 'Cobbles, Sunday']]; if (S.flags.song) t.push(['question', 'Eight Bars and a Question (T. Larkspur)']); const i = await LW.ask(null, 'A small stack of records.', t.map(a => a[1])); if (i >= 0) { S.track = t[i][0]; LW.audio.sfx('needle'); LW.audio.scene(); LW.save(); } },
  sit: async t => { const o = t.o; sitDown(o.x, o.y - 6 + .5, 'down', [o.x, o.y + 10], { actions: 1, label: 'Rest' }); LW.player.y = o.y + .4; if (LW.player.carry) { const c = LW.player.carry; LW.player.carry = null; LW.audio.sfx('sip'); await LW.say(null, `You drink your ${c.name.toLowerCase()} slowly. ${LW.pick(['Nobody needs anything. It is astonishing.', 'The rain, or the fire, or both, go on being there.', 'The cup is warm all the way to the end.'])}`); } LW.toast('Move to stand up.'); },
  bench: async t => { const o = t.o; sitDown(o.x - 6, o.y + .4, 'down', [o.x - 6, o.y + 10], { actions: 1, label: 'Rest' }); LW.toast(LW.pick(['The bench has been warmed by somebody else\u2019s afternoon.', 'You sit. The village goes on without needing you to do anything.', 'A leaf lands beside you, like company.'])); },
  lastbench: async t => { const o = t.o; sitDown(o.x + 6, o.y + .4, 'up', [o.x + 6, o.y + 10], { actions: 1, label: 'Stay' }); LW.cam.shift = -34; if (!LW.S.flags.sat) { LW.S.flags.sat = 1; await LW.say(null, ['The land simply stops here, and the evening goes on without it.', 'There is nothing to collect. There is only the light, being in no hurry.']); LW.save(); } },
  readtable: async () => { const own = Object.keys(LW.BOOKS).filter(b => LW.S.books[b]), all = Object.keys(LW.BOOKS), b = all[(LW.S.day + LW.S.seed) % all.length]; void own; const i = await LW.ask(null, `Someone has left \u201c${LW.BOOKS[b].t}\u201d open on the table.`, ['Read a page', 'Leave it open for them']); if (i === 0) { await LW.read(LW.BOOKS[b].t, LW.BOOKS[b].p.join('\n\n'), LW.BOOKS[b].by); } },
  libdesk: () => LW.say(null, 'Index cards in a careful hand. One says only: \u201cAsk her about the badger book. She will pretend not to remember.\u201d'),
  globe: () => { LW.audio.sfx('click'); return LW.say(null, LW.pick(['It stops with your finger on a sea nobody has named.', 'It stops here. Exactly here. You check twice.', 'It keeps turning for much longer than it ought to.'])); },
  flowerstand: () => LW.say(null, 'Green, and sweet, and a bit like the inside of a rainstorm.'), bucket: () => LW.say(null, LW.pick(['The bluebells lean toward you, as if you had started to say something.', 'You put your whole face in. Nobody saw.'])),
  flowercounter: () => LW.shop('flowers'), bookcounter: () => LW.shop('books'), stall: () => LW.shop('decor'),
  fountain: async () => { const S = LW.S; if (LW.season() === 3 && S.flags.key) return LW.say(null, 'Frozen solid. All the wishes are being kept until spring.'); const i = await LW.ask(null, LW.season() === 3 ? 'The water has frozen into one long held breath. There is a small dark gap where a coin would fit.' : 'A small stone cat sits at the top. The basin is freckled with coins.', S.pennies > 0 ? ['Drop in a penny and wish', 'Just listen to it'] : ['Just listen to it']); if (i !== 0 || S.pennies < 1) return; S.pennies--; LW.hud(); LW.audio.sfx('drop'); S.flags.wishes = (S.flags.wishes || 0) + 1; await LW.say(null, LW.pick(['You wish. It goes down without a sound, which is how you know it was heard.', 'The ripples reach the edge, and come back to you.', 'You can\u2019t say what it was. Those are the rules.'])); if (S.flags.wishes >= 3 && !S.flags.key) { S.flags.key = 1; await LW.say(null, 'Something at the bottom winks. It isn\u2019t a coin.'); LW.item('key', 1); LW.toast('It is far too small for a door. A diary, perhaps, or a very private box.', 'i_key'); } LW.save(); },
  signpost: () => LW.say(null, 'One arm says THE SQUARE. The other has been painted over, by hand, to say WHEREVER YOU LIKE.'),
  barrel: () => LW.say(null, 'Rainwater, and your own face, looking up as if from another village.'), crate: () => LW.say(null, LW.pick(['Coffee beans. Stamped: HANDLE LIKE A SECRET.', 'Empty, apart from a very small nest made of string.'])),
  postbox: () => LW.say(null, LW.pick(['It hums faintly with other people\u2019s news.', 'A label: LAST COLLECTION WHENEVER HUGO REMEMBERS.'])), arch: () => LW.say(null, 'Whoever trained these roses was patient, and is probably still pleased.'),
  alleylamp: async () => { const S = LW.S; if (S.flags.alley) return LW.say(null, 'It burns very steadily, for something so small.'); if (!S.items.candle) return LW.say(null, 'An old lantern, cold for a long time. There is a holder inside it, for a candle, and no candle.'); const i = await LW.ask(null, 'The beeswax candle fits as if it had been measured.', ['Light it', 'Not yet']); if (i !== 0) return; LW.item('candle', -1); S.flags.alley = 1; LW.audio.sfx('fanfare'); LW.world.puff(204, 130, 'spark', 14); await LW.say(null, ['The flame stands up. The ivy on the far wall lets go, all at once, like someone breathing out.', 'There is a door behind it. There has always been a door.']); LW.questDone('The Dark Lamp'); LW.save(); },
  ivydoor: async () => { const S = LW.S; if (!S.flags.alley) return LW.say(null, LW.season() === 3 ? 'Ivy, thick as a coat, and green even now. Behind it, your hand finds wood instead of stone. It is too dark here to see more.' : 'Ivy, thick as a coat. Behind it, your hand finds wood instead of stone. It is too dark here to see more.'); if (!S.places.museum) await LW.say(null, 'A brass plate, no bigger than a stamp: THE LITTLE MIND MUSEUM. PLEASE THINK QUIETLY.'); return LW.main.travel('museum', 176, 206, 'up'); },
  exhibit: async t => { const n = t.o.n, c = LW.CARDS[n], first = !LW.S.cards[n]; LW.S.cards[n] = 1; LW.audio.sfx('glass'); await LW.ui.card(c, n); if (first) { LW.toast(`Curiosity ${Object.keys(LW.S.cards).length} of 16, copied into your journal.`, 'u_star'); LW.save(); } },
  orrery: () => LW.say(null, 'Small brass worlds go round a small brass sun. A label reads: \u201cYou are here, and also here, and also thinking about it.\u201d'),
  letterbox: async () => { const L = LW.SECRET_LETTER || {}; LW.audio.sfx('page'); if (!LW.S.flags.secret) await LW.say(null, 'The little door is not locked. There is one envelope inside, and it has been waiting without minding.'); await LW.read(L.title || 'A letter', (L.lines || ['']).join('\n\n'), L.signature || '', 'secret'); LW.S.flags.secret = 1; LW.save(); },
  gift: async () => { const S = LW.S; S.daily.gift = 1; LW.audio.sfx('page'); const cups = ['plain']; void cups; const r = LW.rng(S.seed + S.day)(); await LW.say(null, 'Brown paper, red ribbon, no name. Inside:'); if (r < .4) LW.item('treat', 3); else if (r < .7) LW.give.mark(); else LW.give.fragment(); LW.events.enter('cafe'); LW.save(); },
};
let running = false;
LW.act = async function () {
  if (running || LW.ui.busy() || !LW.S || !LW.main.playing) return; const t = X.target || X.find(); if (!t) return;
  running = true; LW.input.clear();
  try {
    if (t.kind === 'obj') { const p = LW.player; if (!p.sit && t.id !== 'machine' && t.id !== 'counter') { const c = t.o.x - p.x; if (Math.abs(c) > 16 && Math.abs(t.o.y - p.y) < 14) p.face = c > 0 ? 'right' : 'left'; } await DO[t.id](/shelf|cafebooks/.test(t.id) ? t.o : t); }
    else if (t.kind === 'npc') await LW.story.talk(t.o); else if (t.kind === 'cat') await LW.cats.interact(t.o); else if (t.kind === 'drop') await LW.items.take(t.o); else if (t.kind === 'visitor') await LW.cafe.talk(t.o); else if (t.kind === 'seat') await rest();
  } catch (e) { console.error(e); } finally { running = false; }
};
/* tapping: on something close, use it; otherwise walk over */
LW.tapWorld = function (sx, sy) {
  if (!LW.main.playing || LW.ui.busy()) return; const s = LW.E.scale, x = sx / s + LW.cam.x, y = sy / s + LW.cam.y, p = LW.player, t = X.target;
  if (t && Math.abs(t.x - x) < 26 && y > t.y - 16 && y < t.y + 62) return LW.act();
  if (p.sit) return p.stand(); const r = LW.world.path(p.x, p.y, x, y); if (!r) return; p.goal = r.length ? r : null;
  if (p.goal) p.goal.then = () => { const dx = x - p.x, dy = y - p.y; if (Math.hypot(dx, dy) > 5) p.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); const f = X.find(); if (f && Math.abs(f.x - x) < 26 && y > f.y - 16 && y < f.y + 62) { X.target = f; LW.act(); } };
};
})(window.LW = window.LW || {});
