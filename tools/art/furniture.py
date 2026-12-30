"""Indoor things. Every function returns a sprite (or a list of animation frames)."""
from px import *
R = random.Random(7)
SPINES = ["burg2", "burg3", "green2", "green3", "night3", "lav1", "wood4", "amber1", "cream2", "rose1", "water2", "stone2", "burg1", "green1", "peach1"]

def books_row(s, x, y, w, h, r):
    i = 0
    while i < w:
        bw = r.choice([2, 2, 3, 3, 4]); bw = min(bw, w-i)
        if r.random() < .07: i += r.randint(1, 3); continue
        bh = h-r.choice([0, 0, 1, 1, 2, 3]); c = r.choice(SPINES)
        s.rect(x+i, y+h-bh, bw, bh, c); s.v_(x+i, y+h-bh, bh, mix(c, "cream4", .22))
        if bw > 2: s.v_(x+i+bw-1, y+h-bh, bh, dark(c, .35)); 
        if bw > 2 and bh > 6: s.h_(x+i+1, y+h-bh+2, bw-2, "amber2"); s.h_(x+i+1, y+h-3, bw-2, mix(c, "amber2", .5))
        i += bw

def bookshelf(w=32, h=54, seed=1, trinkets=True):
    r = random.Random(seed); s = Spr(w, h)
    s.rect(0, 2, w, h-2, "wood2"); s.rect(0, 0, w, 4, "wood4"); s.h_(0, 0, w, "wood5"); s.h_(0, 3, w, "wood1")
    s.v_(0, 4, h-4, "wood3"); s.v_(1, 4, h-4, "wood3"); s.v_(w-1, 4, h-4, "wood1"); s.v_(w-2, 4, h-4, "wood2")
    rows = max(2, (h-10)//11); rh = (h-8)//rows; y = 5
    for k in range(rows):
        s.rect(2, y, w-4, rh-2, "wood0"); books_row(s, 2, y+1, w-4, rh-3, r)
        if trinkets and r.random() < .5:
            tx = r.randint(3, w-12); s.rect(tx, y, 9, rh-2, "wood0"); t = r.randint(0, 3); b = y+rh-2
            if t == 0: s.rect(tx+2, b-3, 4, 3, "peach1"); s.rect(tx+1, b-6, 6, 3, "green3"); s.set(tx+3, b-7, "green4"); s.set(tx, b-4, "green3"); s.set(tx+7, b-3, "green3")
            elif t == 1: s.disc(tx+4, b-4, 2.4, 2.4, "water3"); s.set(tx+3, b-5, "green4"); s.h_(tx+2, b-1, 5, "amber1")
            elif t == 2: s.rect(tx+3, b-5, 3, 5, "cream3"); s.set(tx+4, b-6, "amber4"); s.set(tx+4, b-7, "amber3")
            else: s.h_(tx+1, b-1, 7, "burg2"); s.h_(tx+1, b-2, 6, "cream3"); s.h_(tx+2, b-3, 6, "green2"); s.h_(tx+1, b-4, 7, "amber1")
        s.h_(1, y+rh-2, w-2, "wood4"); s.h_(1, y+rh-1, w-2, "wood1"); y += rh
    s.rect(0, h-3, w, 3, "wood3"); s.h_(0, h-1, w, "wood1")
    return s

def counter(w=112):
    s = Spr(w, 28)
    s.rect(0, 8, w, 20, "wood2")
    for x in range(3, w-10, 16):
        s.rect(x, 12, 13, 12, "wood1"); s.rect(x+1, 13, 12, 11, "wood3"); s.h_(x+1, 13, 11, "wood4"); s.rect(x+3, 15, 8, 7, "wood2"); s.h_(x+3, 21, 8, "wood3")
    s.rect(0, 0, w, 9, "wood4"); s.h_(0, 0, w, "wood5"); s.h_(0, 8, w, "wood2"); s.h_(0, 7, w, "wood3")
    r = random.Random(3)
    for i in range(w//5): s.h_(r.randint(0, w-8), r.randint(1, 6), r.randint(3, 8), r.choice(["wood5", "wood4", "wood3"]))
    s.h_(0, 27, w, "wood0"); return s

def espresso(f):
    s = Spr(34, 34)
    s.rect(3, 10, 28, 16, "burg2"); s.h_(3, 10, 28, "burg3"); s.h_(3, 11, 28, "burg4"); s.v_(30, 11, 15, "burg1")
    s.rect(2, 8, 30, 3, "stone4"); s.h_(2, 8, 30, "stone5"); s.h_(2, 10, 30, "stone2")
    s.rect(5, 18, 24, 6, "ink0"); s.rect(2, 26, 30, 3, "stone3"); s.h_(2, 26, 30, "stone5"); s.h_(2, 28, 30, "stone1")
    for x in (8, 20): s.rect(x, 17, 6, 2, "stone4"); s.rect(x+2, 19, 2, 2, "stone3"); s.h_(x-2, 18, 3, "wood4"); s.rect(x+1, 23, 4, 3, "cream3"); s.h_(x+1, 25, 4, "cream2")
    s.disc(17, 14, 2, 2, "cream3"); s.line(17, 14, 17+(1 if f % 2 else 0), 13, "burg1"); s.set(6, 14, "amber3"); s.set(27, 14, "green4" if f % 2 else "amber2")
    for i, x in enumerate((6, 13, 20)): s.rect(x, 5, 5, 3, ("cream3", "rose3", "lav3")[i]); s.h_(x, 7, 5, ("cream2", "rose2", "lav2")[i])
    s.rect(15, 1, 4, 3, "amber2") ; s.h_(16, 0, 2, "amber3")
    s.outline(.55)
    for i in range(3):      # steam
        y = 6-((f*2+i*3) % 8); x = 29+[0, 1, 0, -1][(f+i) % 4]
        if y > -1: s.set(x, y+2, (251, 244, 224, 130)); s.set(x+1, y+1, (251, 244, 224, 70))
    return s

def grinder():
    s = Spr(14, 24); s.poly([(2, 1), (12, 1), (9, 8), (5, 8)], (190, 200, 210, 255)); s.rect(4, 4, 6, 3, "wood2"); s.rect(3, 8, 8, 10, "stone1"); s.v_(4, 8, 10, "stone3"); s.rect(5, 12, 4, 2, "amber2"); s.rect(2, 19, 10, 3, "stone2"); s.h_(2, 19, 10, "stone4"); return s.outline()

def cakedome():
    s = Spr(20, 20); s.rect(8, 15, 4, 3, "cream3"); s.h_(3, 14, 14, "cream4"); s.h_(5, 18, 10, "cream2")
    s.rect(6, 10, 8, 4, "wood3"); s.h_(6, 10, 8, "rose3"); s.set(8, 9, "burg3"); s.set(11, 9, "burg3"); s.h_(6, 12, 8, "cream3")
    s.outline()
    for y in range(3, 14):
        for x in range(3, 17):
            d = ((x-9.5)/7)**2+((y-13)/9.5)**2
            if d <= 1 and s.a[y, x, 3] == 0: s.set(x, y, (180, 210, 225, 70 if d < .8 else 150))
    s.v_(5, 6, 4, (255, 255, 255, 190)); s.rect(9, 1, 2, 2, "amber2"); return s

def table(cloth=None):
    s = Spr(30, 26); s.rect(13, 12, 4, 10, "wood2"); s.v_(13, 12, 10, "wood3"); s.rect(8, 21, 14, 2, "wood2"); s.h_(8, 21, 14, "wood3")
    s.disc(14.5, 9, 13, 6, "wood2"); s.disc(14.5, 7.5, 13, 6, "wood4"); s.disc(14.5, 7, 11, 4.6, "wood5")
    if cloth: s.disc(14.5, 7, 11, 4.6, cloth); s.disc(14.5, 7, 8, 3, mix(cloth, "cream4", .2))
    else:
        for y, a, b in ((4, 9, 18), (6, 5, 15), (8, 12, 24), (10, 9, 16)): s.h_(a, y, b-a, "wood4")
    s.outline(); return s.shadow(15, 23, 12, 2)

def chair():
    s = Spr(18, 28); b, c, d = "wood3", "wood4", "wood2"     # faces right; back on the left
    s.rect(3, 3, 2, 22, b); s.v_(3, 3, 22, c); s.rect(3, 2, 3, 2, c); s.rect(4, 6, 2, 8, "burg2"); s.v_(4, 6, 8, "burg3")
    s.rect(4, 15, 11, 3, "burg2"); s.h_(4, 15, 11, "burg3"); s.rect(4, 18, 11, 1, d); s.rect(13, 19, 2, 6, b); s.rect(6, 19, 1, 4, d)
    s.outline(); return s.shadow(9, 25, 7, 1.6)

def armchair(c=("burg1", "burg2", "burg3", "burg4")):
    s = Spr(32, 32); a, b, d, e = c
    s.rect(6, 2, 20, 18, b); s.h_(8, 1, 16, d); s.h_(7, 2, 18, d); s.v_(6, 4, 14, d); s.v_(25, 4, 14, a)
    for x, y in ((11, 7), (16, 7), (21, 7), (13, 12), (18, 12)): s.set(x, y, a); s.set(x, y-1, d)
    s.rect(6, 18, 20, 6, d); s.h_(6, 18, 20, e); s.h_(6, 23, 20, a)
    for x in (2, 24): s.rect(x, 12, 6, 15, b); s.rect(x, 11, 6, 3, d); s.h_(x+1, 10, 4, e); s.v_(x+5, 14, 13, a)
    s.rect(8, 24, 16, 4, a); s.rect(4, 27, 2, 2, "wood2"); s.rect(26, 27, 2, 2, "wood2"); s.outline(); return s.shadow(16, 28, 14, 2)

def sofa(c=("green1", "green2", "green3", "green4")):
    s = Spr(58, 32); a, b, d, e = c
    s.rect(5, 3, 48, 16, b); s.h_(7, 2, 44, d); s.h_(6, 3, 46, e); s.v_(28, 4, 14, a)
    for x in range(10, 50, 6): s.set(x, 9, a); s.set(x, 8, d)
    s.rect(6, 17, 46, 7, d); s.h_(6, 17, 46, e); s.v_(28, 17, 7, a); s.h_(6, 23, 46, a)
    for x in (1, 50): s.rect(x, 11, 7, 16, b); s.rect(x, 10, 7, 3, d); s.h_(x+1, 9, 5, e); s.v_(x+6, 13, 14, a)
    s.rect(8, 24, 42, 4, a); s.rect(3, 27, 3, 2, "wood2"); s.rect(52, 27, 3, 2, "wood2")
    s.rect(9, 11, 9, 8, "amber2"); s.h_(9, 11, 9, "amber3"); s.line(9, 18, 17, 11, "amber1"); s.outline(); return s.shadow(29, 28, 26, 2)

def fireplace(f):
    s = Spr(56, 60); r = random.Random(5)
    s.rect(6, 0, 44, 60, "stone2")
    for y in range(0, 60, 6):
        off = 5 if (y//6) % 2 else 0; x = 6-off
        while x < 50:
            w = r.choice([8, 9, 10, 11]); c = r.choice(["stone2", "stone3", "stone2", "#6e6470"]); x0 = max(6, x); x1 = min(50, x+w-1)
            if x1 > x0: s.rect(x0, y, x1-x0, 5, c); s.h_(x0, y, x1-x0, mix(c, "cream4", .2)); s.h_(x0, y+5, x1-x0+1, "stone0"); s.v_(x1, y, 6, "stone0")
            x += w
    s.rect(1, 20, 54, 5, "wood3"); s.h_(1, 20, 54, "wood5"); s.h_(1, 21, 54, "wood4"); s.h_(1, 24, 54, "wood1")
    s.rect(14, 31, 28, 25, "ink0"); s.rect(16, 29, 24, 3, "ink0"); s.h_(17, 28, 22, "stone4"); s.v_(13, 32, 24, "stone4"); s.v_(42, 32, 24, "stone1")
    s.rect(3, 55, 50, 5, "stone3"); s.h_(3, 55, 50, "stone4"); s.h_(3, 59, 50, "stone0")
    s.rect(18, 51, 20, 4, "wood2"); s.h_(18, 51, 20, "wood3"); s.set(18, 52, "wood5"); s.set(37, 53, "wood5"); s.h_(17, 55, 22, "ink1")
    fr = random.Random(20+f)
    for layer, c, h in ((8, "amber0", 15), (6, "amber1", 12), (4.5, "amber2", 9), (2.6, "amber4", 5)):
        for x in range(17, 40):
            d = abs(x-28)/layer/1.25
            if d < 1:
                hh = int(h*(1-d*d)+fr.choice([-2, -1, 0, 1, 2])); s.rect(x, 53-hh, 1, max(0, hh), c)
    for i in range(3): s.set(20+fr.randint(0, 16), 33+fr.randint(0, 7), "amber3")
    # mantel things
    s.rect(6, 14, 3, 6, "cream3"); s.set(7, 12, "amber4"); s.set(7, 13, "amber2"); s.rect(46, 15, 3, 5, "cream3"); s.set(47, 13, "amber4"); s.set(47, 14, "amber2")
    s.disc(28, 14, 5, 5, "amber1"); s.disc(28, 14, 3.6, 3.6, "cream4"); s.line(28, 14, 28, 11, "ink0"); s.line(28, 14, 30, 15, "ink0"); s.h_(24, 19, 9, "wood2")
    return s

def piano():
    s = Spr(48, 42); s.rect(2, 2, 44, 34, "wood1"); s.rect(2, 0, 44, 4, "wood2"); s.h_(2, 0, 44, "wood4"); s.rect(5, 6, 38, 11, "wood2"); s.frame(5, 6, 38, 11, "wood3")
    s.rect(17, 7, 14, 8, "cream3"); s.v_(24, 7, 8, "cream1"); [s.h_(18, y, 5, "stone2") or s.h_(26, y, 4, "stone2") for y in (9, 11, 13)]
    s.rect(0, 18, 48, 3, "wood3"); s.h_(0, 18, 48, "wood4"); s.rect(2, 21, 44, 4, "cream4"); s.h_(2, 24, 44, "cream2")
    for x in range(2, 46, 3): s.v_(x+2, 21, 4, "cream2")
    for x in range(4, 44, 3):
        if ((x-4)//3) % 7 not in (2, 6): s.rect(x, 21, 2, 2, "ink0")
    s.rect(2, 26, 44, 10, "wood1"); s.rect(6, 28, 36, 6, "wood2"); s.rect(0, 21, 2, 18, "wood3"); s.rect(46, 21, 2, 18, "wood1"); s.rect(22, 35, 2, 2, "amber2"); s.rect(26, 35, 2, 2, "amber2"); s.h_(0, 38, 48, "wood0")
    s.rect(7, -1, 3, 4, "cream3"); return s

def stool():
    s = Spr(18, 14); s.disc(8.5, 4, 7, 3, "burg2"); s.disc(8.5, 3.4, 5.5, 2, "burg3"); s.rect(3, 6, 2, 6, "wood3"); s.rect(13, 6, 2, 6, "wood2"); s.outline(); return s.shadow(9, 12, 7, 1.4)

def gramophone(f):
    s = Spr(26, 40); s.rect(3, 24, 20, 14, "wood3"); s.h_(3, 24, 20, "wood5"); s.rect(5, 27, 7, 9, "wood2"); s.rect(14, 27, 7, 9, "wood2"); s.set(11, 31, "amber2"); s.set(14, 31, "amber2")
    s.rect(5, 19, 16, 5, "wood4"); s.h_(5, 19, 16, "wood5"); s.disc(11, 18, 6, 2, "ink0"); s.disc(11, 18, 2, .8, "burg3"); s.set(8+f*3, 18, "stone2")
    s.line(17, 18, 18, 10, "amber1", 2); s.disc(14, 7, 8, 6, "amber1"); s.disc(13, 7, 6.4, 4.8, "amber2"); s.disc(12.5, 7, 4, 3, "amber1"); s.disc(12.5, 7, 2, 1.5, "amber0"); s.h_(9, 3, 6, "amber3")
    return s.outline()

def pot(s, x, y, w, h, c="peach0"):
    s.rect(x, y, w, h, c); s.rect(x-1, y, w+2, 3, mix(c, "cream4", .2)); s.h_(x-1, y, w+2, mix(c, "cream4", .45)); s.v_(x+w-1, y+3, h-3, dark(c, .35)); s.h_(x+1, y+h-1, w-2, dark(c, .4))

def fern():
    s = Spr(28, 34); pot(s, 9, 22, 10, 10); r = random.Random(4)
    for i, a in enumerate(range(-80, 261, 20)):
        L = r.uniform(9, 13); c = ("green2", "green3", "green4")[i % 3]
        for t in range(int(L*2)):
            q = t/2; x = 14+math.cos(math.radians(a))*q; y = 18+math.sin(math.radians(a))*q*.8+q*q*.05-3
            if y < 27: s.rect(x, y, 2, 1, c); (s.set(x, y-1, mix(c, "green5", .4)) if t % 3 == 0 else None)
    s.outline(); return s.shadow(14, 32, 8, 1.5)

def ficus():
    s = Spr(34, 58); pot(s, 11, 44, 12, 12, "cream1"); s.line(17, 44, 16, 24, "wood3", 2); s.line(17, 34, 22, 24, "wood3"); r = random.Random(9)
    for cx, cy, q in ((12, 20, 8), (22, 18, 8), (17, 11, 9), (17, 24, 7)): s.disc(cx, cy, q, q*.85, "green2")
    for i in range(110):
        a = r.uniform(0, 6.28); q = r.uniform(0, 12); x = 17+math.cos(a)*q; y = 17+math.sin(a)*q*.95
        c = "green4" if y < 13 and r.random() < .7 else r.choice(["green3", "green3", "green1", "green4"]); s.rect(x, y, 2, 1, c); s.set(x+1, y+1, c)
    s.outline(); return s.shadow(17, 56, 9, 1.6)

def monstera():
    s = Spr(34, 40); pot(s, 12, 27, 11, 11, "night3"); 
    for cx, cy, q, c in ((8, 17, 6, "green2"), (26, 16, 6, "green2"), (17, 9, 7, "green3"), (11, 8, 5, "green3"), (24, 7, 5, "green2"), (18, 20, 6, "green3")):
        s.line(17, 28, cx, cy, "green1"); s.disc(cx, cy, q, q*.75, c); s.line(cx-q+1, cy, cx+q-2, cy, mix(c, "green5", .45))
        for k in (-3, 0, 3): s.set(cx+k, cy+q*.75-1, (0,0,0,0)); s.set(cx+k, cy-q*.75+1, "green4")
    s.outline(); return s.shadow(17, 38, 8, 1.5)

def hangplant():
    s = Spr(24, 34); s.line(12, 0, 6, 10, "wood5"); s.line(12, 0, 18, 10, "wood5"); r = random.Random(2)
    s.rect(6, 10, 13, 6, "wood4"); s.h_(6, 10, 13, "wood5"); s.h_(7, 15, 11, "wood2")
    for x in range(3, 22, 2):
        L = r.randint(5, 20)
        for y in range(L): s.set(x+(1 if (y//3) % 2 else 0), 8+y, "green3" if y % 3 else "green4"); (s.set(x+(2 if (y//3) % 2 else -1), 8+y, "green2") if y % 4 == 1 else None)
    return s.outline()

def floorlamp():
    s = Spr(20, 46); s.rect(9, 15, 2, 27, "amber0"); s.v_(9, 15, 27, "amber1"); s.disc(9.5, 42, 5, 1.6, "wood2"); s.poly([(6, 2), (14, 2), (18, 15), (2, 15)], "amber3"); s.h_(6, 2, 8, "amber4"); s.h_(3, 14, 14, "amber1"); s.h_(4, 13, 12, "amber2"); s.v_(9, 3, 10, "amber4"); s.v_(10, 3, 10, "amber4"); s.outline(); return s.shadow(10, 44, 6, 1.3)

def hanglamp():
    s = Spr(20, 26); s.v_(10, 0, 12, "ink1"); s.poly([(7, 11), (13, 11), (18, 19), (2, 19)], "green2"); s.h_(7, 11, 6, "green4"); s.h_(2, 18, 16, "green1"); s.rect(7, 19, 6, 3, "amber4"); s.h_(8, 22, 4, "amber3"); return s

def candle(f=0):
    s = Spr(10, 16); s.disc(4.5, 13, 4, 1.5, "amber1"); s.rect(3, 6, 3, 7, "cream3"); s.v_(5, 6, 7, "cream1"); s.set(3, 7, "cream4"); s.set(4, 5, "ink0"); s.rect(4, 2+f, 1, 3-f, "amber3"); s.set(4, 4, "amber4"); s.set(4-(1 if f else 0), 3, "amber2"); return s

def rug(c, w=112, h=56):
    a, b, d, e = c; s = Spr(w, h); s.rect(2, 0, w-4, h, a); s.rect(4, 2, w-8, h-4, b); s.frame(6, 4, w-12, h-8, e); s.frame(9, 7, w-18, h-14, d)
    for x in range(12, w-12, 8):
        for y in (4, h-5): s.set(x, y, a); s.set(x+1, y, a)
    cx, cy = w//2, h//2
    for q, c2 in ((18, d), (14, a), (10, e), (6, b), (3, e)):
        s.poly([(cx-q*1.5, cy), (cx, cy-q), (cx+q*1.5, cy), (cx, cy+q)], c2)
    for px_ in (22, w-23):
        for q, c2 in ((8, d), (5, a), (2, e)): s.poly([(px_-q, cy), (px_, cy-q), (px_+q, cy), (px_, cy+q)], c2)
    for y in range(1, h, 2): s.h_(0, y, 2, "cream2"); s.h_(w-2, y, 2, "cream2")
    r = random.Random(1)
    for i in range(w*h//14):
        x, y = r.randint(2, w-3), r.randint(0, h-1); s.set(x, y, dark(s.get(x, y), .14))
    return s

def picture(k):
    s = Spr(26, 20); s.rect(0, 0, 26, 20, "amber0"); s.frame(0, 0, 26, 20, "amber1"); s.h_(0, 0, 26, "amber2"); s.h_(0, 19, 26, "wood1"); X, Y, Wd, Ht = 3, 3, 20, 14
    if k == "sea":
        for i, c in enumerate(["lav1", "lav2", "rose2", "rose3", "peach3", "peach2"]): s.rect(X, Y+i, Wd, 1+(i == 5), c)
        s.disc(12, 9, 2.4, 2.4, "amber4"); s.rect(X, 10, Wd, 7, "water2"); [s.h_(9+i % 2, 10+i, 6-i//2, "rose3") for i in range(0, 6, 2)]; s.h_(X, 10, Wd, "water3")
    elif k == "moon":
        s.rect(X, Y, Wd, Ht, "night1"); s.disc(16, 8, 3.5, 3.5, "cream4"); s.disc(14.6, 7, 3, 3, "night1"); [s.set(*p, "cream3") for p in ((5, 5), (8, 9), (10, 4), (20, 13), (6, 13), (12, 12))]; s.poly([(3, 17), (3, 14), (10, 12), (16, 15), (23, 13), (23, 17)], "green1")
    elif k == "cat":
        s.rect(X, Y, Wd, Ht, "green2"); s.disc(13, 13, 5, 5, "ink0"); s.disc(13, 8, 3.5, 3, "ink0"); s.v_(10, 4, 3, "ink0"); s.v_(16, 4, 3, "ink0"); s.set(12, 8, "amber3"); s.set(14, 8, "amber3"); s.rect(X, 16, Wd, 1, "burg2"); s.h_(11, 11, 5, "burg3")
    elif k == "fern":
        s.rect(X, Y, Wd, Ht, "cream3"); s.line(13, 16, 13, 5, "green2"); [s.line(13, 6+i*2, 13-6+i, 4+i*2, "green3") or s.line(13, 6+i*2, 19-i, 4+i*2, "green3") for i in range(5)]
    return s

def window(w=44, h=42):
    s = Spr(w, h); s.rect(0, 0, w, h, "wood3"); s.frame(0, 0, w, h, "wood2"); s.h_(0, 0, w, "wood5"); s.v_(0, 0, h, "wood4")
    gx, gy, gw, gh = 4, 4, w-8, h-11; s.a[gy:gy+gh, gx:gx+gw] = 0
    s.rect(w//2-1, gy, 2, gh, "wood3"); s.v_(w//2-1, gy, gh, "wood4"); s.rect(gx, gy+gh//2-1, gw, 2, "wood3"); s.h_(gx, gy+gh//2-1, gw, "wood4"); s.frame(3, 3, w-6, h-9, "wood1")
    s.rect(-2, h-6, w+4, 4, "wood4"); s.h_(0, h-6, w, "wood5"); s.h_(0, h-2, w, "wood1")
    # curtains
    for side in (0, 1):
        for y in range(0, h-7):
            ww = 9-int(3*math.sin(min(1, y/(h-12))*3.14)); 
            for i in range(ww):
                x = i if side == 0 else w-1-i; s.set(x, y, ("burg2", "burg3", "burg2", "burg1")[(i+(y//9)) % 4])
        x = 0 if side == 0 else w-7; s.h_(x, (h-7)*2//3, 7, "amber2")
    s.rect(0, 0, w, 3, "wood2"); s.h_(0, 0, w, "amber1"); return s

def cattree():
    s = Spr(30, 50); s.rect(3, 42, 24, 5, "wood4"); s.h_(3, 42, 24, "cream2"); s.rect(12, 12, 5, 30, "cream1"); [s.h_(12, y, 5, "wood5") for y in range(12, 42, 2)]
    s.rect(1, 10, 20, 4, "burg2"); s.h_(1, 10, 20, "burg3"); s.rect(12, 26, 17, 4, "burg2"); s.h_(12, 26, 17, "burg3"); s.v_(25, 30, 6, "stone4"); s.disc(25, 37, 1.6, 1.6, "amber2"); s.outline(); return s.shadow(15, 47, 12, 1.6)

def basket():
    s = Spr(28, 18); s.disc(13.5, 10, 12, 6, "wood4"); s.disc(13.5, 8, 10, 4, "burg1"); s.disc(13.5, 9, 9, 3, "burg3")
    for x in range(3, 25, 3): s.v_(x, 11, 3, "wood3"); s.v_(x+1, 12, 3, "wood5")
    s.outline(); return s.shadow(14, 16, 11, 1.4)

def mirror():
    s = Spr(22, 44); s.disc(10.5, 18, 9, 16, "amber1"); s.disc(10.5, 18, 7, 14, "water3"); s.disc(10, 17, 6, 12, "water4"); s.line(7, 22, 13, 10, "water5", 2); s.line(5, 41, 7, 30, "amber0", 2); s.line(16, 41, 14, 30, "amber0", 2); s.outline(); return s.shadow(11, 42, 8, 1.4)

def chalkboard():
    s = Spr(34, 30); s.rect(0, 0, 34, 28, "wood4"); s.h_(0, 0, 34, "wood5"); s.rect(3, 3, 28, 21, "green0"); s.h_(9, 6, 16, "cream3"); 
    for y, w in ((10, 12), (13, 15), (16, 10), (19, 13)): s.h_(6, y, w, "stone3"); s.h_(25, y, 3, "amber3")
    s.h_(0, 27, 34, "wood1"); s.rect(5, 24, 5, 1, "cream4"); return s

def cupshelf(w=58):
    s = Spr(w, 26); 
    for y in (11, 23): s.rect(0, y, w, 2, "wood4"); s.h_(0, y, w, "wood5"); s.h_(0, y+2, w, "wood1")
    for x in (3, w-5): s.v_(x, 13, 4, "amber0"); 
    return s

def globe():
    s = Spr(22, 34); s.disc(10.5, 11, 8.5, 8.5, "water3"); s.disc(9, 9, 6, 6, "water4"); s.rect(6, 6, 5, 4, "green4"); s.rect(11, 11, 5, 4, "green3"); s.set(8, 11, "green4"); s.rect(9, 20, 3, 8, "wood3"); s.rect(4, 28, 13, 3, "wood3"); s.h_(4, 28, 13, "wood5"); s.v_(19, 6, 10, "amber2"); s.outline(); return s.shadow(11, 32, 8, 1.4)

def bookstack(k=0):
    s = Spr(20, 18); r = random.Random(30+k); y = 14; n = 3+k % 3
    for i in range(n):
        c = r.choice(SPINES); x = 3+r.randint(0, 3); w = 11+r.randint(0, 2); s.rect(x, y-1, w, 3, c); s.h_(x, y-1, w, mix(c, "cream4", .3)); s.v_(x+w-1, y-1, 3, "cream3"); y -= 3
    s.outline(); return s.shadow(10, 16, 8, 1)

def desk(w=54):
    s = Spr(w, 34); s.rect(3, 12, w-6, 18, "wood2"); s.rect(3, 12, 13, 18, "wood3"); s.rect(w-16, 12, 13, 18, "wood3")
    for x in (5, w-14):
        for y in (14, 21): s.rect(x, y, 9, 5, "wood2"); s.h_(x, y, 9, "wood4"); s.set(x+4, y+2, "amber2")
    s.rect(0, 3, w, 10, "wood4"); s.h_(0, 3, w, "wood5"); s.h_(0, 11, w, "wood3"); s.h_(0, 12, w, "wood1")
    s.rect(w//2-8, 4, 14, 6, "cream3"); s.v_(w//2-1, 4, 6, "cream1"); s.rect(6, 1, 6, 5, "green2"); s.h_(6, 1, 6, "green4"); s.rect(8, 5, 2, 3, "amber1"); s.h_(12, 8, 5, "burg3"); s.line(w-14, 9, w-9, 3, "cream4")
    s.outline(); return s.shadow(w//2, 31, w//2-3, 1.6)

def longtable(w=64):
    s = Spr(w, 32); s.rect(4, 14, 4, 15, "wood2"); s.rect(w-8, 14, 4, 15, "wood2"); s.rect(1, 2, w-2, 13, "wood4"); s.h_(1, 2, w-2, "wood5"); s.rect(1, 14, w-2, 3, "wood2"); s.h_(1, 14, w-2, "wood3")
    for x, c in ((12, "burg2"), (w-22, "green2")): s.rect(x, 5, 11, 7, c); s.rect(x+1, 5, 4, 6, "cream3"); s.rect(x+6, 5, 4, 6, "cream3")
    s.rect(w//2-1, 4, 3, 3, "amber1"); s.rect(w//2-4, 0, 9, 4, "green3"); s.h_(w//2-4, 0, 9, "green4"); s.outline(); return s.shadow(w//2, 30, w//2-3, 1.6)

def ladder():
    s = Spr(18, 56); s.line(3, 54, 6, 1, "wood4", 2); s.line(13, 54, 11, 1, "wood3", 2); [s.h_(5, y, 8, "wood5") for y in range(7, 52, 7)]; return s.outline()

FLOWERS = {"rose": ("burg3", "burg2", "burg4"), "lavender": ("lav2", "lav1", "lav3"), "daisy": ("cream4", "cream2", "amber2"), "bluebell": ("water3", "night4", "water4"), "marigold": ("amber2", "amber1", "amber3"), "tulip": ("rose2", "rose1", "rose3")}
def bucket(seed, kinds):
    r = random.Random(seed); s = Spr(24, 32); 
    for i in range(16):
        k = FLOWERS[r.choice(kinds)]; x = 4+r.random()*15; y = 3+r.random()*11; s.line(12, 20, x+1, y+2, "green2"); 
        s.rect(x, y, 3, 3, k[0]); s.set(x, y, k[2]); s.set(x+2, y+2, k[1]); s.set(x+1, y+1, k[2])
        if i % 3 == 0: s.rect(x+2, y+4, 2, 1, "green4")
    pot(s, 6, 18, 12, 11, "stone3"); s.h_(6, 23, 12, "stone2"); s.outline(); return s.shadow(12, 30, 8, 1.4)

def flowerstand():
    s = Spr(66, 44); r = random.Random(12)
    for t in range(3):
        y = 12+t*10; s.rect(0+t, y+6, 64-t*2+2, 3, "wood4"); s.h_(t, y+6, 66-t*2, "wood5"); s.h_(t, y+8, 66-t*2, "wood2")
    for t in range(3):
        y = 12+t*10
        for x in range(3, 60, 10):
            k = FLOWERS[r.choice(list(FLOWERS))]; s.rect(x+1, y+1, 6, 5, "peach0"); s.h_(x+1, y+1, 6, "peach1")
            for q in range(7): a, b = x+r.randint(-1, 7), y-r.randint(0, 6); s.rect(a, b, 2, 2, r.choice([k[0], k[2], k[0], "green3"])); s.set(a, b+2, "green3")
    s.rect(1, 40, 3, 4, "wood3"); s.rect(62, 40, 3, 4, "wood3"); return s.outline()

def drybunch():
    s = Spr(14, 22); s.v_(6, 0, 5, "wood5"); r = random.Random(3)
    for i in range(9): x = r.randint(1, 11); s.line(6, 5, x, 15+r.randint(0, 5), "green4"); s.rect(x, 14+r.randint(0, 4), 2, 3, r.choice(["lav2", "rose2", "amber2", "lav1"]))
    s.h_(4, 5, 5, "burg3"); return s.outline()

def crate():
    s = Spr(22, 20); s.rect(1, 3, 20, 15, "wood4"); [s.h_(1, y, 20, "wood2") for y in (7, 12, 17)]; s.h_(1, 3, 20, "wood5"); s.rect(1, 3, 3, 15, "wood3"); s.rect(18, 3, 3, 15, "wood3"); s.outline(); return s.shadow(11, 18, 10, 1.2)

def coatrack():
    s = Spr(22, 48); s.rect(10, 3, 2, 40, "wood3"); s.v_(10, 3, 40, "wood4"); s.line(4, 44, 10, 38, "wood3", 2); s.line(17, 44, 11, 38, "wood3", 2); s.line(5, 6, 10, 9, "wood4"); s.line(16, 6, 11, 9, "wood4")
    s.rect(3, 9, 7, 17, "green2"); s.h_(4, 8, 5, "green3"); s.v_(3, 10, 15, "green3"); s.v_(9, 10, 15, "green1"); s.rect(13, 8, 4, 12, "burg3"); s.v_(16, 8, 12, "burg1"); s.outline(); return s.shadow(11, 46, 8, 1.3)

def curtaindoor():
    s = Spr(34, 50); s.rect(0, 0, 34, 50, "wood2"); s.rect(3, 4, 28, 46, "ink0")
    for x in range(3, 31): s.v_(x, 4, 45 if x % 6 else 44, ("lav0", "lav1", "lav1", "night3", "lav0", "night3")[x % 6])
    s.h_(0, 0, 34, "amber1"); s.h_(0, 3, 34, "wood0"); return s

def innerdoor():
    s = Spr(30, 48); s.rect(0, 0, 30, 48, "wood2"); s.rect(3, 3, 24, 45, "wood3"); s.v_(3, 3, 45, "wood4"); [s.rect(x, y, 9, 17, "wood2") or s.h_(x, y+16, 9, "wood4") for x in (5, 16) for y in (6, 27)]; s.rect(23, 25, 2, 2, "amber3"); return s

def garland(kind):
    s = Spr(120, 14); r = random.Random(8)
    for x in range(120):
        y = 2+int(6*math.sin((x % 40)/40*math.pi)); s.set(x, y, "green2" if kind != "paper" else "wood3"); 
        if kind == "ivy": s.set(x, y+1, r.choice(["green3", "green4", "green2"])); s.set(x, y+2, r.choice(["green3", None, "green2"]) or (0,0,0,0))
        if kind == "lights" and x % 6 == 3: s.rect(x, y+1, 2, 3, ("amber4", "rose3", "lav3", "amber3")[(x//6) % 4])
        if kind == "leaves" and x % 4 == 1: s.rect(x, y+1, 3, 3, r.choice(["amber1", "burg3", "amber2", "wood5"]))
        if kind == "paper" and x % 9 == 4: s.poly([(x-2, y+1), (x+4, y+1), (x+1, y+7)], ("burg3", "lav2", "amber2", "green4")[(x//9) % 4])
    return s

def pedestal():
    s = Spr(24, 34); s.rect(4, 16, 16, 15, "wood2"); s.rect(6, 18, 12, 11, "wood1"); s.frame(6, 18, 12, 11, "amber0"); s.rect(2, 13, 20, 4, "wood4"); s.h_(2, 13, 20, "wood5"); s.rect(2, 30, 20, 3, "wood3"); s.h_(9, 25, 6, "amber2"); s.outline(); return s.shadow(12, 32, 11, 1.4)

def dome():
    s = Spr(24, 34)
    for y in range(0, 14):
        for x in range(4, 20):
            d = ((x-11.5)/8)**2+((y-13)/13)**2
            if d <= 1: s.set(x, y, (170, 200, 230, 34 if d < .8 else 130))
    s.v_(6, 6, 5, (255, 255, 255, 150)); s.h_(3, 13, 18, "amber2"); return s

def orrery(f):
    s = Spr(60, 54); s.rect(27, 28, 5, 18, "amber0"); s.v_(27, 28, 18, "amber2"); s.disc(29.5, 47, 14, 4, "wood2"); s.disc(29.5, 46, 13, 3.4, "wood4")
    for rx, ry in ((26, 9), (18, 6)):
        for a in range(0, 360, 3): s.set(29.5+math.cos(math.radians(a))*rx, 20+math.sin(math.radians(a))*ry, "amber1")
    s.disc(29.5, 20, 6, 6, "amber2"); s.disc(28, 18, 3.5, 3.5, "amber4")
    for i, (rx, ry, q, c) in enumerate(((26, 9, 3, "lav2"), (18, 6, 2.4, "water4"), (26, 9, 2, "rose3"))):
        a = f/8*6.283+i*2.1; x, y = 29.5+math.cos(a)*rx, 20+math.sin(a)*ry; s.disc(x, y, q, q, c); s.set(x-1, y-1, "cream4")
    s.outline(); return s.shadow(30, 49, 18, 3)

def add_furniture(at):
    A = at.add
    for i in range(6): A(f"shelf{i}", bookshelf(32, 56, 10+i))
    for i in range(3): A(f"shelfw{i}", bookshelf(48, 56, 40+i))
    A("shelflow", bookshelf(40, 32, 77)); A("counter", counter()); A("counter_s", counter(64)); A("espresso", [espresso(f) for f in range(4)]); A("grinder", grinder()); A("cakedome", cakedome())
    A("table", table()); A("table_cloth", table("burg2")); A("chair", chair()); A("armchair", armchair()); A("armchair_g", armchair(("night1", "night2", "night3", "night4"))); A("sofa", sofa())
    A("fireplace", [fireplace(f) for f in range(5)]); A("piano", piano()); A("stool", stool()); A("gramophone", [gramophone(0), gramophone(1)])
    A("fern", fern()); A("ficus", ficus()); A("monstera", monstera()); A("hangplant", hangplant()); A("floorlamp", floorlamp()); A("hanglamp", hanglamp()); A("candle", [candle(0), candle(1)])
    A("rug_burg", rug(("burg1", "burg2", "burg3", "amber1"))); A("rug_moon", rug(("night1", "night2", "night3", "lav2"))); A("rug_moss", rug(("green1", "green2", "green3", "cream2")))
    A("rug_small", rug(("lav0", "night3", "lav1", "rose3"), 72, 40))
    for k in ("sea", "moon", "cat", "fern"): A("pic_"+k, picture(k))
    A("window", window()); A("cattree", cattree()); A("basket", basket()); A("mirror", mirror()); A("chalkboard", chalkboard()); A("cupshelf", cupshelf()); A("globe", globe())
    for i in range(3): A(f"stack{i}", bookstack(i))
    A("desk", desk()); A("longtable", longtable()); A("ladder", ladder()); A("flowerstand", flowerstand()); A("drybunch", drybunch()); A("crate", crate()); A("coatrack", coatrack()); A("curtaindoor", curtaindoor()); A("innerdoor", innerdoor())
    A("bucket0", bucket(1, ["rose", "tulip"])); A("bucket1", bucket(2, ["lavender", "bluebell"])); A("bucket2", bucket(3, ["daisy", "marigold"]))
    for k in ("ivy", "lights", "leaves", "paper"): A("garland_"+k, garland(k))
    A("pedestal", pedestal()); A("dome", dome()); A("orrery", [orrery(f) for f in range(8)])

if __name__ == "__main__":
    import sys
    at = Atlas(); add_furniture(at); sh, d = at.pack(640); bg = Spr(sh.w, sh.h, "#6b5a5c"); bg.paste(sh, 0, 0); bg.img().resize((sh.w*2, sh.h*2), 0).save(sys.argv[1]); print(sh.w, sh.h)
