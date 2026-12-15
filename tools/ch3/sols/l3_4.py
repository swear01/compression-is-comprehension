# 3-4 窗花：整張左右、上下鏡射（存 1/4）；那 1/4 是四塊 32×32 的磚，每塊自己又上下、左右、對角對稱（存 1/8）。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import Bits
from gen import PAL4

D1 = "img = pack\n"
D2 = """P = []
for i in range(8):
    P.append(read(8))
Q = []
for i in range(4096):
    Q.append(P[read(3)])
img = []
for y in range(128):
    for x in range(128):
        img.append(Q[min(y, 127 - y) * 64 + min(x, 127 - x)])
"""
D3 = """P = []
for i in range(8):
    P.append(read(8))
T = []
for i in range(544):
    T.append(P[read(3)])
img = []
for y in range(128):
    for x in range(128):
        a = min(x, 127 - x)
        b = min(y, 127 - y)
        t = b // 32 * 2 + a // 32
        a = min(a % 32, 31 - a % 32)
        b = min(b % 32, 31 - b % 32)
        if a > b:
            a, b = b, a
        img.append(T[t * 136 + b * (b + 1) // 2 + a])
"""

def sols(L):
    img = L['data']; pal = list(PAL4)
    B2 = Bits(); B3 = Bits()
    for v in pal: B2.w(v, 8); B3.w(v, 8)
    for y in range(64):
        for x in range(64): B2.w(pal.index(img[y * 128 + x]), 3)
    for t in range(4):
        oy, ox = t // 2 * 32, t % 2 * 32
        for b in range(16):
            for a in range(b + 1): B3.w(pal.index(img[(oy + b) * 128 + ox + a]), 3)
    return [(D1, '=img', 'raw'), (D2, [B2.b], 'mirror left-right and top-bottom: store one 64x64 quarter, 3-bit palette'),
            (D3, [B3.b], 'two levels: the quarter is four 32x32 tiles, each with 8-fold symmetry; store 136 of 1024 pixels a tile')]
