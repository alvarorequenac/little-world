/* Ducks on the pond, birds on the ground, butterflies over the flowers. */
(function (LW) {
'use strict';
const E = LW.E, A = LW.animals = { list: [] };
class Duck { constructor(i) { this.i = i; this.a = i * 2.1; this.y = 0; this.x = 0; } 
  update(dt) { this.a += dt * (.075 + this.i * .006); const r = 104 + Math.sin(this.a * 3) * 7 + this.i * 6, px = this.x; this.x = 787 + Math.cos(this.a) * r; this.y = 447 + Math.sin(this.a) * (63 + this.i * 2); this.left = this.x < px; if (this.x < 762 && this.y > 410 && this.y < 466) this.under = true; else this.under = false; }
  draw(g) { if (LW.season() === 3 || this.under) return; const x = this.x - 9 - LW.cam.ix, y = this.y - 14 - LW.cam.iy; g.fillStyle = 'rgba(211,235,230,.5)'; g.fillRect(Math.round(x) + (this.left ? 12 : -2), Math.round(y) + 13, 9, 1); E.draw(g, this.i % 2 ? 'duck_b' : 'duck_a', x, y, Math.floor(E.t * 1.2 + this.i) % 3 === 0 ? 1 : 0, this.left); } }
class Bird { constructor(x, y) { this.x = x; this.y = y; this.k = Math.random() < .6 ? 'bird_a' : 'bird_b'; this.t = Math.random() * 5; this.left = Math.random() < .5; this.z = 0; }
  update(dt) { this.t += dt; const p = LW.player; if (this.fly) { this.x += (this.left ? -1 : 1) * 95 * dt; this.z += 70 * dt; if (this.z > 260) this.dead = 1; } else { if (Math.hypot(p.x - this.x, p.y - this.y) < 38) { this.fly = 1; this.left = p.x > this.x; LW.audio.sfx('flutter'); } else if (Math.random() < dt * .5) { this.left = Math.random() < .5; this.x += this.left ? -5 : 5; } } }
  draw(g) { const x = this.x - 6 - LW.cam.ix, y = this.y - 11 - LW.cam.iy; g.fillStyle = 'rgba(20,14,36,.2)'; g.fillRect(Math.round(x) + 2, Math.round(y) + 10, 7, 1); E.draw(g, this.k, x, y - this.z, this.fly ? 2 + Math.floor(this.t * 14) % 2 : this.t % 2 < .5 ? 1 : 0, this.left); } }
class Butterfly { constructor(x, y) { this.hx = x; this.hy = y; this.x = x; this.t = Math.random() * 9; this.k = 'butterfly_' + LW.pick(['a', 'b', 'c', 'd']); this.y = y; }
  update(dt) { this.t += dt; const nx = this.hx + Math.sin(this.t * .7) * 26 + Math.sin(this.t * 1.9) * 9; this.x = nx; this.z = 14 + Math.sin(this.t * 2.3) * 7; this.y = this.hy + Math.cos(this.t * .5) * 14; }
  draw(g) { E.draw(g, this.k, this.x - 4 - LW.cam.ix, this.y - this.z - LW.cam.iy, Math.floor(this.t * 9) % 2); } }
A.enter = function (map) {
  A.list = []; const s = LW.season(), h = LW.hour(), light = h > 6 && h < 19.5, w = LW.world.weather;
  if (map === 'village') {
    for (let i = 0; i < 4; i++) A.list.push(new Duck(i));
    if (light && w !== 'rain') { for (let i = 0; i < 9; i++) { const [x, y] = LW.pick([[480, 300], [430, 440], [130, 262], [700, 262], [560, 520], [300, 560], [250, 290], [760, 600]]), q = LW.world.near(x + (Math.random() - .5) * 60, y + (Math.random() - .5) * 26); if (q) A.list.push(new Bird(q[0], q[1])); } }
    if (light && s !== 3 && w !== 'rain') for (const [x, y] of [[130, 600], [180, 590], [262, 600], [390, 240], [720, 300], [560, 560]]) A.list.push(new Butterfly(x, y));
  }
  if (map === 'overlook') for (const [x, y] of [[254, 150], [394, 150], [374, 210]]) A.list.push(new Butterfly(x, y));
  if (map === 'flowers') A.list.push(new Butterfly(60, 110), new Butterfly(180, 160));
};
A.update = function (dt) { for (const a of A.list) a.update(dt); if (A.list.some(a => a.dead)) A.list = A.list.filter(a => !a.dead); };
})(window.LW = window.LW || {});
