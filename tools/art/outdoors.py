"""Village things: houses, trees, lamps, plants. Seasonal sprites end in _0 spring _1 summer _2 autumn _3 winter."""
from px import *
SNOW = ("#8d8cb8", "#bcbcd8", "#e2e2ee", "#f6f3f4")

def snowcap(s, depth=3, seed=1, roof=None):
    """Lay snow on every upward-facing edge."""
    r = random.Random(seed); src = s.a.copy()
    for x in range(s.w):
        y = 0; run = depth+r.choice([-1, 0, 0, 1])
        while y < s.h:
            if src[y, x, 3] == 255 and (y == 0 or src[y-1, x, 3] < 255):
                for k in range(run):
                    if y+k < s.h and src[y+k, x, 3] == 255: s.set(x, y+k, SNOW[3] if k < run-1 else SNOW[1])
                y += 8
            y += 1
    if roof: roofsnow(s, roof, seed)
    return s

def roofsnow(s, box, seed):
        src = s.a.copy(); x0, y0, x1, y1 = box; n = noise2(s.w, s.h, 9, seed)
        for y in range(y0, y1):
            for x in range(x0, x1):
                if src[y, x, 3] == 255 and n[y, x]*1.1-(y-y0)/(y1-y0)*.55 > .12: 
                    lum = int(src[y, x, 0])+int(src[y, x, 1])+int(src[y, x, 2]); s.set(x, y, SNOW[3] if lum > 250 else SNOW[2] if lum > 170 else SNOW[1])
        return s

