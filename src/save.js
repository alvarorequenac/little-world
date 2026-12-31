/* Progress lives in localStorage under one key. Unknown or damaged saves fall back safely. */
(function (LW) {
'use strict';
const KEY = 'little-world-save', VERSION = 1;
const fresh = () => ({
  v: VERSION, started: false, look: { skin: 'peach', style: 'long', hair: 'chestnut', outfit: 'burgundy/skirt' },
  map: 'cafe', x: 200, y: 212, day: 1, min: 16 * 60 + 40, lastPart: '', seed: Math.floor(Math.random() * 1e9),
  pennies: 6, items: {}, found: {}, seen: {}, frags: {}, poems: {}, books: {}, letters: {}, notes: {}, pages: 0, marks: {}, cards: {},
  recipes: { espresso: 1, cappuccino: 1, latte: 1, mocha: 1, vanilla: 1 }, made: {}, jars: { chocolate: 1, vanilla: 1 }, art: {},
  cups: { plain: 1 }, cup: 'plain', decor: { rug_burg: 1, cafe: 1, pic_sea: 1, fern: 1, armchair: 1 },
  placed: { rug: 'rug_burg', wall: 'cafe', picA: 'pic_sea', plantA: 'fern', chairs: 'armchair' },
  cats: {}, friends: {}, walk: '', fish: {}, pastry: { croissant: 3, cookie: 3, concha: 2 }, baked: {}, sweets: 0, npc: {}, vis: {}, q: {}, flags: {}, daily: {}, places: { cafe: 1 }, served: 0, open: true, track: '',
  set: { music: .7, amb: .7, sfx: .8, mute: false, season: 'drift', text: 1, motion: true },
});
function merge(base, over) {
  for (const k in over) {
    if (over[k] && typeof over[k] === 'object' && !Array.isArray(over[k]) && base[k] && typeof base[k] === 'object') merge(base[k], over[k]);
    else if (over[k] !== undefined && over[k] !== null && (base[k] === undefined || typeof base[k] === typeof over[k]) && !(typeof over[k] === 'number' && !isFinite(over[k]))) base[k] = over[k];
  }
  return base;
}
LW.fresh = fresh;
LW.load = function () {
  let s = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = null; }
  LW.S = merge(fresh(), s && typeof s === 'object' && s.v === VERSION ? s : {});
  if (s && s.v === VERSION && s.placed && typeof s.placed === 'object') LW.S.placed = Object.assign({}, s.placed);   // spaces that were emptied stay empty
  for (const k of ['music', 'amb', 'sfx']) LW.S.set[k] = Math.max(0, Math.min(1, LW.S.set[k]));
  return LW.S;
};
let queued = 0;
LW.saveNow = function () {
  queued = 0;
  if (!LW.S || !LW.S.started) return;
  try { localStorage.setItem(KEY, JSON.stringify(LW.S)); LW.saveOK = true; }
  catch (e) { if (LW.saveOK !== false) { LW.saveOK = false; LW.toast && LW.toast('This browser will not let the game save. Private windows often forbid it.'); } }
};
LW.save = () => { if (!queued) queued = setTimeout(LW.saveNow, 400); };
LW.resetSave = function () {
  clearTimeout(queued); queued = 0; const keep = LW.S && LW.S.set;
  try { localStorage.removeItem(KEY); } catch (e) { /* nothing stored */ }
  LW.S = fresh(); if (keep) LW.S.set = keep;
};
addEventListener('pagehide', () => LW.saveNow());
document.addEventListener('visibilitychange', () => { if (document.hidden) LW.saveNow(); });
})(window.LW = window.LW || {});
