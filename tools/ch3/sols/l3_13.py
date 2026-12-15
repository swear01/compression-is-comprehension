# 3-13 彩色圖表：幾種飽和的純色加上雜訊；PSNR ≥ 30。調色盤量化（分群找代表色，不抖動），再把編號用行程存。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from collections import Counter
import engine
from common import Bits, huff_table, kmeans, HUFFTABLE

PAL = """P = []
for i in range(read(5)):
    P.append([read(8), read(8), read(8)])
"""
D2 = PAL + HUFFTABLE.replace('VB', '5') + """img = []
for i in range(16384):
    img.append(P[huffman(c, s)])
"""
D3 = PAL + HUFFTABLE.replace('VB', '5') + """L = [0] * 16384
i = 0
while i < 16384:
    t = huffman(c, s)
    for k in range(gamma()):
        L[i] = L[i - 128] if t == 0 else t - 1
        i += 1
img = []
for v in L:
    img.append(P[v])
"""

def tokens(lab, W=128):
    out = []; i = 0; n = len(lab)
    while i < n:
        u = 0
        if i >= W:
            while i + u < n and lab[i + u] == lab[i + u - W]: u += 1
        c = 0
        while i + c < n and lab[i + c] == lab[i]: c += 1
        if u >= c: out.append((0, u)); i += u
        else: out.append((lab[i] + 1, c)); i += c
    return out

def head(cent):
    B = Bits(); B.w(len(cent), 5)
    for col in cent:
        for v in col: B.w(v, 8)
    return B

def sols(L):
    img = L['data']; best2 = best3 = None
    for k in range(4, 32):
        cent, lab = kmeans(img, k)
        rec = [v for l in lab for v in cent[l]]
        se, mx, n = engine.img_error(bytes(img), bytes(rec), 'rgb24')
        if not engine.tol_ok(L['tol'], se, mx, n): continue
        B = head(cent); codes = huff_table(B, Counter(lab), 5)
        for l in lab: B.w(*codes[l])
        if best2 is None or len(B) < len(best2[0]): best2 = (B.b, k)
        T = tokens(lab); B = head(cent); codes = huff_table(B, Counter(t for t, _ in T), 5)
        for t, m in T: B.w(*codes[t]); B.gamma(m)
        if best3 is None or len(B) < len(best3[0]): best3 = (B.b, k)
    return [("img = pack\n", '=img', 'raw'),
            (D2, [best2[0]], f'palette of {best2[1]} colours (k-means), one Huffman-coded index a pixel'),
            (D3, [best3[0]], f'palette of {best3[1]} colours (k-means); index runs: copy-from-above runs or one-colour runs, gamma lengths')]
