"""Cats, ducks, small birds, and the bugs that live around lamps and flowers.
Cat art letters: B body  H head  M muzzle  F feet  T tail  L belly/chest  P body marking  Q head marking  I inner ear  E eye  N nose  Z closed eye  S body shade"""
from px import *

COATS = {
 "black":   dict(B="#2b2438", H="#2b2438", L="#332b44", P="#2b2438", Q="#2b2438", M="#332b44", F="#2b2438", T="#2b2438", S="#1f1a2b", hi="#463c5c", E="#f5c469"),
 "nobody":  dict(B="#241f3a", H="#241f3a", L="#2e2849", P="#241f3a", Q="#4b3f78", M="#2e2849", F="#4b3f78", T="#4b3f78", S="#1a162c", hi="#4b3f78", E="#ddd0ec"),
 "orange":  dict(B="#d98a48", H="#d98a48", L="#f7dcb4", P="#b0602f", Q="#b0602f", M="#f7dcb4", F="#f7dcb4", T="#c97838", S="#b0602f", hi="#efb06c", E="#5f8a4a"),
 "white":   dict(B="#f0e6da", H="#f0e6da", L="#fbf4e6", P="#f0e6da", Q="#f0e6da", M="#fbf4e6", F="#fbf4e6", T="#f0e6da", S="#cbbcc0", hi="#fffaf0", E="#5a9ac0"),
 "calico":  dict(B="#f0e6da", H="#f0e6da", L="#fbf4e6", P="#f0e6da", Q="#d98a48", M="#fbf4e6", F="#fbf4e6", T="#3a2f42", S="#cbbcc0", hi="#fffaf0", E="#8aa04a"),
 "grey":    dict(B="#7d7f96", H="#7d7f96", L="#9a9cb0", P="#7d7f96", Q="#7d7f96", M="#9a9cb0", F="#7d7f96", T="#6c6d84", S="#5c5d74", hi="#a4a6ba", E="#b9d08a"),
 "tuxedo":  dict(B="#2b2438", H="#2b2438", L="#f0e6da", P="#2b2438", Q="#2b2438", M="#f0e6da", F="#f0e6da", T="#2b2438", S="#1f1a2b", hi="#463c5c", E="#a9bf80"),
 "tabby":   dict(B="#9a7a5c", H="#9a7a5c", L="#d9bf9c", P="#5e4636", Q="#5e4636", M="#e6d2b4", F="#e6d2b4", T="#7a5d46", S="#6d5240", hi="#b89674", E="#8fae5a"),
 "cream":   dict(B="#ecc893", H="#ecc893", L="#fbeed6", P="#d9a767", Q="#d9a767", M="#fbeed6", F="#fbeed6", T="#dfb277", S="#c08f58", hi="#f8dfb6", E="#c98a3c"),
 "siamese": dict(B="#ead9bf", H="#d9c0a2", L="#f4e8d2", P="#ead9bf", Q="#6b4a44", M="#6b4a44", F="#6b4a44", T="#5a3c3a", S="#c4a98a", hi="#f8efdc", E="#6fb0d8"),
}
CW, CH = 22, 18
SIT = ["..H.......H...", "..HH.....HH...", "..HIH...HIH...", "..HHQQHQQHH...", "..HQHHQHHQH...", "..HEHHHHHEH...", "..HEHMNMHEH...", "..HHMMMMMHH...", "...HHMMMHH....", "...BBLLLBBB...", "..BBBLLLBBBB..", "..BPBLLLBBPB..", "..BPBBLBBBPB..", "..BBBBLBBBBBS.", "..FFBBSFFBBBS."]
TAILS = [["..", "..", ".T", "TT", "T."], ["..", ".T", ".T", "TT", "T."], [".T", ".T", "TT", "T.", "T."], ["..", "..", "..", "TT", "TT"]]
WSIDE = [".............H..H...", ".............HH.HH..", ".............HHHHH..", ".............HQHEHH.", ".............HHHEMN.", "...BBBBBBBBBBHHHMMM.", "..BBBPBBPBBPBBHHMM..", "..BBBPBBPBBPBBBBL...", "..BBBBPBBPBBBBBBL...", "..BBBBBBBBBBBBBBL...", "..SBBLLLLLLLLBBB...."]
LEGS = [["..BB.BB....BB.BB....", "..BB.SS....BB.SS....", "..FF.FF....FF.FF...."],
        [".BB...BB..BB...BB...", ".BB....SS.BB....SS..", "FF.....FFFF.....FF.."],
        ["...BBB......BBB.....", "...SBB......SBB.....", "...FFF......FFF....."],
        ["..BB.BB...BB..BB....", "..SS..BB.SS....BB...", ".FF...FF.FF....FF..."]]
