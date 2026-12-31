"""16x16 item icons, café cups, museum curios, and interface pieces."""
from px import *
from furniture import FLOWERS

def ic(): return Spr(16, 16)
def book(c, band="amber2"):
    s = ic(); s.rect(3, 2, 10, 12, c); s.v_(3, 2, 12, mix(c, "cream4", .25)); s.rect(4, 12, 9, 2, "cream3"); s.h_(4, 13, 9, "cream1"); s.h_(6, 4, 5, band); s.h_(6, 8, 5, band); s.rect(7, 5, 3, 2, band); return s.outline()
def paper(c="cream3", seal=None, fold=False):
    s = ic(); s.poly([(3, 2), (13, 1), (13, 14), (4, 14)], c); [s.h_(5, y, 6-(y % 3), mix(c, "wood3", .55)) for y in (4, 6, 8, 10)]; s.set(12, 13, "cream1"); 
    if seal: s.disc(10, 12, 2, 2, seal); s.set(9, 11, mix(seal, "cream4", .4))
    return s.outline()
def envelope(c="cream3", seal="burg3"):
    s = ic(); s.rect(1, 4, 14, 9, c); s.line(1, 4, 8, 9, "cream1"); s.line(14, 4, 8, 9, "cream1"); s.h_(1, 12, 14, "cream1"); s.disc(7.5, 9, 1.6, 1.6, seal); return s.outline()
def frag():
    s = ic(); s.poly([(3, 4), (7, 3), (13, 5), (12, 9), (13, 12), (8, 11), (3, 13), (4, 8)], "cream2"); s.poly([(4, 4), (8, 4), (12, 5), (11, 9), (8, 10), (4, 11)], "cream3"); s.h_(5, 6, 6, "lav0"); s.h_(6, 8, 4, "lav0"); return s.outline()
def bookmark(c):
    s = ic(); s.poly([(5, 1), (11, 1), (11, 12), (8, 10), (5, 13)], c); s.v_(5, 1, 12, mix(c, "cream4", .3)); s.disc(8, 5, 1.5, 1.5, "amber3"); s.line(8, 0, 11, 0, "amber2"); return s.outline()
def flower(k):
    a, b, l = FLOWERS[k] if k in FLOWERS else k; s = ic(); s.line(8, 15, 7, 7, "green3"); s.rect(9, 10, 3, 2, "green4"); s.rect(4, 12, 3, 2, "green3")
    if k == "lavender": [s.rect(6+(i % 2)*2, 1+i*2, 2, 2, a if i % 2 else l) for i in range(5)]; s.v_(7, 1, 9, b)
    elif k == "bluebell": s.poly([(4, 3), (11, 3), (12, 9), (3, 9)], a); s.h_(5, 3, 5, l); s.h_(3, 9, 9, b); s.set(4, 10, a); s.set(7, 10, a); s.set(11, 10, a)
    elif k == "tulip": s.poly([(4, 2), (6, 4), (8, 1), (10, 4), (12, 2), (12, 8), (4, 8)], a); s.v_(5, 4, 3, l); s.h_(5, 8, 6, b)
    else:
        for dx, dy in ((-3, 0), (3, 0), (0, -3), (0, 3), (-2, -2), (2, 2), (2, -2), (-2, 2)): s.disc(7.5+dx, 6+dy, 1.5, 1.5, a if (dx+dy) % 2 else l if k == "daisy" and 0 else a)
        s.disc(7.5, 6, 2, 2, b); s.set(7, 5, l); s.set(5, 3, l); s.disc(7.5, 6, 1, 1, "amber3" if k != "marigold" else "burg3")
    return s.outline()
def jar(c, lid="wood4"):
    s = ic(); s.rect(4, 4, 8, 10, "#c9d3da"); s.rect(4, 7, 8, 7, c); s.v_(5, 5, 8, mix(c, "cream4", .55)); s.rect(5, 2, 6, 2, lid); s.rect(5, 9, 6, 3, "cream3"); s.h_(6, 10, 4, "wood3"); return s.outline()

