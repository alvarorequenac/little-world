"""Every person in the game is drawn by this one function, so they share a style.
Frames per facing: 0 stand 1 stepA 2 stepB 3 blink 4 breathe 5 sit 6 hold.  Facings: down, up, side."""
from px import *

SKIN = {
 "fair":  ("#f8dcc4", "#e6b69c", "#d98f84"),
 "peach": ("#f0c6a0", "#d69b78", "#c97868"),
 "tan":   ("#d39f74", "#b27a56", "#a75d4c"),
 "brown": ("#a06c4c", "#7e4e3a", "#7a3f3a"),
 "deep":  ("#6f4637", "#54322c", "#5a2c30"),
}
HAIR = {  # dark, base, light
 "black":  ("#1b1626", "#2f2840", "#4d4664"),
 "brown":  ("#3a2024", "#5e3731", "#875545"),
 "chestnut": ("#4f2222", "#7e3b2f", "#ab5f42"),
 "auburn": ("#6b2a22", "#a2482f", "#cf7443"),
 "blonde": ("#93663f", "#cb9c5b", "#eccb86"),
 "silver": ("#6c6880", "#a5a1b3", "#d8d5dc"),
 "rose":   ("#7a3f58", "#b46a82", "#dfa0ab"),
 "lav":    ("#4e4378", "#7d6cab", "#b0a0d3"),
}
CLOTH = {  # dark, base, light
 "burgundy": ("burg1", "burg2", "burg3"), "forest": ("green1", "green2", "green3"),
 "midnight": ("night1", "night2", "night3"), "lavender": ("lav0", "lav1", "lav2"),
 "rose": ("rose1", "rose2", "rose3"), "cream": ("cream1", "cream2", "cream3"),
 "amber": ("amber0", "amber1", "amber2"), "stone": ("stone1", "stone2", "stone3"),
 "wood": ("wood1", "wood2", "wood3"), "black": ("ink0", "ink1", "night2"),
 "water": ("water1", "water2", "water3"), "peach": ("peach0", "peach1", "peach2"),
}
W, H = 18, 27
HAIR_ART = {
 "long": {
  "down": ["....HHHHHHHH....", "...HHhhhHHHHH...", "..HHhhHHHHHHHH..", "..HhHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHH.HHH.HHH..", "..HHH......HHH..", "..HH........HH..", "..HH........HH..", "..HH........HH..", "..HHd......dHH..", "..HHd......dHH..", "..HHd......dHH..", "...Hd......dH...", "...Hd......dH..."],
  "up": ["....HHHHHHHH....", "...HHhhhHHHHH...", "..HHhhHHHHHHHH..", "..HhHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHd..", "..HHHhHHHHHHHd..", "..HHHhHHHhHHHd..", "..HHHhHHHhHHdd..", "..HHHhHHHhHHdd..", "..HHHHHHHhHHdd..", "..HHdHHHHHHddd..", "...HdHHdHHddd...", "...ddHdddHdd....", "....d.dd.dd....."],
  "side": ["....HHHHHHH.....", "...HHhhHHHHH....", "..HHhhHHHHHHH...", "..HhHHHHHHHHH...", "..HHHHHHHHHHH...", "..HHHHHHH.HHH...", "..HHHHHH....H...", "..HHHHHd........", "..HHHHHd........", "..HHHHHd........", "..HHHHd.........", "..HHHHd.........", "..HHHdd.........", "...HHd..........", "...Hdd.........."]},
 "bob": {
  "down": ["....HHHHHHHH....", "...HHhhhHHHHH...", "..HHhhHHHHHHHH..", "..HhHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHH.HH.H.HHH..", "..HHd......dHH..", "..HHd......dHH..", "..HHd......dHH..", "...Hd......dH..."],
  "up": ["....HHHHHHHH....", "...HHhhhHHHHH...", "..HHhhHHHHHHHH..", "..HhHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHd..", "..HHHhHHHHHHHd..", "..HHHhHHHhHHHd..", "..HHHHHHHhHHdd..", "..HHdHHHHHHddd..", "...ddddddddd...."],
  "side": ["....HHHHHHH.....", "...HHhhHHHHH....", "..HHhhHHHHHHH...", "..HhHHHHHHHHH...", "..HHHHHHHHHHH...", "..HHHHHHHHHHH...", "..HHHHHH.H.H....", "..HHHHHd........", "..HHHHHd........", "..HHHHdd........", "...dddd........."]},
 "bun": {
  "down": [".....HHhHH......", ".....HhHHd......", "....HHHHHHHH....", "...HHhhhHHHHH...", "..HHhhHHHHHHHH..", "..HhHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHH....HHHH..", "..HH........HH..", "..Hd........dH..", "..d..........d.."],
  "up": [".....HHhHH......", ".....HhHHHd.....", "....HdHHHdHH....", "...HHhdddHHHH...", "..HHhhHHHHHHHH..", "..HhHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHd..", "..HHHhHHHhHHHd..", "..HHHhHHHhHHdd..", "...dHHHHHHdd....", "....dddddd......"],
  "side": ["...HHhH.........", "...HhHHd........", "....HHHHHHH.....", "...HHhhHHHHH....", "..HHhhHHHHHHH...", "..HhHHHHHHHHH...", "..HHHHHHHHHHH...", "..HHHHHHH..HH...", "..HHHHH.........", "..HHHHd.........", "...HHd.........."]},
 "curly": {
  "down": ["....HH.HHH.H....", "..HHHHHhHHHHH...", "..HHhhHHHhHHHH..", ".HHhHHHHHHHHHHH.", ".HHHHHhHHHhHHHH.", ".HHhHHHHHHHHHHd.", "..HHH.HH.HHHHH..", ".HHH........HHd.", ".HhH........HHd.", ".HHH........hHd.", "..HHd......dHH..", ".HHd........dHd.", "..Hd........dd.."],
  "up": ["....HH.HHH.H....", "..HHHHHhHHHHH...", "..HHhhHHHhHHHH..", ".HHhHHHHHHHHHHH.", ".HHHHHhHHHhHHHH.", ".HHhHHHHHHHHHHd.", ".HHHHHhHHHHHHHd.", ".HHHhHHHHhHHHdd.", ".HhHHHHhHHHHHHd.", ".HHHhHHHHHhHHdd.", "..HHHHHhHHHHdd..", ".HHdHHHHHdHHdd..", "..dd.dHdd.dd...."],
  "side": ["....HHH.HH......", "...HHhHHHHHH....", "..HHhhHHhHHHH...", ".HHhHHHHHHHHH...", ".HHHHHhHHHHHHH..", ".HHhHHHHHHHHH...", ".HHHHHhHH.HH....", ".HHHhHHH........", ".HhHHHHd........", ".HHHhHd.........", "..HHHHd.........", ".HHdHd..........", "..dd............"]},
 "short": {
  "down": ["....HHHHHHH.....", "...HhhhHHHHHH...", "..HHhhHHHHHHHH..", "..HhHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHH.HHHHH.HH..", "..HH...HH...HH..", "..H..........H.."],
  "up": ["....HHHHHHH.....", "...HhhhHHHHHH...", "..HHhhHHHHHHHH..", "..HhHHHHHHHHHH..", "..HHHHHHHHHHHH..", "..HHHHHHHHHHHd..", "..HHHhHHHHHHHd..", "..dHHHHHHhHHd...", "...dHdHHdHdd....", ".....dddd......."],
  "side": ["....HHHHHHH.....", "...HhhhHHHHHH...", "..HHhhHHHHHHHH..", "..HhHHHHHHHHH...", "..HHHHHHHHHHH...", "..HHHHHHHH.HH...", "..HHHHH.........", "..HHHHd.........", "...HHd.........."]},
 "bald": {"down": ["", "", "", "", "", "..H..........H..", "..HH........HH..", "..HH........HH..", "...H........H..."],
          "up": ["", "", "", "", "", "..H..........H..", "..HHHHHHHHHHHH..", "..dHHHHHHHHHHd..", "...dHHHHHHHHd...", "....dddddddd...."],
          "side": ["", "", "", "", "", "..HH............", "..HHHH..........", "..HHHHd.........", "...HHd.........."]},
}

