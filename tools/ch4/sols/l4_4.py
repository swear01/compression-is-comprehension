# 4-4 半速錄的雲：奇數幀是前後兩幀的平均。PSNR ≥ 30（整段影片一起算）。
# 二星：每一幀各自用 Haar（3-11）。三星：只存偶數幀（Haar），奇數幀用前後兩幀（解出來的）平均補回來（時間降採樣）。
import sys, os; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
from collections import Counter
import engine, haar
from common import Bits, huff_table

W = 64; LV = 6   # 64 → 1，六層
TAB = """def tab(m):
    c = [0] * 66
    s = []
    for i in range(read(8)):
        c[read(4)] += 1
        s.append(read(m))
    return [c, s]
"""
# 一幀：零的行程和非零的值（兩張 Huffman 表，整段共用），反 Haar，夾在 0–255
FRAME = TAB + """R = tab(8)
V = tab(10)
Q = QQ
Z = []
G = []
for l in range(7):
    n = 1 << l
    for y in range(n):
        for x in range(n):
            if max(y, x) >= n >> 1:
                Z.append(y * 64 + x)
                G.append(Q[l])
def frame():
    C = [0] * 4096
    i = 0
    while i < 4096:
        r = huffman(R[0], R[1])
        i += r
        if r < 255 and i < 4096:
            v = huffman(V[0], V[1])
            C[Z[i]] = G[i] * (-(v + 1 >> 1) if v & 1 else v >> 1)
            i += 1
    n = 2
    while n <= 64:
        h = n >> 1
        for x in range(n):
            T = []
            for y in range(n):
                T.append(C[y * 64 + x])
            for k in range(h):
                a = T[k] + (T[h + k] + 1 >> 1)
                C[2 * k * 64 + x] = a
                C[2 * k * 64 + 64 + x] = a - T[h + k]
        for y in range(n):
            T = []
            for x in range(n):
                T.append(C[y * 64 + x])
            for k in range(h):
                a = T[k] + (T[h + k] + 1 >> 1)
                C[y * 64 + 2 * k] = a
                C[y * 64 + 2 * k + 1] = a - T[h + k]
        n = n * 2
    f = []
    for v in C:
        f.append(min(255, max(0, v)))
    return f
"""
D2 = FRAME + """img = []
for t in range(TT):
    img.append(frame())
"""
D3 = FRAME + """img = [frame()]
for t in range(KK):
    b = frame()
    a = img[-1]
    m = []
    for i in range(4096):
        m.append(a[i] + b[i] + 1 >> 1)
    img.append(m)
    img.append(b)
"""
ORDER = [(y, x) for l in range(7) for y in range(1 << l) for x in range(1 << l) if max(y, x) >= (1 << l) >> 1]
lvl = lambda y, x: max(y, x).bit_length()

def code(frames, Q):   # 回傳 (重建的幀, 每一幀的 token)
    recs, toks = [], []
    for img in frames:
        C = haar.fwd([img[y * W:(y + 1) * W] for y in range(W)], W, LV); q = {}
        for y in range(W):
            for x in range(W):
                s = Q[lvl(y, x)]; c = C[y][x]; q[y, x] = (abs(c) + s // 2) // s * (1 if c >= 0 else -1)
        R = haar.inv([[q[y, x] * Q[lvl(y, x)] for x in range(W)] for y in range(W)], W, LV)
        recs.append([max(0, min(255, R[y][x])) for y in range(W) for x in range(W)])
        tk, run = [], 0
        for (y, x) in ORDER:
            v = q[y, x]
            if v == 0:
                run += 1
                if run == 255: tk.append((255, None)); run = 0
            else: tk.append((run, 2 * abs(v) - (v < 0))); run = 0
        if run: tk.append((run, None))
        toks.append(tk)
    return recs, toks

def write(toks):
    allt = [t for tk in toks for t in tk]
    B = Bits(); rc = huff_table(B, Counter(t[0] for t in allt), 8); vc = huff_table(B, Counter(t[1] for t in allt if t[1] is not None), 10)
    for r_, v_ in allt:
        B.w(*rc[r_])
        if v_ is not None: B.w(*vc[v_])
    return B.b

def search(data, frames, rebuild, tol):
    best = None
    for base in range(8, 120, 3):
        for f in (1.2, 1.4, 1.6, 2.0):
            Q = [max(1, int(round(base / f ** (LV - l)))) for l in range(7)]
            recs, toks = code(frames, Q); full = rebuild(recs)
            se, mx, n = engine.img_error(bytes(data), bytes(full), 'gray')
            if not engine.tol_ok(tol, se, mx, n): continue
            b = write(toks)
            if best is None or len(b) < len(best[0]): best = (b, Q)
    return best

def sols(L):
    from gen import frames_of
    F = frames_of(L); T = len(F); data = L['data']; tol = L['tol']
    b2, Q2 = search(data, F, lambda R: [v for f in R for v in f], tol)
    def rebuild(R):
        out = list(R[0])
        for k in range(1, len(R)): out += [(a + b + 1) >> 1 for a, b in zip(R[k - 1], R[k])] + R[k]
        return out
    b3, Q3 = search(data, F[::2], rebuild, tol)
    return [('img = pack\n', '=img', 'raw'), (D2.replace('QQ', repr(Q2)).replace('TT', str(T)), [b2], f'every frame with Haar (3-11), steps {Q2}'),
            (D3.replace('QQ', repr(Q3)).replace('KK', str(T // 2)), [b3], f'only the even frames with Haar (steps {Q3}); each odd frame is the average of its neighbours')]
