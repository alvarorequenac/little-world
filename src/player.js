/* The person you are. */
(function (LW) {
'use strict';
const E = LW.E, STEP = [1, 0, 2, 0];
const P = LW.player = { x: 200, y: 212, face: 'down', t: 0, moving: false, sit: null, carry: null, plate: null, still: 0, isPlayer: true };
P.place = (x, y, face) => { P.x = x; P.y = y; P.sit = null; P.goal = null; if (face) P.face = face; };
P.stand = function () { if (P.sit) { const [x, y] = P.sit.back; P.x = x; P.y = y; P.sit = null; LW.cam.shift = 0; } };
P.update = function (dt, frozen) {
  const I = LW.input; I.read(); let x = I.x, y = I.y;
  if (frozen) { x = y = 0; P.goal = null; }
  if (P.sit) { P.t += dt; if (x || y) P.stand(); else return; }
  if (x || y) P.goal = null;
  else if (P.goal) {                       // a tap on the ground walks you there
    const n = P.goal[0], dx = n && n[0] - P.x, dy = n && n[1] - P.y, d = n && Math.hypot(dx, dy);
    if (!n) P.goal = null; else if (d < 1.6) { P.x = n[0]; P.y = n[1]; P.goal.shift(); } else { x = dx / d; y = dy / d; }
    if (P.goal && !P.goal.length) { const f = P.goal.then; P.goal = null; if (f) f(); }
  }
  P.moving = !!(x || y);
  if (!P.moving) { P.still += dt; P.t = 0; return; }
  P.still = 0; const sp = I.run ? 118 : 78, W = LW.world; let mx = x * sp * dt, my = y * sp * dt;
  /* a planned walk already keeps to open ground; steering by hand has to be checked */
  const planned = !!P.goal, free = (a, b) => planned || !W.hit(a - 5, b - 4, 10, 5);
  if (planned) { const n = P.goal[0], d = Math.hypot(n[0] - P.x, n[1] - P.y); mx = x * Math.min(d, sp * dt); my = y * Math.min(d, sp * dt); }
  else if (!free(P.x, P.y)) LW.main.unstick();
  const nudge = (a, b) => { if (free(P.x + a, P.y + b)) { P.x += a; P.y += b; } };   // slip round a corner
  if (mx && free(P.x + mx, P.y)) P.x += mx; else if (mx) { if (free(P.x + mx, P.y - 3) && !my) nudge(0, -40 * dt); else if (free(P.x + mx, P.y + 3) && !my) nudge(0, 40 * dt); }
  if (my && free(P.x, P.y + my)) P.y += my; else if (my) { if (free(P.x - 3, P.y + my) && !mx) nudge(-40 * dt, 0); else if (free(P.x + 3, P.y + my) && !mx) nudge(40 * dt, 0); }
  P.face = Math.abs(x) > Math.abs(y) * 1.05 ? (x > 0 ? 'right' : 'left') : (y > 0 ? 'down' : 'up');
  const a = Math.floor(P.t * 7); P.t += dt * (I.run ? 1.45 : 1); if (Math.floor(P.t * 7) !== a && Math.floor(P.t * 7) % 2) LW.audio && LW.audio.sfx('step');
};
P.frame = function () { if (P.sit) return 5; if (P.moving) return STEP[Math.floor(P.t * 7) % 4]; if (P.carry || P.plate) return 6; const t = E.t % 4; return t > 3.85 ? 3 : Math.floor(E.t * 1.4) % 2 ? 4 : 0; };
P.draw = function (g) {
  const x = P.x - LW.cam.ix, y = P.y - LW.cam.iy;
  if (!P.sit) { g.fillStyle = 'rgba(20,14,36,.28)'; g.fillRect(Math.round(x) - 6, Math.round(y) - 2, 12, 2); g.fillRect(Math.round(x) - 4, Math.round(y), 8, 1); }
  E.player(g, LW.S.look, x, y + 1, P.face, P.frame());
  if (P.plate && P.face !== 'up') E.draw(g, 'p_' + P.plate, x - 8 + (P.carry ? P.face === 'left' ? 7 : -7 : P.face === 'left' ? -9 : P.face === 'right' ? 9 : 0), y - 18);
  if (P.carry) { const d = P.face === 'left' ? -9 : P.face === 'right' ? 9 : 0, up = P.face === 'up'; if (!up) { E.draw(g, 'cup_' + LW.S.cup, x - 8 + d, y - 18); } }
};
})(window.LW = window.LW || {});
