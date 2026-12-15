# 3-6 幾何海報：24 個實心圓和矩形依序疊上去。圖元指令表：存形狀的參數，decoder 自己畫。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import Bits
from gen import P6
from sols.l3_5 import runs

D1 = "img = pack\n"
D2 = """P = []
for i in range(8):
    P.append(read(8))
img = []
while len(img) < 16384:
    c = P[read(3)]
    for k in range(gamma()):
        img.append(c)
"""
D3 = """P = []
for i in range(8):
    P.append(read(8))
img = [P[0]] * 16384
for s in range(read(5)):
    c = P[read(3)]
    if read(1):
        a = read(7)
        b = read(7)
        r = read(5)
        for y in range(max(0, b - r), min(128, b + r)):
            for x in range(max(0, a - r), min(128, a + r)):
                if (x - a) * (x - a) + (y - b) * (y - b) < r * r:
                    img[y * 128 + x] = c
    else:
        a = read(7)
        b = read(7)
        w = read(6)
        h = read(6)
        for y in range(b, b + h):
            for x in range(a, a + w):
                img[y * 128 + x] = c
"""

def sols(L):
    img = L['data']; pal = list(P6)
    B2 = Bits(); B3 = Bits()
    for v in pal: B2.w(v, 8); B3.w(v, 8)
    for v, n in runs(img): B2.w(pal.index(v), 3); B2.gamma(n)
    B3.w(len(L['shapes']), 5)
    for s in L['shapes']:
        B3.w(pal.index(s[-1]), 3)
        if s[0] == 'c': B3.w(1, 1); B3.w(s[1], 7); B3.w(s[2], 7); B3.w(s[3], 5)
        else: B3.w(0, 1); B3.w(s[1], 7); B3.w(s[2], 7); B3.w(s[3] - s[1], 6); B3.w(s[4] - s[2], 6)
    return [(D1, '=img', 'raw'), (D2, [B2.b], 'run length row by row (3-bit palette + gamma length)'),
            (D3, [B3.b], f'display list: {len(L["shapes"])} shapes (circle: x, y, r; rectangle: x, y, w, h), drawn in order')]
