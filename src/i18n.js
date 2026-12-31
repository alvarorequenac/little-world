/* Two languages. The game thinks and saves in English; Spanish is put on only at the moment something is shown,
   so a saved game is the same in both. The words themselves are in data-es.js. */
(function (LW) {
'use strict';
const KEY = 'little-world-lang', cache = new Map(), ES = LW.ES, lower = {}, shown = new Set(ES ? Object.values(ES) : []), T = LW.i18n = { missed: new Set() };
for (const k in ES) { const l = k.toLowerCase(); if (!(l in lower)) lower[l] = ES[k]; }
/* "{0} of {1}" and the like. The longest are tried first; the very short ones only ever hold numbers. */
const patterns = Object.keys(ES).filter(k => /\{\d\}/.test(k)).map(k => { const plain = k.replace(/\{\d\}/g, ''), hold = plain === ' of ' ? '(\\d+)' : '([\\s\\S]+?)', order = []; const re = new RegExp('^' + k.split(/(\{\d\})/).map(p => { const m = /^\{(\d)\}$/.exec(p); if (m) { order.push(+m[1]); return hold; } return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }).join('') + '$'); return { re, order, to: ES[k], n: plain.length }; }).sort((a, b) => b.n - a.n);
const own = s => { const S = LW.S; if (!S) return false; for (const g of [S.cats, S.friends]) for (const id in g) if (g[id].name === s) return true; return false; };
function look(s) {
  if (Object.prototype.hasOwnProperty.call(ES, s)) return ES[s]; const l = s.toLowerCase(); if (l === s && l in lower) return lower[l].toLowerCase();
  if (s.includes('\n\n')) return s.split('\n\n').map(p => LW.tr(p)).join('\n\n');
  for (const p of patterns) { const m = p.re.exec(s); if (m) { const a = []; p.order.forEach((n, i) => { a[n] = LW.tr(m[i + 1], 1); }); return p.to.replace(/\{(\d)\}/g, (_, n) => a[n]); } }
  return null;
}
LW.lang = 'en'; try { if (localStorage.getItem(KEY) === 'es') LW.lang = 'es'; } catch (e) { /* the choice is simply not kept */ }
LW.tr = function (s, part) {
  if (LW.lang === 'en' || typeof s !== 'string' || !/[A-Za-z]{2}/.test(s)) return s; if (cache.has(s)) return cache.get(s);
  if (own(s) && !(s in ES)) return s; const r = look(s); if (r === null) { if (!part && !shown.has(s) && !LW.ES_SAME.includes(s)) T.missed.add(s); return s; }
  if (cache.size > 3000) cache.clear(); cache.set(s, r); shown.add(r); return r;
};
/* an animal's name: the one you gave, or the one they came with */
LW.petName = (state, name) => state && state.name && state.name !== name && state.name !== ES[name] ? state.name : LW.tr(name);
function page() {
  const q = s => document.querySelector(s), t = LW.tr; document.documentElement.lang = LW.lang; document.title = t('Somewhere, in a Little World');
  const h = q('#title h1'); h.textContent = ''; const a = document.createElement('span'); a.textContent = LW.lang === 'es' ? 'En alg\u00fan lugar,' : 'Somewhere,'; h.append(a, LW.lang === 'es' ? ' en un peque\u00f1o mundo' : ' in a Little World'); q('#title p').textContent = t('Somewhere to go when the world gets a little too loud.');
  for (const [s, l] of [['#btn-book', 'Open the journal'], ['#btn-pause', 'Pause'], ['#btn-act', 'Look closer'], ['#view', 'The little world'], ['#title', 'Title']]) q(s).setAttribute('aria-label', t(l)); const load = q('#loading p'); if (load) load.textContent = t('Lighting the lamps');
}
LW.setLang = function (l) { LW.lang = l === 'es' ? 'es' : 'en'; cache.clear(); try { localStorage.setItem(KEY, LW.lang); } catch (e) { /* fine */ } page(); const p = document.getElementById('prompt'); delete p.dataset.l; if (LW.main && LW.main.playing) LW.hud(); };
page();
})(window.LW = window.LW || {});