def wall(s, x, y, w, h, kind, seed=0):
    r = random.Random(seed)
    if kind in ("brick", "stonewall"):
        cols = ["#7a3b3c", "#87443f", "#6d3439", "#93504a"] if kind == "brick" else ["stone2", "stone3", "#6f6878", "#7b7486"]
        bh, bw = (4, 8) if kind == "brick" else (6, 11); mort = "#4a2830" if kind == "brick" else "stone1"; s.rect(x, y, w, h, mort)
        for j, yy in enumerate(range(y, y+h, bh)):
            xx = x-(bw//2 if j % 2 else 0)
            while xx < x+w:
                ww = bw+(r.randint(-2, 2) if kind != "brick" else 0); c = r.choice(cols); a, b = max(x, xx), min(x+w, xx+ww-1); hh = min(bh-1, y+h-yy)
                if b > a: s.rect(a, yy, b-a, hh, c); s.h_(a, yy, b-a, mix(c, "cream4", .14))
                xx += ww
    else:
        c = {"plaster": "cream2", "rosewash": "#c99a94", "sage": "#94a383", "blue": "#7f8fae"}[kind]; s.rect(x, y, w, h, c); n = noise2(w, h, 7, seed+3)
        for j in range(h):
            for i in range(w):
                if n[j, i] > .66: s.set(x+i, y+j, mix(c, "cream4", .22))
                elif n[j, i] < .3: s.set(x+i, y+j, mix(c, "wood3", .16))
        b = "wood2"
        for xx in [x, x+w-4]+list(range(x+w//3, x+w-10, max(12, w//3))): s.rect(xx, y, 4, h, b); s.v_(xx, y, h, "wood3"); s.v_(xx+3, y, h, "wood1")
        for yy in (y, y+h//2): s.rect(x, yy, w, 3, b); s.h_(x, yy, w, "wood3"); s.h_(x, yy+2, w, "wood1")
    s.h_(x, y, w, "ink0"); s.rect(x, y+1, w, 3, (20, 14, 36, 90)) if False else None
    for yy in range(y, min(y+5, y+h)):
        for xx in range(x, x+w): s.set(xx, yy, dark(s.get(xx, yy), .42-(yy-y)*.07))
    s.rect(x, y+h-5, w, 5, "stone2"); s.h_(x, y+h-5, w, "stone4"); [s.v_(xx, y+h-4, 4, "stone1") for xx in range(x+7, x+w, 11)]; s.h_(x, y+h-1, w, "stone0")

def roof(s, x, y, w, h, c, seed=0, inset=10):
    r = random.Random(seed); a, b, d, e = c
    def span(yy): t = (yy-y)/h; i = int(inset*(1-t)); return x+i, x+w-i
    for yy in range(y, y+h):
        x0, x1 = span(yy); row = (yy-y)//6; k = (yy-y) % 6; off = 4 if row % 2 else 0
        for xx in range(x0, x1):
            q = (xx+off)//8; cc = random.Random(q*31+row*17+seed).choice([b, b, d, b, mix(b, a, .4)]); m = (xx+off) % 8
            if k == 5 or (m == 0 and k > 0): cc = a
            elif k == 0: cc = mix(cc, e, .5)
            elif k == 4 and m in (1, 7): cc = a
            s.set(xx, yy, cc)
    x0, x1 = span(y); s.rect(x0-1, y-2, x1-x0+2, 3, b); s.h_(x0-1, y-2, x1-x0+2, e)
    s.rect(x-1, y+h, w+2, 3, "wood3"); s.h_(x-1, y+h, w+2, "wood4"); s.h_(x-1, y+h+2, w+2, "wood1")

def pane(s, lit, x, y, w, h, arch=False, box=None, shutters=None):
    s.rect(x-2, y-2, w+4, h+4, "wood1"); s.frame(x-1, y-1, w+2, h+2, "wood3"); s.h_(x-1, y-1, w+2, "wood4")
    for yy in range(h):
        c = mix("water1", "lav1", yy/h*.6); g = mix("amber4", "amber2", yy/h)
        s.h_(x, y+yy, w, c); lit.h_(x, y+yy, w, g)
    s.line(x+2, y+h-4, x+min(w, h)-4, y+2, "water3") 
    for ss in (s, lit):
        if w > 9: ss.v_(x+w//2, y, h, "wood2")
        if h > 9: ss.h_(x, y+h//2, w, "wood2")
        if arch: ss.rect(x, y, 2, 1, "wood1"); ss.rect(x+w-2, y, 2, 1, "wood1")
    s.rect(x-3, y+h+2, w+6, 2, "stone4"); s.h_(x-3, y+h+3, w+6, "stone1")
    if shutters:
        c = shutters
        for xx in (x-7, x+w+2): s.rect(xx, y-1, 5, h+2, c); s.v_(xx, y-1, h+2, mix(c, "cream4", .2)); [s.h_(xx+1, yy, 3, dark(c, .3)) for yy in range(y+1, y+h, 3)]
    if box:
        r = random.Random(x*7+y); s.rect(x-3, y+h+2, w+6, 5, "wood3"); s.h_(x-3, y+h+2, w+6, "wood4")
        for xx in range(x-3, x+w+3, 2): s.rect(xx, y+h-r.randint(0, 2), 2, 3, r.choice(["green3", "green4", "green2"])); (s.rect(xx, y+h-r.randint(0, 3), 2, 2, r.choice(box)))

def door(s, lit, x, y, w, h, c, glass=True):
    s.rect(x-3, y-3, w+6, h+3, "wood1"); s.rect(x-2, y-2, w+4, h+2, "wood3"); s.h_(x-2, y-2, w+4, "wood5"); s.rect(x, y, w, h, c); s.v_(x, y, h, mix(c, "cream4", .25)); s.v_(x+w-1, y, h, dark(c, .4))
    if glass:
        s.rect(x+3, y+3, w-6, h//2-2, "water2"); lit.rect(x+3, y+3, w-6, h//2-2, "amber3"); 
        for ss in (s, lit): ss.v_(x+w//2, y+3, h//2-2, dark(c, .3))
    s.frame(x+3, y+h//2+4, w-6, h//2-7, dark(c, .35)); s.rect(x+w-4, y+h//2+1, 2, 2, "amber3")
    s.rect(x-4, y+h, w+8, 3, "stone4"); s.h_(x-4, y+h, w+8, "stone5"); s.h_(x-4, y+h+2, w+8, "stone1")

def ivy(s, x, y, w, h, seed, dens=1.0, season=1):
    r = random.Random(seed); cols = [["green3", "green4", "green2"], ["green2", "green3", "green1"], ["burg2", "burg3", "amber1", "green2"], ["wood2", "wood3", "green1"]][season]
    for i in range(int(w*h/7*dens*(.5 if season == 3 else 1))):
        t = r.random()**1.6; xx = x+r.random()*w*(1-.4*t); yy = y+t*h
        if s.get(int(xx), int(yy))[3]: c = r.choice(cols); s.rect(xx, yy, 2, 2, c); s.set(xx, yy, mix(c, "cream4", .16))

def chimney(s, x, y, h=16): wall(s, x, y, 10, h, "brick", 4); s.rect(x-1, y-2, 12, 3, "stone3"); s.h_(x-1, y-2, 12, "stone4")

GLYPH = {}
def sign_icon(s, x, y, k):
    """A little hanging sign so shops read at a glance without text."""
    s.h_(x-2, y, 18, "ink1"); s.v_(x+2, y, 4, "ink1"); s.v_(x+11, y, 4, "ink1"); s.rect(x, y+4, 14, 13, "wood2"); s.rect(x+1, y+5, 12, 11, "cream3"); s.h_(x+1, y+15, 12, "cream1")
    X, Y = x+2, y+6
    if k == "cup": s.rect(X+1, Y+3, 6, 5, "burg2"); s.rect(X+7, Y+4, 2, 3, "burg2"); s.set(X+7, Y+5, "cream3"); s.set(X+3, Y+1, "wood3"); s.set(X+5, Y, "wood3")
    if k == "book": s.rect(X, Y+1, 4, 7, "burg2"); s.rect(X+5, Y+1, 4, 7, "burg2"); s.rect(X+1, Y+1, 3, 5, "cream4"); s.rect(X+5, Y+1, 3, 5, "cream4"); s.v_(X+4, Y+1, 7, "burg1")
    if k == "flower": s.v_(X+4, Y+5, 4, "green3"); s.disc(X+4, Y+3, 3, 3, "rose2"); s.rect(X+4, Y+3, 1, 1, "amber3"); s.set(X+2, Y+6, "green3")
    if k == "moon": s.disc(X+4, Y+4, 4, 4, "lav1"); s.disc(X+6, Y+3, 3, 3, "cream3")

def house(w, wallh, roofh, walls, roofc, seed, feats, season):
    H = wallh+roofh+14; s = Spr(w+8, H); lit = Spr(w+8, H); x = 4; wy = H-wallh-3
    for f in feats:
        if f[0] == "chimney": chimney(s, x+f[1], f[2] if len(f) > 2 else 3, 18)
    wall(s, x+4, wy, w-8, wallh, walls, seed)
    roof(s, x, wy-roofh, w, roofh, roofc, seed)
    if season == 3: roofsnow(s, (0, wy-roofh, w+8, wy), seed)
    lights = []
    for f in feats:
        k = f[0]
        if k == "win": pane(s, lit, x+f[1], wy+f[2], f[3], f[4], **(f[5] if len(f) > 5 else {})); lights.append((x+f[1]+f[3]//2, wy+f[2]+f[4]//2))
        if k == "door": door(s, lit, x+f[1], H-3-f[2], 16, f[2], f[3], f[4] if len(f) > 4 else True)
        if k == "sign": sign_icon(s, x+f[1], wy+f[2], f[3])
        if k == "awning":
            ax, ay, aw = x+f[1], wy+f[2], f[3]; c1, c2 = f[4]
            for yy in range(9):
                for xx in range(-yy//3, aw+yy//3): cc = c1 if ((xx+40)//6) % 2 else c2; s.set(ax+xx, ay+yy, mix(cc, "cream4", .2) if yy == 0 else cc)
            for xx in range(-3, aw+3): s.set(ax+xx, ay+9, dark(c1 if ((xx+40)//6) % 2 else c2, .3)); (s.set(ax+xx, ay+10, dark(c1 if ((xx+40)//6) % 2 else c2, .3)) if (xx+40) % 6 in (2, 3) else None)
        if k == "dormer":
            dx, dy = x+f[1], wy-roofh+f[2]; s.rect(dx, dy+8, 20, 16, walls == "brick" and "#7a3b3c" or "cream2"); s.poly([(dx-3, dy+9), (dx+10, dy-3), (dx+23, dy+9)], roofc[1]); s.line(dx-3, dy+9, dx+10, dy-2, roofc[3]); s.line(dx+10, dy-2, dx+22, dy+9, roofc[0]); pane(s, lit, dx+5, dy+11, 10, 9); lights.append((dx+10, dy+15))
        if k == "ivy": ivy(s, x+f[1], wy+f[2], f[3], f[4], seed+f[1], season=season)
        if k == "gable":
            gx, gw, gh = x+f[1], f[2], f[3]; base = wy; s.poly([(gx, base), (gx+gw//2, base-gh), (gx+gw, base)], "cream2" if walls != "brick" and walls != "stonewall" else "#7b7486" if walls == "stonewall" else "#7a3b3c")
            for t in (0, 1, 2): s.line(gx-3, base+1-t, gx+gw//2, base-gh-2-t, roofc[1 if t else 0], 2); s.line(gx+gw//2, base-gh-2-t, gx+gw+2, base+1-t, roofc[1 if t else 0], 2)
            s.line(gx-3, base-2, gx+gw//2, base-gh-5, roofc[3])
            if len(f) > 4 and f[4] == "rose":
                cx, cy = gx+gw//2, base-gh//2+3; s.disc(cx, cy, 8, 8, "stone1"); 
                for a in range(0, 360, 6):
                    for q in range(1, 7): s.set(cx+math.cos(math.radians(a))*q, cy+math.sin(math.radians(a))*q, ("water3", "rose2", "lav2", "amber2")[(a//45) % 4]); lit.set(cx+math.cos(math.radians(a))*q, cy+math.sin(math.radians(a))*q, ("water5", "rose4", "lav4", "amber4")[(a//45) % 4])
                for ss in (s, lit): ss.disc(cx, cy, 1.5, 1.5, "amber4"); ss.v_(cx, cy-6, 13, "stone1"); ss.h_(cx-6, cy, 13, "stone1")
                lights.append((cx, cy))
        if k == "columns":
            for cx in f[1]: s.rect(x+cx, wy+4, 6, wallh-6, "stone4"); s.v_(x+cx, wy+4, wallh-6, "stone5"); s.v_(x+cx+5, wy+4, wallh-6, "stone2"); s.rect(x+cx-1, wy+3, 8, 3, "stone5"); s.rect(x+cx-1, H-7, 8, 4, "stone4"); s.h_(x+cx-1, H-4, 8, "stone1")
        if k == "books":
            r = random.Random(4)
            for xx in range(f[3]//3): c = r.choice(["burg3", "green3", "lav2", "amber1", "cream3", "water3"]); hh = r.randint(4, 7); s.rect(x+f[1]+xx*3, wy+f[2]-hh, 2, hh, c); lit.rect(x+f[1]+xx*3, wy+f[2]-hh, 2, hh, dark(c, .2))
        if k == "cups":
            for i in range(f[3]): s.rect(x+f[1]+i*7, wy+f[2]-4, 4, 4, ("cream3", "rose3", "lav3")[i % 3]); lit.rect(x+f[1]+i*7, wy+f[2]-4, 4, 4, "burg2")
    s.outline(.7); on = s.copy(); on.paste(lit, 0, 0)
    if season == 3:
        for q in (s, on): snowcap(q, 4, seed)
    return s, on, lights

BR = ("burg0", "burg1", "burg2", "burg3"); GR = ("green0", "green1", "green2", "green3"); NR = ("night0", "night2", "night3", "night4"); WR = ("wood0", "wood2", "wood3", "wood4"); LR = ("ink1", "lav0", "lav1", "lav2")
FB = ["rose2", "rose3", "burg3", "cream4"]; LB = ["lav2", "lav3", "rose3"]
HOUSES = {
 "cafe": (136, 50, 46, "brick", GR, 1, [("chimney", 104, 2), ("dormer", 26, 14), ("dormer", 84, 14), ("win", 12, 14, 34, 20, {}), ("cups", 15, 34, 4), ("win", 86, 14, 34, 20, {}), ("cups", 89, 34, 4), ("awning", 8, 4, 42, ("burg2", "cream3")), ("awning", 82, 4, 42, ("burg2", "cream3")), ("door", 58, 32, "green2"), ("sign", 59, -12, "cup"), ("ivy", 124, 0, 9, 44), ("ivy", 4, 0, 8, 26)]),
 "bookshop": (112, 48, 48, "sage", BR, 2, [("chimney", 12), ("dormer", 46, 16), ("win", 12, 12, 30, 22, {}), ("books", 13, 34, 28), ("win", 72, 12, 28, 22, {}), ("books", 73, 34, 26), ("door", 49, 32, "burg2"), ("sign", 50, -14, "book"), ("ivy", 4, -2, 10, 46)]),
 "flowers": (104, 46, 44, "rosewash", LR, 3, [("dormer", 42, 13), ("win", 10, 13, 26, 16, {"box": FB}), ("win", 68, 13, 26, 16, {"box": LB}), ("awning", 7, 4, 32, ("green3", "cream3")), ("awning", 65, 4, 32, ("green3", "cream3")), ("door", 44, 31, "lav1"), ("sign", 45, -14, "flower"), ("ivy", 92, -4, 10, 44)]),
 "library": (184, 66, 46, "stonewall", NR, 4, [("win", 14, 14, 16, 34, {"arch": 1}), ("win", 42, 14, 16, 34, {"arch": 1}), ("win", 126, 14, 16, 34, {"arch": 1}), ("win", 154, 14, 16, 34, {"arch": 1}), ("gable", 60, 64, 44, "rose"), ("columns", (66, 108)), ("door", 84, 38, "wood3"), ("ivy", 4, -4, 14, 60), ("ivy", 168, -4, 12, 40)]),
 "house_a": (88, 44, 42, "plaster", WR, 5, [("chimney", 62), ("win", 10, 14, 14, 14, {"shutters": "green2", "box": FB}), ("win", 62, 14, 14, 14, {"shutters": "green2", "box": FB}), ("door", 36, 30, "wood4"), ("dormer", 34, 12), ("ivy", 4, 0, 6, 30)]),
 "house_b": (96, 44, 44, "blue", BR, 6, [("chimney", 14), ("win", 40, 14, 14, 14, {"shutters": "burg2"}), ("win", 70, 14, 14, 14, {"shutters": "burg2", "box": LB}), ("door", 12, 30, "burg3"), ("dormer", 60, 12), ("ivy", 86, -2, 8, 42)]),
 "house_c": (80, 42, 42, "rosewash", GR, 7, [("chimney", 54), ("win", 8, 13, 14, 14, {"shutters": "lav0", "box": FB}), ("win", 57, 13, 14, 14, {"shutters": "lav0"}), ("door", 33, 30, "green3"), ("dormer", 30, 12)]),
}

FOL = {  # dark -> light foliage tones per season
 "oak": [("#2c4a35", "#477146", "#6f9a58", "#a3be78"), ("#1b352c", "#2c5540", "#457450", "#6f9a5f"), ("#5a2430", "#8f3d35", "#c0693a", "#e3a04c"), None],
 "maple": [("#3a4a3c", "#5d7f54", "#8aa868", "#bccb8a"), ("#1c3a34", "#2c5c4c", "#42805f", "#76a672"), ("#4a1a2c", "#7a283d", "#a84444", "#d0705a"), None],
 "cherry": [("#8f4a63", "#c27f92", "#e3aeb0", "#f7d8d2"), ("#22402f", "#3b6446", "#5a8656", "#8db070"), ("#6a3328", "#a35a35", "#d08a45", "#f0bd6a"), None],
}
def foliage(s, blobs, tones, seed):
    r = random.Random(seed); n = noise2(s.w, s.h, 3, seed)
    for cx, cy, q in blobs:
        for y in range(int(cy-q)-1, int(cy+q)+2):
            for x in range(int(cx-q)-1, int(cx+q)+2):
                if not (0 <= x < s.w and 0 <= y < s.h): continue
                dx, dy = (x-cx)/q, (y-cy)/(q*.86); d = dx*dx+dy*dy
                if d > 1-(n[y, x]-.5)*.5: continue
                l = (-dx*.45-dy*.85)*.6+.42+(n[y, x]-.5)*.75; s.set(x, y, tones[0 if l < .16 else 1 if l < .46 else 2 if l < .82 else 3])

def tree(kind, season, v):
    s = Spr(60, 76); r = random.Random(v*9+3); x = 29; t = FOL[kind][season]
    s.poly([(x-3, 46), (x+4, 46), (x+5, 68), (x+8, 72), (x-7, 72), (x-4, 68)], "wood2"); s.poly([(x-3, 46), (x, 46), (x-1, 70), (x-5, 71)], "wood3"); s.v_(x+3, 48, 20, "wood1"); s.v_(x-1, 52, 12, "wood4")
    if t:
        s.line(x, 50, x-10, 40, "wood2", 2); s.line(x+2, 50, x+12, 38, "wood2", 2)
        b = [(x-13, 40, 12), (x+13, 39, 12), (x, 44, 12), (x-15, 27, 12), (x+15, 26, 12), (x, 30, 14), (x-7, 15, 12), (x+8, 14, 11), (x, 22, 12)]
        foliage(s, [(a+r.randint(-2, 2), c+r.randint(-2, 2), q) for a, c, q in b], t, v*5+season)
    else:
        def br(x0, y0, a, L, w):
            x1, y1 = x0+math.cos(a)*L, y0+math.sin(a)*L; s.line(x0, y0, x1, y1, "wood3" if w > 1 else "wood2", w)
            if L > 5:
                for q in (-.5, .45): br(x1, y1, a+q+r.uniform(-.15, .15), L*.72, max(1, w-1))
        br(x, 48, -1.57, 13, 3); br(x-1, 50, -2.5, 11, 2); br(x+1, 48, -.65, 11, 2)
    s.outline(.6)
    if season == 3: snowcap(s, 2, v)
    return s.shadow(29, 72, 16, 3)

def pine(season):
    s = Spr(44, 78); x = 21; s.rect(x-2, 62, 5, 11, "wood2"); s.v_(x-2, 62, 11, "wood3")
    for i, (y, w, h) in enumerate(((44, 20, 22), (30, 16, 20), (17, 12, 18), (5, 8, 16))):
        for yy in range(h):
            ww = int(w*yy/h)+1+(1 if yy % 4 == 3 else 0)-(1 if yy % 4 == 0 else 0)
            for xx in range(-ww, ww+1):
                q = xx/max(1, ww); c = "green3" if q < -.45 and yy % 4 < 2 else "green2" if q < .25 else "green1"
                if yy > h-3 and (xx+yy) % 3 == 0: continue
                s.set(x+xx, y+yy, c if yy > 2 else "green3")
    s.outline(.6)
    if season == 3: snowcap(s, 3, 3)
    return s.shadow(21, 73, 13, 3)

def willow(season):
    s = Spr(84, 84); x = 41; r = random.Random(5); t = [("#3f5f3f", "#6a8f55", "#98b56c", "#c8d592"), ("#1f4035", "#35614a", "#568257", "#8bab6c"), ("#6d4a2c", "#a3743a", "#d0a04c", "#ecca78"), ("#5a4a52", "#7f7078", "#a99ca4", "#d8d3da")][season]
    s.poly([(x-5, 40), (x+5, 40), (x+6, 74), (x+11, 79), (x-10, 79), (x-6, 74)], "wood2"); s.poly([(x-5, 40), (x, 40), (x-2, 76), (x-8, 78)], "wood3")
    if season != 3: foliage(s, [(x-16, 26, 15), (x+16, 25, 15), (x, 18, 16), (x, 30, 14)], t, 8)
    for i in range(70 if season != 3 else 34):
        a = r.uniform(-34, 34); y0 = 14+abs(a)*.55+r.randint(0, 8); L = r.randint(22, 44)-abs(a)*.1; c = t[r.choice([0, 1, 1, 2, 3])]
        for k in range(int(L)):
            xx = x+a+math.sin(k/9)*1.5*(1 if a > 0 else -1)
            if k % 5 != 4: s.set(xx, y0+k, c)
        if season == 3: s.line(x, 44, x+a*.55, y0+4, "wood3"); s.line(x+a*.55, y0+4, x+a, y0, "wood3")
    s.outline(.6); return s.shadow(41, 79, 24, 3)

def bush(season, fl=None):
    s = Spr(30, 24); t = FOL["oak"][season] or ("#24332f", "#3a4b41", "#556656", "#77836c"); foliage(s, [(9, 14, 7.5), (20, 14, 7.5), (14.5, 10, 8)], t, 3)
    if fl and season < 3:
        r = random.Random(6)
        for i in range(9): x, y = r.randint(5, 23), r.randint(5, 17); s.rect(x, y, 2, 2, fl); s.set(x, y, mix(fl, "cream4", .5))
    s.outline(.6); 
    if season == 3: snowcap(s, 3, 2)
    return s.shadow(15, 20, 12, 2)

def hedge(season):
    s = Spr(34, 30); t = [("#1f3a30", "#2f5540", "#4c7750", "#769b62"), ("#16261f", "#1f3a30", "#2f5540", "#4c7750"), ("#1f3a30", "#33523c", "#5b7446", "#94803f"), ("#1c2c2a", "#2a413a", "#436052", "#668072")][season]
    n = noise2(34, 30, 3, 9)
    for y in range(3, 27):
        for x in range(1, 33): 
            l = (.75 if y < 11 else .3)+(n[y, x]-.5)*.9; s.set(x, y, t[0 if l < .2 else 1 if l < .5 else 2 if l < .85 else 3])
    s.outline(.6)
    if season == 3: snowcap(s, 4, 4)
    return s

def lamp(on, season=1):
    s = Spr(18, 48); s.rect(8, 16, 2, 27, "ink1"); s.v_(8, 16, 27, "stone1"); s.rect(6, 41, 6, 3, "ink1"); s.h_(6, 41, 6, "stone2"); s.rect(5, 6, 8, 10, "ink1"); s.rect(6, 7, 6, 8, "amber3" if on else "night3"); s.rect(8, 9, 2, 5, "amber4" if on else "night4"); s.v_(9, 7, 2, "ink1"); s.h_(4, 5, 10, "ink1"); s.h_(6, 4, 6, "ink1"); s.h_(8, 3, 2, "ink1"); s.h_(4, 16, 10, "ink1"); s.h_(4, 21, 10, "ink1"); s.outline(.4)
    if season == 3: snowcap(s, 2, 1)
    return s.shadow(9, 44, 5, 1.4)

def bench(season=1):
    s = Spr(40, 26); 
    for y in (4, 8, 12): s.rect(3, y, 34, 3, "wood4"); s.h_(3, y, 34, "wood5"); s.h_(3, y+2, 34, "wood3")
    s.rect(2, 15, 36, 4, "wood4"); s.h_(2, 15, 36, "wood5"); s.h_(2, 18, 36, "wood2"); [s.rect(x, y, 3, h, "ink1") for x, y, h in ((4, 19, 5), (33, 19, 5), (2, 3, 13), (35, 3, 13))]; s.outline(.6)
    if season == 3: snowcap(s, 2, 1)
    return s.shadow(20, 23, 17, 1.6)

def fountain(f, season=1):
    s = Spr(76, 66); s.disc(37.5, 46, 35, 16, "stone1"); s.disc(37.5, 43, 35, 16, "stone3"); s.disc(37.5, 42, 34, 15, "stone4"); s.disc(37.5, 43, 30, 12, "stone2"); ice = season == 3
    s.disc(37.5, 44, 29, 11, "water3" if not ice else "#a9bcd6"); s.disc(37.5, 45, 25, 9, "water2" if not ice else "#c3d2e4")
    r = random.Random(f*3+1)
    for i in range(12): 
        a = r.uniform(0, 6.28); q = r.uniform(.4, .95); s.h_(37+math.cos(a)*24*q, 45+math.sin(a)*8*q, r.randint(2, 5), "water4" if not ice else "cream4")
    s.rect(33, 20, 9, 26, "stone3"); s.v_(33, 20, 26, "stone5"); s.v_(41, 20, 26, "stone1"); s.disc(37.5, 22, 15, 5, "stone2"); s.disc(37.5, 20, 15, 5, "stone4"); s.disc(37.5, 20, 12, 3.4, "water3" if not ice else "#c3d2e4"); s.rect(35, 8, 5, 12, "stone3"); s.v_(35, 8, 12, "stone5"); s.disc(37.5, 7, 4, 3, "stone4")
    s.rect(36, 2, 3, 4, "stone4"); s.set(35, 1, "stone4"); s.set(39, 1, "stone4")   # a small stone cat's ears
    if not ice:
        for side in (-1, 1):
            for k in range(20):
                y = 21+k; x = 37.5+side*(13+math.sin(k/14)*3)
                if (k+f*2) % 5 != 0: s.set(x, y, "water5" if (k+f*2) % 5 == 1 else "water4"); s.set(x+side, y, "water4")
        for k in range(6): s.set(33-k//2, 8+k*2-(f % 2), "water4"); s.set(42+k//2, 8+k*2-(f % 2), "water4")
    for i in range(0, 70, 9):
        y = 57+int(-abs(i-35)**2/110); s.v_(3+i, y-6, 6, "stone1")
    s.outline(.5); 
    if ice: snowcap(s, 3, 3)
    return s.shadow(38, 60, 34, 3)

def willowisp(): pass

def shroom(g):
    s = Spr(18, 16); c = ("lav1", "lav2", "lav4") if not g else ("water3", "water4", "water5")
    for x, y, q in ((5, 6, 4), (12, 9, 3)): s.rect(x-1, y, 2, 14-y, "cream3"); s.disc(x-.5, y, q, q*.7, c[1]); s.h_(x-q+1, y+1, q*2-1, c[0]); s.set(x-2, y-1, c[2]); s.set(x+1, y-1, c[2])
    return s.outline(.55)

def plant(k, season=1):
    """Small wild plants that sway."""
    s = Spr(14, 16); r = random.Random(hash(k) % 99 if False else sum(map(ord, k)))
    if k == "lavender":
        for x in (3, 6, 8, 11): s.v_(x, 6, 9, "green3"); s.rect(x-(x % 2), 2+x % 3, 2, 6, "lav2"); s.set(x, 2+x % 3, "lav3"); s.set(x-1, 6, "lav1")
    elif k == "reeds":
        for x, h in ((2, 9), (5, 13), (8, 11), (11, 7)): s.v_(x, 16-h, h, "green3"); s.rect(x, 16-h, 1, 4, "wood3") if h > 8 else None; s.set(x+1, 10, "green4")
    elif k == "grass":
        for x, h in ((3, 5), (5, 8), (7, 6), (9, 9), (11, 5)): s.v_(x, 16-h, h, "green3" if x % 2 else "green4"); s.set(x+(1 if x > 6 else -1), 16-h, "green4")
    elif k == "flowers":
        for x, y, c in ((3, 6, "rose3"), (7, 3, "cream4"), (11, 7, "lav3")): s.v_(x, y+2, 14-y, "green3"); s.rect(x-1, y, 3, 3, c); s.set(x, y+1, "amber3")
    return s.outline(.6)

def signpost():
    s = Spr(34, 40); s.rect(15, 6, 4, 30, "wood3"); s.v_(15, 6, 30, "wood4"); s.poly([(3, 8), (26, 8), (31, 12), (26, 16), (3, 16)], "wood4"); s.h_(3, 8, 23, "wood5"); s.poly([(31, 19), (9, 19), (4, 23), (9, 27), (31, 27)], "wood4"); s.h_(9, 19, 22, "wood5"); s.h_(8, 12, 14, "wood2"); s.h_(12, 23, 14, "wood2"); s.outline(); return s.shadow(17, 36, 6, 1.4)

def stall():
    s = Spr(72, 62); 
    for x in (4, 65): s.rect(x, 14, 3, 44, "wood3"); s.v_(x, 14, 44, "wood4")
    s.rect(4, 38, 64, 18, "wood3"); s.h_(4, 38, 64, "wood5"); [s.v_(x, 41, 15, "wood2") for x in range(12, 66, 9)]; s.rect(2, 34, 68, 5, "wood4"); s.h_(2, 34, 68, "wood5")
    r = random.Random(4)
    s.rect(8, 27, 7, 8, "burg2"); s.rect(9, 24, 5, 3, "burg3"); s.disc(24, 30, 4, 4, "water3"); s.rect(33, 26, 9, 9, "amber1"); s.frame(33, 26, 9, 9, "amber3"); s.rect(47, 29, 5, 6, "cream3"); s.rect(48, 26, 3, 3, "green3"); s.rect(56, 27, 8, 3, "lav1"); s.rect(57, 30, 7, 5, "green2")
    for y in range(4, 20):
        q = (y-4)//4
        for x in range(4-q, 68+q): c = "lav1" if (x+60)//8 % 2 else "cream3"; s.set(x, y, mix(c, "cream4", .2) if y == 4 else dark(c, .25) if y > 17 else c)
    for x in range(0, 72, 8): s.rect(x+1, 20, 6, 2, dark("lav1" if (x+60)//8 % 2 else "cream3", .25))
    s.outline(.6); return s.shadow(36, 58, 32, 2)

def arch(season):
    s = Spr(52, 58); 
    for a in range(180, 361, 2):
        for q in (22, 21): s.set(25.5+math.cos(math.radians(a))*q, 26+math.sin(math.radians(a))*q, "wood3")
    for x in (3, 4, 46, 47): s.v_(x, 26, 30, "wood3")
    r = random.Random(3); t = [["green3", "green4", "rose3", "rose2"], ["green2", "green3", "rose2", "cream3"], ["amber1", "burg3", "green2", "burg2"], ["wood2", "green1", "stone4", "cream4"]][season]
    for i in range(230):
        a = r.uniform(160, 380); q = r.uniform(18, 25)
        if a < 180 or a > 360: x = (4 if a < 180 else 47)+r.randint(-4, 4); y = r.uniform(26, 54)
        else: x, y = 25.5+math.cos(math.radians(a))*q, 26+math.sin(math.radians(a))*q
        s.rect(x, y, 2, 2, r.choice(t))
    return s.outline(.6)

def fence():
    s = Spr(32, 18)
    for x in (2, 12, 22): s.rect(x, 3, 4, 13, "wood4"); s.v_(x, 3, 13, "wood5"); s.h_(x+1, 2, 2, "wood5"); s.v_(x+3, 4, 12, "wood2")
    for y in (6, 11): s.rect(0, y, 32, 2, "wood3"); s.h_(0, y, 32, "wood5")
    return s.outline()

def postbox():
    s = Spr(18, 32); s.rect(8, 14, 3, 15, "wood3"); s.v_(8, 14, 15, "wood4"); s.rect(3, 4, 13, 11, "burg2"); s.h_(4, 3, 11, "burg3"); s.h_(3, 4, 13, "burg4"); s.rect(5, 8, 8, 1, "ink0"); s.v_(15, 5, 10, "burg1"); s.rect(16, 2, 1, 5, "amber2"); s.outline(); return s.shadow(9, 29, 5, 1.3)

def paperlantern(f): 
    s = Spr(12, 18); c = ("amber2", "amber3", "amber4")[f]; s.disc(5.5, 7, 4.6, 5.5, c); s.disc(5, 6, 2.6, 3.4, "amber4"); s.h_(3, 1, 6, "burg2"); s.h_(3, 13, 6, "burg2"); s.v_(5, 14, 3, "burg3"); s.v_(2, 5, 4, "amber1"); s.v_(9, 5, 4, "amber1"); return s

def ivydoor(o):
    s = Spr(40, 52); s.disc(19.5, 20, 15, 17, "stone2"); s.rect(5, 20, 30, 32, "stone2"); s.disc(19.5, 20, 12, 14, "lav0"); s.rect(8, 20, 24, 32, "lav0")
    for x in range(9, 32, 5): s.v_(x, 10, 42, "night3")
    s.disc(19.5, 19, 4, 4, "amber1"); s.disc(19.5, 19, 2.6, 2.6, "amber4" if o else "night2"); s.rect(26, 32, 2, 3, "amber3"); s.h_(9, 40, 22, "ink1"); s.h_(9, 26, 22, "ink1"); s.outline()
    if not o: 
        r = random.Random(1)
        for i in range(240): x, y = r.randint(2, 36), r.randint(0, 50); c = r.choice(["green1", "green2", "green3"]); s.rect(x, y, 3, 2, c); s.set(x, y, "green3")
    return s

def lily(): 
    s = Spr(24, 12)
    for x, y, q in ((7, 6, 5), (17, 5, 4), (14, 9, 3)): s.disc(x, y, q, q*.55, "green3"); s.h_(x-q+2, y-1, q, "green4"); s.line(x, y, x+q, y-1, "water2")
    s.rect(6, 3, 3, 2, "rose3"); s.set(7, 2, "rose4"); return s

def well(): pass
def gardenwall():
    s = Spr(42, 42); wall(s, 1, 4, 40, 37, "stonewall", 8); s.rect(0, 1, 42, 5, "stone3"); s.h_(0, 1, 42, "stone5"); s.h_(0, 5, 42, "stone1"); ivy(s, 0, 0, 42, 34, 4, 1.3); return s.outline()
def barrel():
    s = Spr(20, 26); s.disc(9.5, 5, 7, 3, "wood2"); s.rect(2, 5, 15, 16, "wood4"); s.v_(1, 9, 8, "wood4"); s.v_(17, 9, 8, "wood3"); [s.v_(x, 6, 15, "wood3") for x in (5, 9, 13)]; s.h_(2, 9, 15, "stone1"); s.h_(2, 17, 15, "stone1"); s.disc(9.5, 5, 7, 2.6, "wood5"); s.disc(9.5, 5, 5.5, 1.8, "water2"); s.outline(); return s.shadow(10, 22, 8, 1.6)

def add_outdoors(at, meta):
    A = at.add
    for n, spec in HOUSES.items():
        for se in ((1, 2, 3)):
            s, on, li = house(*spec[:6], spec[6], se); A(f"{n}_{se}", [s, on]) if s.w*2 <= 1024 else None
            meta[n] = li
    for k in FOL:
        for se in range(4): A(f"{k}_{se}", tree(k, se, {"oak": 1, "maple": 2, "cherry": 3}[k]))
    for se in range(4): A(f"pine_{se}", pine(se)); A(f"willow_{se}", willow(se)); A(f"bush_{se}", bush(se)); A(f"rosebush_{se}", bush(se, "rose2")); A(f"hedge_{se}", hedge(se)); A(f"arch_{se}", arch(se))
    A("lamp_1", [lamp(0), lamp(1)]); A("lamp_3", [lamp(0, 3), lamp(1, 3)]); A("bench_1", bench()); A("bench_3", bench(3)); A("fountain_1", [fountain(f) for f in range(5)]); A("fountain_3", [fountain(0, 3)])
    A("shroom", [shroom(0), shroom(1)]); [A("plant_"+k, plant(k)) for k in ("lavender", "reeds", "grass", "flowers")]
    A("signpost", signpost()); A("stall", stall()); A("fence", fence()); A("postbox", postbox()); A("paperlantern", [paperlantern(f) for f in range(3)]); A("ivydoor", [ivydoor(0), ivydoor(1)]); A("lily", lily()); A("barrel", barrel()); A("gardenwall", gardenwall())

if __name__ == "__main__":
    import sys
    at = Atlas(); add_outdoors(at, {}); sh, d = at.pack(1024); bg = Spr(sh.w, sh.h, "green3"); bg.paste(sh, 0, 0); im = bg.img(); im.resize((sh.w*3//2, sh.h*3//2), 0).save(sys.argv[1]); print(sh.w, sh.h)
