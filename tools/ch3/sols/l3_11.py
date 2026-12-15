# 3-11 儀表板：平滑的漸層和幾塊面板，加一點雜訊；PSNR ≥ 36。Haar（整數 S-transform，七層）、每層一個量化步長、零的行程。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from collections import Counter
import engine, haar
from common import Bits, huff_table
from sols.l3_7 import medhuff, med_res, huff_pack

TAB = """def tab(m):
    c = [0] * 66
    s = []
    for i in range(read(8)):
        c[read(4)] += 1
        s.append(read(m))
    return [c, s]
"""
HAAR = TAB + """R = tab(8)
V = tab(10)
Q = QQ
C = [0] * 16384
Z = []
G = []
for l in range(8):
    n = 1 << l
    for y in range(n):
        for x in range(n):
            if max(y, x) >= n >> 1:
                Z.append(y * 128 + x)
                G.append(Q[l])
i = 0
while i < 16384:
    r = huffman(R[0], R[1])
    i += r
    if r < 255 and i < 16384:
        v = huffman(V[0], V[1])
        C[Z[i]] = G[i] * (-(v + 1 >> 1) if v & 1 else v >> 1)
        i += 1
n = 2
while n <= 128:
    h = n >> 1
    for x in range(n):
        T = []
        for y in range(n):
            T.append(C[y * 128 + x])
        for k in range(h):
            a = T[k] + (T[h + k] + 1 >> 1)
            C[2 * k * 128 + x] = a
            C[2 * k * 128 + 128 + x] = a - T[h + k]
    for y in range(n):
        T = []
        for x in range(n):
            T.append(C[y * 128 + x])
        for k in range(h):
            a = T[k] + (T[h + k] + 1 >> 1)
            C[y * 128 + 2 * k] = a
            C[y * 128 + 2 * k + 1] = a - T[h + k]
    n = n * 2
img = []
for v in C:
    img.append(min(255, max(0, v)))
"""
ORDER = [(y, x) for l in range(8) for y in range(1 << l) for x in range(1 << l) if max(y, x) >= (1 << l) >> 1]

def haar_encode(img, tol, W=128):
    P = [img[y * W:(y + 1) * W] for y in range(W)]; C = haar.fwd(P, W, 7); best = None
    for base in range(8, 80, 2):
        for f in (1.2, 1.4, 1.6, 2.0):
            Q = [max(1, int(round(base / f ** (7 - l)))) for l in range(8)]
            lv = lambda y, x: max(y, x).bit_length()
            q = {}
            for y in range(W):
                for x in range(W):
                    s = Q[lv(y, x)]; c = C[y][x]; q[y, x] = (abs(c) + s // 2) // s * (1 if c >= 0 else -1)
            D = [[q[y, x] * Q[lv(y, x)] for x in range(W)] for y in range(W)]
            R = haar.inv(D, W, 7); rec = [max(0, min(255, R[y][x])) for y in range(W) for x in range(W)]
            se, mx, n = engine.img_error(bytes(img), bytes(rec), 'gray')
            if not engine.tol_ok(tol, se, mx, n): continue
            runs, vals, toks, run = [], [], [], 0
            for (y, x) in ORDER:
                v = q[y, x]
                if v == 0:
                    run += 1
                    if run == 255: toks.append((255, None)); run = 0
                else: toks.append((run, 2 * abs(v) - (v < 0))); run = 0
            if run: toks.append((run, None))
            B = Bits(); rc = huff_table(B, Counter(t[0] for t in toks), 8); vc = huff_table(B, Counter(t[1] for t in toks if t[1] is not None), 10)
            for r_, v_ in toks:
                B.w(*rc[r_])
                if v_ is not None: B.w(*vc[v_])
            if best is None or len(B) < len(best[0]): best = (B.b, Q)
    return best

def sols(L):
    img = L['data']; tol = L['tol']
    for k in range(1, 30):   # 近無損（3-8）：過得了門檻的最大 k
        n, rec = med_res(img, 128, 128, near=k)
        se, mx, nn = engine.img_error(bytes(img), bytes(rec), 'gray')
        if not engine.tol_ok(tol, se, mx, nn): break
        best_near = (k, n)
    k, n = best_near
    bits, Q = haar_encode(img, tol)
    return [("img = pack\n", '=img', 'raw'),
            (medhuff(128, 128, 8, f'min(255, max(0, p + {2 * k + 1} * e))'), [huff_pack(n, 8)], f'near-lossless (3-8) with k={k}: MED + Huffman, at least 1 bit a pixel'),
            (HAAR.replace('QQ', repr(Q)), [bits], f'Haar, 7 levels, step per level {Q}; zero runs and values in two Huffman tables')]