def cup(body, trim, motif=None, big=False):
    s = ic(); s.h_(2, 14, 12, trim); s.h_(4, 15, 8, dark(trim, .4)); s.poly([(3, 5), (12, 5), (11, 12), (10, 14), (5, 14), (4, 12)], body); s.v_(4, 6, 6, mix(body, "cream4", .5)); s.v_(11, 6, 5, dark(body, .25)); s.frame(12, 6, 3, 5, body); s.h_(3, 5, 10, trim); s.h_(4, 5, 8, "wood2"); s.h_(5, 5, 4, "wood4")
    if motif == "moon": s.disc(7.5, 9, 2, 2, "cream4"); s.disc(8.5, 8.5, 1.5, 1.5, body)
    if motif == "cat": s.rect(6, 8, 4, 3, "ink0"); s.set(6, 7, "ink0"); s.set(9, 7, "ink0"); s.set(7, 9, "amber3"); s.set(9, 9, "amber3")
    if motif == "stars": [s.set(x, y, "amber4") for x, y in ((6, 8), (9, 7), (8, 11), (6, 11), (10, 10))]
    if motif == "stripe": s.h_(4, 8, 8, trim); s.h_(4, 11, 8, trim)
    if motif == "flower": s.disc(7.5, 9, 1.6, 1.6, "rose2"); s.set(7, 9, "amber3"); s.set(5, 11, "green3"); s.set(10, 11, "green3")
    if motif == "wave": [s.set(x, 9+(x % 4 in (1, 2)), "water4") for x in range(4, 12)]
    if motif == "shell": s.poly([(5, 8), (10, 8), (7.5, 12)], "peach1"); s.v_(7, 8, 4, "peach3"); s.h_(6, 7, 4, "peach2")
    if motif == "crack": s.line(6, 6, 8, 9, "amber3"); s.line(8, 9, 7, 13, "amber3"); s.line(8, 9, 10, 10, "amber3")
    return s.outline()
CUPS = {"plain": ("cream3", "cream1"), "burgundy": ("burg3", "amber2"), "moon": ("night3", "lav2", "moon"), "cat": ("peach2", "burg2", "cat"), "stars": ("lav0", "amber2", "stars"), "stripe": ("cream4", "green3", "stripe"), "flower": ("rose4", "rose1", "flower"), "wave": ("cream3", "water2", "wave"), "shell": ("peach4", "peach1", "shell"), "kintsugi": ("stone2", "amber2", "crack")}