def person(spec, face, fr, layer=None):
    """layer None = everything, else one of body / outfit / hair (for the dressing mirror)."""
    s = Spr(W, H)
    want = lambda l: layer is None or layer == l
    sk, ss, bl = SKIN[spec.get("skin", "fair")]
    hd, hb, hl = HAIR[spec.get("hair", "brown")]
    td, tb, tl = CLOTH[spec.get("top", "burgundy")]
    bd, bb, blg = CLOTH[spec.get("bottom", "midnight")]
    shoe = spec.get("shoe", "wood1")
    sit, hold = fr == 5, fr == 6
    bob = 1 if fr in (1, 2, 4) else 0
    ox, oy = 1, 2            # art is 16 wide, room for the outline
    by = oy+11+bob           # torso top
    skirt = spec.get("cut", "skirt") == "skirt"
    robe = spec.get("cut") == "robe"
    # --- legs
    gy = H-2
    if want("outfit"):
        if sit:
            if face == "side":
                s.rect(ox+6, gy-4, 7, 3, bb); s.h_(ox+6, gy-4, 7, blg); s.rect(ox+11, gy-2, 2, 2, bd); s.rect(ox+11, gy, 3, 1, shoe)
            else:
                s.rect(ox+4, gy-4, 8, 3, bb); s.h_(ox+4, gy-4, 8, blg)
                s.rect(ox+5, gy-1, 2, 1, bd); s.rect(ox+9, gy-1, 2, 1, bd); s.rect(ox+5, gy, 2, 1, shoe); s.rect(ox+9, gy, 2, 1, shoe)
        elif face == "side":
            a = {1: (4, 9), 2: (9, 4)}.get(fr)
            lc = sk if skirt else bb
            if a:
                s.rect(ox+a[1], gy-3, 2, 3, bd if not skirt else ss); s.rect(ox+a[1], gy-(1 if fr == 1 else 0), 3, 1, shoe)
                s.rect(ox+a[0], gy-3, 2, 3, lc); s.rect(ox+a[0], gy-(0 if fr == 1 else 1), 3, 1, shoe)
            else:
                s.rect(ox+6, gy-4, 4, 4, lc); s.v_(ox+6, gy-4, 4, ss if skirt else bd); s.rect(ox+6, gy, 5, 1, shoe)
        else:
            lc = sk if skirt else bb
            la, lb = (0, 2) if fr == 1 else (2, 0) if fr == 2 else (0, 0)
            s.rect(ox+5, gy-4, 2, 4-la, lc); s.rect(ox+5, gy-la, 2, 1, shoe); s.rect(ox+5, gy-la-1, 2, 1, shoe)
            s.rect(ox+9, gy-4, 2, 4-lb, lc); s.rect(ox+9, gy-lb, 2, 1, shoe); s.rect(ox+9, gy-lb-1, 2, 1, shoe)
        # --- torso
        th = 6 if skirt or robe else 7
        x0, w = (ox+5, 6) if face == "side" else (ox+4, 8)
        s.rect(x0, by, w, th, tb); s.v_(x0+w-1, by+1, th-1, td); s.h_(x0+1, by, w-2, tl)
        if not sit:
            if skirt:
                s.rect(x0, by+5, w, 1, bd); s.rect(x0-0, by+6, w, 1, bb); s.rect(x0-1, by+7, w+2, 3-bob, bb)
                s.h_(x0-1, by+9-bob, w+2, bd); s.v_(x0+1, by+6, 3, blg); s.v_(x0+w-2, by+7, 2, bd)
            elif robe:
                s.rect(x0, by+6, w, 1, tb); s.rect(x0-1, by+7, w+2, 5-bob, tb); s.h_(x0-1, by+11-bob, w+2, td); s.v_(x0, by+6, 5, tl); s.v_(x0+w, by+7, 4, td)
            elif spec.get("coat"):
                s.rect(x0, by+7, w, 2, tb); s.h_(x0, by+8, w, td); s.v_(x0+w//2, by+2, 7, td)
        # details
        if face == "down":
            if spec.get("collar"): 
                c = C(spec["collar"]); s.h_(ox+6, by, 4, c); s.h_(ox+7, by+1, 2, c)
            else: s.h_(ox+7, by, 2, sk)
            if spec.get("buttons"): s.set(ox+7, by+3, spec["buttons"]); s.set(ox+7, by+5, spec["buttons"])
            if spec.get("vest"):
                v0, v1, v2 = CLOTH[spec["vest"]]; s.rect(ox+5, by+1, 2, 5, v1); s.rect(ox+9, by+1, 2, 5, v1); s.v_(ox+10, by+1, 5, v0)
            if spec.get("apron"):
                a0, a1, a2 = CLOTH[spec["apron"]]; s.rect(ox+5, by+2, 6, 6-(1 if sit else 0), a1); s.h_(ox+5, by+2, 6, a2); s.v_(ox+10, by+3, 4, a0); s.set(ox+5, by+1, a0); s.set(ox+10, by+1, a0)
        elif face == "side":
            if spec.get("collar"): s.h_(ox+9, by, 2, spec["collar"])
            if spec.get("apron"):
                a0, a1, a2 = CLOTH[spec["apron"]]; s.rect(ox+9, by+2, 2, 6-(1 if sit else 0), a1)
        elif spec.get("apron"):
            a0, a1, a2 = CLOTH[spec["apron"]]; s.h_(ox+4, by+4, 8, a1); s.rect(ox+7, by+4, 2, 3, a1); s.set(ox+8, by+7, a0)
    # --- arms
    def arm(x, y, n, shade):
        if want("outfit"): s.rect(x, y, 2, n, td if shade else tb); s.set(x, y, tb if shade else tl)
        if want("body"): s.rect(x, y+n, 2, 1, ss if shade else sk)
    if hold and face != "up":
        if face == "down":
            if want("outfit"): s.rect(ox+3, by+1, 2, 3, tb); s.rect(ox+11, by+1, 2, 3, td); s.rect(ox+4, by+4, 2, 1, tb); s.rect(ox+10, by+4, 2, 1, td)
            if want("body"): s.rect(ox+6, by+4, 1, 1, sk); s.rect(ox+9, by+4, 1, 1, sk)
        else:
            if want("outfit"): s.rect(ox+7, by+1, 2, 3, td); s.rect(ox+8, by+3, 3, 2, td)
            if want("body"): s.rect(ox+11, by+3, 1, 2, sk)
    elif face == "side":
        d = {1: 2, 2: -2}.get(fr, 0)
        if sit: 
            if want("outfit"): s.rect(ox+7, by+1, 2, 3, td); s.rect(ox+8, by+3, 2, 2, td)
            if want("body"): s.rect(ox+10, by+4, 1, 1, sk)
        else: arm(ox+7+d//2, by+1, 4, True)
    else:
        u = {1: (0, -1), 2: (-1, 0)}.get(fr, (0, 0))
        arm(ox+2, by+1, 4+u[0], False); arm(ox+12, by+1, 4+u[1], True)
    # --- head
    hy = oy+bob*(1 if fr != 4 else 1)
    if want("body"):
        if face == "side":
            s.rect(ox+4, hy+3, 8, 8, sk); s.rect(ox+5, hy+11, 5, 1, ss); s.h_(ox+4, hy+10, 7, ss); s.set(ox+12, hy+8, sk)
            s.set(ox+4, hy+7, ss); s.set(ox+11, hy+10, (0,0,0,0)) 
            if fr == 3: s.h_(ox+9, hy+8, 2, ss)
            else: s.rect(ox+10, hy+7, 1, 2, "ink0")
            s.set(ox+9, hy+9, bl)
        else:
            s.rect(ox+3, hy+3, 10, 8, sk); s.h_(ox+4, hy+11, 8, ss); s.v_(ox+3, hy+5, 5, ss); s.v_(ox+12, hy+5, 5, ss)
            s.set(ox+3, hy+10, ss); s.set(ox+12, hy+10, ss)
            if face == "down":
                for ex in (5, 10):
                    if fr == 3: s.h_(ox+ex-(1 if ex == 5 else 0), hy+8, 2, ss)
                    else: s.rect(ox+ex, hy+7, 1, 2, "ink0")
                s.set(ox+4, hy+9, bl); s.set(ox+11, hy+9, bl)
                s.h_(ox+7, hy+10, 2, bl)
        if spec.get("style") == "bald":   # round off the crown
            for a in ((ox+3, hy+3), (ox+12, hy+3), (ox+4, hy+3), (ox+11, hy+3)):
                if s.get(*a)[3]: s.set(*a, (0, 0, 0, 0))
            s.rect(ox+5, hy+2, 6, 1, sk); s.rect(ox+5, hy+3, 2, 1, mix(sk, "cream4", .5))
    if want("body") and spec.get("beard") and face != "up":
        if face == "down": s.rect(ox+3, hy+9, 10, 2, hb); s.rect(ox+4, hy+11, 8, 2, hb); s.rect(ox+6, hy+13, 4, 1, hd); s.h_(ox+7, hy+10, 2, bl); s.h_(ox+5, hy+12, 6, hd)
        else: s.rect(ox+6, hy+9, 6, 3, hb); s.rect(ox+8, hy+12, 4, 1, hd)
    if want("hair"):
        art = HAIR_ART[spec.get("style", "long")][face]
        up = 2 if spec.get("style") == "bun" else 0
        s.art(ox, hy-up, art, {"H": hb, "h": hl, "d": hd})
        if spec.get("ribbon") and face != "down" : s.h_(ox+3, hy+9, 4, spec["ribbon"])
    acc = spec.get("acc", [])
    if layer is None:
        if "glasses" in acc:
            if face == "down":
                for ex in (4, 9): s.frame(ox+ex, hy+6, 3, 4, "amber1"); s.rect(ox+ex+1, hy+7, 1, 2, "ink0")
                s.h_(ox+7, hy+7, 2, "amber1")
            elif face == "side": s.frame(ox+9, hy+6, 3, 4, "amber1"); s.rect(ox+10, hy+7, 1, 2, "ink0"); s.h_(ox+6, hy+7, 3, "amber0")
        if "scarf" in acc:
            c0, c1, c2 = CLOTH[spec.get("scarf", "amber")]
            x0, w = (ox+4, 7) if face == "side" else (ox+4, 8)
            s.rect(x0, by-1, w, 2, c1); s.h_(x0, by-1, w, c2)
            if face == "down": s.rect(ox+9, by+1, 2, 4, c1); s.v_(ox+10, by+1, 4, c0)
            if face == "up": s.rect(ox+5, by+1, 2, 3, c0)
        if "beret" in acc:
            c0, c1, c2 = CLOTH[spec.get("hat", "burgundy")]
            s.disc(ox+7.5, hy+1, 6, 2.2, c1); s.h_(ox+4, hy-1, 5, c2); s.h_(ox+3, hy+3, 10, c0)
        if "cap" in acc:
            c0, c1, c2 = CLOTH[spec.get("hat", "midnight")]
            s.rect(ox+3, hy-1, 10, 4, c1); s.h_(ox+4, hy-1, 7, c2); s.h_(ox+2, hy+3, 12, c0)
            if face == "side": s.h_(ox+11, hy+3, 4, c0)
            if face == "down": s.set(ox+7, hy+1, "amber3"); s.set(ox+8, hy+1, "amber2")
        if "brim" in acc:
            c0, c1, c2 = CLOTH[spec.get("hat", "wood")]
            s.rect(ox+4, hy-2, 8, 5, c1); s.h_(ox+5, hy-2, 5, c2); s.rect(ox, hy+3, 16, 1, c1); s.h_(ox+1, hy+4, 14, c0); s.h_(ox+4, hy+2, 8, spec.get("band", "burg2"))
        if "witch" in acc:
            c0, c1, c2 = CLOTH[spec.get("hat", "midnight")]
            s.rect(ox+4, hy, 8, 3, c1); s.rect(ox+5, hy-1, 6, 1, c1); s.rect(ox+7, hy-2, 5, 1, c2); s.rect(ox, hy+3, 16, 1, c1); s.h_(ox+1, hy+4, 14, c0); s.h_(ox+4, hy+2, 8, "lav2"); s.set(ox+9, hy+2, "amber4")
        if "hood" in acc:
            c0, c1, c2 = CLOTH[spec.get("hat", "forest")]
            s.rect(ox+2, hy, 12, 3, c1); s.rect(ox+4, hy-1, 8, 1, c2); s.v_(ox+2, hy+2, 9, c1); s.v_(ox+13, hy+2, 9, c0); s.h_(ox+3, hy+3, 10, c0)
            if face == "up": s.rect(ox+2, hy+2, 12, 9, c1); s.rect(ox+3, hy+11, 10, 1, c0); s.v_(ox+4, hy+3, 6, c2)
            if face == "side": s.rect(ox+2, hy+2, 6, 9, c1); s.v_(ox+3, hy+3, 6, c2); s.v_(ox+8, hy+4, 7, c0)
        if "flower" in acc and face != "up":
            fx = 11 if face == "down" else 5
            for a, b in ((0, 1), (1, 0), (2, 1), (1, 2)): s.set(ox+fx+a, hy+2+b, "rose3")
            s.set(ox+fx+1, hy+3, "amber3")
        if "leafpin" in acc and face != "up": s.set(ox+4, hy+4, "amber3"); s.set(ox+3, hy+3, "amber2")
    return s

def sheet(spec, layer=None):
    """7 columns x 3 rows as one sprite."""
    o = Spr(W*7, H*3)
    for r, f in enumerate(("down", "up", "side")):
        for c in range(7):
            p = person(spec, f, c, layer)
            if layer is None: p.outline()
            else:
                full = person(spec, f, c).outline()   # borrow the outline that touches this layer
                p2 = p.copy().outline()
                m = (p.a[:, :, 3] == 0) & (p2.a[:, :, 3] > 0) & (full.a[:, :, 3] > 0)
                fl = person(spec, f, c)
                m &= fl.a[:, :, 3] == 0
                p.a[m] = p2.a[m]
            o.a[r*H:(r+1)*H, c*W:(c+1)*W] = p.a
    return o

NPCS = {
 "wren":    dict(skin="peach", hair="auburn", style="bun", top="burgundy", bottom="midnight", cut="skirt", collar="cream3", acc=["glasses"]),
 "ambrose": dict(skin="fair", hair="silver", style="bald", beard=1, top="forest", bottom="wood", cut="trousers", coat=1, vest="wood", collar="cream3"),
 "juniper": dict(skin="brown", hair="black", style="curly", top="cream", bottom="forest", cut="skirt", apron="forest", acc=["flower"]),
 "theo":    dict(skin="fair", hair="black", style="short", top="midnight", bottom="black", cut="trousers", coat=1, acc=["scarf"], scarf="lavender"),
 "pim":     dict(skin="peach", hair="silver", style="bun", top="rose", bottom="burgundy", cut="skirt", apron="cream"),
 "caspian": dict(skin="tan", hair="silver", style="short", beard=1, top="water", bottom="wood", cut="trousers", coat=1, acc=["cap"], hat="midnight"),
 "nell":    dict(skin="deep", hair="black", style="curly", top="amber", bottom="wood", cut="trousers", acc=["scarf"], scarf="burgundy", kid=1),
 "isolde":  dict(skin="fair", hair="lav", style="long", top="black", bottom="midnight", cut="robe", acc=["witch"], hat="midnight"),
 # recurring café visitors
 "marlowe": dict(skin="tan", hair="brown", style="short", top="wood", bottom="stone", cut="trousers", coat=1, acc=["brim"], hat="wood"),
 "odile":   dict(skin="deep", hair="silver", style="bob", top="midnight", bottom="lavender", cut="skirt", collar="lav3", acc=["glasses"]),
 "felix":   dict(skin="fair", hair="blonde", style="short", top="amber", bottom="forest", cut="trousers", acc=["hood"], hat="amber"),
 "sabine":  dict(skin="brown", hair="chestnut", style="long", top="rose", bottom="wood", cut="skirt", acc=["beret"], hat="burgundy"),
 "hugo":    dict(skin="peach", hair="brown", style="short", top="water", bottom="midnight", cut="trousers", buttons="amber3", acc=["cap"], hat="water"),
 "mirela":  dict(skin="tan", hair="black", style="long", top="lavender", bottom="burgundy", cut="skirt", acc=["scarf"], scarf="rose"),
 "bram":    dict(skin="fair", hair="chestnut", style="bald", beard=1, top="burgundy", bottom="black", cut="trousers", coat=1, collar="cream3"),
 "yuki":    dict(skin="fair", hair="black", style="bob", top="forest", bottom="cream", cut="skirt", acc=["leafpin"], collar="cream3"),
}
if __name__ == "__main__":
    import sys
    names = list(NPCS); o = Spr(W*7*4, H*3*4, "stone2")
    for i, n in enumerate(names):
        o.paste(sheet(NPCS[n]), (i % 4)*W*7, (i//4)*H*3)
    o.img().resize((o.w*3, o.h*3), 0).save(sys.argv[1])
