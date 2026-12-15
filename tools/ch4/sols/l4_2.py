# 4-2 掃過的地表：鏡頭每一幀平移 (dx, dy)。二星每一幀各自 MED＋Huffman（3-7），三星把每一幀貼回一張大畫布，
# 每個位置只存一次（全域移動補償：存每一幀的位移，新露出來的像素才用 MED＋Huffman）。
import sys, os; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
from collections import Counter
from common import Bits, zz, med, huff_table, HUFFTABLE
import importlib.util
_s = importlib.util.spec_from_file_location('l3_7', os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3', 'sols', 'l3_7.py'))
l37 = importlib.util.module_from_spec(_s); _s.loader.exec_module(l37)

W = 64; CW = 128   # 畫面 64×64；畫布 128 寬

def huff_pack(res, vb):
    B = Bits(); codes = huff_table(B, Counter(res), vb)
    return B, codes

D2 = HUFFTABLE.replace('VB', '9') + """img = []
for t in range(TT):
    f = [0] * 4096
    for i in range(4096):
        a = f[i - 1] if i % 64 else 0
        b = f[i - 64] if i >= 64 else 0
        d = f[i - 65] if i % 64 and i >= 64 else 0
        if d >= max(a, b):
            p = min(a, b)
        elif d <= min(a, b):
            p = max(a, b)
        else:
            p = a + b - d
        v = huffman(c, s)
        f[i] = p + (-(v + 1 >> 1) if v & 1 else v >> 1)
    img.append(f)
"""

# 畫布 C（128×128，-1 是還沒看過）。每一幀：位移 (dx, dy) 各 3 bits，接著掃過 64×64 的窗，畫布上沒看過的位置才解一個殘差。
D3 = HUFFTABLE.replace('VB', '9') + """C = [-1] * 16384
x = 1
y = read(7)
img = []
for t in range(TT):
    x += read(3) - 3
    y += read(3) - 3
    f = []
    for j in range(64):
        for i in range(64):
            k = (y + j) * 128 + x + i
            if C[k] < 0:
                a = max(C[k - 1], 0)
                b = max(C[k - 128], 0)
                d = max(C[k - 129], 0)
                if d >= max(a, b):
                    p = min(a, b)
                elif d <= min(a, b):
                    p = max(a, b)
                else:
                    p = a + b - d
                v = huffman(c, s)
                C[k] = p + (-(v + 1 >> 1) if v & 1 else v >> 1)
            f.append(C[k])
    img.append(f)
"""

def find_shift(a, b):   # b 是 a 往 (dx, dy) 移過去看到的：b[y][x] = a[y+dy][x+dx]
    best = None
    for dy in range(-3, 5):
        for dx in range(-3, 5):
            bad = sum(1 for y in range(max(0, -dy), min(W, W - dy)) for x in range(max(0, -dx), min(W, W - dx)) if b[y * W + x] != a[(y + dy) * W + x + dx])
            if best is None or bad < best[0]: best = (bad, dx, dy)
    return best[1], best[2]

def per_frame(L):   # 二星：每一幀各自 MED＋Huffman（4-5 也用）
    from gen import frames_of
    F = frames_of(L); res2 = []
    for f in F: res2 += l37.med_res(f, 64, 64)[0]
    B2, codes = huff_pack(res2, 9)
    for r in res2: B2.w(*codes[r])
    return D2.replace('TT', str(len(F))), [B2.b], 'every frame on its own: MED predictor, residuals in a Huffman code (3-7)'

def sols(L):
    from gen import frames_of
    F = frames_of(L); T = len(F)
    # 三星：先找位移，再照 decoder 的順序算殘差
    mv = [(0, 0)] + [find_shift(F[t - 1], F[t]) for t in range(1, T)]
    xs, ys = [1], [0]
    for dx, dy in mv[1:]: xs.append(xs[-1] + dx); ys.append(ys[-1] + dy)
    y0 = 1 - min(ys); assert min(xs) >= 1 and max(xs) + 64 <= CW and max(ys) + y0 + 64 <= 128
    C = [-1] * (CW * 128); res = []; cnt = []
    for t in range(T):
        cnt.append(len(res))
        x, y = xs[t], ys[t] + y0
        for j in range(64):
            for i in range(64):
                k = (y + j) * CW + x + i
                if C[k] < 0:
                    a, b, d = max(C[k - 1], 0), max(C[k - CW], 0), max(C[k - CW - 1], 0)
                    res.append(zz(F[t][j * 64 + i] - med(a, b, d))); C[k] = F[t][j * 64 + i]
                assert C[k] == F[t][j * 64 + i]
    B3, codes = huff_pack(res, 9); B3.w(y0, 7); it = iter(res)
    for t in range(T):
        B3.w(mv[t][0] + 3, 3); B3.w(mv[t][1] + 3, 3)
        for _ in range((cnt + [len(res)])[t + 1] - cnt[t]): B3.w(*codes[next(it)])   # 這一幀新露出來的殘差
    return [('img = pack\n', '=img', 'raw'), per_frame(L),
            (D3.replace('TT', str(T)), [B3.b], 'global motion: one (dx, dy) per frame; paste frames onto a canvas and code each newly seen pixel once (MED + Huffman)')]