STAIL = [["T..", "T..", "T..", "TT.", ".TT"], [".T.", "T..", "T..", "TT.", ".TT"], ["TT.", "T..", "T..", "TT.", ".TT"], [".T.", ".T.", "T..", "TT.", ".TT"]]
SLEEP = [".......BBBBB......", "....BBBBPBBPBB....", "...BBPBBPBBPBBBB..", "HH.HHBBPBBBBPBBPB.", "HIHIHSBBBBBBBBBPB.", "HHHHHHSBBBBBBBBPBB", "HQQHHHSBBBBBBBBBBB", "HZZHZZSBBBTTTBBBBB", "HHMNMHSTTTTTTTTBBS", ".HMMMHTTTTTTTTTTS.", "...FFFSSSSSSSSS..."]
FRONT = ["..H......H..", "..HH....HH..", "..HIH..HIH..", "..HQHQQHQH..", "..HEHHHHEH..", "..HEHMNHEH..", "..HHMMMMHH..", "...HMMMMH...", "...BBLLBB...", "...BBLLBB...", "...BBBBBB..."]
BACK = ["..H......H..", "..HH....HH..", "..HHHHHHHH..", "..HHQHHQHH..", "..HHHHHHHH..", "..HHHHHHHH..", "...BBPPBB...", "...BPBBPB...", "...BBPPBB...", "...BPBBPB...", "...BBBBBB..."]
FL = [["...BB..BB...", "...BB..BB...", "...FF..FF..."], ["...BB..BB...", "...FF..BB...", ".......FF..."], ["...BB..BB...", "...BB..FF...", "...FF......."]]
LOAF = ["..H.......H.......", "..HH.....HH.......", "..HIH...HIH.......", "..HQHHQHHQH.BBBB..", "..HEHHHHHEHBBPBBB.", "..HEHMNMHEHPBBPBB.", "..HHMMMMMHHPBBPBBB", "...HHMMMHHBBPBBPBB", "..BBLLLLLBBBBBBBBB", "..BFFLLFFBBBBBTTTT", "...SSSSSSSSSSTTTT."]

def cat(coat, pose, f):
    k = dict(COATS[coat]); k["I"] = "#c98a8e" if coat not in ("black", "nobody", "tuxedo") else "#6a4a62"; k["N"] = "#c0707a" if coat not in ("siamese",) else "#3b2226"
    k["Z"] = dark(k["H"], .6); hi = k.pop("hi")
    s = Spr(CW, CH)
    def put(x, y, rows): s.art(x, y, rows, k)
    if pose == "sit":
        put(3, 2, SIT)
        t = TAILS[[0, 1, 2, 1][f % 4]]
        put(17-2, 11, t)
        if f == 3: 
            for x in (6, 12): s.set(x-0, 7, k["H"]); s.set(x, 8, k["Z"])
    elif pose == "walk":
        b = 1 if f in (1, 3) else 0
        put(1, 2+b, WSIDE); put(1, 13, [r for r in LEGS[f]]); put(0, 3+b, STAIL[f])
    elif pose == "sleep": put(2, 5 if f == 0 else 5, SLEEP); 
    elif pose == "loaf":
        put(2, 5, LOAF)
        if f == 1:
            for x in (5, 11): s.set(x, 9, k["H"]); s.set(x, 10, k["Z"])
    elif pose == "down": put(5, 3+(1 if f % 2 else 0), FRONT); put(5, 14, FL[[0, 1, 0, 2][f]])
    elif pose == "up":
        put(5, 3+(1 if f % 2 else 0), BACK); put(5, 14, FL[[0, 1, 0, 2][f]]); tx = [0, 1, 0, -1][f]
        for i in range(6): s.rect(10+(tx if i < 3 else 0), 4+i+3, 2, 1, k["T"])
    elif pose == "groom":
        put(3, 2, SIT); s.rect(8, 9+(f % 2), 2, 4, k["F"]); s.rect(7, 12, 2, 2, k["B"]); 
        for x in (6, 12): s.set(x, 7, k["H"]); s.set(x, 8, k["Z"])
        if f % 2: s.set(9, 9, "#d8808a")
        put(15, 11, TAILS[f % 2])
    if pose == "sleep" and f == 1:   # breath: raise the back a pixel
        up = s.copy(); body = up.a[5:9, 9:22].copy(); s.a[4:8, 9:22] = np.where(body[:, :, 3:] > 0, body, s.a[4:8, 9:22])
    if coat == "calico" and True:
        r = noise2(CW, CH, 5, 11); r2 = noise2(CW, CH, 4, 23); base = C(k["B"])[:3]
        for y in range(CH):
            for x in range(CW):
                if tuple(int(v) for v in s.a[y, x][:3]) == base and s.a[y, x, 3]:
                    if r[y, x] > .62: s.set(x, y, "#d98a48")
                    elif r2[y, x] > .66: s.set(x, y, "#3a2f42")
    # soft top light, bottom shade
    src = s.a.copy()
    for x in range(CW):
        col = [y for y in range(CH) if src[y, x, 3]]
        if col and tuple(int(v) for v in src[col[0], x][:3]) == C(k["B"])[:3]: s.set(x, col[0], hi)
    return s.outline(.7)

