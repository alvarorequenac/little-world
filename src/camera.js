/* Follows the player gently and never looks past the edge of a painted place. */
(function (LW) {
'use strict';
const cam = LW.cam = { x: 0, y: 0, snap: true, shift: 0 };
cam.update = function (dt, tx, ty, w, h) {
  const { vw, vh } = LW.E; const W = vw - 2, H = vh - 2;
  let x = tx - W / 2, y = ty - 14 - H / 2 + cam.shift;
  x = w <= W ? (w - W) / 2 : LW.clamp(x, 0, w - W); y = h <= H ? (h - H) / 2 : LW.clamp(y, 0, h - H);
  const k = cam.snap ? 1 : 1 - Math.exp(-dt * 7); cam.snap = false;
  cam.x += (x - cam.x) * k; cam.y += (y - cam.y) * k;
  /* whole pixels go to the canvas, the remainder to the element, so motion stays smooth */
  cam.ix = Math.floor(cam.x); cam.iy = Math.floor(cam.y); const s = LW.E.scale;
  LW.E.el.style.transform = `translate(${-(cam.x - cam.ix) * s}px,${-(cam.y - cam.iy) * s}px)`;
};
})(window.LW = window.LW || {});
