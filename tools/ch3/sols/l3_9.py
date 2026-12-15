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
D = [0] * NV
for i in range(NV):
    a = D[i - 3] if i % RW > 2 else 0
    b = D[i - RW] if i >= RW else 0
    d = D[i - RW - 3] if i % RW > 2 and i >= RW else 0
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
for i in range(NV):
    img.append(D[i] if i % 3 == 1 else D[i] + D[i - i % 3 + 1])
"""

def dec(D, w, h, cb=8): return D.replace('NV', str(3 * w * h)).replace('RW', str(3 * w)).replace('range(read(8))', f'range(read({cb}))')
def diffplanes(img): return [img[i] if i % 3 == 1 else img[i] - img[i - i % 3 + 1] for i in range(len(img))]
def enc(D, w=64, h=64, cb=8):
    res = [[], [], []]; RW = 3 * w
    for i in range(3 * w * h):
        x = i // 3 % w
        a = D[i - 3] if x else 0; b = D[i - RW] if i >= RW else 0; d = D[i - RW - 3] if x and i >= RW else 0
        res[i % 3].append(zz(D[i] - med(a, b, d)))
    B = Bits(); codes = [huff_table(B, Counter(r), 11, cb) for r in res]
    it = [iter(r) for r in res]
    for i in range(3 * w * h): B.w(*codes[i % 3][next(it[i % 3])])
    return B.b

def sols(L):
    img = L['data']
    return [("img = pack\n", '=img', 'raw'), (dec(D2, 64, 64), [enc(img)], 'each channel on its own: MED + a Huffman table per channel'),
            (dec(D3, 64, 64), [enc(diffplanes(img))], 'G, then R-G and B-G: MED on each plane + a Huffman table per plane')]
