/* Games saved by the first published version must open here with nothing lost. tests/old-saves.json came out of that version. */
module.exports = async (B, ok) => {
  const saves = require('./old-saves.json');
  for (const name in saves) {
    const raw = typeof saves[name] === 'string' ? saves[name] : JSON.stringify(saves[name]);
    for (const lang of ['en', 'es']) {
      await B.eval('LW.save=LW.saveNow=()=>{};'); await B.wait(600); await B.eval(`localStorage.clear(); localStorage.setItem('little-world-lang','${lang}'); localStorage.setItem('little-world-save',${JSON.stringify(raw)});`); await B.go(B.home);
      const lost = `const lost=(a,b,p,out)=>{ for(const k in a){ if(a[k]&&typeof a[k]==='object') lost(a[k],b&&b[k]||{},p+k+'.',out); else if(!b||a[k]!==b[k]) out.push(p+k+': '+a[k]+' became '+(b&&b[k])); } return out; }; const old=${raw};`;
      const r = await B.eval(lost + 'return lost(old,LW.S,"",[]);'); ok(`${name} (${lang}): every single thing is still there`, !r.length, r.slice(0, 8).join('; '));
      await B.eval("document.querySelector('#menu .btn').click()"); await B.until('LW.main.playing&&!LW.ui.locked'); await B.eval(require('./helpers') + 'T.auto(); await LW.wait(1500); await T.idle();');
      const s = await B.eval(lost + `LW.saveNow(); const now=JSON.parse(localStorage.getItem('little-world-save')); return lost(old,now,"",[]).filter(x=>!/^(x|y|min|set.text|lastPart|npc|daily|day|items|found|pennies)\\b/.test(x)).concat(now.map===old.map?[]:['moved']);`); ok(`${name} (${lang}): goes on from the same place, and saves again`, !s.length, s.slice(0, 8).join('; '));
      if (lang === 'en') { const v = await B.eval(`T.hold=1; const bad=[]; for(const t of ['bag','threads','poems','map','collection','cats','decor','settings']){ LW.journal.open(t); await LW.wait(50); if(document.querySelector('.journal .page').innerText.length<10) bad.push(t); LW.ui.stack[0].close(); await LW.wait(20); } T.hold=0; for(const m of ['cafe','village','bookshop','flowers','library','museum','overlook','island']){ const M=(LW.isle.prepare(),LW.MAPS[m]); LW.main.arrive(m,M.w/2,M.h-40,'up'); LW.main.unstick(); for(let i=0;i<40;i++) LW.main.tick(.03); if(LW.world.id!==m) bad.push(m); } for(const id in LW.PEOPLE_DATA) LW.story.hint(id); return bad;`); ok(`${name}: every page and every place opens`, !v.length, v.join()); }
    }
  }
  await B.eval('LW.save=LW.saveNow=()=>{}; localStorage.clear();');
};
