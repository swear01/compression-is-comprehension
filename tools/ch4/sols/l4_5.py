# 4-5 三段錄影：三段各自平移，中間突然換場景。
# 二星：每一幀各自 MED＋Huffman（3-7）。4-2 的畫布接不起換場景的那一幀（整張都對不上）。
# 三星：每一幀一個旗標：1 = 關鍵幀（清空畫布、重新給起點，整張用 MED＋Huffman），0 = 照 4-2 平移、只存新露出來的像素。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from l4_2 import D2, huff_pack, find_shift, med, zz
from common import HUFFTABLE

D3 = HUFFTABLE.replace('VB', '9') + """img = []
for t in range(TT):
    if read(1):
        C = [-1] * 16384
        x = read(6) + 1
        y = read(6) + 1
    else:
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

def sols(L):
    from gen import frames_of
    import l4_2
    F = frames_of(L); T = len(F)
    two = l4_2.per_frame(L)   # 每一幀各自 MED＋Huffman
    # 換場景：和前一幀最好的位移也對不上一半以上
    def mismatch(a, b, dx, dy):
        return sum(1 for y in range(max(0, -dy), min(64, 64 - dy)) for x in range(max(0, -dx), min(64, 64 - dx)) if b[y * 64 + x] != a[(y + dy) * 64 + x + dx])
    key, mv = [True], [(0, 0)]
    for t in range(1, T):
        dx, dy = find_shift(F[t - 1], F[t]); cut = mismatch(F[t - 1], F[t], dx, dy) > 1000
        key.append(cut); mv.append((0, 0) if cut else (dx, dy))
    pos = []   # 每一幀在畫布上的位置（每一段各自從起點算）
    for t in range(T):
        if key[t]: x = y = 0; seg = []
        else: x += mv[t][0]; y += mv[t][1]
        seg.append((t, x, y))
        if t == T - 1 or key[t + 1]:
            mx, my = min(p[1] for p in seg), min(p[2] for p in seg)
            pos += [(1 - mx + px, 1 - my + py) for _, px, py in seg]
            assert all(1 <= a and a + 64 <= 128 for p in pos for a in p) and 1 - mx <= 64 and 1 - my <= 64
    res, cnt = [], []
    for t in range(T):
        if key[t]: C = [-1] * 16384
        x, y = pos[t]; cnt.append(len(res))
        for j in range(64):
            for i in range(64):
                k = (y + j) * 128 + x + i
                if C[k] < 0:
                    res.append(zz(F[t][j * 64 + i] - med(max(C[k - 1], 0), max(C[k - 128], 0), max(C[k - 129], 0)))); C[k] = F[t][j * 64 + i]
                assert C[k] == F[t][j * 64 + i]
    cnt.append(len(res)); B, codes = huff_pack(res, 9); it = iter(res)
    for t in range(T):
        B.w(int(key[t]), 1)
        if key[t]: B.w(pos[t][0] - 1, 6); B.w(pos[t][1] - 1, 6)
        else: B.w(mv[t][0] + 3, 3); B.w(mv[t][1] + 3, 3)
        for _ in range(cnt[t + 1] - cnt[t]): B.w(*codes[next(it)])
    return [('img = pack\n', '=img', 'raw'), two,
            (D3.replace('TT', str(T)), [B.b], f'key frames at {[t for t in range(T) if key[t]]}: clear the canvas and code the whole frame; other frames shift as in 4-2 and code only new pixels')]
