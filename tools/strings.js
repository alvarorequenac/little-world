/* Every piece of text the game can show, read straight out of the source.
   node tools/strings.js          lists text that has no Spanish yet
   Templates such as `${n} of 5` become "{0} of 5", which is how they are written in data-es.js. */
'use strict';
const fs = require('fs'), path = require('path'), SRC = path.join(__dirname, '..', 'src');
const SKIP = /^(data-art|data-es|i18n|audio|engine|camera|world|player|actors|animals)\.js$/;
function literals(code) {
  const out = []; let i = 0, prev = '';
  const esc = () => { const c = code[++i]; i++; if (c === 'u') { const h = code.slice(i, i + 4); i += 4; return String.fromCharCode(parseInt(h, 16)); } return { n: '\n', t: '\t' }[c] || c; };
  const run = end => {
    while (i < code.length && !(end && code[i] === '}')) {
      const c = code[i];
      if (c === '/' && code[i + 1] === '/') { while (i < code.length && code[i] !== '\n') i++; continue; }
      if (c === '/' && code[i + 1] === '*') { i = code.indexOf('*/', i) + 2; continue; }
      if (c === '/' && /[(,=:[!&|?{};>]/.test(prev)) { i++; let set = 0; while (code[i] !== '/' || set) { if (code[i] === '\\') i++; else if (code[i] === '[') set = 1; else if (code[i] === ']') set = 0; i++; } i++; prev = '/'; continue; }
      if (c === "'" || c === '"') { let s = ''; i++; while (code[i] !== c) s += code[i] === '\\' ? esc() : code[i++]; i++; out.push(s); prev = c; continue; }
      if (c === '`') { let s = '', n = 0; i++; while (code[i] !== '`') { if (code[i] === '\\') s += esc(); else if (code[i] === '$' && code[i + 1] === '{') { i += 2; s += `{${n++}}`; run(true); i++; } else s += code[i++]; } i++; out.push(s); prev = '`'; continue; }
      if (c === '{') { i++; prev = '{'; run(true); i++; prev = '}'; continue; }
      if (!/\s/.test(c)) prev = c; i++;
    }
  };
  run(false); return out;
}
/* text for people: has a capital or a space, and is not code */
const human = s => /[A-Za-z]{2}/.test(s) && (/^[^a-z]*[A-Z\u201c]/.test(s) || /[a-z,.!?] [a-z{\u201c]/i.test(s) || /[a-z][.!?]$/.test(s)) && !/^(Key|Arrow|Digit|Num|Space|Enter|Escape|Tab|INPUT|CDEF|DOMContent|use strict|rgba?\(|#|\.|px |brew |cell|btn |stanza|toast|jar$|paper |grid |page |ticket |quiet |xxx)|translate\(|scale[XY]?\(|:not|>|\bbutton,|;$/.test(s);
exports.all = () => { const set = new Set(); for (const f of fs.readdirSync(SRC).filter(f => /\.js$/.test(f) && !SKIP.test(f))) for (const s of literals(fs.readFileSync(path.join(SRC, f), 'utf8'))) if (human(s)) set.add(s); return [...set]; };
exports.missing = () => { global.window = {}; const f = path.join(SRC, 'data-es.js'), ES = fs.existsSync(f) ? (delete require.cache[require.resolve(f)], require(f), global.window.LW) : {}; const d = ES.ES || {}, same = new Set(ES.ES_SAME || []); return exports.all().filter(s => !(s in d) && !same.has(s)); };
if (require.main === module) { const m = exports.missing(); m.forEach((s, i) => console.log(i + '\t' + JSON.stringify(s))); }
