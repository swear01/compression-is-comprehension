# 4-7 慢慢飄過的地面：鏡頭每一幀移半個像素。PSNR ≥ 32。
# 兩份解用同一支 decoder：第一幀近無損 MED（3-8），之後每一幀一個位移（半像素為單位），從前一幀（解出來的）內插預測，
# 殘差量化到步長 q，用「零的行程＋值」兩張 Huffman 表存（3-11 的寫法）。
# 二星只用整數位移（4-2，dx、dy 都是偶數）；三星用半像素：位置落在兩個像素中間時取 2 個或 4 個像素的平均（雙線性）。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from collections import Counter
import engine
from common import Bits, huff_table, med

DEC = """def tab(m):
    c = [0] * 66
    s = []
    for i in range(read(8)):
        c[read(4)] += 1
        s.append(read(m))
    return [c, s]
R = tab(8)
V = tab(10)
K = [0, 0]
def get():
    while K[0] == 0 and K[1] == 0:
        r = huffman(R[0], R[1])
        K[0] = r
        K[1] = r < 255
    if K[0]:
        K[0] -= 1
        return 0
    K[1] = 0
    v = huffman(V[0], V[1])
    return -(v + 1 >> 1) if v & 1 else v >> 1
def put(f, i, p):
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
    f[i] = min(255, max(0, p + QQ * get()))
g = [0] * 4096
for i in range(4096):
    put(g, i, -1)
img = [g]
for t in range(TT - 1):
    dx = read(3) - 4
    dy = read(3) - 4
    f = [0] * 4096
    for y in range(64):
        Y = y + y + dy
        v = Y & 1
        Y = Y >> 1
        for x in range(64):
            X = x + x + dx
            u = X & 1
            X = X >> 1
            p = -1
            if 0 <= X and X + u < 64 and 0 <= Y and Y + v < 64:
                k = Y * 64 + X
                p = g[k] + g[k + u] + g[k + 64 * v] + g[k + 64 * v + u] + 2 >> 2
            put(f, y * 64 + x, p)
    img.append(f)
    g = f
"""

def medp(f, i):
    a = f[i - 1] if i % 64 else 0; b = f[i - 64] if i >= 64 else 0; d = f[i - 65] if i % 64 and i >= 64 else 0
    return med(a, b, d)

def pred(g, x, y, dx, dy):
    X, Y = 2 * x + dx, 2 * y + dy; u, v = X & 1, Y & 1; X >>= 1; Y >>= 1
    if 0 <= X and X + u < 64 and 0 <= Y and Y + v < 64:
        k = Y * 64 + X; return (g[k] + g[k + u] + g[k + 64 * v] + g[k + 64 * v + u] + 2) >> 2
    return -1

def encode(F, q, half):
    h = q // 2; qs = []; rec = []; mvs = []
    def put(f, i, p, want):
        if p < 0: p = medp(f, i)
        e = want - p; e = (e + h) // q if e >= 0 else -((-e + h) // q); qs.append(e); f[i] = min(255, max(0, p + q * e))
    g = [0] * 4096
    for i in range(4096): put(g, i, -1, F[0][i])
    rec += g
    steps = range(-4, 4) if half else range(-4, 4, 2)
    for t in range(1, len(F)):
        best = None
        for dy in steps:
            for dx in steps:
                sad = sum(abs(F[t][y * 64 + x] - p) for y in range(0, 64, 2) for x in range(0, 64, 2) if (p := pred(g, x, y, dx, dy)) >= 0)
                n = sum(1 for y in range(0, 64, 2) for x in range(0, 64, 2) if pred(g, x, y, dx, dy) >= 0)
                key = sad / max(n, 1) + (1024 - n) * 0.05
                if best is None or key < best[0]: best = (key, dx, dy)
        _, dx, dy = best; mvs.append((dx, dy)); f = [0] * 4096
        for y in range(64):
            for x in range(64): put(f, y * 64 + x, pred(g, x, y, dx, dy), F[t][y * 64 + x])
        rec += f; g = f
    return qs, rec, mvs

def write(qs, mvs):
    toks, run = [], 0
    for v in qs:
        if v == 0:
            run += 1
            if run == 255: toks.append((255, None)); run = 0
        else: toks.append((run, 2 * abs(v) - (v < 0))); run = 0
    if run: toks.append((run, None))
    B = Bits(); rc = huff_table(B, Counter(t[0] for t in toks), 8); vc = huff_table(B, Counter(t[1] for t in toks if t[1] is not None) or {0: 1}, 10)
    # 照 decoder 的順序寫：每一幀（第一幀以外）開頭先寫位移，token 在 decoder 的 get() 需要時才寫
    per = 4096; K = [0, 0]; it = iter(toks); cur = None
    def get():
        nonlocal cur
        while K[0] == 0 and K[1] == 0:
            cur = next(it); r_ = cur[0]; B.w(*rc[r_]); K[0] = r_; K[1] = r_ < 255
        if K[0]: K[0] -= 1; return
        K[1] = 0; B.w(*vc[cur[1]])
    for i in range(len(qs)):
        if i % per == 0 and i: dx, dy = mvs[i // per - 1]; B.w(dx + 4, 3); B.w(dy + 4, 3)
        get()
    return B.b

def best(L, half):
    from gen import frames_of
    F = frames_of(L); data = L['data']; tol = L['tol']; out = None
    for q in range(3, 60, 2):
        qs, rec, mvs = encode(F, q, half)
        se, mx, n = engine.img_error(bytes(data), bytes(rec), 'gray')
        if not engine.tol_ok(tol, se, mx, n): break
        b = write(qs, mvs)
        if out is None or len(b) < len(out[0]): out = (b, q)
    return out

def sols(L):
    T = L['image']['frames']; b2, q2 = best(L, False); b3, q3 = best(L, True)
    return [('img = pack\n', '=img', 'raw'),
            (DEC.replace('QQ', str(q2)).replace('TT', str(T)), [b2], f'whole-pixel shift per frame (4-2) from the decoded previous frame, residual step {q2}, zero runs + values in Huffman codes'),
            (DEC.replace('QQ', str(q3)).replace('TT', str(T)), [b3], f'half-pixel shift per frame: average 2 or 4 pixels of the decoded previous frame; residual step {q3}')]
