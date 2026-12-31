"""python tools/art/build.py  ->  regenerates every image, the sprite index and the map data."""
import json, os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from px import *
import people, animals, furniture, outdoors, items, scenes, friends, island, bakery
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
P = lambda *a: os.path.join(ROOT, *a)
def save(s, *a): s.img().quantize(256, method=2, dither=0).save(P(*a), optimize=True) if False else s.img().save(P(*a), optimize=True)

world = Atlas(); lights = {}
furniture.add_furniture(world); outdoors.add_outdoors(world, lights); island.add_world(world); world.add("bakery", bakery.cabinet()); sheet, wd = world.pack(1024); save(sheet, "art/sprites/world.png")
small = Atlas(); animals.add_cats(small); animals.add_critters(small); items.add_items(small); friends.add_friends(small); island.add_items(small); bakery.add_pastries(small); sh2, sd = small.pack(512); save(sh2, "art/sprites/small.png")

# people: villagers stacked, then the player's dressing-mirror layers
names = list(people.NPCS); COLS = 4; cw, ch = people.W*7, people.H*3
npc = Spr(cw*COLS, ch*math.ceil(len(names)/COLS)); pd = {}
for i, n in enumerate(names): x, y = i % COLS*cw, i//COLS*ch; npc.paste(people.sheet(people.NPCS[n]), x, y); pd[n] = [x, y]
save(npc, "art/sprites/people.png")
skins, tops = list(people.SKIN), ["burgundy", "forest", "midnight", "lavender", "rose", "cream", "amber"]
styles, hairs = ["long", "bob", "bun", "curly", "short"], list(people.HAIR); outfits = [(t, c) for c in ("skirt", "trousers") for t in tops]
BOT = {"burgundy": "midnight", "forest": "cream", "midnight": "burgundy", "lavender": "midnight", "rose": "burgundy", "cream": "forest", "amber": "wood"}
layers = [("body", dict(skin=k)) for k in skins]+[("outfit", dict(top=t, bottom=BOT[t], cut=c, coat=c != "skirt", collar="cream3")) for t, c in outfits]+[("hair", dict(style=s, hair=h)) for s in styles for h in hairs]
pl = Spr(cw*8, ch*math.ceil(len(layers)/8)); ld = {}
for i, (l, sp) in enumerate(layers):
    x, y = i % 8*cw, i//8*ch; o = people.sheet(sp, l)
    if l == "body" : pass
    pl.paste(o, x, y); ld[l+":"+(sp.get("skin") or (sp.get("top") and sp["top"]+"/"+sp["cut"]) or sp["style"]+"/"+sp["hair"])] = [x, y]
save(pl, "art/sprites/player.png")

water = None
for se in range(4):
    v, water = scenes.village(se); save(v, f"art/backgrounds/village_{se}.png")
for t, w, h, d in (("cafe", 400, 248, 200), ("cafe_green", 400, 248, 200), ("cafe_night", 400, 248, 200), ("bookshop", 288, 208, 144), ("flowers", 256, 192, 128), ("library", 384, 256, 192), ("museum", 352, 232, 176)): save(scenes.room(w, h, t, 64, d), f"art/backgrounds/{t}.png")
ov, edge = scenes.overlook(); save(ov, "art/backgrounds/overlook.png"); sky, fg = scenes.title(); save(sky, "art/backgrounds/title_sky.png"); save(fg, "art/backgrounds/title_front.png")
maps = scenes.layouts(wd, lights, water)
maps["overlook"]["grid"] = ["".join("1" if j*8 < max(edge[max(0, min(639, i*8+k))] for k in range(8))+22 or i < 21 or i > 58 else "0" for i in range(80)) for j in range(34)]
isles = []
for v in range(3): g, m = island.ground(v); save(g, f"art/backgrounds/island_{v}.png"); isles.append(m)
wp = []; r = random.Random(3); ys, xs = np.where(water)
while len(wp) < 150:
    k = r.randrange(len(ys)); x, y = int(xs[k]), int(ys[k])
    if x+9 < 960 and water[y, x+8] and water[y-8, x] and not (628 < x+4 < 760 and 420 < y < 460) and not (712 < x+4 < 784 and 505 < y < 566): wp.append([x, y])
