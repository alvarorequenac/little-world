"""Painted backgrounds and the map layouts that sit on top of them. Coordinates are pixels; 16 px = one tile."""
from px import *
from PIL import ImageDraw, ImageFilter
import outdoors
SNOWC = ("#9c9cc6", "#c6c6de", "#e6e6f0", "#f6f3f4")

# ------------------------------------------------------------------ interiors
THEMES = {
 "cafe":    dict(paper=("#52202f", "#5f2836", "#6d323e"), wood=("wood1", "wood2", "wood3", "wood4"), floor=("#5e3a30", "#6f4738", "#7d5342", "#8d6250")),
 "cafe_green": dict(paper=("#22392f", "#2a463a", "#335445"), wood=("wood1", "wood2", "wood3", "wood4"), floor=("#5e3a30", "#6f4738", "#7d5342", "#8d6250")),
 "cafe_night": dict(paper=("#262348", "#2f2c58", "#3c386c"), wood=("wood1", "wood2", "wood3", "wood4"), floor=("#5e3a30", "#6f4738", "#7d5342", "#8d6250")),
 "bookshop": dict(paper=("#2a3d35", "#33493f", "#3f594b"), wood=("wood0", "wood1", "wood2", "wood3"), floor=("#4a2c2a", "#5a3731", "#68423a", "#775043")),
 "flowers": dict(paper=("#8f7f92", "#9d8c9e", "#b3a0ae"), wood=("wood2", "wood3", "wood4", "wood5"), floor=("#7d6656", "#8d7562", "#9a8270", "#ab937f")),
 "library": dict(paper=("#2b2a4a", "#343257", "#413e6a"), wood=("wood0", "wood1", "wood2", "wood3"), floor=("#3f2a2e", "#4d3335", "#5a3d3c", "#694a45")),
 "museum":  dict(paper=("#19172f", "#211e3c", "#2b274d"), wood=("night0", "night1", "night2", "lav0"), floor=("#2a2542", "#322c4e", "#3a3359", "#473f6b")),
}
def room(w, h, theme, wallh=64, door=None):
    t = THEMES[theme]; s = Spr(w, h, "ink0"); r = random.Random(3); p0, p1, p2 = t["paper"]; w0, w1, w2, w3 = t["wood"]; f = t["floor"]
    s.rect(8, 0, w-16, wallh, p1)
    for y in range(0, wallh):          # damask wallpaper
        for x in range(8, w-8):
            cx, cy = (x+(8 if (y//12) % 2 else 0)) % 16, y % 12; d = abs(cx-8)*.8+abs(cy-6)
            if (x//8) % 4 == 0 and x % 8 == 0: s.set(x, y, p0)
            if d < 2 or 4 <= d < 5: s.set(x, y, p2)
            elif d < 4: s.set(x, y, p0) if (cx+cy) % 2 else None
    if theme == "museum":
        for i in range(90): s.set(r.randint(9, w-10), r.randint(2, wallh-26), r.choice(["lav3", "amber3", "lav2", "night4"]))
    s.rect(8, 0, w-16, 4, w1); s.h_(8, 0, w-16, w3); s.h_(8, 4, w-16, w0)
    y0 = wallh-22; s.rect(8, y0, w-16, 22, w1); s.h_(8, y0, w-16, w3); s.h_(8, y0+1, w-16, w2); s.h_(8, y0+2, w-16, w0)
    for x in range(12, w-16, 18): s.rect(x, y0+5, 14, 12, w0); s.rect(x+1, y0+6, 13, 11, w1); s.h_(x+1, y0+16, 13, w2); s.v_(x+14, y0+6, 11, w2)
    s.rect(8, wallh-3, w-16, 3, w2); s.h_(8, wallh-1, w-16, w0)
    y = wallh; row = 0
    while y < h-8:                     # floorboards
        x = 8-r.randint(0, 40)
        while x < w-8:
            L = r.randint(38, 70); c = r.choice([f[1], f[1], f[2], mix(f[1], f[0], .5)]); a, b = max(8, x), min(w-8, x+L)
            if b > a:
                s.rect(a, y, b-a, 8, c); s.h_(a, y, b-a, mix(c, f[3], .45)); s.h_(a, y+7, b-a, f[0]); s.v_(b-1, y, 8, f[0])
                for i in range(3): 
                    q = r.randint(a, max(a, b-8)); s.h_(q, y+r.randint(2, 5), min(r.randint(3, 12), b-q), mix(c, f[0], .4))
                s.set(a+1, y+2, f[0]); s.set(b-3, y+5, f[0])
            x += L
        y += 8; row += 1
    for k in range(7):                 # contact shadow under the wall and sides
        for x in range(8, w-8): s.set(x, wallh+k, dark(s.get(x, wallh+k), .34-k*.045))
    for k in range(5):
        for yy in range(wallh, h-8): s.set(8+k, yy, dark(s.get(8+k, yy), .3-k*.05)); s.set(w-9-k, yy, dark(s.get(w-9-k, yy), .3-k*.05))
    for x in (0, w-8): s.rect(x, 0, 8, h, w0); s.rect(x+1, 0, 6, h, w1); s.v_(x+1, 0, h, w2)
    s.rect(0, h-8, w, 8, w0); s.rect(0, h-7, w, 5, w1); s.h_(0, h-7, w, w2)
    if door:
        s.rect(door-16, h-8, 32, 8, f[0]); s.rect(door-14, h-20, 28, 14, "burg1"); s.frame(door-13, h-19, 26, 12, "burg3"); s.rect(door-10, h-16, 20, 6, "burg2"); s.rect(door-19, h-10, 3, 10, w3); s.rect(door+16, h-10, 3, 10, w3)
    return s

# ------------------------------------------------------------------ village ground
W, H = 960, 704
def mask(draw, blur=3.2, rough=.42, seed=1, cell=7):
    im = Image.new("L", (W, H), 0); draw(ImageDraw.Draw(im)); a = np.asarray(im.filter(ImageFilter.GaussianBlur(blur))).astype(float)/255
    return a+(noise2(W, H, cell, seed)-.5)*rough > .5
def d_path(d):
    d.rounded_rectangle((44, 238, 912, 280), 12, 255); d.rounded_rectangle((44, 430, 640, 468), 12, 255); d.rectangle((456, 196, 510, 480), fill=255); d.ellipse((362, 286, 604, 452), 255)
    d.rectangle((400, 198, 578, 214), fill=255); d.rectangle((186, 146, 222, 250), fill=255)
def d_dirt(d):
    d.line([(482, 462), (478, 520), (500, 570), (470, 620), (476, 676)], 255, 18); d.line([(494, 560), (400, 580), (300, 568), (230, 590)], 255, 13); d.line([(614, 250), (612, 190), (616, 140), (612, 70)], 255, 11)
    d.line([(500, 575), (600, 590), (700, 575), (790, 590)], 255, 13); d.ellipse((772, 424, 836, 456), 255); d.line([(60, 270), (52, 350), (60, 440)], 255, 16)
def d_water(d): d.ellipse((638, 344, 936, 552), 255); d.ellipse((830, 380, 1000, 520), 255)
def d_isle(d): d.ellipse((738, 396, 866, 484), 255)

def village(season):
    s = Spr(W, H); r = random.Random(5)
    G = [("#46704a", "#557f52", "#64905a", "#7da267", "#97b673"), ("#28493a", "#315642", "#3b644a", "#4b7852", "#618c5c"), ("#4d4f36", "#5e6040", "#6f7048", "#857f50", "#a08e58"), ("#8f92bd", "#b6b8d4", "#d3d4e4", "#e4e4ee", "#f3f1f4")][season]
    G = [C(g) for g in G]; n = noise2(W, H, 34, 2)*.6+noise2(W, H, 11, 3)*.4; q = np.digitize(n+(np.random.RandomState(1).rand(H, W)-.5)*.07, [.33, .5, .68])+0
    s.a[:] = np.array(G, np.uint8)[q]
    path, dirt, water, isle = mask(d_path, seed=4), mask(d_dirt, seed=6, rough=.5), mask(d_water, blur=5, rough=.3, seed=8, cell=16), mask(d_isle, blur=5, rough=.3, seed=9, cell=12)
    water &= ~isle
    for i in range(7200 if season != 3 else 1500):          # tufts of grass
        x, y = r.randint(2, W-4), r.randint(4, H-3); c = G[r.choice([0, 0, 3, 4])]
        s.set(x, y, c); s.set(x, y-1, c); s.set(x+2, y, c); s.set(x+2, y-1, c); s.set(x+1, y, c)
        if r.random() < .4: s.set(x-1, y-2, c); s.set(x+3, y-2, c)
    specks = [("rose3", "cream4", "lav3", "amber3", "rose4"), ("cream4", "lav2", "amber2"), ("amber1", "burg3", "amber2", "wood4", "amber0"), ("lav3",)][season]
    for i in range([2100, 900, 3000, 260][season]):
        x, y = r.randint(2, W-4), r.randint(2, H-4); c = r.choice(specks); s.set(x, y, c); s.set(x+1, y+(i % 2), c)
        if season == 0 and i % 5 == 0: s.set(x-1, y, c); s.set(x, y-1, c); s.set(x, y+1, c); s.set(x, y, "amber3")
    # lavender rows in the south-west meadow
    dc = [C(c) for c in [("#7d6048", "#8f7054", "#a08262"), ("#6d5344", "#7d6250", "#8d725c"), ("#6d4e3c", "#7f5c46", "#926c52"), ("#a9a2bc", "#c1bbd0", "#d6d2e0")][season]]
    n2 = noise2(W, H, 6, 12); ys, xs = np.where(dirt)
    for y, x in zip(ys, xs): v = n2[y, x]; s.a[y, x] = dc[0 if v < .3 else 1 if v < .72 else 2]
    for i in range(1200):
        k = r.randrange(len(ys)); s.set(xs[k], ys[k], dc[2] if i % 2 else dark(dc[0], .2)); 
    # cobbles
    pal = ["#6f6a7a", "#7b7584", "#878090", "#756a78", "#82788a", "#8f8794"]; mort = C("#4d485c")
    if season == 3: pal = [mix(c, "#d6d6e8", .5) for c in pal]; mort = C("#8f8db0")
    if season == 2: pal = [mix(c, "#9a7a62", .16) for c in pal]
    ys, xs = np.where(path); s.a[ys, xs] = mort; y = 180-40
    layer = Spr(W, H)
    while y < 480:
        x = r.randint(-9, 0); hh = r.choice([5, 6, 6, 7])
        while x < W:
            ww = r.randint(6, 11); c = C(r.choice(pal)); hi, lo = mix(c, "cream4", .2), mix(c, "ink0", .25)
            layer.rect(x, y, ww, hh, c); layer.h_(x+1, y, ww-2, hi); layer.h_(x+1, y+hh-1, ww-2, lo); layer.v_(x+ww-1, y+1, hh-2, lo)
            for a, b in ((x, y), (x+ww-1, y), (x, y+hh-1), (x+ww-1, y+hh-1)): layer.set(a, b, mort)
            if r.random() < .07: layer.set(x+2, y+2, lo)
            x += ww+1
        y += hh+1
    m = path & (layer.a[:, :, 3] > 0); s.a[m] = layer.a[m]
    # soft transitions: moss and shadow along every path edge
    for msk, edge in ((path, G[0]), (dirt & ~path, G[0])):
        inner = msk & ~(np.roll(msk, 1, 0) & np.roll(msk, -1, 0) & np.roll(msk, 1, 1) & np.roll(msk, -1, 1)); s.a[inner] = edge
        ys, xs = np.where(inner)
        for i in range(len(ys)//4): k = r.randrange(len(ys)); s.set(xs[k]+r.randint(-3, 3), ys[k]+r.randint(-3, 3), G[r.choice([0, 1, 3])])
    # pond, darker toward the middle, with a stony rim
    im = Image.fromarray((water*255).astype(np.uint8)); depth = np.asarray(im.filter(ImageFilter.GaussianBlur(9))).astype(float)/255
    wp = [C(c) for c in (("water4", "water3", "water2", "water2", "water1") if season != 3 else ("#dfe8f0", "#c5d4e4", "#aabfd8", "#9ab2d0", "#8aa3c6"))]
    n3 = noise2(W, H, 13, 20); ys, xs = np.where(water)
    for y, x in zip(ys, xs):
        d = depth[y, x]+(n3[y, x]-.5)*.12+((x+y) % 2)*.02; s.a[y, x] = wp[0 if d < .56 else 1 if d < .66 else 2 if d < .82 else 3 if d < .95 else 4]
    top = water & ~np.roll(water, 1, 0); ys, xs = np.where(top)      # bank face on the far side
    for y, x in zip(ys, xs):
        for k in range(6):
            if water[min(H-1, y+k), x]: s.a[y+k, x] = C([dc[1], dc[0], dark(dc[0], .3), dark(dc[0], .5), "water1", "water4"][k])
        s.set(x, y-1, G[4])
    rim = ~water & (np.roll(water, 1, 0) | np.roll(water, 1, 1) | np.roll(water, -1, 1) | np.roll(water, 2, 0)); ys, xs = np.where(rim & ~top)
    for y, x in zip(ys, xs): s.a[y, x] = G[0] if (x*7+y*3) % 5 else C("stone3")
    for i in range(80):
        k = r.randrange(len(ys)); x, y = int(xs[k]), int(ys[k]); s.disc(x, y, r.choice([1.5, 2, 3]), 1.5, "stone3"); s.h_(x-1, y-1, 2, "stone5")
    # wooden bridge to the islet
    bx0, bx1, by = 634, 752, 428
    s.rect(bx0, by+24, bx1-bx0, 5, (20, 14, 36, 255)) if False else None
    for x in range(bx0, bx1, 6):
        k = r.choice(["wood4", "wood5", "wood4", mix("wood4", "wood3", .5)]); s.rect(x, by, 5, 26, k); s.v_(x, by, 26, mix(k, "cream4", .2)); s.v_(x+5, by, 26, "wood1"); s.set(x+2, by+3, "wood1"); s.set(x+2, by+22, "wood1")
        if season == 3: s.rect(x, by, 5, 4, "#f6f3f4"); s.rect(x, by+21, 5, 3, "#e2e2ee")
    s.h_(bx0, by+26, bx1-bx0, "wood2"); s.h_(bx0, by+27, bx1-bx0, "wood1"); s.h_(bx0, by+28, bx1-bx0, "ink1")
    # shade where the woods close in
    for y in range(H):
        for x in list(range(0, 60))+list(range(W-60, W)) if 130 < y < H-60 else range(W):
            e = min(x, W-1-x, max(0, y-60), H-1-y); 
            if e < 46: s.a[y, x] = dark(tuple(int(v) for v in s.a[y, x]), min(.62, (46-e)/46*.62+((x+y) % 2)*.03))
    if season == 0 or season == 2:
        for i in range(90): x, y = 612+r.randint(-14, 14), r.randint(80, 240); s.set(x, y, "rose3"); s.set(x+1, y, "rose2")
    else:
        for i in range(60): x, y = 612+r.randint(-14, 14), r.randint(80, 240); s.set(x, y, "rose3"); s.set(x+1, y, "rose2")
    return s, water

# ------------------------------------------------------------------ dusk skies
def dusk(w, h, hor, seed=2, sun=None):
    s = Spr(w, h); r = random.Random(seed)
    cols = [C(c) for c in ("#2b2857", "#3b3468", "#51427a", "#6d558d", "#8d6a9d", "#ad7fa6", "#cb95a9", "#e2aba9", "#f0c2ac", "#f7d6b3")]
    n = noise2(w, h, 40, seed)
    for y in range(hor):
        t = (y/hor)**.9*(len(cols)-1)
        for x in range(w):
            tt = t+(n[y, x]-.5)*.5; i = int(tt); f = tt-i; bay = ((x % 2)*2+(y % 2)*3) % 4/4+.12; s.a[y, x] = cols[max(0, min(len(cols)-1, i+(1 if f > bay else 0)))]
    for i in range(60): 
        x, y = r.randrange(w), int(r.random()**1.7*hor*.55); s.set(x, y, "cream4" if i % 3 else "lav4")
    sx = sun or int(w*.62); s.disc(sx, hor-2, 13, 13, "#fbe3b4"); s.disc(sx, hor-2, 10, 10, "cream4")
    for i in range(11):                   # long flat clouds
        cy = int(hor*(.28+.62*r.random())); cx = r.randrange(w); L = r.randint(30, 90); c = ["#8a6a9f", "#b98aa8", "#dba6ad", "#f3cdb8"][min(3, int(cy/hor*4))]
        for k in range(4):
            a = cx-L//2+r.randint(-8, 8)+k*4; ln = L-k*10+r.randint(-6, 6); s.rect(a, cy-k, max(4, ln), 1, mix(c, "cream4", .12*k)); 
    for y in range(hor, h):               # sea
        t = (y-hor)/(h-hor); base = [C(c) for c in ("#c08aa0", "#9a779f", "#75689a", "#565a8c", "#3f4a7a", "#2f3c69")]
        for x in range(w):
            i = min(5, int(t*6+((x*3+y*5) % 4)/5)); s.a[y, x] = base[i]
        for k in range(w//26): x = r.randrange(w); s.h_(x, y, r.randint(3, 9), mix(base[min(5, int(t*6))], "rose4", .28) if y % 2 else mix(base[min(5, int(t*6))], "night2", .25))
        ww = 5+t*26
        if (y-hor) % 2 == 0: s.h_(sx-ww/2+r.randint(-3, 3), y, ww*r.uniform(.5, 1), mix("#fbe3b4", base[min(5, int(t*6))], t*.75))
    s.h_(0, hor, w, "#f5cdb4"); return s

def overlook():
    w, h, ox = 640, 272, 144; s = dusk(w, h, 78, 2, 196+ox); r = random.Random(6)
    s.poly([(x+ox, y) for x, y in ((20, 78), (30, 72), (46, 70), (58, 74), (76, 78))], "#8a6794"); s.poly([(x+ox, y) for x, y in ((290, 78), (306, 73), (330, 74), (352, 71), (392, 70), (420, 75), (452, 78))], "#9a739c")
    edge = [118+int(7*math.sin(x/33)+4*math.sin(x/11+1)+3*math.sin(x/5)) for x in range(-ox, w-ox)]
    G = [C(c) for c in ("#2c4442", "#37534c", "#446355", "#577760", "#73906c")]; n = noise2(w, h, 14, 4); RK = [C(c) for c in ("#3a3454", "#4b4366", "#61547a", "#8a6f90")]
    for x in range(w):
        for y in range(edge[x], h):
            v = n[y, x]+((x*5+y*3) % 7)*.02; s.a[y, x] = G[1 if v < .4 else 2 if v < .7 else 3]
        s.set(x, edge[x], "#d9b48e"); s.set(x, edge[x]+1, G[4]); s.set(x, edge[x]+2, G[4] if x % 3 else G[3])
    for i in range(1640):
        x = r.randrange(2, w-3); y = r.randrange(edge[x]+4, h); c = G[r.choice([0, 0, 3, 4])]; s.set(x, y, c); s.set(x, y-1, c); s.set(x+2, y-1, c); s.set(x+1, y, c)
    for i in range(760):
        x = r.randrange(2, w-3); y = r.randrange(edge[x]+5, h); c = r.choice(["lav3", "rose3", "cream4", "lav2"]); s.set(x, y, c); s.set(x+1, y, c) if i % 3 else None
    for y in range(168, h):              # trodden path to the bench
        cx = 176+ox+int(8*math.sin(y/17)); 
        for x in range(cx-8, cx+9):
            if abs(x-cx) < 7 or (x*y) % 3: s.set(x, y, ["#7f6a62", "#8f7a6c", "#a08c78"][int((n[y, x]*.6+r.random()*.4)*2.9)])
    for y in range(h):
        for x in range(w):
            e = min(x, w-1-x)-ox 
            if y > edge[x]+2 and e < 40: s.a[y, x] = dark(tuple(int(v) for v in s.a[y, x]), min(.72, (40-e)/60*.6))
    return s, edge

def title():
    w, h = 480, 270; sky = dusk(w, h, 150, 5, 318); r = random.Random(4)
    sky.poly([(60, 150), (84, 141), (110, 136), (134, 139), (160, 146), (176, 150)], "#86648f"); sky.poly([(96, 138), (99, 126), (103, 126), (106, 138)], "#86648f"); sky.rect(98, 123, 6, 3, "#fbe3b4")
    fg = Spr(w, h); G = [C(c) for c in ("#1c2b33", "#24373b", "#2d4644", "#3b584c", "#557257")]; n = noise2(w, h, 30, 4)*.6+np.random.RandomState(2).rand(h, w)*.3+noise2(w, h, 5, 8)*.1
    for x in range(w):
        top = int(206+16*math.sin((x-40)/92)+5*math.sin(x/23))+(int((x-300)**2/2600) if x > 300 else 0)
        for y in range(max(0, top), h): v = n[y, x]; fg.a[y, x] = G[0 if y-top > 34 and v < .6 else 1 if v < .45 else 2 if v < .75 else 3]
        fg.set(x, top, "#c79a8a"); fg.set(x, top+1, G[4])
        if x % 5 == 0: fg.v_(x, top-r.randint(1, 4), 4, G[3])
    _, on, _ = outdoors.house(*outdoors.HOUSES["cafe"], 1); fg.paste(on, 70, 226-on.h)
    fg.paste(outdoors.tree("cherry", 0, 3), 24, 158); fg.paste(outdoors.lamp(1), 232, 178); fg.paste(outdoors.bench(), 262, 196); fg.paste(outdoors.pine(1), 0, 162); fg.paste(outdoors.bush(1, "rose2"), 214, 212)
    import animals; fg.paste(animals.cat("black", "sit", 0), 270, 189)
    y0 = 222
    for i in range(130): x = r.randrange(w); y = r.randrange(238, h); c = r.choice(["lav2", "rose2", "lav3"]); fg.set(x, y, c); fg.set(x, y+1, G[3])
    return sky, fg

# ------------------------------------------------------------------ layouts
def O(s, x, y, solid=None, **k):
    """x = centre, y = ground line (bottom of the sprite). solid = (width, depth) measured up from the ground line."""
    d = dict(s=s, x=x, y=y); 
    if solid: d["b"] = [x-solid[0]//2, y-solid[1]-2, solid[0], solid[1]]
    d.update(k); return d

def layouts(size, lights, water):
    M = {}
    def B(name, x, base, **k):       # a building
        w, h = size[name+"_1"][2:4]; return dict(s=name+"_*", x=x+w//2, y=base, b=[x+3, base-h+34, w-6, h-36], win=[[a, b-h] for a, b in lights[name]], **k)
    v = [B("bookshop", 64, 240), B("house_a", 224, 240), B("library", 390, 200), B("flowers", 648, 240), B("house_b", 792, 248), B("cafe", 176, 430), B("house_c", 48, 430)]
    lampxy = [(180, 292), (340, 292), (446, 292), (560, 292), (640, 288), (780, 292), (160, 480), (336, 480), (440, 482), (590, 480), (820, 404), (404, 224), (560, 224), (486, 540)]
    v += [O("lamp_*", x, y, (6, 4), lamp=1) for x, y in lampxy]
    v += [O("fountain_*", 482, 404, (66, 30), id="fountain", anim=7), O("stall", 580, 340, (68, 22), id="stall"), O("signpost", 512, 500, (6, 4), id="signpost"), O("ivydoor", 204, 154, (38, 30), id="ivydoor", still=1), O("lamp_*", 216, 176, (6, 4), id="alleylamp", lamp=2)]
    v += [O("bench_*", x, y, (34, 8), id="bench") for x, y in ((400, 322), (420, 420), (560, 424), (808, 420), (690, 590), (270, 540))]
    v += [O("barrel", 192, 226, (14, 8), id="barrel"), O("crate", 330, 432, (20, 8), id="crate"), O("crate", 194, 194, (18, 8)), O("postbox", 340, 252, (6, 4), id="postbox"), O("boat", 748, 541, None, id="boat", ib=[728, 542, 44, 18])]
    v += [O("willow_*", 836, 430, (12, 8), sway=1), O("willow_*", 668, 366, (12, 8), sway=1), O("arch_*", 262, 610, None, id="arch")]
    trees = [("cherry", 420, 300), ("cherry", 356, 370), ("maple", 610, 470), ("oak", 146, 400), ("oak", 600, 640), ("maple", 380, 660), ("cherry", 540, 610), ("oak", 118, 540), ("maple", 332, 640), ("cherry", 760, 650), ("oak", 860, 620), ("maple", 640, 560), ("cherry", 60, 620), ("maple", 632, 200), ("oak", 592, 150), ("maple", 648, 130), ("oak", 440, 560), ("cherry", 926, 320), ("maple", 768, 300)]
    v += [O(k+"_*", x, y, (10, 6), sway=1) for k, x, y in trees]
    r = random.Random(17)
    for x in range(10, 960, 27):          # the woods that hold the village
        for row, y in enumerate((66, 92, 116)):
            xx = x+r.randint(-7, 7)+row*9
            if 590 < xx < 640: continue
            if row == 2 and 380 < xx < 594: continue
            v.append(O(r.choice(["pine_*", "pine_*", "oak_*", "maple_*"]), xx, y+r.randint(-3, 3)))
        for row, y in enumerate((690, 712)):
            xx = x+r.randint(-7, 7)+row*12; v.append(O(r.choice(["pine_*", "oak_*", "maple_*"]), xx, y+r.randint(-3, 3)))
    for y in range(140, 690, 34):
        for x in (8, 26, 940, 956): v.append(O(r.choice(["pine_*", "pine_*", "oak_*"]), x+r.randint(-4, 4), y+r.randint(-6, 6)+(x % 3)*8))
    v += [O("hedge_*", x, y, (32, 14)) for x, y in ((578, 104), (642, 104), (660, 104), (544, 104))]
    v += [O(k, x, y, (24, 8)) for k, x, y in (("rosebush_*", 392, 236), (("rosebush_*"), 578, 236), ("bush_*", 772, 252), ("bush_*", 336, 236), ("rosebush_*", 330, 462), ("bush_*", 160, 436), ("bush_*", 600, 400), ("rosebush_*", 700, 306), ("bush_*", 230, 660), ("bush_*", 520, 660), ("rosebush_*", 290, 610), ("rosebush_*", 232, 612), ("bush_*", 900, 580), ("bush_*", 90, 500))]
    v += [O("fence", x, 548, (32, 4)) for x in (84, 116+32, 180, 212)] + [O("fence", x, 640, (32, 4)) for x in (84, 116, 148, 180, 212)]
    v += [O("plant_lavender", 78+i*15+(j % 2)*6, 574+j*13, None, sway=1) for i in range(10) for j in range(5)]
    v += [O("plant_reeds", x, y, None, sway=1) for x, y in ((650, 400), (660, 392), (646, 476), (658, 490), (700, 530), (712, 536), (900, 540), (884, 548), (780, 480), (754, 474), (850, 470), (924, 390))]
    for i in range(90):
        x, y = r.randint(60, 900), r.choice([r.randint(500, 660), r.randint(292, 310), r.randint(480, 520)])
        if not water[max(0, y-16):y+6, max(0, x-10):x+10].any(): v.append(O("plant_"+r.choice(["grass", "flowers", "grass"]), x, y, None, sway=1))
    v += [O("gardenwall", x, 152+(0 if x < 300 else 2), (40, 14)) for x in (84, 124, 164, 244, 284, 324)]
    v += [O("shroom", x, y, None, glow=1) for x, y in ((190, 178), (217, 210), (595, 170), (629, 160), (430, 652), (612, 120), (70, 520))]
    v += [O("lily", x, y, None, flat=1) for x, y in ((700, 480), (720, 500), (860, 500), (880, 440), (690, 410), (790, 520), (900, 470))]
    M["village"] = dict(w=960, h=704, bg="village_*", outdoor=1, objs=v, 
        doors=[dict(x=196+42, y=424, w=24, h=8, to="cafe", tx=200, ty=218), dict(x=112, y=234, w=20, h=8, to="bookshop", tx=144, ty=186), dict(x=695, y=234, w=20, h=8, to="flowers", tx=128, ty=170), dict(x=476, y=194, w=24, h=8, to="library", tx=192, ty=232), dict(x=596, y=74, w=34, h=8, to="overlook", tx=320, ty=250)],
        spots=dict(items=[[80, 300], [356, 300], [300, 300], [610, 300], [740, 330], [880, 300], [390, 400], [600, 430], [120, 470], [390, 500], [560, 520], [640, 610], [800, 610], [880, 660], [720, 650], [420, 620], [180, 520], [70, 480], [300, 660], [580, 560], [812, 470], [780, 410], [614, 180], [206, 240], [520, 600], [350, 560], [860, 570], [240, 560], [630, 340], [54, 350]],
          cats=[[420, 312], [250, 474], [500, 420], [204, 200], [270, 552], [606, 260], [800, 446], [690, 600], [580, 356], [380, 262], [110, 500], [520, 262], [780, 270], [350, 470], [460, 640], [70, 262]]))
    # solid terrain on an 8 px grid
    g = np.zeros((88, 120), int)
    for j in range(88):
        for i in range(120):
            x, y = i*8+4, j*8+4; blk = water[max(0, y-4):y+4, max(0, x-4):x+4].mean() > .4
            if 634 <= x <= 756: blk = blk if not (428 < y < 454) else False
            if 634 <= x <= 748 and (420 < y < 429 or 453 < y < 462): blk = True
            if x < 44 or x > 916 or y > 676: blk = True
            if y < 128 and not (598 <= x <= 628): blk = True
            if y < 234 and not (598 <= x <= 628) and not (188 <= x <= 220) and not (396 < x < 582 and y > 200) and not (584 < x < 645 and y > 150): blk = True
            g[j, i] = blk
    M["village"]["grid"] = ["".join(map(str, row)) for row in g]

    def win(x, y=8): return dict(s="window", x=x, y=y+42, wall=1, window=1)
    def wallobj(s, x, y, **k): return dict(s=s, x=x, y=y, wall=1, **k)
    M["cafe"] = dict(w=400, h=248, bg="cafe", bgs=["cafe", "cafe_green", "cafe_night"], wallh=64, objs=[
        O("counter", 68, 88, (112, 24), id="counter"), dict(s="espresso", x=36, y=88.2, lift=22, anim=6, id="machine", ib=[12, 84, 56, 12]), dict(s="grinder", x=64, y=88.2, lift=21), dict(s="cakedome", x=84, y=88.2, lift=21), dict(s="stack1", x=108, y=88.2, lift=20),
        wallobj("cupshelf", 44, 36, id="cupshelf"), wallobj("chalkboard", 100, 38, id="chalkboard", ib=[84, 84, 34, 12]), win(154), win(234),
        O("bakery", 204, 83, (58, 12), id="bakery"), O("fireplace", 296, 68, (56, 8), anim=8, fire=1, id="fire"), O("shelf0", 372, 72, (32, 14), id="cafebooks"),
        O("table", 110, 152, (24, 10), table=0), O("table", 176, 196, (24, 10), table=1), O("table", 214, 134, (24, 10), table=2),
        O("piano", 38, 196, (48, 18), id="piano"), O("stool", 38, 216, None), O("mirror", 24, 136, (14, 6), id="mirror"), O("gramophone", 380, 124, (20, 10), anim=3, id="gramophone"),
        O("coatrack", 236, 238, (8, 4)), dict(s="candle", x=110, y=152.2, lift=17, anim=4, candle=1), dict(s="candle", x=176, y=196.2, lift=17, anim=4, candle=1), dict(s="candle", x=214, y=134.2, lift=17, anim=4, candle=1),
        O("chair", 88, 153, None), O("chair", 132, 153, None, flip=1), O("chair", 154, 197, None), O("chair", 198, 197, None, flip=1), O("chair", 192, 135, None), O("chair", 236, 135, None, flip=1)],
        lamps=[[110, 60], [200, 60], [300, 130]],
        seats=[dict(x=89, y=153.2, f=0), dict(x=131, y=153.2, f=1), dict(x=155, y=197.2, f=0), dict(x=197, y=197.2, f=1), dict(x=193, y=135.2, f=0), dict(x=235, y=135.2, f=1)],
        slots=dict(rug=[296, 146], picA=[194, 34], picB=[340, 34], plantA=[136, 84], plantB=[384, 172], lamp=[340, 104], chairs=[[270, 124], [322, 124]], cat=[352, 230], bed=[306, 220], garland=[194, 16]),
        doors=[dict(x=186, y=240, w=28, h=8, to="village", tx=250, ty=446)], spots=dict(cats=[[296, 130], [150, 214], [62, 126], [330, 180], [256, 200], [180, 100], [306, 219], [100, 220]]))
    M["bookshop"] = dict(w=288, h=208, bg="bookshop", wallh=64, objs=[O("shelf1", 28, 72, (32, 14), id="shelf"), O("shelf2", 60, 72, (32, 14), id="shelf"), O("shelfw0", 100, 72, (48, 14), id="shelf"), O("ladder", 118, 76, None), win(150), O("shelf3", 192, 72, (32, 14), id="shelf"), O("shelf4", 224, 72, (32, 14), id="shelf"), O("shelf5", 256, 72, (32, 14), id="shelf"),
        O("counter_s", 222, 132, (64, 18), id="bookcounter"), dict(s="stack2", x=202, y=132.2, lift=20), dict(s="candle", x=240, y=132.2, lift=22, anim=4, candle=1),
        O("rug_small", 100, 140, None, flat=1), O("shelflow", 44, 124, (40, 10), id="shelf"), O("shelflow", 44, 172, (40, 10), id="shelf"), O("armchair", 102, 118, (28, 10), id="sit"), O("floorlamp", 132, 112, (6, 4), glowlamp=1), O("stack0", 80, 172, (14, 6), id="stack"), O("stack2", 180, 172, (14, 6), id="stack"), O("stack1", 262, 178, (14, 6), id="stack"), O("fern", 266, 100, (10, 5))],
        lamps=[[80, 56], [210, 56]], doors=[dict(x=130, y=200, w=28, h=8, to="village", tx=122, ty=256)], spots=dict(cats=[[102, 146], [180, 150], [240, 170], [70, 100]]))
    M["flowers"] = dict(w=256, h=192, bg="flowers", wallh=64, objs=[win(52), win(204), wallobj("drybunch", 96, 26), wallobj("drybunch", 112, 24), wallobj("drybunch", 144, 24), wallobj("drybunch", 160, 26), wallobj("pic_fern", 128, 38),
        O("flowerstand", 52, 92, (66, 18), id="flowerstand"), O("counter_s", 186, 114, (64, 18), id="flowercounter"), dict(s="fern", x=206, y=114.2, lift=18), O("bucket0", 22, 124, (14, 6), id="bucket"), O("bucket1", 22, 150, (14, 6), id="bucket"), O("bucket2", 46, 162, (14, 6), id="bucket"), O("monstera", 236, 152, (12, 6)), O("ficus", 100, 88, (12, 6)), O("bucket1", 212, 168, (14, 6), id="bucket"), O("bucket0", 78, 166, (14, 6), id="bucket"), O("rug_small", 128, 148, None, flat=1)],
        lamps=[[128, 60]], hang=[["hangplant", 80, 0], ["hangplant", 232, 0], ["hangplant", 24, 0]], doors=[dict(x=114, y=184, w=28, h=8, to="village", tx=705, ty=256)], spots=dict(cats=[[128, 140], [80, 120], [170, 150]]))
    lib = [O(f"shelf{i%6}", 28+i*32, 72, (32, 14), id="libshelf") for i in range(4)]+[win(170), win(214)]+[O(f"shelf{(i+2)%6}", 260+i*32, 72, (32, 14), id="libshelf") for i in range(4)]
    lib += [O("shelfw1", 50, 134, (48, 14), id="libshelf"), O("shelfw2", 98, 134, (48, 14), id="libshelf"), O("shelfw0", 50, 200, (48, 14), id="libshelf"), O("shelfw1", 98, 200, (48, 14), id="libshelf"), O("ladder", 76, 80, None)]
    lib += [O("rug_moss", 192, 170, None, flat=1), O("longtable", 192, 146, (60, 14), id="readtable"), O("longtable", 192, 196, (60, 14), id="readtable"), O("desk", 312, 128, (50, 16), id="libdesk"), O("globe", 268, 126, (14, 6), id="globe"), O("armchair_g", 344, 190, (28, 10), id="sit"), O("floorlamp", 372, 186, (6, 4), glowlamp=1), O("stack1", 316, 192, (14, 6), id="stack"), O("ficus", 266, 226, (12, 6)), O("stack2", 150, 224, (14, 6), id="stack")]
    M["library"] = dict(w=384, h=256, bg="library", wallh=64, objs=lib, lamps=[[60, 100], [192, 90], [320, 90]], doors=[dict(x=178, y=248, w=28, h=8, to="village", tx=488, ty=216)], spots=dict(cats=[[240, 160], [310, 150], [140, 160], [344, 214], [120, 230]]))
    ped = [(48, 108), (96, 108), (256, 108), (304, 108), (40, 156), (84, 156), (268, 156), (312, 156), (48, 204), (96, 204), (256, 204), (304, 204), (144, 104), (208, 104), (136, 200), (216, 200)]
    mo = []
    for i, (x, y) in enumerate(ped): mo += [O("pedestal", x, y, (20, 10), id="exhibit", n=i), dict(s=f"curio{i}", x=x, y=y+.1, lift=20), dict(s="dome", x=x, y=y+.2, ghost=1)]
    M["museum"] = dict(w=352, h=232, bg="museum", wallh=64, dark=1, objs=mo+[O("orrery", 176, 158, (40, 12), anim=5, id="orrery"), wallobj("pic_moon", 120, 34), wallobj("pic_moon", 232, 34), wallobj("curtaindoor", 176, 64)], lamps=[[72, 60], [176, 70], [280, 60]], doors=[dict(x=162, y=224, w=28, h=8, to="village", tx=204, ty=168)], spots=dict(cats=[[176, 190]]))
    M["overlook"] = dict(w=352, h=272, bg="overlook", outdoor=1, dusk=1, objs=[O("cherry_0", 86, 178, (10, 6), sway=1), O("bench_1", 176, 158, (34, 8), id="lastbench"), O("lamp_1", 218, 158, (6, 4), lamp=1), O("pine_1", 14, 220), O("pine_1", 338, 214), O("pine_1", 326, 262), O("pine_1", 30, 268), O("cherry_0", 292, 196, (10, 6), sway=1), O("rosebush_0", 60, 214, (22, 8)), O("rosebush_0", 266, 230, (22, 8))]+[O("plant_lavender", x, y, None, sway=1) for x, y in ((110, 150), (120, 146), (242, 150), (254, 146), (264, 152), (100, 200), (240, 206), (128, 240), (222, 246))], doors=[dict(x=160, y=264, w=34, h=8, to="village", tx=612, ty=96)], spots=dict(cats=[[196, 176]]))
    ov = M["overlook"]; ov["w"] = 640     # the drawn land runs on either side, so a wide screen never sees an edge
    for o in ov["objs"]:
        o["x"] += 144
        for k in ("b", "ib"):
            if k in o: o[k] = [o[k][0]+144]+list(o[k][1:])
    ov["objs"] += [O("pine_1", x, y) for x, y in ((146, 196), (128, 232), (140, 262), (104, 208), (84, 250), (52, 216), (22, 244), (494, 188), (514, 236), (502, 268), (540, 210), (560, 256), (592, 220), (622, 248))]
    ov["doors"][0]["x"] += 144; ov["spots"] = dict(cats=[[340, 176]])
    return M
