"""Tiny pixel-art toolkit: a palette, a sprite canvas, and an atlas packer."""
import random, math
import numpy as np
from PIL import Image

PAL = {}
def _ramp(name, *cols):
    for i, c in enumerate(cols):
        PAL[f"{name}{i}"] = tuple(int(c[j:j+2], 16) for j in (0, 2, 4)) + (255,)
_ramp("ink", "1c1424", "2a2036")
_ramp("night", "14132a", "1f1d3d", "2e2b55", "46417a", "655fa0")
_ramp("lav", "4b3f78", "6d5b9c", "9482bd", "b9a8d8", "ddd0ec")
_ramp("rose", "5f2b46", "8f4a63", "bd7286", "dc9ea2", "f2c9c1")
_ramp("burg", "35111f", "551a2e", "7a283d", "9d3f4e", "bf6262")
_ramp("green", "14231f", "1f3a30", "2f5540", "4c7750", "769b62", "a9bf80")
_ramp("wood", "24141c", "3b2226", "5a342f", "7d4c3b", "a26e4d", "c69767", "e0bd8c")
_ramp("cream", "8f7466", "b89a7f", "dcc4a0", "f0e0be", "fbf4e0")
_ramp("amber", "8a4527", "bd6a30", "e09a45", "f5c469", "fde6a4")
_ramp("peach", "a5594e", "cc7d66", "e8a786", "f7cfae", "fce6d2")
_ramp("stone", "2b2838", "444154", "656172", "8b8693", "b3aeb3", "d8d3cf")
_ramp("water", "182748", "243d67", "366088", "5a8dab", "93bfca", "d3ebe6")
_ramp("grey", "33303f", "555366", "7d7b90", "a6a5b5", "cfceD6")

def C(c):
    if c is None: return None
    if isinstance(c, str):
        if c[0] == "#": return tuple(int(c[j:j+2], 16) for j in (1, 3, 5)) + (255,)
        return PAL[c]
    return tuple(c) if len(c) == 4 else tuple(c) + (255,)

def mix(a, b, t):
    a, b = C(a), C(b)
    return tuple(int(a[i] + (b[i]-a[i])*t) for i in range(4))

def dark(c, t=.55): 
    m = mix(c, "ink0", t); return m[:3] + (255,)

