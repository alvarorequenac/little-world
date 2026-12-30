/* Is each piece really sounding, not clipping, and silent when muted? */
module.exports = async (B, ok) => {
  await B.send('Page.addScriptToEvaluateOnNewDocument', { source: `(()=>{const c=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d,...a){if(d instanceof AudioDestinationNode&&!this.context.__an){const n=this.context.__an=this.context.createAnalyser();n.fftSize=32768;window.__an=n;c.call(this,n);}return c.call(this,d,...a)};})()` });
  await B.go(B.home); await B.key('ArrowUp'); await B.until("LW.audio.debug().state==='running'", 5000).catch(() => {}); ok('sound wakes at the first key', await B.eval("return LW.audio.debug().state==='running'"));
  const level = `const b=new Float32Array(__an.fftSize);let pk=0,s=0,n=0;for(let i=0;i<7;i++){await LW.wait(700);__an.getFloatTimeDomainData(b);for(const v of b){pk=Math.max(pk,Math.abs(v));s+=v*v;n++}}return [+Math.sqrt(s/n).toFixed(4),+pk.toFixed(3)]`;
  await B.eval('LW.S.set.amb=0;LW.audio.volumes()');
  for (const k of ['cafe', 'village', 'night', 'overlook', 'museum', 'question']) { await B.eval(`LW.audio.play('${k}');await LW.wait(2500)`); const [r, p] = await B.eval(level); ok(`music: ${k}`, r > .003 && p < .98, `level ${r}, peak ${p}`); }
  await B.eval('LW.S.set.music=0;LW.S.set.amb=1;LW.S.set.mute=false;LW.audio.volumes();await LW.wait(3000)'); const a = await B.eval(level); ok('sea and wind without the music', a[0] > .0005 && a[1] < .98, a.join());
  await B.eval('LW.S.set.mute=true;LW.audio.volumes();await LW.wait(1500)'); const m = await B.eval(level); ok('mute is silent', m[1] < .001, m.join());
};
