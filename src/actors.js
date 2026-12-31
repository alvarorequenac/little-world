/* Everyone else on two legs: walking, idling, sitting, and keeping a daily routine. */
(function (LW) {
'use strict';
const E = LW.E, STEP = [1, 0, 2, 0];
class Person {
  constructor(id, x, y) { this.id = id; this.x = x; this.y = y; this.face = 'down'; this.t = Math.random() * 9; this.wait = Math.random() * 3; this.route = null; this.sp = 32; this.kind = 'person'; this.kid = id === 'nell'; }
  go(x, y, then) { const r = LW.world.path(this.x, this.y, x, y); this.route = r && r.length ? r : null; this.then = then; if (!r) { if (then) { this.then = null; then(); } } else if (!r.length && then) { this.then = null; then(); } return !!r; }
  update(dt) {
    this.t += dt;
    const p = LW.player;
    if (this.talking) { this.moving = false; if (!this.seat) this.look(p); return; }
    if (this.seat) { this.moving = false; return; }
    if (this.route) {
      const n = this.route[0]; let dx = n[0] - this.x, dy = n[1] - this.y; const d = Math.hypot(dx, dy);
      if (Math.hypot(p.x - this.x, p.y - this.y) < 13 && (dx * (p.x - this.x) + dy * (p.y - this.y)) > 0 && (this.block = (this.block || 0) + dt) < 1.2) { this.moving = false; return; }
      if (d < 2) { this.route.shift(); this.block = 0; if (!this.route.length) { this.route = null; this.moving = false; const f = this.then; this.then = null; if (f) f(); } return; }
      this.x += dx / d * this.sp * dt; this.y += dy / d * this.sp * dt; this.moving = true;
      if (d > 3 || !this.lastF) this.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); return;
    }
    this.moving = false;
    if (this.home && (this.wait -= dt) < 0) {         // potter about near where they are supposed to be
      this.wait = 2.5 + Math.random() * 6;
      if (Math.random() < .45) this.face = LW.pick(['down', 'left', 'right', 'down', 'up']);
      else { const [hx, hy, r] = this.home; if (r) { const x = hx + (Math.random() - .5) * 2 * r, y = hy + (Math.random() - .5) * r; if (LW.world.free(x, y)) this.go(x, y); } }
    }
  }
  look(p) { const dx = p.x - this.x, dy = p.y - this.y; this.face = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
  frame() { if (this.seat) return 5; if (this.moving) return STEP[Math.floor(this.t * 6) % 4]; if (this.hold) return 6; const t = this.t % 5; return t > 4.85 ? 3 : Math.floor(this.t * 1.3) % 2 ? 4 : 0; }
  draw(g) {
    const s = LW.PEOPLE[this.id], x = this.x - LW.cam.ix, y = this.y - LW.cam.iy; if (!s || x < -20 || y < -10 || x > E.vw + 20 || y > E.vh + 40) return;
    if (this.fade !== undefined) g.globalAlpha = this.fade;
    if (!this.seat) { g.fillStyle = 'rgba(20,14,36,.28)'; g.fillRect(Math.round(x) - 6, Math.round(y) - 2, 12, 2); g.fillRect(Math.round(x) - 4, Math.round(y), 8, 1); }
    const f = this.frame(), P = LW.PERSON;
    if (this.kid) { g.save(); g.translate(Math.round(x), Math.round(y + 1)); /* a child: same drawing, legs tucked shorter */ g.translate(0, 0); const r = { down: 0, up: 1 }[this.face], row = r === undefined ? 2 : r; if (this.face === 'left') g.scale(-1, 1); g.drawImage(E.img.people, s[0] + f * P.w, s[1] + row * P.h, P.w, 18, -9, -23, P.w, 18); g.drawImage(E.img.people, s[0] + f * P.w, s[1] + row * P.h + 22, P.w, 5, -9, -5, P.w, 5); g.restore(); }
    else E.person(g, 'people', s[0], s[1], x, y + 1, this.face, f);
    if (this.plate && this.seat) E.draw(g, 'p_' + this.plate, x - 8 + (this.face === 'left' ? -16 : 16), y - 29);
    if (this.cup && this.seat) { const d = this.face === 'left' ? -9 : 9; E.draw(g, 'cup_' + this.cup, x - 8 + d, y - 19); }
    const b = this.bubble && this.bubble(); if (b && !LW.ui.busy()) E.draw(g, b, x - 9, y - 47 + Math.round(Math.sin(E.t * 3 + this.x)));
    g.globalAlpha = 1;
  }
}
LW.Person = Person;

/* ---------- residents and their timetables ---------- */
const R = LW.residents = { all: {} };
const HOMES = { wren: [122, 254], ambrose: [488, 216], juniper: [705, 256], theo: [815, 262], pim: [271, 254], caspian: [815, 262], nell: [92, 446], isolde: [204, 172] };
R.plan = function (id, h) { const list = LW.PEOPLE_PLAN[id]; let cur = list[list.length - 1]; for (const e of list) if (h >= e[0]) cur = e; const alt = LW.planOverride && LW.planOverride(id, h); return alt || cur; };
R.init = function () {
  R.all = {}; for (const id in LW.PEOPLE_PLAN) { const n = new Person(id, 0, 0); n.npc = true; n.bubble = () => LW.story.hint(id); R.all[id] = n; R.settle(n, true); }
};
R.settle = function (n) { const e = R.plan(n.id, LW.hour()); n.plan = e; n.map = e[1]; n.leaving = false; n.route = null; n.then = null; if (e[2] !== undefined) { n.x = e[2]; n.y = e[3]; n.home = [e[2], e[3], e[4]]; n.face = e[5] || 'down'; n.hold = !!e[6]; } };
const doorOf = (from, to) => LW.MAPS[from] && LW.MAPS[from].doors.find(d => d.to === to);
R.update = function (dt) {
  const here = LW.world.id, h = LW.hour();
  for (const id in R.all) {
    const n = R.all[id];
    if (n.talking) { n.update(dt); continue; }
    const e = R.plan(id, h);
    if (e !== n.plan && !n.leaving) {
      if (n.map === here && e[1] !== here) {                   // walk out through the right door
        n.leaving = true; const d = doorOf(here, e[1] === 'home' ? 'x' : e[1]) || (here !== 'village' ? doorOf(here, 'village') : null), t = d ? [d.x + d.w / 2, here === 'village' ? d.y + 12 : d.y - 6] : HOMES[id];
        n.home = null; if (!n.go(t[0], t[1], () => R.settle(n))) R.settle(n);
      } else if (e[1] === here && n.map !== here) {             // arrive through it
        const d = n.map !== 'home' && doorOf(here, n.map), at = d ? [d.x + d.w / 2, d.y + 14] : here === 'village' ? HOMES[id] : [LW.MAPS[here].doors[0].x + 14, LW.MAPS[here].doors[0].y - 8];
        n.plan = e; n.map = here; n.x = at[0]; n.y = at[1]; n.home = null; n.hold = false; const [, , x, y, r, f, ho] = e; n.go(x, y, () => { n.home = [x, y, r]; n.face = f || 'down'; n.hold = !!ho; });
      } else if (n.map === here) { n.plan = e; n.home = null; n.hold = false; const [, , x, y, r, f, ho] = e; n.go(x, y, () => { n.home = [x, y, r]; n.face = f || 'down'; n.hold = !!ho; }); }
      else R.settle(n);
    }
    if (n.map === here) n.update(dt);
  }
};
R.here = () => Object.values(R.all).filter(n => n.map === LW.world.id);
R.reset = () => { for (const id in R.all) if (!R.all[id].talking) R.settle(R.all[id]); };
})(window.LW = window.LW || {});