class Spr:
    def __init__(s, w, h, fill=None):
        s.w, s.h = w, h
        s.a = np.zeros((h, w, 4), np.uint8)
        if fill: s.a[:, :] = C(fill)
    def set(s, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < s.w and 0 <= y < s.h: s.a[y, x] = C(c)
    def get(s, x, y):
        return tuple(int(v) for v in s.a[y, x]) if 0 <= x < s.w and 0 <= y < s.h else (0, 0, 0, 0)
    def rect(s, x, y, w, h, c):
        x0, y0 = max(0, int(x)), max(0, int(y))
        x1, y1 = min(s.w, int(x+w)), min(s.h, int(y+h))
        if x1 > x0 and y1 > y0: s.a[y0:y1, x0:x1] = C(c)
    def h_(s, x, y, w, c): s.rect(x, y, w, 1, c)
    def v_(s, x, y, h, c): s.rect(x, y, 1, h, c)
    def frame(s, x, y, w, h, c):
        s.h_(x, y, w, c); s.h_(x, y+h-1, w, c); s.v_(x, y, h, c); s.v_(x+w-1, y, h, c)
    def bevel(s, x, y, w, h, base, hi=None, lo=None):
        s.rect(x, y, w, h, base)
        s.h_(x, y, w, hi or mix(base, "cream4", .25)); s.h_(x, y+h-1, w, lo or dark(base, .35))
    def disc(s, cx, cy, rx, ry, c):
        for y in range(int(cy-ry)-1, int(cy+ry)+2):
            for x in range(int(cx-rx)-1, int(cx+rx)+2):
                if ((x-cx)/(rx+.01))**2 + ((y-cy)/(ry+.01))**2 <= 1: s.set(x, y, c)
    def line(s, x0, y0, x1, y1, c, t=1):
        n = max(abs(x1-x0), abs(y1-y0), 1)
        for i in range(int(n)+1):
            x, y = x0+(x1-x0)*i/n, y0+(y1-y0)*i/n
            s.rect(round(x), round(y), t, t, c)
    def poly(s, pts, c):
        ys = [p[1] for p in pts]
        for y in range(int(min(ys)), int(max(ys))+1):
            xs = []
            for i in range(len(pts)):
                (x0, y0), (x1, y1) = pts[i], pts[(i+1) % len(pts)]
                if (y0 <= y+.5) != (y1 <= y+.5): xs.append(x0+(y+.5-y0)*(x1-x0)/(y1-y0))
            xs.sort()
            for a, b in zip(xs[::2], xs[1::2]): s.rect(round(a), y, round(b)-round(a), 1, c)
    def art(s, x, y, rows, key):
        for j, r in enumerate(rows):
            for i, ch in enumerate(r):
                if ch in key and key[ch]: s.set(x+i, y+j, key[ch])
    def paste(s, o, x, y, flip=False):
        a = o.a[:, ::-1] if flip else o.a
        for j in range(o.h):
            if not 0 <= y+j < s.h: continue
            x0, x1 = max(0, x), min(s.w, x+o.w)
            if x1 <= x0: continue
            src = a[j, x0-x:x1-x]; m = src[:, 3] > 0
            dst = s.a[y+j, x0:x1]
            al = src[:, 3:4].astype(int)
            part = (al > 0) & (al < 255)
            out = np.where(part, (src.astype(int)*al + dst.astype(int)*(255-al))//255, src)
            out[:, 3] = np.where(part[:, 0], np.maximum(dst[:, 3], src[:, 3]), src[:, 3])
            dst[m] = out[m].astype(np.uint8)
    def outline(s, t=.62, c=None):
        """Selective outline: a dark tint of whatever colour it borders."""
        src = s.a.copy()
        for y in range(s.h):
            for x in range(s.w):
                if src[y, x, 3]: continue
                n = [src[y+b, x+a] for a, b in ((0, 1), (0, -1), (1, 0), (-1, 0))
                     if 0 <= x+a < s.w and 0 <= y+b < s.h and src[y+b, x+a, 3] == 255]
                if n: s.a[y, x] = C(c) if c else dark(tuple(int(v) for v in min(n, key=lambda q: int(q[0])+int(q[1])+int(q[2]))), t)
        return s
    def shadow(s, cx, cy, rx, ry, al=70):
        for y in range(int(cy-ry)-1, int(cy+ry)+2):
            for x in range(int(cx-rx)-1, int(cx+rx)+2):
                if 0 <= x < s.w and 0 <= y < s.h and ((x-cx)/(rx+.01))**2+((y-cy)/(ry+.01))**2 <= 1 and s.a[y, x, 3] == 0:
                    s.a[y, x] = (20, 14, 36, al)
        return s
    def img(s): return Image.fromarray(s.a, "RGBA") if False else Image.fromarray(s.a)
    def copy(s):
        n = Spr(s.w, s.h); n.a = s.a.copy(); return n

class Atlas:
    """Collects named animation strips and packs them into one PNG."""
    def __init__(s): s.items = {}
    def add(s, name, frames, **meta):
        if isinstance(frames, Spr): frames = [frames]
        s.items[name] = (frames, meta); return frames[0]
    def pack(s, width=1024):
        order = sorted(s.items, key=lambda n: (-s.items[n][0][0].h, n))
        x = y = rowh = 0; pos = {}
        for n in order:
            fr = s.items[n][0]; w = fr[0].w*len(fr); h = fr[0].h
            assert w <= width, (n, w)
            if x+w > width: x = 0; y += rowh+1; rowh = 0
            pos[n] = (x, y); x += w+1; rowh = max(rowh, h)
        sheet = Spr(width, y+rowh); data = {}
        for n in order:
            fr, meta = s.items[n]; X, Y = pos[n]
            for i, f in enumerate(fr): sheet.a[Y:Y+f.h, X+i*f.w:X+(i+1)*f.w] = f.a
            data[n] = [X, Y, fr[0].w, fr[0].h, len(fr)]
        return sheet, data

def noise2(w, h, cell, seed):
    """Smooth value noise in 0..1."""
    r = np.random.RandomState(seed)
    gw, gh = w//cell+3, h//cell+3
    g = r.rand(gh, gw)
    ys, xs = np.mgrid[0:h, 0:w]/cell
    x0, y0 = xs.astype(int), ys.astype(int)
    fx, fy = xs-x0, ys-y0
    fx, fy = fx*fx*(3-2*fx), fy*fy*(3-2*fy)
    return (g[y0, x0]*(1-fx)+g[y0, x0+1]*fx)*(1-fy)+(g[y0+1, x0]*(1-fx)+g[y0+1, x0+1]*fx)*fy
