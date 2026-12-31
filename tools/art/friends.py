"""Dogs, pandas, red pandas and ducks on dry land. Every kind has: sit (4 frames), walk (4), sleep (2).
Letters: B coat  H head  R ear  M muzzle/pale face  L chest  F feet  S shade  T tail  t second tail ring  E eye  N nose  P pink  C collar  K dark  W white  G bamboo  g leaf"""
from px import *

DOGS = {
 "golden":   dict(B="#d9a05a", H="#e0aa66", R="#b87a3e", M="#f4dcb0", L="#f4dcb0", F="#f0d2a0", S="#b87a3e", T="#e8bb7c", C="burg3"),
 "black":    dict(B="#2f2a3a", H="#342f40", R="#221d2c", M="#4a4356", L="#5a5266", F="#2f2a3a", S="#221d2c", T="#3a3446", C="rose2"),
 "cinnamon": dict(B="#a65a34", H="#b0633a", R="#7c3f26", M="#e0b083", L="#e0b083", F="#d9a274", S="#7c3f26", T="#bd7245", C="water3"),
 "white":    dict(B="#ece2d4", H="#f3ebdf", R="#cdbda8", M="#fbf6ea", L="#fbf6ea", F="#f3ebdf", S="#c3b4a4", T="#f3ebdf", C="green3"),
 "grey":     dict(B="#8a8796", H="#918e9d", R="#64616f", M="#c4c1ca", L="#c4c1ca", F="#b2afba", S="#64616f", T="#9c99a8", C="amber2"),
 "patched":  dict(B="#efe5d6", H="#a0643e", R="#6f4028", M="#f7efe2", L="#fbf6ea", F="#f7efe2", S="#c3b4a4", T="#a0643e", C="lav1", patch="#a0643e"),
 "tricolor": dict(B="#332c38", H="#332c38", R="#241e2a", M="#f3e6d0", L="#f3e6d0", F="#c98a55", S="#241e2a", T="#332c38", C="burg3", brow="#c98a55"),
}
DW, DH = 26, 22
DOG_WALK = [
 "...................RHHHR...",
 "..................RRHHHHH..",
 "..................RRHHEHHM.",
 "..................RRHHHMMMN",
 "...BBBBBBBBBBBBBBBRRHHMMMM.",
 "..BBBBBBBBBBBBBBBBBHHMMM...",
 "..BBBBBBBBBBBBBBBBCCC......",
 "..BBBBBBBBBBBBBBBBBL.......",
 "..BBBBBBBBBBBBBBBBLL.......",
 "..SBBBLLLLLLLLBBBBLL.......",
 "..SBB..........BBBB........"]
DOG_LEGS = [["..BBB..........BBB..", "..BBSS.........BBSS.", "..BB.SS........BB.SS", "..FF.FF........FF.FF"],
            [".BBB..........BBB...", ".BB.SS........BB.SS.", "BB...SS......BB...SS", "FF...FF......FF...FF"],
            ["...BBB.........BBB..", "...SBB.........SBB..", "...SBB.........SBB..", "...FFF.........FFF.."],
            ["..SSBB........SSBB..", ".SS..BB......SS..BB.", ".SS..BB......SS..BB.", ".FF...FF.....FF...FF"]]
DOG_TAIL = [[".T", ".T", "T.", "TT"], ["T.", "T.", "TT", ".T"], ["..", "TT", "T.", "TT"], ["T.", "T.", "TT", ".T"]]
DOG_SIT = [
 ".....RHHHHHR......",
 "....RRHHHHHRR.....",
 "....RRHEHEHRR.....",
 "....RRHHMHHRR.....",
 "....RRMMNMMRR.....",
 ".....RMMMMMR......",
 "......HMMMH.......",
 ".....BCCCCCB......",
 "....BBBLLLBBB.....",
 "....BBBLLLBBBB....",
 "...BBBBLLLBBBBB...",
 "...BBBBLLLBBBBB...",
 "...BBBBBLBBBBBB...",
 "...SBBBBSBBBBBS...",
 "...FFF.FFFF.FFF..."]
DOG_SLEEP = [
 "...........BBBBBB.......",
 "........BBBBBBBBBBB.....",
 "......BBBBBBBBBBBBBBB...",
 "...HHHHHRRBBBBBBBBBBBB..",
 "..HHHHHHRRRBBBBBBBBBBB..",
 "..HZZHHHRRRSBBBBBBBBBBB.",
 ".MMMHHHHRRRSBBBBBTTTTBB.",
 "NMMMMMHHHRSSBTTTTTTTTBS.",
 ".MMMMMFFFFFSSTTTTTSSSS.."]

