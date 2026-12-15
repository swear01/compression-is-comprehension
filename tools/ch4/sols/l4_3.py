# 4-3 窗外飄過的石頭：背景不動，三顆石頭各自等速移動、互相遮擋。
# 二星：第一幀 MED＋Huffman，之後每一幀只存變了的像素（4-1 的幀間差分）。
# 三星：背景只存一次（MED＋Huffman），每顆石頭的圖（含透明）存一次，加上起點和每幀的速度，decoder 自己一幀一幀畫出來。
import sys, os; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
from collections import Counter
from common import Bits, zz, med, huff_table, HUFFTABLE

MEDBG = HUFFTABLE.replace('VB', '9') + """bg = [0] * 4096
for i in range(4096):
    a = bg[i - 1] if i % 64 else 0
    b = bg[i - 64] if i >= 64 else 0
    d = bg[i - 65] if i % 64 and i >= 64 else 0
    if d >= max(a, b):
        p = min(a, b)
    elif d <= min(a, b):
        p = max(a, b)
    else:
        p = a + b - d
    v = huffman(c, s)
    bg[i] = p + (-(v + 1 >> 1) if v & 1 else v >> 1)
"""
D2 = MEDBG + """img = [bg]
for t in range(TT - 1):
    f = img[t] + []
    k = read(4)
    i = -1
    for j in range(read(10)):
        i += rice(k) + 1
        f[i] = read(8)
    img.append(f)
"""
def med_codes(bg):
    res = []
    for i in range(4096):
        a = bg[i - 1] if i % 64 else 0; b = bg[i - 64] if i >= 64 else 0; d = bg[i - 65] if i % 64 and i >= 64 else 0
        res.append(zz(bg[i] - med(a, b, d)))
    B = Bits(); codes = huff_table(B, Counter(res), 9)
    for r in res: B.w(*codes[r])
    return B

# 三星的 decoder：石頭的圖先讀進 P（每個像素 8 bits，0 是透明），再一幀一幀畫
D3 = MEDBG + """S = []
P = []
for j in range(3):
    q = [read(7) - 16, read(7) - 16, read(4) - 8, read(4) - 8, read(4), read(4)]
    g = []
    for i in range(q[4] * q[5]):
        g.append(read(8))
    q.append(g)
    S.append(q)
img = []
for t in range(TT):
    f = bg + []
    for q in S:
        for y in range(q[5]):
            Y = q[1] + q[3] * t + y
            for x in range(q[4]):
                X = q[0] + q[2] * t + x
                v = q[6][y * q[4] + x]
                if v and 0 <= X < 64 and 0 <= Y < 64:
                    f[Y * 64 + X] = v
    img.append(f)
"""

def sols(L):
    from gen import frames_of
    F = frames_of(L); T = len(F)
    B2 = med_codes(F[0])
    for t in range(1, T):
        ch = [i for i in range(4096) if F[t][i] != F[t - 1][i]]
        gaps = [i - (ch[j - 1] if j else -1) - 1 for j, i in enumerate(ch)]
        k = min(range(12), key=lambda k: sum((g >> k) + 1 + k for g in gaps)); B2.w(k, 4); B2.w(len(ch), 10)
        for g, i in zip(gaps, ch): B2.rice(g, k); B2.w(F[t][i], 8)
    # 三星：背景 = 每個位置在所有幀裡最常出現的值（石頭蓋住的時候少）
    bg = [Counter(f[i] for f in F).most_common(1)[0][0] for i in range(4096)]
    B3 = med_codes(bg)
    for spr, x0, y0, vx, vy in L['meta']['sprites']:
        h, w = len(spr), len(spr[0])
        B3.w(x0 + 16, 7); B3.w(y0 + 16, 7); B3.w(vx + 8, 4); B3.w(vy + 8, 4); B3.w(w, 4); B3.w(h, 4)
        for row in spr:
            for v in row: B3.w(v, 8)
    return [('img = pack\n', '=img', 'raw'), (D2.replace('TT', str(T)), [B2.b], 'first frame with MED + Huffman; after that only the pixels that changed (4-1)'),
            (D3.replace('TT', str(T)), [B3.b], 'background once (MED + Huffman), each rock once with its start and velocity; the decoder draws every frame')]