def add_items(at):
    A = lambda n, s: at.add("i_"+n, s)
    for k in FLOWERS: A(k, flower(k))
    s = ic(); s.poly([(2, 9), (6, 2), (13, 2), (13, 8), (7, 13)], "amber1"); s.line(3, 14, 12, 3, "burg2"); s.line(6, 10, 6, 5, "burg3"); s.line(8, 8, 12, 7, "burg3"); s.h_(7, 3, 5, "amber2"); A("leaf", s.outline())
    s = ic(); s.disc(7.5, 9, 4, 5, "wood5"); s.v_(6, 7, 5, "wood6"); s.rect(3, 4, 10, 4, "wood3"); s.h_(4, 4, 8, "wood4"); s.v_(8, 1, 3, "wood2"); A("acorn", s.outline())
    s = ic(); s.line(2, 14, 13, 2, "cream1"); s.poly([(4, 13), (4, 8), (11, 1), (14, 2), (13, 6), (7, 12)], "night3"); s.line(4, 13, 13, 3, "lav3"); s.line(5, 8, 10, 3, "lav1"); s.set(9, 9, "cream3"); A("feather", s.outline())
    s = ic(); s.disc(7.5, 7.5, 5.5, 5.5, "burg3"); s.disc(7.5, 7.5, 3.8, 3.8, "burg2"); [s.set(x, y, "ink0") for x in (6, 9) for y in (6, 9)]; s.h_(5, 3, 5, "burg4"); A("button", s.outline())
    s = ic(); [s.disc(7.5, 4+i*2, 2+i*.8 if i < 4 else 6-i*.3, 1.6, ("wood3", "wood4")[i % 2]) for i in range(5)]; [s.set(4+i*2, 5+i, "wood5") for i in range(4)]; A("pinecone", s.outline())
    s = ic(); s.disc(7.5, 9, 6, 4, "stone3"); s.disc(6, 8, 3.5, 2, "stone4"); s.line(3, 10, 12, 7, "cream4"); A("stone", s.outline())
    s = ic(); s.rect(6, 8, 4, 6, "cream3"); s.disc(7.5, 6, 6, 4, "lav1"); s.h_(3, 4, 7, "lav2"); [s.set(*p, "lav4") for p in ((5, 5), (9, 4), (11, 7), (7, 7))]; A("mushroom", s.outline())
    s = ic(); s.poly([(7, 0), (9, 5), (15, 6), (10, 9), (12, 15), (7, 11), (3, 15), (5, 9), (0, 6), (6, 5)], "amber3"); s.disc(7.5, 7.5, 2, 2, "amber4"); A("stardust", s.outline())
    s = ic(); s.frame(4, 1, 6, 6, "amber2"); s.rect(6, 7, 2, 8, "amber2"); s.rect(8, 11, 3, 1, "amber2"); s.rect(8, 13, 3, 1, "amber2"); s.v_(6, 7, 8, "amber3"); A("key", s.outline())
    s = ic(); s.disc(7.5, 7.5, 6, 6, "amber2"); s.disc(7.5, 7.5, 4.4, 4.4, "amber1"); s.disc(8, 7, 3, 3, "amber4"); s.disc(9.4, 6, 2.6, 2.6, "amber1"); s.h_(5, 2, 5, "amber4"); A("penny", s.outline())
    A("letter", envelope()); A("note", paper("cream2", "lav1")); A("journalpage", paper("peach3")); A("sheet", paper("cream4")); A("fragment", frag())
    s = Spr(16, 16); s.poly([(3, 2), (13, 1), (13, 14), (4, 14)], "cream4"); [s.h_(4, y, 9, "stone3") for y in (4, 6, 8, 11, 13)]; [s.rect(x, y, 2, 2, "ink0") or s.v_(x+1, y-3, 3, "ink0") for x, y in ((5, 6), (9, 8), (11, 5))]; A("sheet", s.outline())
    for i, c in enumerate(("burg2", "green2", "night3", "lav1", "amber1", "rose2", "water2", "wood3")): A(f"book{i}", book(c)); A(f"mark{i}", bookmark(c))
    for n, c in (("beans", "wood2"), ("chocolate", "wood1"), ("vanilla", "cream2"), ("cinnamon", "amber0"), ("honey", "amber2"), ("lavjar", "lav1"), ("ginger", "peach1"), ("pumpkin", "amber1"), ("rosejar", "rose2"), ("peach", "peach2")): A(n, jar(c, "burg2" if n in ("honey", "peach") else "wood4"))
    s = ic(); s.rect(4, 6, 7, 8, "cream4"); s.poly([(5, 2), (10, 2), (12, 6), (3, 6)], "water4"); s.rect(5, 9, 5, 3, "water3"); A("milk", s.outline())
    s = ic(); s.disc(6.5, 8, 5, 3, "water3"); s.poly([(10, 8), (15, 4), (15, 12)], "water3"); s.set(4, 7, "ink0"); s.h_(4, 6, 5, "water4"); s.v_(8, 6, 4, "water2"); A("treat", s.outline())
    s = ic(); s.frame(1, 5, 6, 6, "amber1"); s.frame(9, 5, 6, 6, "amber1"); s.h_(6, 6, 4, "amber2"); s.rect(2, 6, 4, 4, (160, 200, 220, 120)); s.rect(10, 6, 4, 4, (160, 200, 220, 120)); A("glasses", s.outline())
    s = ic(); s.rect(6, 5, 4, 10, "cream3"); s.v_(6, 5, 10, "cream4"); s.v_(9, 6, 9, "cream1"); s.rect(7, 1, 2, 3, "amber3"); s.set(8, 4, "ink0"); A("candle", s.outline())
    s = ic(); s.rect(5, 5, 6, 10, "green3"); s.v_(6, 6, 7, "green5"); s.rect(6, 2, 4, 3, "green3"); s.rect(6, 1, 4, 2, "wood5"); s.rect(6, 8, 4, 5, "cream3"); A("bottle", s.outline())
    s = ic(); s.rect(2, 3, 12, 11, "cream2"); s.line(3, 12, 7, 6, "burg3"); s.line(7, 6, 12, 9, "burg3"); s.set(12, 5, "burg3"); s.disc(5, 5, 1, 1, "green3"); A("childmap", s.outline())
    s = ic(); s.rect(3, 6, 10, 8, "burg3"); s.rect(2, 4, 12, 3, "burg4"); s.v_(7, 4, 10, "amber3"); s.v_(8, 4, 10, "amber2"); s.rect(5, 2, 2, 2, "amber3"); s.rect(9, 2, 2, 2, "amber3"); A("gift", s.outline())
    s = ic(); s.disc(7.5, 8, 6, 4.5, "cream2"); s.h_(3, 6, 8, "cream4"); s.disc(7.5, 8, 2, 1.5, "wood3"); A("bun", s.outline())
    for n, a in CUPS.items(): at.add("cup_"+n, cup(*a))
    # journal / HUD icons
    s = ic(); s.rect(2, 2, 12, 12, "burg2"); s.v_(2, 2, 12, "burg1"); s.v_(4, 2, 12, "burg3"); s.rect(3, 12, 11, 2, "cream3"); s.disc(9, 7, 2.5, 2.5, "amber2"); s.disc(10, 6.4, 1.8, 1.8, "burg2"); at.add("u_book", s.outline())
    s = ic(); s.rect(3, 6, 10, 8, "wood4"); s.rect(3, 6, 10, 4, "wood3"); s.frame(5, 2, 6, 4, "wood2"); s.rect(7, 9, 2, 2, "amber3"); at.add("u_bag", s.outline())
    s = ic(); s.poly([(1, 3), (5, 2), (10, 4), (15, 2), (15, 13), (10, 14), (5, 12), (1, 14)], "cream2"); s.v_(5, 2, 10, "cream1"); s.v_(10, 4, 10, "cream1"); s.line(3, 10, 8, 7, "burg3"); s.line(8, 7, 12, 9, "burg3"); at.add("u_map", s.outline())
    s = ic(); s.line(3, 13, 12, 2, "lav2", 2); s.poly([(5, 10), (8, 3), (14, 1), (12, 7), (7, 11)], "lav3"); s.line(3, 13, 12, 3, "cream4"); at.add("u_quill", s.outline())
    s = ic(); s.disc(7.5, 7.5, 5, 5, "stone3"); [s.rect(7.5+math.cos(a)*5.5-1, 7.5+math.sin(a)*5.5-1, 3, 3, "stone3") for a in [i*math.pi/4 for i in range(8)]]; s.disc(7.5, 7.5, 2, 2, "ink0"); at.add("u_gear", s.outline())
    s = ic(); s.rect(2, 9, 12, 5, "ink1"); s.disc(7.5, 8, 5, 4.4, "ink1"); s.rect(3, 2, 3, 4, "ink1"); s.rect(10, 2, 3, 4, "ink1"); s.set(5, 8, "amber3"); s.set(10, 8, "amber3"); s.set(5, 7, "amber3"); s.set(10, 7, "amber3"); s.h_(7, 10, 2, "rose2"); at.add("u_cat", s.outline())
    s = ic(); s.disc(7.5, 10.5, 4, 3.2, "burg3"); [s.disc(x, y, 1.5, 1.9, "burg3") for x, y in ((3, 6.5), (6, 3.6), (9.4, 3.6), (12.3, 6.5))]; s.h_(5, 9, 4, "burg4"); at.add("u_paw", s.outline())
    s = ic(); s.disc(7.5, 7.5, 6, 6, "lav1"); [s.disc(*p, 1.6, 1.6, c) for p, c in (((5, 5), "rose2"), ((10, 5), "amber2"), ((5, 10), "green4"), ((10, 10), "water4"))]; at.add("u_star", s.outline())
    h = ["..xx.xx..", ".xhxxxxx.", ".xxxxxxx.", "..xxxxx..", "...xxx...", "....x...."]
    for n, c in (("heart", "burg4"), ("heart0", "stone2")): s = Spr(11, 9); s.art(1, 1, h, {"x": c, "h": mix(c, "cream4", .5)}); at.add(n, s.outline())
    for n, art in (("wx_clear", None), ("wx_night", None), ("wx_rain", None), ("wx_wind", None), ("wx_fog", None), ("wx_snow", None)):
        s = ic()
        if n == "wx_clear": s.disc(7.5, 7.5, 4, 4, "amber3"); [s.rect(7.5+math.cos(a)*6.5, 7.5+math.sin(a)*6.5, 1, 1, "amber2") for a in [i*math.pi/4 for i in range(8)]]
        elif n == "wx_night": s.disc(7, 8, 5, 5, "cream4"); s.disc(9.5, 6.5, 4.2, 4.2, (0, 0, 0, 0))
        elif n in ("wx_rain", "wx_snow"):
            s.disc(6, 6, 3.5, 3, "stone4"); s.disc(10, 7, 3.5, 2.6, "stone4"); s.rect(3, 7, 10, 3, "stone3")
            for x, y in ((4, 12), (7, 13), (10, 12)): s.v_(x, y, 2 if n == "wx_rain" else 1, "water4" if n == "wx_rain" else "cream4")
        elif n == "wx_wind": s.h_(2, 5, 9, "lav3"); s.set(11, 4, "lav3"); s.h_(4, 8, 10, "lav4"); s.h_(1, 11, 8, "lav3"); s.rect(12, 11, 2, 2, "amber2")
        else: [s.h_(2+(i % 2)*2, 4+i*3, 10, "lav3") for i in range(4)]
        at.add(n, s)
    # bubbles
    for n, k in (("b_talk", "dots"), ("b_quest", "quest"), ("b_order", "cup"), ("b_heart", "heart"), ("b_note", "note"), ("b_sleep", "z"), ("b_happy", "spark")):
        s = Spr(18, 18); s.rect(2, 1, 14, 12, "cream4"); s.rect(1, 2, 16, 10, "cream4"); s.poly([(6, 13), (11, 13), (8, 17)], "cream4"); X = "burg2"
        if k == "dots": [s.rect(x, 6, 2, 2, "wood3") for x in (4, 8, 12)]
        if k == "quest": s.art(6, 3, ["..x..", ".xxx.", "xxxxx", ".xxx.", "..x..", ".....", "..x.."], {"x": "amber1"})
        if k == "cup": s.rect(5, 5, 6, 5, X); s.frame(10, 5, 3, 4, X); s.set(6, 3, "wood4"); s.set(8, 2, "wood4"); s.h_(4, 10, 8, "wood4")
        if k == "heart": s.art(5, 4, ["xx.xx.", "xxxxx.", "xxxxx.", ".xxx..", "..x..."], {"x": "burg4"})
        if k == "note": s.v_(10, 3, 7, "lav0"); s.rect(7, 8, 3, 3, "lav0"); s.h_(10, 3, 3, "lav0"); s.set(12, 4, "lav0")
        if k == "z": s.art(5, 4, ["xxxx", "..x.", ".x..", "xxxx"], {"x": "night3"}); s.art(11, 3, ["xxx", ".x.", "xxx"], {"x": "lav1"})
        if k == "spark": s.art(5, 3, ["...x...", "...x...", ".xxxxx.", "...x...", "...x..."], {"x": "amber2"}); s.set(12, 9, "amber1"); s.set(5, 9, "amber1")
        at.add(n, s.outline(.5))
    s = Spr(9, 7); s.poly([(0, 0), (9, 0), (4.5, 6)], "amber3"); at.add("u_arrow", s.outline())
    s = Spr(7, 7); s.art(0, 0, ["...x...", "...x...", "..xxx..", "xxxxxxx", "..xxx..", "...x...", "...x..."], {"x": "amber4"}); at.add("sparkle", [s, _dim(s)])
    # curios for the museum, 14x12
    for i, d in enumerate(CURIO): 
        s = Spr(14, 13); d(s); at.add(f"curio{i}", s.outline())

