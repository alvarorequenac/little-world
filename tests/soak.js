/* Twenty-five in-game days left to run, in every place and season, watching for errors; then how fast a frame is drawn. */
module.exports = async (B, ok) => {
  await B.eval(require('./helpers') + `T.auto(); LW.S.places.museum=1; LW.S.set.season='drift'; LW.S.day=1;`); const n0 = B.errors.length;
  const r = await B.eval(`const seen={w:{},s:{},e:{},v:{},bad:0,stuck:{}}; const raf=window.requestAnimationFrame; const maps=['cafe','village','cafe','bookshop','village','flowers','library','museum','overlook','island']; let mi=0; const d0=LW.S.day; let n=0; const pos={};
    while(LW.S.day<d0+25&&n<40000){ n++; if(n%220===0){ const m=maps[++mi%maps.length],M=LW.MAPS[m]; LW.main.arrive(m,M.w/2,M.h-40,'up'); LW.main.unstick(); }
      if(LW.ui.busy()){ await LW.wait(5); continue; } LW.S.min+=0; LW.main.advance(1.2); LW.main.tick(.05); const W=LW.world; seen.w[W.weather]=1; seen.s[LW.season()]=1; if(LW.events.today)seen.e[LW.events.today.id]=1; for(const v of LW.cafe.list)seen.v[v.id]=1;
      for(const a of [...LW.residents.here(),...LW.cats.list,...LW.friends.list]) if(!isFinite(a.x)||!isFinite(a.y)||a.x<-30||a.y<-30||a.x>W.map.w+30||a.y>W.map.h+40){seen.bad++;seen.who=a.id+' '+a.x+','+a.y+' '+W.id;} if(n%400===0) await LW.wait(0); }
    return {days:LW.S.day-d0,frames:n,weather:Object.keys(seen.w).join(' '),seasons:Object.keys(seen.s).length,events:Object.keys(seen.e).join(' '),visitors:Object.keys(seen.v).length,bad:seen.bad,who:seen.who,parts:LW.world.parts.length};`);
  ok('twenty-five days pass without trouble', r.days >= 25 && !r.bad && r.seasons === 4 && B.errors.length === n0, JSON.stringify(r));
  for (const [m, x, y, h, day, w] of [['village', 480, 400, 22, 3, 'rain'], ['village', 700, 420, 12, 3, 'clear'], ['cafe', 200, 180, 21, 3, 'rain']]) { const t = await B.eval(`LW.S.min=${h}*60; LW.main.arrive('${m}',${x},${y},'down'); LW.main.unstick(); LW.world.setWeather('${w}'); for(let i=0;i<120;i++) LW.main.tick(.016); const a=performance.now(); for(let i=0;i<300;i++) LW.main.tick(.016); LW.E.g.getImageData(0,0,1,1); return (performance.now()-a)/300;`); ok(`${m}, ${h}:00, ${w}: ${t.toFixed(2)} ms to draw a frame (16.7 allowed)`, t < 9); }
  const sz = await B.eval("return JSON.stringify(LW.S).length"); ok('the save stays small', sz < 60000, sz + ' characters');
};
