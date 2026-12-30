/* Small helpers that run inside the page during the checks. */
module.exports = `
window.T = {
  choose: [], log: [],
  /* pass through conversations; T.choose holds substrings of options to prefer */
  auto(on) { clearInterval(T.iv); if (on === false) return; LW.S.set.text = 3; T.iv = setInterval(() => {
    const d = LW.ui.dlg, w = LW.ui.stack[LW.ui.stack.length - 1];
    if (d) { const o = [...document.querySelectorAll('#d-opts .opt')]; if (o.length && d.full) { const k = o.findIndex(b => T.choose.some(c => b.textContent.includes(c))); (o[k < 0 ? 0 : k]).click(); } else d.go(); }
    else if (w && !T.hold) { if (/paper|card/.test(w.el.className) && !/journal|wardrobe|small/.test(w.el.className)) w.close(); else if (w.el.querySelector('input[type=text]')) w.el.querySelector('.btn').click(); }
  }, 25); },
  idle: async (ms = 9000) => { const t = Date.now(); await LW.wait(60); while (LW.ui.busy()) { if (Date.now() - t > ms) throw Error('still busy: ' + ((LW.ui.dlg && document.getElementById('d-text').textContent) || (LW.ui.stack[0] && LW.ui.stack[0].el.className))); await LW.wait(30); } await LW.wait(40); },
  /* every place a person can stand, walking from where they came in */
  flood(x, y) { const W = LW.world, seen = new Set(), s = W.near(x, y), q = [[Math.floor(s[0] / 8), Math.floor(s[1] / 8)]], out = []; seen.add(q[0].join()); while (q.length) { const [i, j] = q.pop(); out.push([i * 8 + 4, j * 8 + 6]); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = [i + a, j + b]; if (k[0] < 0 || k[1] < 0 || k[0] >= W.gw || k[1] >= W.gh || seen.has(k.join()) || W.nav[k[1] * W.gw + k[0]]) continue; seen.add(k.join()); q.push(k); } } return out; },
  /* stand somewhere reachable from which the wanted thing is the one offered */
  stand(test, cells) { const p = LW.player, near = cells || T.cells; for (const c of near) for (const f of ['up', 'down', 'left', 'right']) { p.x = c[0]; p.y = c[1]; p.face = f; p.sit = null; const t = LW.inter.find(); if (t && test(t)) return t; } return null; },
  go(map, x, y) { LW.main.arrive(map, x, y, 'up'); LW.main.unstick(); T.cells = T.flood(LW.player.x, LW.player.y); },
  alone() { LW.cats.list = []; LW.items.list = []; LW.cafe.list = []; for (const n of Object.values(LW.residents.all)) n.map = 'home'; },
};`;
