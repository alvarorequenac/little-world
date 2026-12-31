/* All sound is made here, by arithmetic, so there is nothing to download and nothing borrowed.
   To use recorded music instead, list files in content/music.js; anything missing falls back to this. */
(function (LW) {
'use strict';
const A = LW.audio = {}; let C = null, master, busM, busA, busS, verb, cur = null, loops = {}, started = false;
const f = m => 440 * Math.pow(2, (m - 69) / 12), R = Math.random;

A.unlock = function () {
  if (C) { if (C.state !== 'running') C.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  try { C = new AC(); } catch (e) { C = null; return; }
  master = C.createGain(); const comp = C.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; master.connect(comp); comp.connect(C.destination);
  [busM, busA, busS] = [0, 1, 2].map(() => { const g = C.createGain(); g.connect(master); return g; });
  verb = C.createConvolver(); const n = C.sampleRate * 2.6 | 0, b = C.createBuffer(2, n, C.sampleRate); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let l = 0; for (let i = 0; i < n; i++) { const k = i / n; l += ((R() * 2 - 1) - l) * (.55 - .4 * k); d[i] = l * Math.pow(1 - k, 2.6); } } verb.buffer = b; const vg = C.createGain(); vg.gain.value = .85; verb.connect(vg); vg.connect(busM);
  A.volumes(); C.resume().catch(() => {}); started = true; setInterval(tick, 90); A.scene();
};
A.volumes = function () { if (!C) return; const s = LW.S.set, t = C.currentTime; master.gain.setTargetAtTime(s.mute ? 0 : 1.6, t, .05); busM.gain.setTargetAtTime(s.music * .75, t, .08); busA.gain.setTargetAtTime(s.amb * .8, t, .08); busS.gain.setTargetAtTime(s.sfx * .8, t, .05); if (cur && cur.el) cur.el.volume = s.mute ? 0 : s.music * cur.v; };
document.addEventListener('visibilitychange', () => { if (!C) return; if (document.hidden) { C.suspend(); if (cur && cur.el) cur.el.pause(); } else { C.resume().catch(() => {}); if (cur && cur.el) cur.el.play().catch(() => {}); } });

/* ---------- instruments ---------- */
const env = (g, t, a, v, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
const strings = {};
function pluckBuf(m) { if (strings[m]) return strings[m]; const sr = C.sampleRate, N = Math.max(2, Math.round(sr / f(m))), len = sr * 2.4 | 0, b = C.createBuffer(1, len, sr), d = b.getChannelData(0), q = new Float32Array(N); let l = 0; for (let i = 0; i < N; i++) { l += ((R() * 2 - 1) - l) * .42; q[i] = l; } let p = 0; for (let i = 0; i < len; i++) { const n = (p + 1) % N, v = (q[p] + q[n]) * .4985; d[i] = q[p] * (1 - i / len); q[p] = v; p = n; } return strings[m] = b; }
const play = {
  piano(t, m, v, out) { const g = C.createGain(), lp = C.createBiquadFilter(), F = f(m), d = 3.4 - (m - 48) * .028; lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(6500, F * (3.4 + v * 4)), t); lp.frequency.setTargetAtTime(F * 1.8, t + .05, .5); [[1, .62], [2.001, .2], [3.004, .09], [4.01, .035]].forEach(([h, a], i) => { const o = C.createOscillator(), q = C.createGain(); o.type = i ? 'sine' : 'triangle'; o.frequency.value = F * h; o.detune.value = (R() - .5) * 5; q.gain.value = a; o.connect(q); q.connect(lp); o.start(t); o.stop(t + d + .1); }); env(g, t, .006, v * .34, d); lp.connect(g); send(g, out, .42); },
  guitar(t, m, v, out) { const s = C.createBufferSource(), g = C.createGain(), lp = C.createBiquadFilter(); s.buffer = pluckBuf(m); lp.type = 'lowpass'; lp.frequency.value = 1500 + v * 1900; g.gain.value = v * 1.1; s.connect(lp); lp.connect(g); s.start(t); send(g, out, .28); },
  pad(t, m, v, out, d) { const g = C.createGain(), lp = C.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(320, t); lp.frequency.linearRampToValueAtTime(820, t + d * .5); lp.frequency.linearRampToValueAtTime(360, t + d); for (const c of [-7, 6]) { const o = C.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f(m); o.detune.value = c; o.connect(lp); o.start(t); o.stop(t + d + 1.4); } g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v * .06, t + d * .4); g.gain.setValueAtTime(v * .06, t + d * .75); g.gain.linearRampToValueAtTime(.0001, t + d + 1.3); lp.connect(g); send(g, out, .5); },
  bass(t, m, v, out, d) { const o = C.createOscillator(), g = C.createGain(); o.type = 'sine'; o.frequency.value = f(m); env(g, t, .03, v * .3, d || 1.8); o.connect(g); o.start(t); o.stop(t + (d || 1.8) + .1); g.connect(out); },
  bell(t, m, v, out) { const g = C.createGain(); [[1, .5], [2.76, .16], [5.4, .05]].forEach(([h, a]) => { const o = C.createOscillator(), q = C.createGain(); o.frequency.value = f(m) * h; q.gain.value = a; o.connect(q); q.connect(g); o.start(t); o.stop(t + 2.6); }); env(g, t, .003, v * .2, 2.4); send(g, out, .7); },
  brush(t, v, out) { const s = C.createBufferSource(), g = C.createGain(), h = C.createBiquadFilter(); s.buffer = noise(); h.type = 'highpass'; h.frequency.value = 5200; env(g, t, .02, v * .05, .13); s.connect(h); h.connect(g); g.connect(out); s.start(t, R() * 2, .3); },
};
function send(g, out, wet) { g.connect(out); if (out.wet) { const w = C.createGain(); w.gain.value = wet; g.connect(w); w.connect(out.wet); } }
let nb; const noise = () => { if (nb) return nb; const n = C.sampleRate * 4; nb = C.createBuffer(1, n, C.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = R() * 2 - 1; return nb; };

/* ---------- the pieces. Each bar: [bass, chord tones]; melodies are [beat, note, length] with room left out ---------- */
const T = {
  cafe: { bpm: 68, beats: 4, bars: [[41, [57, 60, 64, 67]], [40, [55, 59, 62, 67]], [38, [57, 60, 64, 65]], [36, [55, 59, 64, 67]], [46, [57, 62, 65, 69]], [45, [55, 60, 64, 67]], [43, [58, 62, 65, 69]], [48, [58, 60, 65, 70]]],
    mel: [[[0, 72], [1.5, 71], [2, 67]], [[.5, 69], [2, 74]], [[0, 72], [1, 69], [2.5, 65]], [], [[0, 74], [1.5, 77], [2.5, 76]], [[0, 72], [2, 67]], [[1, 70], [2, 69], [3, 65]], [[0, 67]]],
    bar(o, t, b, i, n, q) { const [r, c] = b, B = q; play.bass(t, r, .8, o, B * 2.4); play.bass(t + B * 2.5, r + 7, .45, o, B * 1.2); c.forEach((m, k) => play.piano(t + k * .022 + R() * .01, m, .3, o)); if (R() < .75) c.slice(1).forEach((m, k) => play.piano(t + B * 2.5 + k * .015, m, .2, o)); if (n % 16 >= 8) c.concat(c[2]).forEach((m, k) => play.guitar(t + B * (k * .75 + .25), m, .16, o)); play.pad(t, c[0], .6, o, B * 4); play.pad(t, c[2], .5, o, B * 4); for (let k = 0; k < 4; k++) play.brush(t + B * (k + (k % 2 ? .02 : 0)), k % 2 ? .9 : .45, o); } },
  village: { bpm: 88, beats: 3, bars: [[43, [55, 59, 62, 67]], [42, [54, 57, 62, 66]], [40, [55, 59, 64, 67]], [36, [55, 60, 64, 67]], [47, [55, 59, 62, 67]], [45, [57, 60, 64, 67]], [38, [55, 57, 62, 67]], [38, [54, 57, 62, 66]]],
    mel: [[[0, 71], [2, 74]], [[0, 73], [1, 69]], [[0, 71], [1.5, 67], [2, 69]], [[0, 67]], [[0, 74], [1, 76], [2, 79]], [[0, 76], [2, 72]], [[0, 74], [1.5, 72], [2, 71]], [[0, 69]]],
    bar(o, t, b, i, n, q) { const [r, c] = b; play.guitar(t, r + 12 > 55 ? r : r + 12, .3, o); [c[1], c[2], c[3], c[2], c[1]].forEach((m, k) => play.guitar(t + q * (.5 + k * .5) + R() * .012, m, .17 + R() * .05, o)); play.bass(t, r, .4, o, q * 2.6); if (n % 16 >= 8) { play.pad(t, c[0], .5, o, q * 3); play.pad(t, c[1], .4, o, q * 3); } } },
  night: { bpm: 54, beats: 4, bars: [[45, [60, 64, 67, 71]], [41, [60, 64, 65, 69]], [36, [59, 64, 67, 71]], [40, [59, 62, 67, 69]], [38, [60, 64, 65, 69]], [41, [57, 60, 64, 67]], [43, [59, 62, 65, 69]], [40, [56, 59, 62, 68]]],
    mel: [[[1, 76]], [[0, 72], [2.5, 71]], [[1, 67]], [], [[.5, 77], [2, 76], [3, 72]], [[1.5, 69]], [[0, 74], [2, 71]], [[1, 68]]],
    bar(o, t, b, i, n, q) { const [r, c] = b; play.pad(t, c[0], .95, o, q * 4); play.pad(t, c[1], .8, o, q * 4); play.pad(t, c[3] - 12, .6, o, q * 4); play.bass(t, r - (r > 43 ? 12 : 0), .55, o, q * 3.4); if (i % 2 === 0 || R() < .4) c.forEach((m, k) => play.piano(t + q * k * .5, m, .16, o)); } },
  overlook: { bpm: 58, beats: 4, bars: [[37, [56, 60, 63, 65]], [44, [55, 60, 63, 68]], [42, [58, 61, 65, 68]], [44, [58, 61, 63, 68]], [41, [56, 60, 63, 68]], [46, [58, 61, 65, 68]], [39, [58, 61, 63, 66]], [44, [58, 61, 63, 68]]],
    mel: [[[0, 72], [2, 75]], [[1, 72]], [[0, 73], [1.5, 77], [3, 75]], [[1, 70]], [[0, 80], [2, 77]], [[1, 75], [2.5, 73]], [[0, 70], [2, 73]], [[1, 75]]],
    bar(o, t, b, i, n, q) { const [r, c] = b; play.pad(t, c[0], .9, o, q * 4); play.pad(t, c[2], .8, o, q * 4); play.pad(t, c[3], .5, o, q * 4); play.bass(t, r, .6, o, q * 3.6); [0, 2, 1, 3, 2, 1, 3, 2].forEach((k, j) => play.guitar(t + q * j * .5, c[k], .13, o)); } },
  museum: { bpm: 60, beats: 4, bars: [[36, [60, 64, 66, 71]], [38, [62, 66, 69, 74]], [40, [59, 64, 67, 71]], [38, [62, 66, 69, 73]]], mel: [[[0, 79], [2.5, 78]], [[1, 81]], [[0, 76], [1.5, 78], [3, 83]], []],
    bar(o, t, b, i, n, q) { const [r, c] = b; play.pad(t, c[0] - 12, .8, o, q * 4); play.pad(t, c[2] - 12, .7, o, q * 4); play.bass(t, r, .4, o, q * 3); c.forEach((m, k) => { if (R() < .7) play.bell(t + q * k, m + 12, .22, o); }); }, lead: 'bell' },
  isle: { bpm: 66, beats: 4, bars: [[41, [57, 60, 64, 67]], [48, [55, 60, 64, 67]], [46, [58, 62, 65, 69]], [41, [57, 60, 65, 69]], [38, [57, 60, 65, 69]], [43, [58, 62, 65, 67]], [36, [58, 60, 64, 67]], [36, [55, 58, 62, 65]]],
    mel: [[[0, 77], [1.5, 79], [3, 76]], [[1, 72]], [[0, 74], [2, 77]], [[.5, 81], [2.5, 79]], [], [[0, 77], [1, 74], [2.5, 70]], [[1, 72], [3, 74]], [[0, 76]]],
    bar(o, t, b, i, n, q) { const [r, c] = b; play.bass(t, r, .5, o, q * 3.4); [0, 1, 2, 3, 2, 1].forEach((k, j) => play.guitar(t + q * (j * .66), c[k], .15 + R() * .03, o)); play.pad(t, c[0], .6, o, q * 4); if (n % 16 >= 8) { play.pad(t, c[2], .5, o, q * 4); play.bell(t + q * 2, c[3] + 12, .08, o); } } },
  /* Theo's piece: eight bars, then the door left open */
  question: { bpm: 76, beats: 3, bars: [[38, [57, 62, 66]], [37, [57, 61, 64]], [47, [59, 62, 66]], [43, [59, 62, 67]], [42, [57, 62, 66]], [40, [55, 59, 64]], [45, [57, 62, 64]], [45, [57, 62, 64]], 0, 0],
    mel: [[[0, 78], [2, 76]], [[0, 73], [1.5, 74], [2, 76]], [[0, 74], [2, 71]], [[0, 71], [1, 74], [2, 79]], [[0, 78], [1.5, 76], [2, 74]], [[0, 71], [2, 74]], [[0, 76], [1, 74], [2, 76]], [[0, 81]], [], []], sure: 1,
    bar(o, t, b, i, n, q) { const [r, c] = b; play.piano(t, r, .34, o); c.forEach((m, k) => play.piano(t + q * (k < 1 ? 1 : k < 2 ? 1.02 : 2), m, .2, o)); if (n >= 10) { play.pad(t, c[0], .6, o, q * 3); play.pad(t, c[1], .5, o, q * 3); } } },
};
const NOW = { track: null };
function begin(k) {
  const g = C.createGain(), w = C.createGain(); g.gain.value = 0; w.gain.value = 0; g.connect(busM); w.connect(verb); g.wet = w; const t = C.currentTime; g.gain.linearRampToValueAtTime(1, t + 3); w.gain.linearRampToValueAtTime(1, t + 3); return { k, out: g, n: 0, at: t + .4 };
}
function end(c) { if (!c) return; if (c.el) { const e = c.el, i = setInterval(() => { e.volume = Math.max(0, e.volume - .04); if (e.volume <= 0) { e.pause(); clearInterval(i); } }, 80); return; } const t = C.currentTime; for (const g of [c.out, c.out.wet]) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .9); } setTimeout(() => { c.out.disconnect(); c.out.wet.disconnect(); }, 6000); }
function tick() {
  if (!C || C.state !== 'running') return; ambience();
  if (!cur || cur.el) return; const p = T[cur.k], q = 60 / p.bpm;
  if (cur.at < C.currentTime - 1) cur.at = C.currentTime + .1;           // came back from a pause
  while (cur.at < C.currentTime + .7) {
    const i = cur.n % p.bars.length, b = p.bars[i], t = cur.at; if (b) p.bar(cur.out, t, b, i, cur.n, q);
    const pass = Math.floor(cur.n / p.bars.length), rest = !p.sure && pass % 4 === 3;   // now and then the tune sits a verse out
    if (!rest) for (const [beat, m] of p.mel[i]) if (p.sure || R() < .84) play[p.lead || 'piano'](t + beat * q + R() * .015, m + (!p.sure && pass % 4 === 2 && R() < .3 ? 12 : 0), p.lead ? .4 : .46 + R() * .12, cur.out);
    cur.at += p.beats * q; cur.n++;
  }
}
A.play = function (k) { if (!C) return; if (cur && cur.k === k) return; end(cur); const file = (LW.MUSIC_FILES || {})[k]; if (file) { const el = new Audio(file); el.loop = true; const me = cur = { k, el, v: 1 }; el.volume = LW.S.set.mute ? 0 : LW.S.set.music; const fall = () => { if (cur === me) cur = begin(k); }; el.onerror = fall; el.play().catch(fall); } else cur = begin(k); NOW.track = k; };
A.scene = function () {
  if (!C) return; let k = 'village'; const id = LW.main && LW.main.playing ? LW.world.id : 'title';
  if (id === 'title' || id === 'overlook') k = 'overlook'; else if (id === 'cafe') k = LW.S.track || (LW.part() === 'night' ? 'night' : 'cafe'); else if (id === 'museum') k = 'museum'; else if (id === 'island') k = LW.part() === 'night' ? 'night' : 'isle'; else if (id === 'library' || id === 'bookshop') k = LW.part() === 'night' ? 'night' : id === 'library' ? 'night' : 'cafe'; else k = LW.part() === 'night' || LW.part() === 'evening' && LW.hour() > 19 ? 'night' : 'village';
  A.play(k);
};

