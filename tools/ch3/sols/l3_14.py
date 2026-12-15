# 3-14 地表的照片：24-bit 256²，PSNR ≥ 30。JPEG：YCbCr、色度 2×2 取樣、8×8 DCT（定點，cos 表 8 個數）、
# 量化步長 = a + b·(u + v)（亮度、色度各一組）、之字掃描、零的行程一張 Huffman 表；值像 JPEG 一樣分成「幾個 bit」（Huffman）和那幾個 bit 本身。
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from collections import Counter
import engine
from common import Bits, huff_table

K = [2896, 4017, 3784, 3406, 2896, 2276, 1567, 799]   # round(4096·cos(mπ/16))，K[0] 是 DC 的 4096/√2
def tval(u, x):
    m = (2 * x + 1) * u % 32
    if m > 16: m = 32 - m
    return -K[16 - m] if m > 8 else K[m]
T = [tval(u, x) for u in range(8) for x in range(8)]
Z = [(s - u) * 8 + u for s in range(15) for k in range(s + 1) for u in [k if s % 2 else s - k] if u < 8 and s - u < 8]
assert sorted(Z) == list(range(64))

DEC = """def tab(m):
    c = [0] * 66
    s = []
    for i in range(read(8)):
        c[read(4)] += 1
        s.append(read(m))
    return [c, s]
R = tab(8)
V = tab(4)
K = [2896, 4017, 3784, 3406, 2896, 2276, 1567, 799]
T = []
for u in range(8):
    for x in range(8):
        m = (2 * x + 1) * u % 32
        if m > 16:
            m = 32 - m
        T.append(-K[16 - m] if m > 8 else K[m])
Z = []
for s in range(15):
    for k in range(s + 1):
        u = k if s % 2 else s - k
        if u < 8 and s - u < 8:
            Z.append((s - u) * 8 + u)
S = [0] * NS
i = 0
while i < NS:
    r = huffman(R[0], R[1])
    i += r
    if r < 255 and i < NS:
        n = huffman(V[0], V[1])
        v = read(n)
        S[i] = v if v >> n - 1 else v + 1 - (1 << n)
        i += 1
Q = QQ
P = []
b = 0
for p in range(3):
    n = NW
    a = Q[PA]
    e = Q[PA + 1]
    X = [0] * (n * n)
    dc = 0
    for by in range(0, n, 8):
        for bx in range(0, n, 8):
            F = [0] * 64
            for k in range(64):
                F[Z[k]] = S[b * 64 + k]
            dc += F[0]
            F[0] = dc
            G = [0] * 64
            W = []
            for v in range(8):
                for u in range(8):
                    f = F[v * 8 + u] * (a + e * (u + v))
                    if f:
                        if W == [] or W[-1] != v:
                            W.append(v)
                        for x in range(8):
                            G[v * 8 + x] += T[u * 8 + x] * f
            for y in range(8):
                for x in range(8):
                    t = 1 << 25
                    for v in W:
                        t += T[v * 8 + y] * G[v * 8 + x]
                    X[(by + y) * n + bx + x] = (t >> 26) + 128
            b += 1
    P.append(X)
"""
OUT3 = """img = []
for y in range(256):
    for x in range(256):
        L = P[0][y * 256 + x]
        c = P[1][(y >> 1) * 128 + (x >> 1)] - 128
        d = P[2][(y >> 1) * 128 + (x >> 1)] - 128
        img.append(min(255, max(0, L + (91881 * d >> 16))))
        img.append(min(255, max(0, L - (22554 * c + 46802 * d >> 16))))
        img.append(min(255, max(0, L + (116130 * c >> 16))))
"""
OUT2 = """img = []
for i in range(65536):
    for p in range(3):
        img.append(min(255, max(0, P[p][i])))
"""
def dec3(Q): return DEC.replace('NS', '98304').replace('NW', '256 if p == 0 else 128').replace('PA', '2 * (p > 0)').replace('QQ', repr(Q)) + OUT3
def dec2(Q): return DEC.replace('NS', '196608').replace('NW', '256').replace('PA', '0').replace('QQ', repr(Q)) + OUT2

# ---- Python 這邊：正向 DCT 用浮點；重建照 decoder 的整數算法一模一樣 ----
CB = [[(math.sqrt(.5) if u == 0 else 1) * math.cos((2 * x + 1) * u * math.pi / 16) / 2 for x in range(8)] for u in range(8)]
def fdct_plane(X, n):   # 回傳每一塊 64 個係數（row-major v*8+u）
    out = []
    for by in range(0, n, 8):
        for bx in range(0, n, 8):
            blk = [[X[(by + y) * n + bx + x] - 128 for x in range(8)] for y in range(8)]
            tmp = [[sum(CB[u][x] * blk[y][x] for x in range(8)) for u in range(8)] for y in range(8)]
            out.append([sum(CB[v][y] * tmp[y][u] for y in range(8)) for v in range(8) for u in range(8)])
    return out
