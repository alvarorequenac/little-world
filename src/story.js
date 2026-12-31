/* Conversations, small quests, and handing things to the player. */
(function (LW) {
'use strict';
const T = LW.story = {}, st = id => LW.S.npc[id] || (LW.S.npc[id] = { heard: [], key: '', n: 0 });
const now = () => LW.S.day + LW.part();
function next(id) {
  /* Errands that are ready always win. Otherwise the earliest unheard beat, once per part of the day. */
  const d = LW.PEOPLE_DATA[id], s = st(id), left = d.beats.map((b, i) => [b, i]).filter(([b, i]) => !(s.heard || []).includes(i) && (!b.if || b.if()));
  if (!(s.heard || []).length) return d.beats[0];
  const ready = left.find(([b]) => b.now); if (ready) return ready[0];
  if (left.length && s.key !== now()) return left[0][0];
  return null;
}
T.hint = function (id) { const b = LW.S && next(id); return b ? (b.now ? 'b_quest' : 'b_talk') : null; };
T.talk = async function (n) {
  const id = n.id, d = LW.PEOPLE_DATA[id], s = st(id), p = LW.player; n.talking = true; s.met = 1;
  p.face = Math.abs(n.x - p.x) > Math.abs(n.y - p.y) ? (n.x > p.x ? 'right' : 'left') : (n.y > p.y ? 'down' : 'up');
  try {
    const b = next(id);
    if (b) {
      const i = d.beats.indexOf(b), r = await b.run();
      if (r !== false) (s.heard = s.heard || []).push(i);
      s.key = now(); if (LW.world.id === 'village') LW.items.day(); LW.progress('talk'); LW.save(); return;
    }
    const line = T.weather(id) || d.small[s.n++ % d.small.length];
    if (!d.shop) { await LW.say(id, line); LW.save(); return; }
    const labels = { books: 'Browse the shelves', flowers: 'See what\u2019s in bloom', decor: 'Look at the stall' };
    const i = await LW.ask(id, line, [labels[d.shop], 'Just saying hello']);
    if (i === 0) await LW.shop(d.shop);
    LW.save();
  } finally { n.talking = false; }
};
T.weather = function () {
  if (Math.random() > .22) return null; const w = LW.world.weather, s = LW.season();
  return w === 'rain' ? LW.pick(['It\u2019s coming down properly now. Stay a minute.', 'Listen to that. The whole roof is applauding.']) : w === 'snow' ? 'Snow! Everything\u2019s gone quiet, as if it\u2019s about to be told a story.' : w === 'fog' ? 'You came out of the fog like a good idea.' : w === 'wind' ? 'Hold on to your hat. Or don\u2019t, and see where it goes.' : s === 0 ? 'Can you smell that? Something\u2019s decided to start again.' : null;
};

/* ---------- receiving things ---------- */
const G = LW.give = {};
LW.item = function (id, n, quiet) {
  const S = LW.S, d = LW.COLLECT[id] || LW.KEEP[id]; S.items[id] = Math.max(0, (S.items[id] || 0) + n); if (!S.items[id]) delete S.items[id];
  if (n > 0) { S.found[id] = (S.found[id] || 0) + n; if (!quiet) { if (S.found[id] === n && LW.COLLECT[id]) LW.found('new', d.t, d.b, 'i_' + (d.icon || id)); else LW.toast(LW.tr(d.t) + (n > 1 ? ' \u00d7' + n : ''), 'i_' + (d.icon || id)); LW.audio.sfx('pick'); } }
  if (LW.COLLECT[id] && LW.COLLECT[id].isle) LW.progress('shell');
  LW.save();
};
LW.pay = function (n, why) { LW.S.pennies = Math.max(0, LW.S.pennies + n); LW.hud(); if (n > 0) { LW.audio.sfx('coin'); LW.toast(LW.tr(n === 1 ? `${n} moon penny` : `${n} moon pennies`) + (why ? ', ' + LW.tr(why) : ''), 'i_penny'); } LW.save(); };
G.fragment = function () {
  const S = LW.S, ids = Object.keys(LW.POEMS); let best = null;
  for (const id of ids) { const h = S.frags[id] || []; if (h.length < 4 && (!best || h.length > (S.frags[best] || []).length)) best = id; }
  if (!best) return G.any(); if (!(S.frags[best] || []).length && S.seed) { const open = ids.filter(i => !(S.frags[i] || []).length); best = open[S.seed % open.length]; }
  const h = S.frags[best] = S.frags[best] || [], left = [0, 1, 2, 3].filter(i => !h.includes(i)), k = LW.pick(left); h.push(k);
  LW.audio.sfx('page'); LW.found('poem', 'A scrap of a poem', LW.tr(LW.POEMS[best].lines[k]).replace('\n', ' / '), 'i_fragment'); if (h.length === 4) setTimeout(() => LW.toast('You have every piece of a poem. Put it together in your journal.', 'i_fragment'), 3200); LW.progress('frag'); LW.save(); return true;
};
G.mark = function () { const k = Object.keys(LW.MARKS).filter(i => !LW.S.marks[i]); if (!k.length) { LW.pay(5, 'found between the pages'); return false; } const i = LW.pick(k); LW.S.marks[i] = 1; LW.audio.sfx('page'); LW.found('mark', LW.MARKS[i].t, LW.MARKS[i].b, 'i_' + LW.MARKS[i].icon); LW.save(); return true; };
G.letter = async function (id) { const k = id || Object.keys(LW.LETTERS).filter(i => !LW.S.letters[i])[0]; if (!k) return G.fragment(); LW.S.letters[k] = 1; LW.save(); LW.audio.sfx('page'); await LW.read(LW.LETTERS[k].t, LW.LETTERS[k].b); LW.toast('Kept in your journal.', 'i_letter'); return true; };
G.note = async function (id) { const k = id || Object.keys(LW.NOTES).filter(i => !LW.S.notes[i])[0]; if (!k) return G.fragment(); LW.S.notes[k] = 1; LW.save(); LW.audio.sfx('page'); await LW.read(LW.NOTES[k].t, LW.NOTES[k].b); LW.toast('Kept in your journal.', 'i_note'); return true; };
G.any = () => { const c = LW.pick(Object.keys(LW.COLLECT).filter(k => LW.COLLECT[k].w)); LW.item(c, 1); return true; };
G.jar = id => { if (LW.S.jars[id]) return; LW.S.jars[id] = 1; LW.found('jar', LW.JARS[id], 'A new jar for the shelf behind the machine. It never seems to run out.', 'i_' + (LW.JAR_ICON[id] || id)); LW.save(); };
G.recipe = id => { if (LW.S.recipes[id]) return; LW.S.recipes[id] = 1; LW.found('recipe', LW.RECIPES[id].t, LW.tr(LW.RECIPES[id].b) + ' ' + LW.tr('Written into your recipe cards.'), 'cup_' + LW.S.cup); LW.progress('recipe'); LW.save(); };
G.cup = id => { if (LW.S.cups[id]) return; LW.S.cups[id] = 1; LW.found('cup', LW.CUPS[id].t, LW.CUPS[id].b, 'cup_' + id); LW.progress('cup'); LW.save(); };
G.decor = id => { LW.S.decor[id] = 1; LW.found('decor', LW.DECOR[id].t, 'For the caf\u00e9. Rearrange things from your journal while you are inside.', LW.decorIcon(id)); LW.save(); };
LW.decorIcon = id => LW.DECOR[id].icon || (LW.DECOR[id].slot === 'wall' ? 'pic_moon' : id);
/* a purse of gift codes used by café visitors */
T.gift = async code => ({ '*frag': () => G.fragment(), '*star': () => LW.item('stardust', 1), '*note': () => G.note(), '*letter': () => G.letter(), '*mark': () => G.mark() }[code] || (() => 0))();

/* ---------- threads ---------- */
LW.quest = function (title, text) { const S = LW.S; S.threads = S.threads || {}; S.threads[title] = { text, day: S.day, done: 0 }; LW.toast(`Journal: ${title}`, 'u_quill'); LW.save(); };
LW.questDone = function (title, quiet) { const t = LW.S.threads && LW.S.threads[title]; if (t) t.done = 1; if (!quiet) LW.audio.sfx('fanfare'); LW.save(); };

/* quiet milestones; each gives one cup or keepsake, and none of them is announced beforehand */
LW.progress = function (what) {
  const S = LW.S, f = S.flags, cats = Object.values(S.cats), once = (k, fn) => { if (!f[k]) { f[k] = 1; setTimeout(fn, 1800); } };
  if (Object.keys(LW.COLLECT).filter(k => LW.COLLECT[k].isle).every(k => S.found[k])) once('gshell', () => G.cup('shell')); if (Object.keys(LW.FISH).every(k => S.fish[k])) once('gfish', () => { LW.toast('Every fish in these waters has met you now. They speak well of you.', 'i_rod'); G.mark(); });
  if (S.served >= 5) once('g5', () => G.cup('burgundy')); if (S.served >= 15) once('g15', () => G.cup('stripe'));
  if (cats.filter(c => c.adopted).length >= 3) once('gcat', () => G.cup('cat')); if (Object.keys(S.poems).length >= 1) once('gpoem', () => G.cup('moon')); if (Object.keys(S.art).length >= 5) once('gart', () => G.cup('stars'));
};
})(window.LW = window.LW || {});
