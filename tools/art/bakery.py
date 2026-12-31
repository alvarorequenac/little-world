"""Pastries for the café, and the cabinet they are baked and kept in."""
from px import *

def ic(): return Spr(16, 16)
def slice_(top, body, filling, crumb=None):
    s = ic(); s.poly([(2, 8), (12, 5), (14, 8), (14, 9), (2, 11)], top); s.rect(2, 9, 12, 6, body); s.h_(2, 11, 12, filling); s.h_(2, 12, 12, filling); s.h_(2, 8, 11, top); s.h_(3, 9, 11, top); s.h_(2, 14, 12, dark(body, .2))
    if crumb: s.h_(2, 14, 12, crumb)
    return s

def add_pastries(at):
    A = lambda n, s: at.add("p_"+n, s.outline())
    s = ic(); s.poly([(1, 13), (2, 9), (5, 6), (10, 6), (13, 9), (14, 13), (11, 12), (9, 10), (6, 10), (4, 12)], "wood5"); s.line(3, 9, 5, 11, "wood3"); s.line(6, 6, 6, 9, "wood3"); s.line(9, 6, 9, 9, "wood3"); s.line(12, 9, 10, 11, "wood3"); s.h_(7, 6, 2, "amber3"); s.set(4, 8, "amber3"); s.set(11, 8, "amber3"); A("croissant", s)
    s = ic(); s.disc(7.5, 10, 5.5, 4.4, "wood5"); s.h_(5, 6, 5, "wood6"); [s.rect(x, y, 2, 1, "wood1") for x, y in ((4, 9), (8, 7), (10, 10), (6, 12), (7, 10))]; s.h_(5, 14, 5, "wood4"); A("cookie", s)
    s = ic(); s.poly([(2, 14), (2, 10), (5, 6), (10, 6), (13, 10), (13, 14)], "wood5"); s.poly([(3, 11), (5, 6), (10, 6), (12, 11)], "rose4"); s.line(5, 7, 4, 11, "rose2"); s.line(7, 6, 7, 11, "rose2"); s.line(10, 7, 11, 11, "rose2"); s.h_(4, 9, 8, "rose2"); s.h_(2, 14, 12, "wood4"); A("concha", s)
    s = ic(); s.disc(7.5, 9.5, 5.5, 5, "wood5"); s.disc(7.5, 9.5, 3.7, 3.3, "wood3"); s.disc(7.5, 9.5, 2.6, 2.2, "wood6"); s.set(7, 9, "wood3"); s.set(8, 9, "wood3"); s.h_(4, 6, 5, "cream4"); s.v_(4, 6, 4, "cream4"); s.v_(9, 6, 3, "cream4"); s.h_(9, 12, 3, "cream4"); s.set(11, 13, "cream4"); A("roll", s)
    s = ic(); s.poly([(4, 10), (11, 10), (10, 15), (5, 15)], "lav1"); [s.v_(x, 10, 5, "lav2") for x in (5, 7, 9)]; s.disc(7.5, 8, 4.8, 3, "wood5"); s.h_(5, 5, 4, "wood6"); [s.rect(x, y, 2, 2, "night3") for x, y in ((4, 7), (8, 6), (9, 9))]; A("muffin", s)
    s = ic(); s.poly([(2, 9), (6, 6), (14, 6), (14, 11), (10, 14), (2, 14)], "wood1"); s.poly([(2, 9), (6, 6), (14, 6), (10, 9)], "wood3"); s.set(6, 8, "cream3"); s.set(9, 7, "cream3"); s.h_(3, 11, 6, "wood2"); A("brownie", s)
    s = ic(); s.rect(3, 6, 10, 3, "rose3"); s.h_(4, 5, 8, "rose4"); s.h_(3, 9, 10, "cream4"); s.rect(3, 10, 10, 3, "rose3"); s.h_(4, 13, 8, "rose2"); s.h_(4, 10, 8, "rose2"); A("macaron", s)
    s = slice_("cream4", "wood6", "rose3"); s.disc(7.5, 5, 2, 2, "burg4"); s.set(7, 5, "amber4"); s.h_(7, 3, 2, "green4"); A("shortcake", s)
    s = ic(); s.poly([(1, 10), (14, 10), (12, 14), (3, 14)], "wood5"); [s.v_(x, 11, 3, "wood3") for x in (4, 7, 10)]; s.disc(7.5, 9, 6, 2.2, "amber3"); s.h_(4, 8, 6, "amber4"); s.poly([(6, 8), (7, 4), (9, 4), (10, 8)], "cream4"); s.set(8, 4, "wood5"); A("lemontart", s)
    s = slice_("cream4", "cream3", "cream4", "wood3"); [s.disc(x, y, 1, 1, c) for x, y, c in ((6, 5, "burg3"), (9, 4, "burg4"), (11, 5, "burg3"))]; s.h_(2, 9, 3, "burg4"); s.v_(4, 9, 2, "burg4"); A("cheesecake", s)
    s = slice_("cream4", "wood4", "cream3"); s.rect(8, 4, 3, 2, "amber2"); s.set(8, 6, "amber2"); s.h_(10, 3, 2, "green4"); [s.set(x, 14, "amber2") for x in (4, 8, 12)]; A("carrotcake", s)
    s = ic(); [(s.line(3+k, 14, 6+k, 4, "wood4"), s.line(4+k, 14, 7+k, 4, "wood5")) for k in (0, 3, 6)]; [s.set(x, y, "cream4") for x, y in ((5, 10), (7, 6), (8, 11), (10, 7), (11, 12), (12, 5))]; s.rect(2, 12, 11, 3, "burg2"); s.h_(2, 12, 11, "burg4"); A("churro", s)

def cabinet():
    """Glass shelves on the left, a small warm oven on the right."""
    s = Spr(62, 38); s.rect(1, 1, 60, 35, "wood3"); s.rect(1, 1, 60, 3, "wood5"); s.h_(1, 4, 60, "wood2"); s.rect(3, 6, 38, 26, "night1")
    for y in (18, 31): s.h_(3, y, 38, "wood5"); s.h_(3, y+1, 38, "wood2")
    s.h_(3, 6, 38, "amber2"); s.v_(3, 6, 26, "wood4"); s.v_(40, 6, 26, "wood4"); s.rect(1, 33, 60, 3, "wood2")
    s.rect(43, 6, 16, 27, "burg2"); s.h_(43, 6, 16, "burg4"); [s.set(x, 8, "amber3") for x in (45, 48, 53, 56)]; s.h_(44, 11, 14, "stone4"); s.rect(45, 14, 12, 10, "ink0"); s.rect(46, 18, 10, 5, "amber1"); s.h_(46, 21, 10, "amber3"); s.h_(46, 17, 10, "stone2"); s.rect(45, 26, 12, 5, "burg1"); s.h_(48, 28, 6, "stone4")
    return s.outline()