def add_cats(at):
    for c in COATS:
        for p, n in (("sit", 4), ("walk", 4), ("sleep", 2), ("loaf", 2), ("down", 4), ("up", 4), ("groom", 2)):
            at.add(f"cat_{c}_{p}", [cat(c, p, i) for i in range(n)])

def duck(f, drake):
    s = Spr(18, 14); b, h = ("stone3", "green3") if drake else ("wood4", "wood3")
    s.disc(7, 8, 5.5, 3, b); s.h_(3, 6, 7, mix(b, "cream4", .4)); s.rect(1, 5, 2, 3, b); s.h_(4, 8, 6, dark(b, .3))
    s.disc(13, 4+f, 2.4, 2.4, h); s.rect(11, 5+f, 3, 3, h if not drake else "cream3"); s.rect(16, 4+f, 2, 1, "amber2"); s.set(14, 3+f, "ink0"); s.h_(12, 2+f, 2, mix(h, "cream4", .35))
    return s.outline(.6)

def bird(f, c):
    s = Spr(12, 11); d, b, l = c
    if f < 2: # standing / pecking
        y = 0 if f == 0 else 2
        s.disc(5, 6, 3, 2.2, b); s.rect(1, 5, 2, 2, d); s.disc(8, 3+y, 1.6, 1.6, b); s.set(10, 3+y, "amber2"); s.set(8, 3+y, "ink0"); s.h_(4, 7, 4, l); s.v_(5, 9, 1, "wood1"); s.v_(7, 9, 1, "wood1")
    else:
        s.disc(5, 6, 3, 1.6, b); s.disc(9, 5, 1.4, 1.4, b); s.set(10, 5, "amber2")
        if f == 2: s.poly([(3, 6), (7, 6), (4, 0)], d)
        else: s.poly([(3, 6), (7, 6), (3, 10)], d)
    return s.outline(.6)

def butterfly(f, c):
    s = Spr(9, 8); d, l = c
    if f == 0: s.rect(0, 1, 3, 3, l); s.rect(5, 1, 3, 3, l); s.rect(1, 4, 2, 2, d); s.rect(5, 4, 2, 2, d); s.set(1, 2, d); s.set(6, 2, d)
    else: s.rect(2, 1, 1, 3, l); s.rect(5, 1, 1, 3, l); s.rect(2, 4, 1, 2, d); s.rect(5, 4, 1, 2, d)
    s.v_(4 if f else 4, 2, 4, "ink0"); s.v_(3, 2, 4, "ink0") if f else None
    return s

def add_critters(at):
    at.add("duck_a", [duck(0, True), duck(1, True)]); at.add("duck_b", [duck(0, False), duck(1, False)])
    at.add("bird_a", [bird(i, ("wood2", "wood3", "cream2")) for i in range(4)])
    at.add("bird_b", [bird(i, ("night2", "night3", "lav3")) for i in range(4)])
    for n, c in (("a", ("lav1", "lav3")), ("b", ("amber1", "amber3")), ("c", ("rose2", "rose4")), ("d", ("water3", "water5"))):
        at.add("butterfly_"+n, [butterfly(0, c), butterfly(1, c)])

if __name__ == "__main__":
    import sys
    o = Spr(CW*22, CH*len(COATS)+20, "green3")
    for r, c in enumerate(COATS):
        x = 0
        for p, n in (("sit", 4), ("walk", 4), ("sleep", 2), ("loaf", 2), ("down", 4), ("up", 4), ("groom", 2)):
            for i in range(n): o.paste(cat(c, p, i), x, r*CH); x += CW
    x = 0; y = CH*len(COATS)+2
    for i in (0, 1): o.paste(duck(i, i == 0), x, y); x += 20
    for i in range(4): o.paste(bird(i, ("wood2", "wood3", "cream2")), x, y); x += 14
    for i in range(2): o.paste(butterfly(i, ("lav1", "lav3")), x, y); x += 12
    o.img().resize((o.w*3, o.h*3), 0).save(sys.argv[1])