def _dim(s):
    o = Spr(7, 7); o.art(0, 0, [".......", "...x...", "..xxx..", ".xxxxx.", "..xxx..", "...x...", "......."], {"x": "amber3"}); return o

def c_moonbed(s): s.rect(2, 7, 10, 3, "lav1"); s.rect(2, 5, 4, 3, "cream3"); s.rect(2, 10, 1, 2, "wood3"); s.rect(11, 10, 1, 2, "wood3"); s.disc(10, 3, 2, 2, "amber3")
def c_mask(s): s.disc(6.5, 6, 5, 4, "cream3"); s.rect(3, 5, 3, 2, "ink0"); s.rect(8, 5, 3, 2, "ink0"); s.v_(6, 9, 2, "amber2"); s.h_(4, 2, 5, "rose2")
def c_clay(s): s.poly([(3, 11), (10, 11), (11, 4), (7, 1), (3, 4)], "peach1"); s.line(5, 5, 8, 9, "peach3"); s.set(9, 4, "peach0")
def c_map(s): s.rect(1, 3, 12, 8, "cream2"); [s.line(2, 5+i*2, 11, 4+i*2, "wood4") for i in range(3)]; s.line(5, 3, 7, 10, "wood4"); s.rect(8, 6, 2, 2, "burg3")
def c_tear(s): s.poly([(7, 1), (10, 7), (4, 7)], "water4"); s.disc(6.5, 8, 3.4, 3.2, "water4"); s.rect(5, 7, 1, 2, "cream4")
def c_tag(s): s.poly([(2, 6), (5, 3), (12, 3), (12, 10), (5, 10)], "rose3"); s.set(5, 6, "ink0"); s.h_(7, 5, 4, "burg2"); s.h_(7, 7, 3, "burg2")
def c_dolphin(s): s.disc(6, 6, 4.5, 2.5, "water3"); s.poly([(9, 7), (13, 10), (11, 11)], "water3"); s.poly([(5, 4), (8, 1), (8, 4)], "water3"); s.h_(1, 6, 2, "water3"); s.set(3, 5, "ink0"); s.h_(3, 8, 5, "water5")
def c_cup(s): s.rect(3, 4, 7, 6, "burg3"); s.frame(9, 5, 3, 4, "burg3"); s.h_(3, 4, 7, "wood2"); s.h_(2, 11, 9, "cream3"); s.set(5, 2, "cream3"); s.set(7, 1, "cream3")
def c_eye(s): s.disc(6.5, 6, 6, 3.5, "cream4"); s.disc(6.5, 6, 2.6, 2.6, "green3"); s.disc(6.5, 6, 1.2, 1.2, "ink0"); s.set(5, 5, "cream4")
def c_prism(s): s.poly([(6.5, 1), (11, 10), (2, 10)], "lav3"); s.line(0, 6, 4, 6, "cream4"); [s.line(9, 6+i, 13, 5+i*2, c) for i, c in enumerate(("burg4", "amber2", "green4"))]; s.set(6, 4, "cream4")
def c_gorilla(s): s.disc(6.5, 8, 4.5, 4, "ink1"); s.disc(6.5, 4, 3, 3, "ink1"); s.rect(5, 3, 4, 3, "stone2"); s.set(5, 3, "ink0"); s.set(8, 3, "ink0"); s.disc(11, 9, 2, 2, "amber1")
def c_ear(s): s.disc(6.5, 5, 4, 4, "peach2"); s.rect(5, 7, 4, 4, "peach2"); s.disc(6.5, 5, 2, 2, "peach0"); s.rect(6, 7, 1, 2, "peach0")
def c_brain(s): s.disc(5, 6, 4, 4, "rose3"); s.disc(9, 6, 3.6, 4, "rose3"); s.line(3, 5, 6, 7, "rose2"); s.line(7, 3, 7, 9, "rose1"); s.line(9, 4, 11, 7, "rose2"); s.line(4, 8, 6, 9, "rose2"); s.rect(8, 10, 2, 2, "rose2")
def c_taxi(s): s.rect(1, 6, 12, 4, "ink1"); s.poly([(3, 6), (4, 3), (10, 3), (11, 6)], "ink1"); s.rect(5, 4, 2, 2, "water4"); s.rect(8, 4, 2, 2, "water4"); s.disc(3.5, 10, 1.4, 1.4, "stone3"); s.disc(9.5, 10, 1.4, 1.4, "stone3"); s.rect(6, 2, 2, 1, "amber3")
def c_yawn(s): s.disc(6.5, 6, 5, 5, "amber3"); s.h_(3, 4, 2, "ink0"); s.h_(8, 4, 2, "ink0"); s.disc(6.5, 8, 1.7, 2, "burg2")
def c_perfume(s): s.rect(3, 5, 8, 7, "rose2"); s.v_(4, 6, 5, "rose4"); s.rect(5, 3, 4, 2, "amber2"); s.rect(6, 1, 2, 2, "amber3"); s.set(11, 2, "lav3"); s.set(12, 1, "lav3")
CURIO = [c_moonbed, c_mask, c_clay, c_map, c_tear, c_tag, c_dolphin, c_cup, c_eye, c_prism, c_gorilla, c_ear, c_brain, c_taxi, c_yawn, c_perfume]

if __name__ == "__main__":
    import sys
    at = Atlas(); add_items(at); sh, d = at.pack(300); bg = Spr(sh.w, sh.h, "#6b5a5c"); bg.paste(sh, 0, 0); bg.img().resize((sh.w*4, sh.h*4), 0).save(sys.argv[1])