/* ---------- ambience ---------- */
function loop(k, type, freq, q) { if (loops[k]) return loops[k]; const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = noise(); s.loop = true; s.playbackRate.value = .8 + R() * .3; b.type = type; b.frequency.value = freq; b.Q.value = q || .5; g.gain.value = 0; s.connect(b); b.connect(g); g.connect(busA); s.start(0, R() * 3); return loops[k] = { g: g.gain, b }; }
let nextFire = 0, nextBird = 0, nextCricket = 0;
function ambience() {
  const t = C.currentTime, W = LW.world, on = LW.main && LW.main.playing, id = on ? W.id : 'title', m = LW.MAPS[id], out = !on || m.outdoor, sea = !on || m.dusk || m.isle, dusk = !on || m.dusk, rain = on && W.weather === 'rain' && !dusk;
  const set = (l, v) => l.g.setTargetAtTime(v, t, .7);
  set(loop('rain', 'bandpass', 2600, .4), rain ? (out ? .085 : .02) : 0); set(loop('rainlow', 'lowpass', 520), rain ? (out ? .1 : .13) : 0); const w = loop('wind', 'bandpass', 380, .8), gust = .6 + .4 * Math.sin(t * .31) * Math.sin(t * .13 + 1); set(w, (on && /wind|snow/.test(W.weather) && !dusk ? (out ? .16 : .035) : out ? .022 : 0) * gust); w.b.frequency.setTargetAtTime(300 + 260 * gust, t, .8);
  set(loop('sea', 'lowpass', 460), sea ? .07 + .06 * Math.sin(t * .55) : 0); set(loop('seahiss', 'highpass', 3000), sea ? .006 + .007 * Math.max(0, Math.sin(t * .55 - .6)) : 0);
  const pl = LW.player, near = id === 'village' && LW.season() !== 3 ? Math.max(0, 1 - Math.hypot(pl.x - 482, pl.y - 384) / 150) : 0; set(loop('fountain', 'bandpass', 1500, .5), near * .05);
  if (id === 'cafe' && t > nextFire) { nextFire = t + .05 + R() * .5; blip(t, 900 + R() * 2600, .012 + R() * .02, .02 + R() * .03); } set(loop('fire', 'lowpass', 240), id === 'cafe' ? .05 : 0);
  if ((id === 'island' || id === 'village' && LW.season() !== 3) && !rain) { if (LW.isNight()) { if (t > nextCricket) { nextCricket = t + .5 + R() * 1.6; const F = 4100 + R() * 500; for (let i = 0; i < 3; i++) tone(t + i * .055, F, F, .03, .006, 'sine', busA); } } else if (t > nextBird) { nextBird = t + 1.5 + R() * 6; const F = 2100 + R() * 1700, n = 1 + R() * 4 | 0; for (let i = 0; i < n; i++) tone(t + i * .13, F * (1 + R() * .15), F * (.8 + R() * .5), .08, .012, 'sine', busA); } }
}
function tone(t, a, b, d, v, type, out) { const o = C.createOscillator(), g = C.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, b), t + d); env(g, t, Math.min(.01, d * .2), v, d); o.connect(g); g.connect(out || busS); o.start(t); o.stop(t + d + .1); }
function blip(t, freq, v, d, out, type) { const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = noise(); b.type = type || 'bandpass'; b.frequency.value = freq; b.Q.value = 1.2; env(g, t, .002, v, d); s.connect(b); b.connect(g); g.connect(out || busA); s.start(t, R() * 3, d + .1); }