def finish(s, body, t=.68):
    hi = mix(body, "cream4", .22); base = C(body)[:3]; src = s.a.copy()
    for x in range(s.w):
        col = [y for y in range(s.h) if src[y, x, 3]]
        if col and tuple(int(v) for v in src[col[0], x][:3]) == base: s.set(x, col[0], hi)
    return s.outline(t)

def dog(coat, pose, f):
    k = dict(DOGS[coat]); patch = k.pop("patch", None); brow = k.pop("brow", None); k.update(E="ink0" if coat not in ("black", "tricolor") else "amber3", N="ink0", P="#dc8a92", Z=dark(k["H"], .7)); s = Spr(DW, DH)
    if pose == "walk":
        b = 1 if f % 2 else 0; s.art(0, 3+b, [r[:26] for r in DOG_WALK], k); s.art(0, 14, DOG_LEGS[f], k) if not b else s.art(0, 15, DOG_LEGS[f][1:], k); s.art(0, 4+b, DOG_TAIL[f], k)
        if patch: s.disc(9, 9+b, 3.4, 2.2, patch)
        if brow: s.set(22, 4+b, brow); s.rect(20, 7+b, 2, 1, brow)
    elif pose == "sit":
        s.art(4, 3, DOG_SIT, k); w = [0, 1, 2, 1][f]
        for i, x in enumerate(((19, 20, 21), (19, 21, 22), (19, 20, 20))[w]): s.rect(x, 16-i*2, 2, 2, k["T"])
        if f in (1, 2): s.rect(12, 9, 1, 2, "#dc8a92")
        if f == 3:
            for x in (11, 13): s.set(x, 5, k["H"])
            s.set(11, 6, k["Z"]); s.set(13, 6, k["Z"])
        if patch: s.disc(17, 13, 1.6, 2, patch)
        if brow: s.set(11, 4, brow); s.set(13, 4, brow)
    else:
        s.art(1, 10, DOG_SLEEP, k)
        if patch: s.disc(15, 13, 3, 1.6, patch)
        if f: 
            up = s.a[10:13, 10:24].copy(); s.a[9:12, 10:24] = np.where(up[:, :, 3:] > 0, up, s.a[9:12, 10:24])
    return finish(s, DOGS[coat]["B"])

# ------------------------------------------------------------------ pandas
PW, PH = 28, 24
PK = dict(K="#2b2636", W="#f2ebe0", w="#cfc4c4", E="#fbf4e0", N="#2b2636", G="green4", g="green5", P="#8f7a86", M="#d9cfc8")
PANDA_SIT = [
 "....KK........KK.......",
 "...KKKK......KKKK......",
 "...KKKWWWWWWWWKKK......",
 "....WWWWWWWWWWWW.......",
 "...WWWKKWWWWKKWWW......",
 "...WWKKKWWWWKKKWW......",
 "...WWKEKWWWWKEKWW......",
 "...WWKKWWNNWWKKWW......",
 "....WWWWWMMWWWWW.......",
 "...KKwWWWWWWWWwKK......",
 "..KKKKKwwwwwwKKKKK.....",
 "..KKKKKKKKKKKKKKKK.....",
 "..KKKWWWWWWWWWWKKK.....",
 "...KWWWWWWWWWWWWK......",
 "..WWWWWWWWWWWWWWWW.....",
 "..KKKWWWWWWWWWWKKK.....",
 ".KKKKKWWWWWWWWKKKKK....",
 ".KKPPKKwwwwwwKKPPKK....",
 "..KKKK........KKKK....."]
PANDA_WALK = [
 "................KK...KK...",
 "................KKWWWKKK..",
 "...WWWWWWWW....WWWWWWWWW..",
 ".WWWWWWWWWWKKKWWWWWKKWWWW.",
 ".WWWWWWWWWWKKKKWWWKKEKWWW.",
 "WWWWWWWWWWWKKKKWWWKKKWWWNN",
 "WWWWWWWWWWWKKKKWWWWWWWWWM.",
 "WWWWWWWWWWWKKKKKwWWWWWWW..",
 "WWWWWWWWWWWKKKKKK.wwww....",
 "wWWWWWWWWWWKKKKKK.........",
 ".wwKKwwwwwwKKKKKK........."]
