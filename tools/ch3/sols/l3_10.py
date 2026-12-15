# 3-10 報紙上的照片：4×4 Bayer 網點，四種墨（0、85、170、255）。每 4×4 一格是同一個灰階 e（0–48），
# 像素 = 85 · ((e + B[y%4][x%4]) // 16)。看懂相位，就只要存每一格的 e。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from collections import Counter
from common import Bits, zz, huff_table, HUFFTABLE
from gen import BAYER, halftone_levels

D2 = HUFFTABLE.replace('VB', '3') + """img = []
for i in range(16384):
    a = img[i - 4] // 85 if i % 128 > 3 else 0
    v = huffman(c, s)
    img.append(85 * (a + (-(v + 1 >> 1) if v & 1 else v >> 1)))
"""
D3 = HUFFTABLE.replace('VB', '7') + """B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
E = []
for i in range(1024):
    a = E[i - 1] if i % 32 else 0
    v = huffman(c, s)
    E.append(a + (-(v + 1 >> 1) if v & 1 else v >> 1))
img = []
for y in range(128):
    for x in range(128):
        img.append(85 * ((E[y // 4 * 32 + x // 4] + B[y % 4 * 4 + x % 4]) // 16))
"""

def hp(res, vb):
    B = Bits(); codes = huff_table(B, Counter(res), vb)
    for r in res: B.w(*codes[r])
    return B.b

def sols(L):
    img = L['data']
    r2 = [zz(img[i] // 85 - (img[i - 4] // 85 if i % 128 > 3 else 0)) for i in range(16384)]
    E = [v for row in halftone_levels() for v in row]
    r3 = [zz(E[i] - (E[i - 1] if i % 32 else 0)) for i in range(1024)]
    return [("img = pack\n", '=img', 'raw'), (D2, [hp(r2, 3)], 'predict each dot from the one 4 to the left (same phase), Huffman'),
            (D3, [hp(r3, 7)], 'one grey level a 4x4 cell, re-screened with the Bayer matrix; level from the cell to the left, Huffman')]
