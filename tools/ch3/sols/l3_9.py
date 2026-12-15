# 3-9 三張濾鏡照：24-bit，三個色版高度相關。G 自己預測；R − G、B − G 也各自預測，殘差都用 Huffman。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from collections import Counter
from common import Bits, zz, med, huff_table

DEC = """def tab():
    c = [0] * 66
    s = []
    for i in range(read(8)):
        c[read(4)] += 1
        s.append(read(11))
    return [c, s]
H = [tab(), tab(), tab()]
D = [0] * 12288
for i in range(12288):
    a = D[i - 3] if i % 192 > 2 else 0
    b = D[i - 192] if i > 191 else 0
    d = D[i - 195] if i % 192 > 2 and i > 191 else 0
    if d >= max(a, b):
        p = min(a, b)
    elif d <= min(a, b):
        p = max(a, b)
    else:
        p = a + b - d
    t = H[i % 3]
    v = huffman(t[0], t[1])
    D[i] = p + (-(v + 1 >> 1) if v & 1 else v >> 1)
"""
D2 = DEC + "img = D\n"
D3 = DEC + """img = []
for i in range(12288):
    img.append(D[i] if i % 3 == 1 else D[i] + D[i - i % 3 + 1])
"""

def enc(D):
    res = [[], [], []]
    for i in range(12288):
        x = i // 3 % 64
        a = D[i - 3] if x else 0; b = D[i - 192] if i > 191 else 0; d = D[i - 195] if x and i > 191 else 0
        res[i % 3].append(zz(D[i] - med(a, b, d)))
    B = Bits(); codes = [huff_table(B, Counter(r), 11) for r in res]
    it = [iter(r) for r in res]
    for i in range(12288): B.w(*codes[i % 3][next(it[i % 3])])
    return B.b

def sols(L):
    img = L['data']
    diff = [img[i] if i % 3 == 1 else img[i] - img[i - i % 3 + 1] for i in range(12288)]
    return [("img = pack\n", '=img', 'raw'), (D2, [enc(img)], 'each channel on its own: MED + a Huffman table per channel'),
            (D3, [enc(diff)], 'G, then R-G and B-G: MED on each plane + a Huffman table per plane')]
