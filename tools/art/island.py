"""The Forgotten Island: three coastlines, the things that stand on them, shells and fish.
The game picks a coastline for the day and scatters the rest itself (js/island.js)."""
from px import *
from PIL import ImageDraw, ImageFilter

W, H = 720, 544
SHAPES = [
 dict(land=[(96, 100, 624, 430)], cut=[(470, 236, 566, 306)], sand=[], jetty=(356, 452), grove=(214, 214, 92, 66), spring=(430, 176), statue=(330, 150), log=(268, 384), cairn=(560, 180), rock=(128, 292), start=(368, 404), lea=(470, 400)),
 dict(land=[(90, 96, 630, 440)], cut=[(96, 286, 330, 520)], sand=[], jetty=(452, 462), grove=(486, 206, 96, 68), spring=(228, 184), statue=(350, 160), log=(392, 372), cairn=(150, 230), rock=(342, 322), start=(464, 410), lea=(356, 340)),
 dict(land=[(80, 150, 372, 446), (404, 88, 648, 360)], cut=[], sand=[(330, 236, 450, 292)], jetty=(228, 468), grove=(526, 206, 84, 62), spring=(170, 238), statue=(262, 220), log=(300, 384), cairn=(560, 304), rock=(420, 172), start=(238, 420), lea=(560, 330)),
]
def mask(draw, blur, rough, seed, cell):
    im = Image.new("L", (W, H), 0); draw(ImageDraw.Draw(im)); a = np.asarray(im.filter(ImageFilter.GaussianBlur(blur))).astype(float)/255
    return a+(noise2(W, H, cell, seed)-.5)*rough
