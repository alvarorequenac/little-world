/* Plays the whole game in a real browser:  node tests/run.js        (Node 22 or later, and Chrome or Edge) */
const start = require('./browser'), serve = require('./serve');
(async () => {
  let bad = 0, n = 0; const only = process.argv[2], ok = (name, v, d) => { n++; if (!v) bad++; console.log((v ? '  ok   ' : '  FAIL ') + name + (d && !v ? '\n         ' + d : '')); };
  for (const part of ['world', 'story', 'isle', 'bakery', 'old', 'spanish', 'phone', 'soak', 'sound', 'keep', 'file'].filter(p => !only || p === only)) {
    console.log('\n' + part); const server = await serve(0), B = await start(); B.home = part === 'file' ? 'file:///' + encodeURI(require('path').join(__dirname, '..').replace(/\\/g, '/')) + '/index.html' : `http://localhost:${server.address().port}/`;
    try {
      await B.size(1280, 720); await B.go(B.home);
      if (!['phone', 'sound', 'old', 'spanish'].includes(part)) { await B.eval("document.querySelector('#menu button').click()"); await B.wait(350); await B.eval("[...document.querySelectorAll('.wardrobe .btn')].pop().click()"); await B.until('LW.main.playing'); for (let i = 0; i < 60; i++) { await B.key('KeyE'); await B.wait(120); if (await B.eval('return !!LW.S.letters.keeper&&!LW.ui.busy()')) break; } ok('a new game begins', await B.eval('return LW.main.playing&&!!LW.S.letters.keeper')); }
      await require('./' + (part === 'file' ? 'keep' : part))(B, ok, part === 'keep' ? { cut: async () => { server.closeAllConnections(); await new Promise(r => server.close(r)); } } : process.env.SHOTS);
      const e = B.errors.filter(x => !/ERR_|Failed to load|Failed to fetch/.test(x)); ok('no errors in the console', !e.length, e.slice(0, 3).join('\n'));
    } catch (e) { ok(part + ' stopped: ' + e.message, false); }
    await B.close(); server.close();
  }
  console.log(`\n${n - bad} of ${n} checks passed.`); process.exit(bad ? 1 : 0);
})();
