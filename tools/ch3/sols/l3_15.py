# 3-15 掃描的簡報：銳利的彩色字疊在平滑的背景上；PSNR ≥ 32。MRC 分層：
# 前景遮罩（每個像素是背景，或三種字色之一），用 3-13 的行程存；背景只存一張很粗的格子，decoder 內插回去。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from collections import Counter
import numpy as np
import engine
from common import Bits, huff_table, HUFFTABLE
from sols.l3_13 import tokens

HEAD = """P = []
for i in range(read(2)):
    P.append([read(8), read(8), read(8)])
""" + HUFFTABLE.replace('VB', '3') + """L = [0] * 16384
i = 0
while i < 16384:
    t = huffman(c, s)
    for k in range(gamma()):
        L[i] = L[i - 128] if t == 0 else t - 1
        i += 1
G = []
for i in range(NG):
    G.append(read(8))
img = []
for y in range(128):
    for x in range(128):
        t = L[y * 128 + x]
        if t:
            img.append(P[t - 1])
"""
# 二星：背景是 32×32 的小圖，照抄放大 4 倍
D2 = HEAD.replace('NG', '3072') + """        else:
            j = (y >> 2) * 96 + (x >> 2) * 3
            img.append([G[j], G[j + 1], G[j + 2]])
"""
# 三星：背景是 9×9 個格點（每 16 像素一格），雙線性內插
D3 = HEAD.replace('NG', '243') + """        else:
            j = ((y >> 4) * 9 + (x >> 4)) * 3
            u = x & 15
            v = y & 15
            q = []
            for k in range(3):
                a = G[j + k] * (16 - u) + G[j + k + 3] * u
                b = G[j + k + 27] * (16 - u) + G[j + k + 30] * u
                q.append(a * (16 - v) + b * v + 128 >> 8)
            img.append(q)
"""

def fg_and_mask(L):
    img, lab = L['data'], L['mask']; W = 128; k = max(lab)
    pal = []
    for c in range(1, k + 1):   # 每一種字色：取那些像素的平均
        ids = [i for i in range(W * W) if lab[i] == c]
        pal.append([round(sum(img[3 * i + t] for i in ids) / len(ids)) for t in range(3)])
    B = Bits(); B.w(k, 2)
    for col in pal:
        for v in col: B.w(v, 8)
    T = tokens(lab); codes = huff_table(B, Counter(t for t, _ in T), 3)
    for t, m in T: B.w(*codes[t]); B.gamma(m)
    return B

def bg_nearest(L):
    img, lab = L['data'], L['mask']; G = []
    for gy in range(32):
        for gx in range(32):
            ids = [(gy * 4 + j) * 128 + gx * 4 + i for j in range(4) for i in range(4)]
            bg = [i for i in ids if not lab[i]] or ids
            G += [round(sum(img[3 * i + t] for i in bg) / len(bg)) for t in range(3)]
    return G

def bg_bilinear(L):   # 最小平方法：只用背景的像素
    img, lab = L['data'], L['mask']; rows, ys = [], []
    for y in range(128):
        for x in range(128):
            if lab[y * 128 + x]: continue
            gx, gy, u, v = x >> 4, y >> 4, x & 15, y & 15; w = np.zeros(81)
            for (dx, dy, f) in ((0, 0, (16 - u) * (16 - v)), (1, 0, u * (16 - v)), (0, 1, (16 - u) * v), (1, 1, u * v)): w[(gy + dy) * 9 + gx + dx] += f / 256
            rows.append(w); ys.append(img[3 * (y * 128 + x):3 * (y * 128 + x) + 3])
    sol, *_ = np.linalg.lstsq(np.array(rows), np.array(ys, dtype=float), rcond=None)
    return [int(min(255, max(0, round(v)))) for v in sol.reshape(-1)]

def sols(L):
    out = []
    for dec, G in ((D2, bg_nearest(L)), (D3, bg_bilinear(L))):
        B = fg_and_mask(L)
        for v in G: B.w(v, 8)
        out.append((dec, [B.b]))
    return [("img = pack\n", '=img', 'raw'),
            (out[0][0], out[0][1], 'layers: mask with 3 text colours (runs as in 3-13) + background as a 32x32 picture, scaled x4'),
            (out[1][0], out[1][1], 'layers: same mask + background as 9x9 grid points, bilinear in between')]