/* ---------- small sounds ---------- */
const S = {
  step(t) { const h = LW.world.map; blip(t, h.outdoor ? 700 + R() * 300 : 260 + R() * 90, h.outdoor ? .05 : .09, .05, busS); }, click(t) { tone(t, 620, 480, .04, .05, 'triangle'); }, page(t) { blip(t, 2600, .1, .16, busS); blip(t + .07, 3600, .07, .14, busS); }, pick(t) { [76, 81].forEach((m, i) => tone(t + i * .07, f(m), f(m), .16, .07, 'triangle')); },
  coin(t) { [88, 93].forEach((m, i) => tone(t + i * .06, f(m), f(m), .22, .045)); }, chime(t) { [79, 84, 86, 91].forEach((m, i) => tone(t + i * .07, f(m), f(m), .9, .035)); }, bell(t) { [91, 96].forEach((m, i) => { tone(t + i * .09, f(m), f(m), 1, .05); tone(t + i * .09, f(m) * 2.7, f(m) * 2.7, .4, .012); }); },
  found(t) { [72, 76, 79, 83].forEach((m, i) => tone(t + i * .06, f(m), f(m), .5, .035, 'triangle')); }, fanfare(t) { [65, 69, 72, 76, 81].forEach((m, i) => tone(t + i * .1, f(m), f(m), 1.1, .05, 'triangle')); }, glass(t) { tone(t, 2300, 2280, .4, .035); tone(t, 3650, 3640, .22, .015); }, cup(t) { tone(t, 1500, 1460, .13, .06, 'triangle'); blip(t, 3000, .05, .03, busS); },
  sip(t) { blip(t, 1500, .06, .22, busS); tone(t + .3, 190, 140, .1, .07); }, drop(t) { tone(t, 1200, 320, .09, .08); blip(t + .16, 900, .08, .2, busS); tone(t + .2, 480, 760, .1, .05); }, wood(t) { tone(t, 180, 110, .09, .16, 'triangle'); blip(t, 500, .08, .04, busS); }, needle(t) { for (let i = 0; i < 9; i++) blip(t + i * .05 + R() * .03, 2500, .025, .02, busS); }, flutter(t) { for (let i = 0; i < 6; i++) blip(t + i * .05, 900, .05, .035, busS); },
  meow(t, p) { p = p || 1; const o = C.createOscillator(), g = C.createGain(), b = C.createBiquadFilter(), d = .34 + R() * .16; o.type = 'sawtooth'; o.frequency.setValueAtTime(480 * p, t); o.frequency.linearRampToValueAtTime(730 * p, t + d * .35); o.frequency.linearRampToValueAtTime(420 * p, t + d); b.type = 'bandpass'; b.Q.value = 3; b.frequency.setValueAtTime(800, t); b.frequency.linearRampToValueAtTime(1900, t + d * .4); b.frequency.linearRampToValueAtTime(700, t + d); env(g, t, .05, .11, d); o.connect(b); b.connect(g); g.connect(busS); o.start(t); o.stop(t + d + .2); },
  woof(t) { for (const [d, p] of [[0, 1], [.2, 1.08]]) { tone(t + d, 330 * p, 150 * p, .11, .12, 'sawtooth'); blip(t + d, 700, .06, .07, busS); } }, quack(t) { for (let i = 0; i < 3; i++) { tone(t + i * .15, 420 - i * 30, 260, .1, .06, 'sawtooth'); blip(t + i * .15, 1500, .04, .06, busS); } }, huff(t) { blip(t, 420, .16, .22, busS); tone(t + .12, 190, 130, .2, .06, 'triangle'); }, chirp(t) { [1300, 1700, 1500].forEach((q, i) => tone(t + i * .1, q, q * 1.25, .07, .035)); },
  purr(t) { const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(), l = C.createOscillator(), lg = C.createGain(), a = C.createGain(); s.buffer = noise(); s.loop = true; b.type = 'lowpass'; b.frequency.value = 210; l.frequency.value = 25; lg.gain.value = .5; a.gain.value = .5; l.connect(lg); lg.connect(a.gain); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .3); g.gain.setValueAtTime(.5, t + 1.6); g.gain.linearRampToValueAtTime(0, t + 2.4); s.connect(b); b.connect(a); a.connect(g); g.connect(busS); s.start(t); l.start(t); s.stop(t + 2.5); l.stop(t + 2.5); },
};
A.sfx = (k, p) => { if (C && C.state === 'running' && S[k]) S[k](C.currentTime + .005, p); };
A.note = (m, i, v) => { if (C) { const g = { connect: 0 }; void g; const o = C.createGain(); o.connect(busS); o.wet = verb; play[i || 'piano'](C.currentTime + .005, m, v || .6, o); setTimeout(() => o.disconnect(), 5000); } };
const VOICE = { wren: 74, ambrose: 55, juniper: 71, theo: 60, pim: 77, caspian: 52, nell: 83, isolde: 67 }; A.voice = who => { if (!C || C.state !== 'running') return; const m = VOICE[who] || 58 + who.charCodeAt(0) * 7 % 18; tone(C.currentTime, f(m + (R() * 5 | 0) - 2), f(m - 1), .045, .018, 'triangle'); };
let pr = null; A.pour = function (on, milk) { if (!C) return; const t = C.currentTime; if (on) { if (pr) return; const s = C.createBufferSource(), b = C.createBiquadFilter(), g = C.createGain(); s.buffer = noise(); s.loop = true; b.type = 'bandpass'; b.Q.value = 2; b.frequency.setValueAtTime(milk ? 900 : 500, t); b.frequency.linearRampToValueAtTime(milk ? 2200 : 1200, t + 2.4); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + .08); s.connect(b); b.connect(g); g.connect(busS); s.start(); pr = { s, g }; } else if (pr) { pr.g.gain.setTargetAtTime(0, t, .05); pr.s.stop(t + .4); pr = null; } };
A.debug = () => ({ state: C && C.state, track: cur && cur.k, started, tracks: Object.keys(T) });
})(window.LW = window.LW || {});
