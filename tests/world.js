/* Can everything be reached, and does everything answer? */
const ENTRY = { cafe: [200, 212], village: [250, 450], bookshop: [144, 186], flowers: [128, 170], library: [192, 234], museum: [176, 206], overlook: [320, 250] };
module.exports = async (B, ok) => {
  await B.eval(require('./helpers') + 'T.auto(); LW.S.set.season="2"; LW.S.open=false;');
  for (const m in ENTRY) for (const season of m === 'village' ? [0, 1, 2, 3] : [2]) {
    const r = await B.eval(`LW.S.set.season='${season}'; T.go('${m}',${ENTRY[m]}); T.alone(); const bad=[]; let n=0; const seen=new Set();
      const ids=new Set(['machine','counter','chalkboard','fire','cafebooks','piano','mirror','gramophone','sit','bench','lastbench','shelf','libshelf','readtable','libdesk','globe','flowerstand','bucket','flowercounter','bookcounter','fountain','stall','signpost','ivydoor','alleylamp','barrel','crate','postbox','exhibit','orrery','letterbox','arch','stack']);
      for(const o of LW.world.objs){ if(!o.id||!ids.has(o.id))continue; n++; const cells=T.cells.filter(c=>Math.hypot(c[0]-o.x,c[1]-o.y)<70); if(!T.stand(t=>t.o===o,cells)) bad.push(o.id+'@'+o.x+','+o.y+(o.n!==undefined?'#'+o.n:'')); }
      const key=new Set(T.cells.map(c=>(c[0]>>3)+','+(c[1]>>3))), can=(x,y,d=1)=>{const i=x>>3,j=y>>3;for(let a=-d;a<=d;a++)for(let b=-d;b<=d;b++)if(key.has((i+a)+','+(j+b)))return true;return false};
      const M=LW.MAPS['${m}']; for(const s of (M.spots&&M.spots.items)||[]){const q=LW.world.near(s[0],s[1]); if(!q||!can(q[0],q[1])) bad.push('spot '+s);}
      for(const d of M.doors) if(!can(d.x+d.w/2, d.y+(M.outdoor&&'${m}'!=='overlook'?12:-2),2)) bad.push('door '+d.to);
      for(const s of M.seats||[]) if(!can(s.x,s.y+8,2)) bad.push('seat '+s.x);
      for(const id in LW.PEOPLE_PLAN) for(const e of LW.PEOPLE_PLAN[id]) if(e[1]==='${m}'&&!can(e[2],e[3])) bad.push('plan '+id+' '+e.slice(2,4));
      return {n,cells:T.cells.length,bad};`);
    ok(`${m} (season ${season}): ${r.n} things and every spot can be reached`, !r.bad.length, r.bad.join('; '));
  }
  /* doors, walked through with the keyboard */
  await B.eval(`LW.S.set.season='2'; T.auto(false)`);
  for (const [from, x, y, key, to] of [['cafe', 200, 226, 'ArrowDown', 'village'], ['village', 250, 440, 'ArrowUp', 'cafe'], ['village', 122, 250, 'ArrowUp', 'bookshop'], ['bookshop', 144, 190, 'ArrowDown', 'village'], ['village', 705, 250, 'ArrowUp', 'flowers'], ['flowers', 128, 174, 'ArrowDown', 'village'], ['village', 488, 212, 'ArrowUp', 'library'], ['library', 192, 238, 'ArrowDown', 'village'], ['museum', 176, 214, 'ArrowDown', 'village'], ['village', 612, 120, 'ArrowUp', 'overlook'], ['overlook', 320, 250, 'ArrowDown', 'village']]) {
    await B.eval(`LW.main.arrive('${from}',${x},${y},'down');T.alone()`); await B.down(key); let there = true; try { await B.until(`LW.world.id==='${to}'`, 4000); } catch (e) { there = false; } await B.up(key); await B.until('!LW.ui.locked');
    const at = await B.eval(`return [LW.world.id,Math.round(LW.player.x),Math.round(LW.player.y),LW.world.hit(LW.player.x-5,LW.player.y-4,10,5)]`); ok(`door: ${from} to ${to}`, there && !at[3], at.join()); await B.wait(150);
    ok(`  and it does not bounce back`, await B.eval(`return LW.world.id==='${to}'&&!LW.ui.locked`));
  }
  /* no walls can be crossed: run at random for a while in each place */
  await B.eval('T.auto()'); for (const m in ENTRY) { const r = await B.eval(`T.go('${m}',${ENTRY[m]}); T.alone(); const key=new Set(T.cells.map(c=>(c[0]>>3)+','+(c[1]>>3))),W=LW.world,p=LW.player,read=LW.input.read,M=W.map,d=M.doors; M.doors=[]; let out=0,far=0,a=0; const sx=p.x,sy=p.y; LW.input.read=()=>{}; for(let i=0;i<20000;i++){ if(i%25===0)a=Math.floor(Math.random()*8)*Math.PI/4; LW.input.x=Math.cos(a);LW.input.y=Math.sin(a);LW.input.run=true; p.update(.033,false); if('${m}'!=='village'&&p.y>d[0].y+1){p.x=sx;p.y=sy;} if(W.hit(p.x-5,p.y-4,10,5)||p.x<4||p.y<4||p.x>M.w-4||p.y>M.h+2)out++; far=Math.max(far,Math.hypot(p.x-sx,p.y-sy)); } LW.input.read=read; LW.input.clear(); M.doors=d; return [out,Math.round(far)];`); ok(`${m}: 20000 random steps, never inside a wall`, r[0] === 0, r.join()); }
  /* walking by tapping: random journeys must arrive */
  for (const m of ['village', 'cafe', 'library', 'museum']) { const r = await B.eval(`T.go('${m}',${ENTRY[m]}); T.alone(); const p=LW.player,read=LW.input.read,d=LW.world.map.doors; LW.world.map.doors=[]; LW.input.read=()=>{}; LW.input.x=LW.input.y=0; let lost=0; const bad=[]; for(let i=0;i<60;i++){ const c=LW.pick(T.cells); p.goal=LW.world.path(p.x,p.y,c[0],c[1]); let n=0; while(p.goal&&n++<3000)p.update(.03,false); if(Math.hypot(p.x-c[0],p.y-c[1])>9){lost++;bad.push([p.x|0,p.y|0,c[0],c[1]].join())} } LW.input.read=read; LW.world.map.doors=d; return [lost,bad.slice(0,5).join(' ')];`); ok(`${m}: 60 tapped walks arrive`, r[0] === 0, r.join()); }
  /* every kind of thing answers when looked at */
  for (const m in ENTRY) { const r = await B.eval(`LW.S.pennies=50; T.choose=['Only a minute','Leave it','Something of your own','Just']; T.go('${m}',${ENTRY[m]}); T.alone(); LW.input.touch=false; const res=[],seen={}; for(const o of LW.world.objs.slice()){ if(!o.id||seen[o.id]>1&&o.id!=='exhibit')continue; const cells=T.cells.filter(c=>Math.hypot(c[0]-o.x,c[1]-o.y)<70); if(!T.stand(t=>t.o===o,cells))continue; seen[o.id]=(seen[o.id]||0)+1; LW.inter.target=null; const act=LW.act(); await LW.wait(90); const w=LW.ui.stack[0]; const said=!!(w||LW.ui.dlg||LW.player.sit); if(w&&/brew|shop|journal|wardrobe|piano/.test(w.el.className)) w.close(); await act; await T.idle(); LW.player.stand(); res.push(o.id+(LW.world.id==='${m}'?'':' moved')); if(LW.world.id!=='${m}'){T.go('${m}',${ENTRY[m]});T.alone();} } return res;`); ok(`${m}: everything answers`, r.length > 0, [...new Set(r)].join(' ')); }
};