PANDA_LEGS = [["..KKKK......KKKK..", "..KKKKK.....KKKKK.", "..KKKKK.....KKKKK."], [".KKKKKK....KKKKKK.", "KKK..KKK..KKK..KKK", "KKK..KKK..KKK..KKK"], ["...KKKK......KKKK.", "...KKKK......KKKK.", "...KKKK......KKKK."], ["..KKKKK.....KKKKK.", ".KKK.KKK...KKK.KKK", ".KKK.KKK...KKK.KKK"]]
PANDA_SLEEP = [
 "..........WWWWWWWW........",
 ".......WWWWWWWWWWWWW......",
 ".KK..KKWWWWWWWWWWWWWWW....",
 "KKKWWWKKKWWWWWWWWWWWWWW...",
 ".WWWWWWWKKKWWWWWWWWWWWW...",
 "WWKKWWKKWKKKWWWWWWWWWWWW..",
 "WKKKWWKKKWKKKWWWWWWWWKKK..",
 "WWZZNNZZWWKKKKwwwwwKKKKKK.",
 ".wWWMMWWwKKKKKKwwwKKKKKKK.",
 "..KKKKKKKKKKKK....KKKKK..."]
def panda(pose, f, coat="ink"):
    k = dict(PK); 
    if coat == "brown": k.update(K="#6b4636", N="#3b2226", W="#f4e6d0", w="#d0b79c", M="#e0c8a8")
    k["Z"] = mix(k["K"], "cream4", .5); s = Spr(PW, PH)
    if pose == "walk": b = 1 if f % 2 else 0; s.art(1, 6+b, PANDA_WALK, k); s.art(2, 17+b, PANDA_LEGS[f][b:], k); s.art(2, 19, PANDA_LEGS[f][2:], k)
    elif pose == "sleep":
        s.art(1, 13, PANDA_SLEEP, k)
        if f: up = s.a[13:16, 9:26].copy(); s.a[12:15, 9:26] = np.where(up[:, :, 3:] > 0, up, s.a[12:15, 9:26])
    else:
        s.art(2, 4, PANDA_SIT, k); m = [0, 1, 0, 2][f]                 # a stalk of bamboo, gradually shorter
        if m < 2:
            y = 12+m; s.line(14, y+3, 23, y-3, k["G"], 2); s.set(17, y+1, "green3"); s.set(20, y-1, "green3"); s.rect(22, y-6, 2, 3, k["g"]); s.rect(24, y-4, 2, 2, k["g"]); s.rect(17, y+1, 3, 3, k["K"])
        else: s.rect(8, 10, 1, 1, k["K"]); s.rect(16, 10, 1, 1, k["K"]); s.line(15, 17, 23, 12, k["G"], 2); s.rect(22, 9, 2, 3, k["g"]); s.rect(17, 15, 3, 3, k["K"])
    return finish(s, k["W"], .66)

# ------------------------------------------------------------------ red pandas
RK = dict(B="#b5532e", H="#c0602f", T="#c0602f", t="#e3a566", K="#3a2028", W="#f7e8d2", L="#3a2028", S="#8a3a26", E="ink0", N="ink0", R="#f7e8d2", P="#8a3a26")
RED_WALK = [
 "...............W....W.",
 "...............WWHHWW.",
 "...............HHHHHHH",
 "...BBBBBBBB...HWWHHWWH",
 ".BBBBBBBBBBBBBHWEHHWEH",
 ".BBBBBBBBBBBBBWWPWWPWW",
 "BBBBBBBBBBBBBBSWWWNWW.",
 "BBBBBBBBBBBBBKK.WWW...",
 "SBBBBBBBBBBBKKK.......",
 ".KKKKKKKKKKKKKK......."]
RED_LEGS = [[".KKK.KK...KKK.KK.", ".KK..KK...KK..KK.", ".KK..KK...KK..KK."], ["KKK...KK.KKK...KK", "KK....KK.KK....KK", "KK....KK.KK....KK"], ["..KKKK.....KKKK..", "...KKK......KKK..", "...KKK......KKK.."], [".KKKKK....KKKKK..", "KK..KK...KK...KK.", "KK..KK...KK...KK."]]
RED_SIT = [
 "...W........W....",
 "..WWWHHHHHHWWW...",
 "..WKHHHHHHHHKW...",
 "...HHHHHHHHHH....",
 "..HHWWHHHHWWHH...",
 "..HWWEHHHHEWWH...",
 "..WWPPWWWWPPWW...",
 "...WPWWNNWWPW....",
 "....WWWWWWWW.....",
 "....BBKKKKBB.....",
 "...BBKKKKKKBB....",
 "..BBBKKKKKKBBB...",
 "..BBBBKKKKBBBB...",
 "..BBBBKKKKBBBB...",
 "..KKKKK..KKKKK..."]
RED_SLEEP = [
 "........BBBBBBBB.....",
 ".....BBBBBBBBBBBBB...",
 "W..WBBBBBBBBBBBBBBB..",
 "WHHHWBBBBBBBBBBBBBBB.",
 "HHHHHHBBBBBBBBBBBBBB.",
 "WWHHWWHSBTTttTTttTTB.",
 "ZZWWZZHTTTTttTTttTTTt",
 "WWNNWWttTTTttTTttTTtt",
 ".WWWW.TttTTttTTttTTt."]
