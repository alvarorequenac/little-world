/* Keyboard and touch become the same few intentions: a direction, "act", and "book". */
(function (LW) {
'use strict';
const down = {}, I = LW.input = { x: 0, y: 0, run: false, touch: false };
const DIR = { KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };
let stick = null;
I.clear = () => { for (const k in down) down[k] = false; stick = null; knob(null); };
I.read = function () {
  let x = 0, y = 0;
  for (const k in DIR) if (down[k]) { x += DIR[k][0]; y += DIR[k][1]; }
  I.run = !!(down.ShiftLeft || down.ShiftRight);
  if (stick) { x = stick.dx; y = stick.dy; I.run = Math.hypot(x, y) > .92; }
  const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; }
  I.x = x; I.y = y;
};
const typing = e => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName);
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (LW.ui && LW.ui.key(e)) return;          // an open window gets first say
  if (typing(e)) return;
  if (DIR[e.code] || e.code === 'Space') e.preventDefault();
  if (e.repeat) { if (DIR[e.code] && !LW.ui.busy()) down[e.code] = true; return; }
  down[e.code] = true;
  if (e.code === 'KeyE' || e.code === 'Space' || e.code === 'Enter') LW.act && LW.act();
});
addEventListener('keyup', e => { down[e.code] = false; });
addEventListener('blur', I.clear);

let base, nub;
function knob(p) {
  if (!base) return;
  base.classList.toggle('on', !!p);
  if (p) { base.style.left = p.ox + 'px'; base.style.top = p.oy + 'px'; nub.style.transform = `translate(${p.dx * 34}px,${p.dy * 34}px)`; }
}
I.init = function () {
  base = document.getElementById('stick'); nub = base.firstElementChild;
  const area = document.getElementById('game');
  const seeTouch = () => { if (!I.touch) { I.touch = true; document.body.classList.add('touch'); } };
  if (matchMedia('(pointer: coarse)').matches) seeTouch();
  area.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') seeTouch();
    if (LW.ui.busy()) { LW.ui.tap(); return; }
    if (e.pointerType === 'mouse') { if (LW.tapWorld) LW.tapWorld(e.clientX, e.clientY); return; }
    if (stick) return;
    stick = { id: e.pointerId, ox: e.clientX, oy: e.clientY, dx: 0, dy: 0, t: performance.now(), moved: false };
    try { area.setPointerCapture(e.pointerId); } catch (_) { /* pointer already gone */ }
  });
  area.addEventListener('pointermove', e => {
    if (!stick || stick.id !== e.pointerId) return;
    let dx = (e.clientX - stick.ox) / 46, dy = (e.clientY - stick.oy) / 46; const m = Math.hypot(dx, dy);
    if (m > .22) stick.moved = true;
    if (m > 1) { dx /= m; dy /= m; }
    stick.dx = m < .18 ? 0 : dx; stick.dy = m < .18 ? 0 : dy; if (stick.moved) knob(stick);
  });
  const end = e => {
    if (!stick || stick.id !== e.pointerId) return;
    const s = stick; stick = null; knob(null);
    if (!s.moved && performance.now() - s.t < 350 && LW.tapWorld) LW.tapWorld(s.ox, s.oy);
  };
  area.addEventListener('pointerup', end); area.addEventListener('pointercancel', end);
  document.getElementById('btn-act').addEventListener('pointerdown', e => { e.preventDefault(); if (LW.ui.busy()) LW.ui.tap(); else LW.act(); });
  /* a long press must never open the browser's own menu, and a quick double tap must never zoom */
  const field = e => e.target.closest && e.target.closest('input[type=text]');
  document.addEventListener('contextmenu', e => { if (!field(e)) e.preventDefault(); });
  for (const k of ['dblclick', 'selectstart', 'dragstart']) document.addEventListener(k, e => { if (!field(e)) e.preventDefault(); });
  document.addEventListener('touchstart', e => { if (e.cancelable && e.target.closest && e.target.closest('#game,#btn-act,.hold,.pkey')) e.preventDefault(); }, { passive: false });
  for (const k of ['gesturestart', 'gesturechange']) document.addEventListener(k, e => e.preventDefault(), { passive: false });   // Safari's pinch
};
})(window.LW = window.LW || {});