def dist(m, r=14): return np.asarray(Image.fromarray((m*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(float)/255

def ground(v):
    S = SHAPES[v]; s = Spr(W, H); r = random.Random(40+v); jx, jy = S["jetty"]
    def d_land(d):
        for e in S["land"]: d.ellipse(e, 255)
        for e in S["sand"]: d.rectangle(e, fill=255)
        for e in S["cut"]: d.ellipse(e, 0)
    f = mask(d_land, 15, .34, 60+v, 30); land = f > .5; land[:20] = land[-40:] = False
    inner = dist(land, 13); n = noise2(W, H, 26, 70+v)*.6+noise2(W, H, 9, 71+v)*.4
    grass = land & (inner+(n-.5)*.3 > .8)
    yy, xx = np.mgrid[0:H, 0:W]
    for x0, y0, x1, y1 in S["sand"]: grass &= ((xx-(x0+x1)/2)/((x1-x0)*.62))**2+((yy-(y0+y1)/2)/((y1-y0)*1.25))**2 > 1+(n-.5)*.9
    lx, ly = S["lea"]; grass &= ((xx-lx)/92)**2+((yy-ly)/46)**2 > 1+(n-.5)*.9        # one wide beach
    # sea, paler where it is shallow
    near = np.maximum(dist(land, 22), dist(land, 46)*.86); sea = [C(c) for c in ("#24406a", "#2d517c", "#3a6690", "#5388a6", "#79adbb", "#a5cfcf")]
    jit = np.random.RandomState(v).rand(H, W)
    lv = np.clip((near*7.4+(n-.5)*1.3+(jit-.5)*.35), 0, 5).astype(int); s.a[:] = np.array(sea, np.uint8)[lv]
    for i in range(900):
        x, y = r.randrange(W-14), r.randrange(H)
        if not land[y, x] and not land[y, x+10]: s.h_(x, y, r.randint(3, 9), mix(s.get(x, y), "cream4", .13) if i % 3 else mix(s.get(x, y), "night1", .2))
    wet = dist(land, 4)
    ring = ~land & (wet > .16) & (((n*9).astype(int) % 3) != 0) & (wet < .24); s.a[ring] = C("#d3ebe6"); s.a[~land & (wet > .4)] = C("#e6f3ec")
    # sand
    sd = np.array([C(c) for c in ("#c9a983", "#d8bb92", "#e5cda4", "#eedbb6")], np.uint8); q = np.digitize(n+(jit-.5)*.16, [.3, .52, .74]); s.a[land] = sd[q][land]
    s.a[land & (wet < .62)] = C("#b3946f"); s.a[land & (wet < .74) & (wet >= .62)] = C("#c3a47c")
    ys, xs = np.where(land & ~grass)
    for i in range(700): k = r.randrange(len(ys)); s.set(xs[k], ys[k], r.choice(["#b3946f", "#f6e8c8", "#cdb089"]))
    # grass, always early summer here
    G = [C(g) for g in ("#3f6b50", "#4d7c56", "#5f8e5e", "#77a268", "#98b87a")]; s.a[grass] = np.array(G, np.uint8)[np.digitize(n+(jit-.5)*.07, [.36, .56, .74])][grass]
    edge = grass & ~(np.roll(grass, 1, 0) & np.roll(grass, -1, 0) & np.roll(grass, 1, 1) & np.roll(grass, -1, 1)); s.a[edge] = G[0]
    ys, xs = np.where(edge)
    for i in range(len(ys)//2): k = r.randrange(len(ys)); s.set(xs[k]+r.randint(-4, 4), ys[k]+r.randint(-3, 4), G[r.choice([1, 2, 3])]) if land[min(H-1, max(0, ys[k])), min(W-1, max(0, xs[k]))] else None
    ys, xs = np.where(grass)
    for i in range(3400):
        k = r.randrange(len(ys)); x, y = int(xs[k]), int(ys[k]); c = G[r.choice([0, 0, 3, 4])]; [s.set(x+a, y-b, c) for a, b in ((0, 0), (0, 1), (2, 0), (2, 1), (1, 0))]
    for i in range(700):
        k = r.randrange(len(ys)); x, y = int(xs[k]), int(ys[k]); s.set(x, y, r.choice(["cream4", "lav3", "rose3", "amber3"])); s.set(x+1, y, "cream4") if i % 4 == 0 else None
    gx, gy, gw, gh = S["grove"]                       # a soft litter of bamboo leaves
    for y in range(int(gy-gh), int(gy+gh)):
        for x in range(int(gx-gw), int(gx+gw)):
            if ((x-gx)/gw)**2+((y-gy)/gh)**2 < 1-(n[y, x]-.5)*.6 and grass[y, x]:
                c = s.get(x, y); s.a[y, x] = mix(c, "#2c4a44", .3); 
                if r.random() < .06: s.h_(x, y, 3, r.choice(["#8a9a58", "#a9a868", "#5c7c50"]))
    # trodden paths between the places worth walking to
    P = [(S["start"][0]-10, S["start"][1]), (S["log"][0], S["log"][1]-18), (S["statue"][0], S["statue"][1]+20), (S["spring"][0], S["spring"][1]+16), (gx, gy)]
    for a, b in zip(P, P[1:]):
        L = int(math.hypot(b[0]-a[0], b[1]-a[1]))
        for i in range(L):
            t = i/L; x = a[0]+(b[0]-a[0])*t+math.sin(t*6.3+v)*9; y = a[1]+(b[1]-a[1])*t+math.cos(t*5)*5
            for k in range(9):
                X, Y = int(x+r.gauss(0, 4)), int(y+r.gauss(0, 2.6))
                if 0 <= X < W-1 and 0 <= Y < H and grass[Y, X]: s.h_(X, Y, 2, r.choice(["#8f7a58", "#a08a64", "#b39c74"]))
    # the jetty
    top = next(y for y in range(jy, 0, -1) if land[y, jx] and inner[y, jx] > .62)
    for y in range(top, jy+20, 5):
        c = r.choice(["wood4", "wood5", mix("wood4", "wood5", .5)]); s.rect(jx-13, y, 26, 4, c); s.h_(jx-13, y, 26, mix(c, "cream4", .22)); s.h_(jx-13, y+4, 26, "wood1"); s.set(jx-11, y+2, "wood1"); s.set(jx+10, y+2, "wood1")
    s.rect(jx-13, jy+20, 26, 4, "wood2"); s.h_(jx-13, jy+24, 26, "wood1")
    for y in (top+6, (top+jy)//2+8, jy+20):
        for x in (jx-15, jx+12): s.rect(x, y-8, 4, 14, "wood3"); s.v_(x, y-8, 14, "wood5"); s.h_(x, y-9, 4, "wood6"); s.h_(x-1, y+6, 6, "#a5cfcf")
    # where a person can stand, on the 8 px grid
    grid = []
    for j in range(H//8):
        row = ""
        for i in range(W//8):
            x, y = i*8, j*8; ok = land[y:y+8, x:x+8].mean() > .8 or (jx-12 <= x+1 and x+7 <= jx+13 and top-4 <= y <= jy+14); row += "0" if ok else "1"
        grid.append(row)
    keep = [(S["log"], 44), (S["statue"], 40), (S["spring"], 58), (S["cairn"], 34), (S["rock"], 40), (S["start"], 56), ((jx, top), 46)]
    def far(x, y): return all(math.hypot(x-a[0], y-a[1]) > q for a, q in keep)
    def pick(m, n, gap, ok=lambda x, y: True):
        ys, xs = np.where(m); out = []
        for i in range(9000):
            if len(out) >= n: break
            k = r.randrange(len(ys)); x, y = int(xs[k]), int(ys[k])
            if far(x, y) and ok(x, y) and all(math.hypot(x-a, y-b) > gap for a, b in out): out.append([x, y])
        return out
    ing = lambda x, y, q=1.0: ((x-gx)/(gw*q))**2+((y-gy)/(gh*q))**2 < 1
    core = land & (inner > .97)
    d = dict(trees=pick(core & grass, 26, 44, lambda x, y: not ing(x, y, 1.12)), plants=pick(grass & (inner > .9), 60, 15, lambda x, y: not ing(x, y, .8)), beach=pick(land & ~grass & (inner > .66), 34, 30),
             bamboo=pick(core & grass, 40, 17, lambda x, y: ing(x, y, 1.05) and not ing(x, y+4, .52)), animals=pick(core & grass, 12, 30, lambda x, y: ing(x, y, 1.5)), clear=pick(core & grass, 5, 20, lambda x, y: ing(x, y, .5)))
    wat = []; ys, xs = np.where(~land)
    while len(wat) < 170:
        k = r.randrange(len(ys)); x, y = int(xs[k]), int(ys[k])
        if x+9 < W and not land[y, x+8] and not land[max(0, y-6), x] and not (jx-20 < x+4 < jx+20 and y < jy+30): wat.append([x, y])
    m = dict(w=W, h=H, bg=f"island_{v}", outdoor=1, isle=1, grid=grid, water=wat, slots_=d, at={k: list(S[k]) for k in ("spring", "statue", "log", "cairn", "rock", "start", "grove", "jetty")}, doors=[], spots=dict(cats=[]))
    return s, m

# ------------------------------------------------------------------ things that stand there
def bamboo(v):
    r = random.Random(v*7+2); s = Spr(34, 78); xs = [(9, 70), (16, 74), (23, 71)] if v == 0 else [(12, 74), (20, 71)] if v == 1 else [(7, 71), (14, 74), (20, 70), (27, 73)]
    for i, (x, b) in enumerate(xs):
        c = [("green3", "green4", "green5"), ("#5a7f4a", "#7d9f5c", "#b0c07c"), ("green2", "green3", "green4")][(i+v) % 3]; top = r.randint(6, 18)
        for y in range(top, b): xx = x+int(math.sin((b-y)/46)*(2 if i % 2 else -2)); s.rect(xx, y, 3, 1, c[1]); s.set(xx, y, c[2]); s.set(xx+2, y, c[0]); (y-top) % 11 == 10 and s.rect(xx, y, 3, 1, c[0]) is None and s.set(xx, y-1, "cream3")
        for k in range(9):
            y = top+k*4+r.randint(-3, 2); d = 1 if k % 2 else -1; L = r.randint(5, 9); x0 = x+1+int(math.sin((b-y)/46)*(2 if i % 2 else -2))
            for q in range(L): s.rect(x0+d*q, y+q//2-1, 1, 2 if 1 < q < L-2 else 1, c[1] if q < L//2 else c[2])
    s.outline(.6); return s.shadow(16, 74, 13, 2.4)
def rock(v):
    s = Spr(34, 26) if v else Spr(24, 18); r = random.Random(v+5)
    b = [(16, 15, 12, 8), (11, 11, 7, 6), (22, 13, 7, 6)] if v else [(11, 10, 8, 5.4), (8, 8, 4, 3.4)]
    for cx, cy, a, c in b: s.disc(cx, cy, a, c, "stone2"); s.disc(cx-1, cy-1, a-1.6, c-1.6, "stone3"); s.disc(cx-2, cy-2.4, a*.5, c*.4, "stone4")
    for i in range(8+v*8): x, y = r.randrange(4, s.w-4), r.randrange(4, s.h-5); s.get(x, y)[3] == 255 and s.rect(x, y, 2, 1, r.choice(["stone1", "green3", "stone5"]))
    s.outline(.55); return s.shadow(s.w//2, s.h-4, s.w*.42, 2)
def driftlog():
    s = Spr(52, 24); s.rect(5, 9, 40, 8, "#a5968a"); s.h_(5, 9, 40, "#cfc2b0"); s.h_(5, 10, 40, "#bcae9e"); s.h_(5, 16, 40, "#75695f"); [s.h_(x, y, 8, "#857a70") for x, y in ((9, 12), (22, 13), (32, 12), (15, 14))]
    s.disc(45, 12.5, 3, 4, "#cfc2b0"); s.disc(45, 12.5, 1.6, 2.2, "#a5968a"); s.set(45, 12, "#75695f"); s.line(14, 9, 9, 3, "#a5968a", 2); s.line(30, 9, 34, 4, "#bcae9e", 2); s.outline(.6); return s.shadow(25, 19, 21, 2)
def statue():
    s = Spr(34, 44); s.rect(5, 33, 24, 7, "stone2"); s.h_(5, 33, 24, "stone4"); s.poly([(10, 33), (24, 33), (23, 20), (20, 16), (13, 16), (10, 21)], "stone3"); s.disc(17, 12, 7, 6.4, "stone3")   # an animal nobody can identify
    s.poly([(10, 8), (11, 2), (15, 6)], "stone3"); s.poly([(19, 6), (23, 2), (24, 8)], "stone3"); s.v_(11, 21, 12, "stone4"); s.disc(14, 10, 3, 2.4, "stone4"); s.h_(13, 12, 2, "stone1"); s.h_(19, 12, 2, "stone1"); s.h_(16, 15, 3, "stone1"); s.rect(12, 28, 3, 5, "stone2"); s.rect(20, 28, 3, 5, "stone2")
    for x, y, q in ((8, 32, 3), (25, 24, 2.5), (22, 7, 2), (12, 20, 2), (27, 36, 3), (6, 38, 2.4)): s.disc(x, y, q, q*.6, "green3"); s.set(x-1, y-1, "green4")
    s.outline(.58); return s.shadow(17, 40, 13, 2)
def cairn():
    s = Spr(22, 28)
    for y, w, c in ((22, 9, "stone2"), (17, 7, "stone3"), (13, 5.4, "stone2"), (9, 4, "stone4"), (6, 2.4, "stone3")): s.disc(10.5, y, w, 2.8, c); s.h_(int(10.5-w*.6), y-2, int(w), mix(c, "cream4", .3))
    s.outline(.6); return s.shadow(11, 24, 9, 2)
def spring(f):
    s = Spr(66, 40); s.disc(32.5, 22, 29, 13, "stone2"); s.disc(32.5, 21, 26, 11, "water3"); s.disc(32.5, 22.4, 24, 9.4, "water4"); s.disc(31, 23, 17, 6, "#a9d3d2")
    for i in range(18):
        a = i*math.tau/18; x, y = 32.5+math.cos(a)*27.5, 21.6+math.sin(a)*12; q = 3+(i*7 % 3); s.disc(x, y, q, q*.72, ("stone3", "stone4", "stone2")[i % 3]); s.h_(int(x-q*.5), int(y-q*.6), int(q), "stone5")
    for i in range(5): x = 16+i*8+(f*3 % 8); s.h_(x, 19+(i*3+f) % 7, 5, "water5")
    s.outline(.6); return s
def boat():
    s = Spr(58, 32); s.poly([(2, 11), (56, 11), (49, 25), (10, 25)], "#3f6350"); s.poly([(2, 11), (56, 11), (54, 15), (4, 15)], "#5d8468"); s.h_(2, 11, 54, "cream3"); s.poly([(6, 8), (52, 8), (55, 11), (3, 11)], "wood2"); s.rect(17, 8, 5, 4, "wood5"); s.rect(35, 8, 5, 4, "wood5"); s.h_(12, 20, 36, "#33503f"); s.h_(11, 23, 38, "#2c4538")
    s.line(26, 10, 47, 3, "wood5", 2); s.rect(46, 1, 7, 3, "wood6"); s.rect(6, 17, 8, 3, "cream3"); s.outline(.6)
    for x in range(5, 54): s.set(x, 26+(x//5) % 2, "#a5cfcf"); x % 3 or s.set(x, 28, "#79adbb")
    return s
def crate():
    s = Spr(24, 20); s.poly([(3, 7), (17, 3), (21, 11), (18, 17), (4, 17)], "wood4"); s.line(3, 7, 17, 3, "wood6"); s.line(5, 11, 20, 8, "wood2"); s.line(5, 14, 20, 12, "wood2"); s.line(10, 5, 12, 17, "wood5"); s.disc(8, 17, 7, 2, "#d8bb92"); s.line(15, 5, 20, 1, "green3"); s.disc(20, 4, 2, 1, "green4"); return s.outline(.6)

# ------------------------------------------------------------------ pockets
def ic(): return Spr(16, 16)
def shells(A):
    s = ic(); s.poly([(1, 7), (4, 3), (11, 3), (14, 7), (8, 14), (7, 14)], "peach3"); [s.line(7.5, 13, x, 4, "peach1") for x in (3, 6, 9, 12)]; s.h_(5, 2, 6, "cream4"); s.rect(6, 13, 4, 2, "peach2"); A("scallop", s.outline())
    s = ic(); s.disc(9, 7, 5, 5, "cream3"); s.disc(9, 7, 3.4, 3.4, "wood5"); s.disc(9.5, 7, 2, 2, "cream4"); s.set(9, 7, "wood3"); s.poly([(4, 8), (9, 12), (2, 14)], "cream2"); A("moonsnail", s.outline())
    s = ic(); [s.disc(3+i*1.2, 13-i*1.35, 3-i*.33, 2.4-i*.24, ("rose3", "rose4")[i % 2]) for i in range(8)]; s.rect(2, 12, 3, 2, "rose1"); A("auger", s.outline())
    s = ic(); s.disc(7.5, 8, 6, 5.4, "lav2"); s.disc(7, 7, 4.4, 3.8, "lav3"); [s.set(7.5+math.cos(a)*q, 7.6+math.sin(a)*q*.9, "cream4") for a in [i*math.tau/5-1.57 for i in range(5)] for q in (1.5, 3, 4.4)]; s.set(7, 8, "lav0"); A("urchin", s.outline())
    s = ic(); s.disc(7.5, 8, 6.4, 4.4, "water2"); s.disc(7, 8, 5, 3.2, "water4"); s.disc(6, 8, 3, 2, "lav3"); s.set(5, 7, "rose4"); s.set(8, 8, "amber4"); [s.set(x, 5, "water1") for x in (5, 7, 9, 11)]; A("abalone", s.outline())
    s = ic(); s.poly([(5, 12), (3, 7), (6, 3), (11, 4), (13, 9), (9, 13)], "#8fc0b0"); s.poly([(6, 10), (5, 7), (7, 5), (10, 6)], "#c4e2d4"); A("seaglass", s.outline())
def fish(b, l, fin, pat=None, long=0):
    s = ic(); q = 3.6-long; s.poly([(11, 8), (15, 4), (14, 8), (15, 12)], fin); s.disc(6.5, 8, 5.6, q, b); s.disc(6, 9, 4.4, q*.55, l); s.poly([(5, 8-q), (9, 8-q), (8, 3+long)], fin); s.rect(7, 9, 2, 2, fin); s.set(3, 7, "ink0"); s.set(1, 8, dark(b, .4))
    if pat == "spots": [s.set(x, y, "cream4") for x, y in ((6, 6), (8, 7), (9, 9), (5, 9))]
    if pat == "stripes": [s.v_(x, 6, 4, dark(b, .45)) for x in (5, 7, 9)]
    if pat == "glow": s.disc(6, 8, 1.5, 1.2, "amber4"); s.set(9, 7, "amber4")
    if pat == "moon": s.disc(7, 8, 1.8, 1.8, "cream4"); s.disc(7.8, 7.5, 1.4, 1.4, b)
    return s.outline()
FISH = {"minnow": ("stone4", "cream4", "stone3", None, 1.4), "sardine": ("water3", "water5", "water2", "stripes", 1.2), "blushfin": ("rose2", "rose4", "rose1"), "lanternfish": ("night3", "night4", "lav1", "glow"), "teafish": ("wood4", "wood6", "wood2", "stripes"), "ribbon": ("amber2", "amber4", "burg3", None, 1.7), "clockfish": ("stone3", "amber3", "amber1", "spots"), "moonfish": ("lav1", "lav3", "lav0", "moon")}
def add_items(at):
    A = lambda n, s: at.add("i_"+n, s); shells(A)
    for k, a in FISH.items(): A(k, fish(*a))
    s = ic(); s.line(3, 14, 11, 3, "green4", 3); s.line(3, 14, 11, 3, "green5"); [s.rect(x, y, 3, 1, "green2") for x, y in ((5, 11), (8, 7))]; s.poly([(11, 6), (15, 3), (12, 9)], "green4"); s.poly([(8, 5), (4, 3), (6, 8)], "green4"); A("bamboo", s.outline())
    s = ic(); s.rect(5, 6, 6, 4, "wood6"); [s.disc(x, y, 2, 2, "wood6") for x, y in ((4, 5.5), (4, 10), (11, 5.5), (11, 10))]; s.h_(4, 9, 8, "wood5"); s.set(6, 7, "wood4"); s.set(9, 7, "wood4"); A("biscuit", s.outline())
    s = ic(); s.line(2, 14, 13, 2, "wood5"); s.line(13, 2, 13, 10, "cream4"); s.disc(13, 11, 1, 1.4, "burg3"); s.disc(5, 11, 1.4, 1.4, "amber2"); A("rod", s.outline())
    s = ic(); s.poly([(1, 7), (15, 7), (12, 13), (4, 13)], "#5d8468"); s.h_(1, 7, 14, "cream3"); s.line(6, 6, 12, 2, "wood5"); A("boat", s.outline())
    s = Spr(9, 9); s.disc(4, 4, 3, 3, "cream4"); s.rect(1, 4, 7, 3, "burg3"); s.set(4, 0, "ink0"); at.add("bobber", s.outline())
    s = Spr(18, 18); s.rect(2, 1, 14, 12, "cream4"); s.rect(1, 2, 16, 10, "cream4"); s.poly([(6, 13), (11, 13), (8, 17)], "cream4"); s.rect(8, 3, 2, 5, "burg3"); s.rect(8, 9, 2, 2, "burg3"); at.add("b_bite", s.outline(.5))
def add_world(at):
    A = at.add; [A(f"bamboo{v}", bamboo(v)) for v in range(3)]; A("rock0", rock(0)); A("rock1", rock(1)); A("driftlog", driftlog()); A("statue", statue()); A("cairn", cairn()); A("spring", [spring(f) for f in range(3)]); A("boat", boat()); A("flotsam", crate())
if __name__ == "__main__":
    import sys
    for v in range(3): s, m = ground(v); s.img().save(sys.argv[1]+f"isle{v}.png"); print({k: len(q) for k, q in m["slots_"].items()})
    a = Atlas(); add_world(a); add_items(a); sh, _ = a.pack(300); o = Spr(sh.w, sh.h, "green3"); o.paste(sh, 0, 0); o.img().resize((sh.w*4, sh.h*4), 0).save(sys.argv[1]+"isleitems.png")
