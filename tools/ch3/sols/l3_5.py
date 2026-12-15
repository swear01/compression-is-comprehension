# 3-5 兩張旗子：橫的長條圖（每列一條）和直條紋。行程長度，掃描方向看圖決定。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import Bits

def runs(seq):
    out = []
    for v in seq:
        if out and out[-1][0] == v: out[-1][1] += 1
        else: out.append([v, 1])
    return out

D1 = "img = pack\n"
D2 = """img = []
while len(img) < 4096:
    c = read(8)
    for k in range(gamma()):
        img.append(c)
"""
D3 = """P = []
for i in range(8):
    P.append(read(8))
d = read(1)
img = [0] * 4096
i = 0
while i < 4096:
    c = P[read(3)]
    for k in range(gamma()):
        img[i % 64 * 64 + i // 64 if d else i] = c
        i += 1
"""

def sols(L):
    s2 = [[]]; pal = sorted(set(v for c in L['cases'] for v in c)); assert len(pal) <= 8; pal += [0] * (8 - len(pal))
    S = Bits()
    for v in pal: S.w(v, 8)
    s3 = [S.b]
    for img in L['cases']:
        B = Bits()
        for v, n in runs(img): B.w(v, 8); B.gamma(n)
        s2.append(B.b)
        cols = [img[y * 64 + x] for x in range(64) for y in range(64)]
        best = None
        for d, seq in ((0, img), (1, cols)):
            B = Bits(); B.w(d, 1)
            for v, n in runs(seq): B.w(pal.index(v), 3); B.gamma(n)
            if best is None or len(B) < len(best): best = B.b
        s3.append(best)
    return [(D1, '=img', 'raw'), (D2, s2, 'run length, row by row: 8-bit colour + gamma length'),
            (D3, s3, 'run length, scan direction chosen per picture (1 bit), 3-bit palette + gamma length')]