maps["village"]["water"] = wp

# interface pieces
def panel():
    s = Spr(48, 48); s.rect(0, 0, 48, 48, "wood1"); s.rect(1, 1, 46, 46, "amber0"); s.rect(2, 2, 44, 44, "wood2"); s.rect(4, 4, 40, 40, "cream3"); s.frame(4, 4, 40, 40, "cream1"); s.frame(6, 6, 36, 36, "cream2")
    for x, y in ((0, 0), (47, 0), (0, 47), (47, 47)): s.set(x, y, (0, 0, 0, 0))
    for cx, cy, dx, dy in ((2, 2, 1, 1), (45, 2, -1, 1), (2, 45, 1, -1), (45, 45, -1, -1)):
        for a in range(8):
            for b in range(8-a): s.set(cx+dx*a, cy+dy*b, "amber1" if a+b < 7 else "amber0")
        s.set(cx+dx*2, cy+dy*2, "amber4"); s.set(cx+dx*3, cy+dy*2, "amber3"); s.set(cx+dx*2, cy+dy*3, "amber3")
    return s
def texture(base, a, b, seed, n=1.0):
    s = Spr(96, 96, base); r = random.Random(seed); q = noise2(96, 96, 12, seed)
    for i in range(int(900*n)): x, y = r.randrange(96), r.randrange(96); s.set(x, y, mix(base, a if q[y, x] > .5 else b, r.uniform(.1, .3)))
    return s
def button(c):
    s = Spr(24, 24); s.rect(0, 0, 24, 24, "wood1"); s.rect(1, 1, 22, 22, c); s.h_(1, 1, 22, mix(c, "cream4", .4)); s.rect(1, 20, 22, 3, dark(c, .35)); s.frame(3, 3, 18, 16, mix(c, "amber2", .45))
    for x, y in ((0, 0), (23, 0), (0, 23), (23, 23)): s.set(x, y, (0, 0, 0, 0))
    return s
save(panel(), "art/ui/panel.png"); save(texture("cream3", "cream1", "cream4", 1), "art/ui/paper.png"); save(texture("burg1", "burg3", "ink0", 2, 1.6), "art/ui/leather.png")
save(button("burg2"), "art/ui/button.png"); save(button("green2"), "art/ui/button_on.png")
icon = Spr(64, 64, "night2"); d = scenes.dusk(64, 64, 44, 3, 46); icon.paste(d, 0, 0); icon.rect(0, 50, 64, 14, "green1"); icon.h_(0, 50, 64, "green4"); big = items.cup("burg2", "amber2", "moon"); b2 = Spr(48, 48); b2.a = np.repeat(np.repeat(big.a, 3, 0), 3, 1); icon.paste(b2, 8, 10)
for q in (192, 512): icon.img().resize((q, q), 0).convert("RGB").save(P(f"art/ui/icon-{q}.png"), optimize=True)

J = lambda o: json.dumps(o, separators=(",", ":"))
with open(P("src/data-art.js"), "w", encoding="utf8", newline="\n") as f:
    f.write("/* Generated by tools/art/build.py. Edit the python files, not this one. */\n(function(LW){\n")
    f.write(f"LW.ATLAS={{world:{J(wd)},small:{J(sd)}}};\nLW.PEOPLE={J(pd)};\nLW.PLAYER_LAYERS={J(ld)};\nLW.PERSON={{w:{people.W},h:{people.H}}};\nLW.LOOKS={J(dict(skin=skins, style=styles, hair=hairs, outfit=[a+'/'+b for a, b in outfits]))};\nLW.MAPS={J(maps)};\nLW.ISLES={J(isles)};\n}})(window.LW=window.LW||{{}});\n")
print("sheets", sheet.w, sheet.h, sh2.w, sh2.h, npc.w, npc.h, pl.w, pl.h)