def redpanda(pose, f, coat="rust"):
    k = dict(RK); k["Z"] = "#6b3a2c"; s = Spr(30, 22)
    if coat == "honey": k.update(B="#cf8a45", H="#d99750", T="#d99750", t="#f4d7a0", S="#a5652f", P="#a5652f", K="#4a2c26")
    def tail(x, y, n, up):          # thick and ringed
        for i in range(n):
            yy = y-int((i/n)**1.6*up); s.rect(x-i, yy, 1, 4 if 1 < i < n-1 else 3, k["t"] if (i//2) % 2 else k["T"])
    if pose == "walk": b = 1 if f % 2 else 0; tail(9, 10+b, 9, [1, 3, 4, 2][f]); s.art(7, 5+b, RED_WALK, k); s.art(6, 15+b, RED_LEGS[f][b:], k); s.art(6, 16, RED_LEGS[f][1:], k)
    elif pose == "sit":
        w = [0, 1, 2, 1][f]
        for i in range(9): s.rect(20+i//2+(w if i > 4 else 0), 17-i, 4, 2, k["t"] if (i//2) % 2 else k["T"])
        s.art(6, 4, RED_SIT, k)
        if f == 3: s.rect(11, 9, 1, 1, k["Z"]); s.rect(16, 9, 1, 1, k["Z"])
    else:
        s.art(4, 12, RED_SLEEP, k)
        if f: up = s.a[12:15, 10:26].copy(); s.a[11:14, 10:26] = np.where(up[:, :, 3:] > 0, up, s.a[11:14, 10:26])
    return finish(s, k["B"], .66)

# ------------------------------------------------------------------ ducks, out of the water
DUCKS = {"mallard": ("stone3", "green3", "stone1"), "brown": ("wood4", "wood3", "wood2"), "white": ("cream4", "cream4", "cream2")}
def duckling(coat, pose, f):
    b, h, wing = DUCKS[coat]; s = Spr(20, 18); y = 1 if pose == "walk" and f % 2 else 0; o = "amber2"
    if pose == "sleep":
        s.disc(9, 13, 6.5, 3.4, b); s.disc(9, 12, 4, 2, wing); s.disc(12, 10+(0 if f else 0), 2.5, 2.2, h); s.h_(11, 10, 2, dark(h, .5)); s.rect(8, 11, 2, 1, o); s.rect(2, 11, 2, 2, b)
        if f: s.h_(6, 9, 5, mix(b, "cream4", .3))
        return finish(s, b, .62)
    legs = {"sit": ((7, 7), (11, 11))}.get(pose) or [((5, 8), (11, 9)), ((7, 7), (10, 10)), ((9, 6), (8, 12)), ((7, 7), (10, 10))][f]
    for a, c in legs: s.line((a+c)//2 if pose == "walk" else a, 13, c, 15, o); s.h_(c, 16, 3, o)
    s.disc(8, 10+y, 5.6, 3.4, b); s.rect(1, 7+y, 3, 3, b); s.disc(7.5, 10+y, 3.6, 1.8, wing); s.h_(5, 9+y, 5, mix(wing, "cream4", .3))
    hx = 13+(1 if pose == "walk" and f % 2 else 0); dy = 1 if pose == "sit" and f == 2 else 0
    s.rect(hx-2, 5+y, 3, 5, h if coat != "mallard" else "cream3"); s.disc(hx, 4+y+dy, 2.7, 2.6, h); s.rect(hx+3, 4+y+dy, 3, 2, o); s.h_(hx-1, 2+y+dy, 2, mix(h, "cream4", .35)); s.set(hx+1, (3 if not (pose == "sit" and f == 3) else 4)+y+dy, "ink0")
    return finish(s, b, .62)

SETS = [("dog", dog, list(DOGS)), ("panda", lambda c, p, f: panda(p, f, c), ["ink", "brown"]), ("redpanda", lambda c, p, f: redpanda(p, f, c), ["rust", "honey"]), ("duck", duckling, list(DUCKS))]
def add_friends(at):
    for kind, fn, coats in SETS:
        for c in coats:
            for p, n in (("sit", 4), ("walk", 4), ("sleep", 2)): at.add(f"{kind}_{c}_{p}", [fn(c, p, i) for i in range(n)])

if __name__ == "__main__":
    import sys
    o = Spr(30*10, 25*14, "green3"); y = 0
    for kind, fn, coats in SETS:
        for c in coats:
            x = 0
            for p, n in (("sit", 4), ("walk", 4), ("sleep", 2)):
                for i in range(n): o.paste(fn(c, p, i), x, y); x += 30
            y += 25
    o.img().resize((o.w*4, o.h*4), 0).save(sys.argv[1])
