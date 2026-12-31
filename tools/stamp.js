/* Marks sw.js with a fingerprint of every file the game keeps offline. Run it after changing anything:
   node tools/stamp.js          node tools/stamp.js --check   (only says whether it is up to date) */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto'), root = path.join(__dirname, '..'), at = f => path.join(root, f);
const sw = fs.readFileSync(at('sw.js'), 'utf8'), files = new Function(sw.slice(sw.indexOf('const FILES'), sw.indexOf('/* recordings')) + 'return FILES;')().filter(f => f !== './');
const h = crypto.createHash('sha256'); for (const f of files.slice().sort()) { if (!fs.existsSync(at(f))) { console.error('sw.js lists a file that is not there: ' + f); process.exit(1); } const b = fs.readFileSync(at(f)); h.update(f).update(/\.(png)$/.test(f) ? b : b.toString('utf8').replace(/\r\n/g, '\n')); }
h.update(sw.replace(/const VERSION = '[^']*'/, '').replace(/\r\n/g, '\n'));
for (const m of fs.readFileSync(at('index.html'), 'utf8').matchAll(/(?:src|href)="([^"]+\.(?:js|css|png|webmanifest))"/g)) if (!files.includes(m[1])) { console.error('index.html uses a file sw.js does not keep: ' + m[1]); process.exit(1); }
const v = h.digest('hex').slice(0, 10), now = /const VERSION = '([^']*)'/.exec(sw)[1];
if (process.argv.includes('--check')) { if (v !== now) { console.error('sw.js is out of date. Run: node tools/stamp.js'); process.exit(1); } console.log('up to date ' + v); }
else { if (v !== now) fs.writeFileSync(at('sw.js'), sw.replace(/const VERSION = '[^']*'/, `const VERSION = '${v}'`)); console.log('version ' + v); }