def idct_plane(blocks, n, a, e):   # 整數，和 decoder 一樣（輸入是量化後的係數，DC 已經還原成絕對值）
    X = [0] * (n * n); k = 0
    for by in range(0, n, 8):
        for bx in range(0, n, 8):
            F = blocks[k]; k += 1; G = [0] * 64; W = []
            for v in range(8):
                for u in range(8):
                    f = F[v * 8 + u] * (a + e * (u + v))
                    if f:
                        if not W or W[-1] != v: W.append(v)
                        for x in range(8): G[v * 8 + x] += T[u * 8 + x] * f
            for y in range(8):
                for x in range(8):
                    t = 1 << 25
                    for v in W: t += T[v * 8 + y] * G[v * 8 + x]
                    X[(by + y) * n + bx + x] = (t >> 26) + 128
    return X
def quant(coefs, a, e): return [[int(round(c / (a + e * (i % 8 + i // 8)))) for i, c in enumerate(b)] for b in coefs]
def stream(qplanes):
    S = []
    for qb in qplanes:
        prev = 0
        for b in qb:
            z = [b[Z[k]] for k in range(64)]; d = z[0] - prev; prev = z[0]; z[0] = d; S += z
    return S
def tokens_bits(S):
    toks, run = [], 0
    for v in S:
        if v == 0:
            run += 1
            if run == 255: toks.append((255, None)); run = 0
        else: toks.append((run, v)); run = 0
    if run: toks.append((run, None))
    cat = lambda v: abs(v).bit_length()
    B = Bits(); rc = huff_table(B, Counter(t[0] for t in toks), 8); vc = huff_table(B, Counter(cat(t[1]) for t in toks if t[1] is not None), 4)
    for r_, v_ in toks:
        B.w(*rc[r_])
        if v_ is not None:
            n = cat(v_); B.w(*vc[n]); B.w(v_ if v_ > 0 else v_ + (1 << n) - 1, n)
    return B.b

def planes_ycc(img, n=256):
    Y, Cb, Cr = [], [0.0] * (n * n // 4), [0.0] * (n * n // 4)
    for i in range(n * n):
        r, g, b = img[3 * i:3 * i + 3]; y, x = divmod(i, n); j = (y >> 1) * (n // 2) + (x >> 1)
        Y.append(.299 * r + .587 * g + .114 * b)
        Cb[j] += (-.168736 * r - .331264 * g + .5 * b + 128) / 4; Cr[j] += (.5 * r - .418688 * g - .081312 * b + 128) / 4
    return Y, Cb, Cr
def recon3(qY, qB, qR, Q):
    def absdc(qb): out = []; return [b for b in qb]
    P = [idct_plane(qY, 256, Q[0], Q[1]), idct_plane(qB, 128, Q[2], Q[3]), idct_plane(qR, 128, Q[2], Q[3])]
    img = []
    for y in range(256):
        for x in range(256):
            L = P[0][y * 256 + x]; c = P[1][(y >> 1) * 128 + (x >> 1)] - 128; d = P[2][(y >> 1) * 128 + (x >> 1)] - 128
            img += [min(255, max(0, L + (91881 * d >> 16))), min(255, max(0, L - (22554 * c + 46802 * d >> 16))), min(255, max(0, L + (116130 * c >> 16)))]
    return img
def recon2(qs, Q):
    P = [idct_plane(q, 256, Q[0], Q[1]) for q in qs]
    return [min(255, max(0, P[p][i])) for i in range(65536) for p in range(3)]

def ok(img, rec, tol):
    se, mx, n = engine.img_error(bytes(img), bytes(rec), 'rgb24'); return engine.tol_ok(tol, se, mx, n), engine.psnr_of(se, n)

def search3(img, tol, grid):
    Y, Cb, Cr = planes_ycc(img); cY, cB, cR = fdct_plane(Y, 256), fdct_plane(Cb, 128), fdct_plane(Cr, 128); best = None
    for Q in grid:
        qY, qB, qR = quant(cY, Q[0], Q[1]), quant(cB, Q[2], Q[3]), quant(cR, Q[2], Q[3])
        good, ps = ok(img, recon3(qY, qB, qR, Q), tol)
        if not good: continue
        bits = tokens_bits(stream([qY, qB, qR]))
        print('   3', Q, len(bits), round(ps, 2), flush=True)
        if best is None or len(bits) < len(best[0]): best = (bits, Q)
    return best
def search2(img, tol, grid):
    cs = [fdct_plane([img[3 * i + p] for i in range(65536)], 256) for p in range(3)]; best = None
    for a in grid:
        Q = [a, 0]; qs = [quant(c, a, 0) for c in cs]
        good, ps = ok(img, recon2(qs, Q), tol)
        if not good: continue
        bits = tokens_bits(stream(qs)); print('   2', Q, len(bits), round(ps, 2), flush=True)
        if best is None or len(bits) < len(best[0]): best = (bits, Q)
    return best

GRID3 = [(a, b, c, d) for a in (10, 12, 14, 16) for b in (2, 3) for c in (10, 14, 18) for d in (2, 3, 4)]
def sols(L):
    img = L['data']
    b2, Q2 = search2(img, L['tol'], (20, 24, 28, 32, 36, 40))
    b3, Q3 = search3(img, L['tol'], GRID3)
    return [("img = pack\n", '=img', 'raw'),
            (dec2(Q2), [b2], f'8x8 DCT on R, G, B at full size, one step {Q2[0]} for every frequency'),
            (dec3(Q3), [b3], f'JPEG: YCbCr, chroma 2x2, 8x8 DCT, step a+b(u+v) luma {Q3[:2]} chroma {Q3[2:]}')]
