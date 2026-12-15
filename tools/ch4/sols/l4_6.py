# 4-6 條紋行星：八條雲帶各自往左或往右流，速度不同。
# 二星：整張一個位移（4-2），對不上的地方補殘差（同一支 decoder，區塊是整張 64×64）。
# 三星：分塊移動補償：每個 8×8 的區塊一個位移 (dx, dy)，從前一幀抄；抄不到（從畫面外來）的像素用 MED＋殘差；
#       區塊旗標 m = 1 表示整塊都要補殘差。每一塊先用 1 bit 說「和前一幀的這一塊一樣」。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from collections import Counter
from l4_2 import huff_pack, med, zz
from common import HUFFTABLE

# 一個像素：預測 p（抄得到就抄，抄不到用 MED），flag 時一定讀殘差，沒 flag 時只有抄不到的才讀
BLOCK = HUFFTABLE.replace('VB', '9') + """def px(f, i, p, need):
    if p < 0:
        a = f[i - 1] if i % 64 else 0
        b = f[i - 64] if i >= 64 else 0
        d = f[i - 65] if i % 64 and i >= 64 else 0
        if d >= max(a, b):
            p = min(a, b)
        elif d <= min(a, b):
            p = max(a, b)
        else:
            p = a + b - d
        need = 1
    if need:
        v = huffman(c, s)
        p += -(v + 1 >> 1) if v & 1 else v >> 1
    f[i] = p
f = [0] * 4096
for i in range(4096):
    px(f, i, -1, 1)
img = [f]
M = [0] * 192
for t in range(TT - 1):
    g = img[t]
    f = [0] * 4096
    j = 0
    for by in range(0, 64, 8):
        for bx in range(0, 64, 8):
            if not read(1):
                M[j] = read(3) - 4
                M[j + 1] = read(3) - 4
                M[j + 2] = read(1)
            dx = M[j]
            dy = M[j + 1]
            m = M[j + 2]
            j += 3
            for y in range(by, by + 8):
                for x in range(bx, bx + 8):
                    p = -1
                    if 0 <= x + dx < 64 and 0 <= y + dy < 64:
                        p = g[(y + dy) * 64 + x + dx]
                    px(f, y * 64 + x, p, m)
    img.append(f)
"""
D2 = HUFFTABLE.replace('VB', '9') + """f = [0] * 4096
"""

def medp(f, i):
    a = f[i - 1] if i % 64 else 0; b = f[i - 64] if i >= 64 else 0; d = f[i - 65] if i % 64 and i >= 64 else 0
    return med(a, b, d)

def blocks(F, B=8, R=range(-4, 4), side=None):
    """回傳 (header 的 bits 串, 殘差的 list)，照 decoder 的順序。B 是區塊大小；B = 64 就是整張一個位移（二星）。"""
    T = len(F); res = [zz(F[0][i] - medp(F[0], i)) for i in range(4096)]; seq = []   # seq：('h', 值, bits) 或 ('r', 殘差)
    seq += [('r', r) for r in res]
    prev = {}
    for t in range(1, T):
        g, f = F[t - 1], F[t]
        for by in range(0, 64, B):
            for bx in range(0, 64, B):
                best = None
                for dy in R:
                    for dx in R:
                        bad = out = 0
                        for y in range(by, by + B):
                            for x in range(bx, bx + B):
                                if 0 <= x + dx < 64 and 0 <= y + dy < 64: bad += g[(y + dy) * 64 + x + dx] != f[y * 64 + x]
                                else: out += 1
                        key = (bad, out, prev.get((by, bx)) != (dx, dy, int(bad > 0)))
                        if best is None or key < best[0]: best = (key, dx, dy)
                (bad, out, _), dx, dy = best; m = int(bad > 0)
                if prev.get((by, bx)) == (dx, dy, m): seq.append(('h', 1, 1))   # 和前一幀的這一塊一樣
                else: seq += [('h', 0, 1), ('h', dx + 4, 3), ('h', dy + 4, 3), ('h', m, 1)]
                prev[by, bx] = (dx, dy, m)
                for y in range(by, by + B):
                    for x in range(bx, bx + B):
                        i = y * 64 + x
                        if 0 <= x + dx < 64 and 0 <= y + dy < 64:
                            if m: seq.append(('r', zz(f[i] - g[(y + dy) * 64 + x + dx])))
                        else: seq.append(('r', zz(f[i] - medp(f, i))))
    R_ = [s[1] for s in seq if s[0] == 'r']; Bt, codes = huff_pack(R_, 9)
    for s in seq:
        if s[0] == 'h': Bt.w(s[1], s[2])
        else: Bt.w(*codes[s[1]])
    return Bt.b

def sols(L):
    from gen import frames_of
    F = frames_of(L); T = len(F)
    two = BLOCK.replace('TT', str(T)).replace('range(0, 64, 8)', 'range(0, 64, 64)').replace('range(by, by + 8)', 'range(by, by + 64)').replace('range(bx, bx + 8)', 'range(bx, bx + 64)').replace('[0] * 192', '[0] * 3')
    return [('img = pack\n', '=img', 'raw'), (two, [blocks(F, 64)], 'one shift for the whole frame (4-2) plus residuals where it does not fit'),
            (BLOCK.replace('TT', str(T)), [blocks(F, 8)], 'block motion: one (dx, dy) per 8x8 block from the previous frame; new pixels with MED; flagged blocks get residuals')]
