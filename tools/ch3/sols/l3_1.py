# 3-1 小小的船徽：8×8 的像素畫放大 16 倍（三筆）。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import Bits

D1 = "img = pack\n"
D2 = """img = []
for y in range(128):
    for x in range(128):
        img.append(pack[y // 16 * 8 + x // 16])
"""
D3 = """b = read(2)
P = []
for i in range(1 << b):
    P.append(read(8))
S = []
for i in range(64):
    S.append(P[read(b)])
img = []
for y in range(128):
    for x in range(128):
        img.append(S[y // 16 * 8 + x // 16])
"""

def small(img): return [img[(y * 16) * 128 + x * 16] for y in range(8) for x in range(8)]

def sols(L):
    s2 = [[]] + [small(c) for c in L['cases']]
    s3 = [[]]
    for c in L['cases']:
        s = small(c); pal = sorted(set(s)); b = max(1, (len(pal) - 1).bit_length())
        B = Bits(); B.w(b, 2); pal += [0] * ((1 << b) - len(pal))
        for v in pal: B.w(v, 8)
        for v in s: B.w(pal.index(v), b)
        s3.append(B.b)
    return [(D1, '=img', 'raw: img = pack'), (D2, s2, 'store the 8x8 picture (8 bits a pixel), scale x16'),
            (D3, s3, '8x8 picture with its own palette (b bits an index), scale x16')]
