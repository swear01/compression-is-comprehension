# 3-18（挑戰）空拍的地面：256² 24-bit，PSNR ≥ 34。平滑的天空、斜放的建築、粗糙的地面。
# 一星：3-14 的 JPEG（Huffman）。二星：同一套 DCT，但係數改用自適應算術編碼（每一塊只用 DC 預測）。
# 三星：像 H.264／WebP 的幀內編碼：每一塊從已經解出來的上面、左邊像素預測（DC、垂直、水平、兩個斜向），
#       只把預測剩下的差做 DCT；預測方式和係數都用自適應算術編碼。
import sys, os, math; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import engine, arith
from sols import l3_14 as J

NP = 600
DEC = arith.ARITH_DEC.replace('NP', str(NP)) + """def num(b):
    k = 0
    while bit(b + k):
        k += 1
    v = 1
    for t in range(k):
        v = v * 2 + bit(b + 20 + t)
    return v - 1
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
Q = QQ
P = []
for p in range(3):
    n = 256 if p == 0 else 128
    a = Q[2 * (p > 0)]
    e = Q[2 * (p > 0) + 1]
    g = 300 * (p > 0)
    R = [0] * (n * n)
    md = 0
    for by in range(0, n, 8):
        for bx in range(0, n, 8):
            A = []
            for k in range(16):
                A.append(R[(by - 1) * n + min(bx + k, n - 1)] if by else 128)
            L = []
            for k in range(8):
                L.append(R[(by + k) * n + bx - 1] if bx else 128)
            cr = R[(by - 1) * n + bx - 1] if bx and by else 128
            if MODEBIT:
                md = (md + 1 + 2 * bit(g + 6) + bit(g + 7)) % 5
            s = 8
            for k in range(8):
                s += A[k] + L[k]
            s = s >> 4
            F = [0] * 64
            if bit(g + 20 + (md > 0)):
                k = 0
                while k < 64:
                    if bit(g + 30 + k):
                        v = num(g + 100) + 1
                        F[Z[k]] = -v if bit(g + 98) else v
                        if k == 63 or bit(g + 150 + k):
                            k = 64
                    k += 1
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
                    if md == 0:
                        q = s
                    elif md == 1:
                        q = A[x]
                    elif md == 2:
                        q = L[y]
                    elif md == 3:
                        q = A[x + y + 1]
                    elif x > y:
                        q = A[x - y - 1]
                    elif x < y:
                        q = L[y - x - 1]
                    else:
                        q = cr
                    t = 1 << 25
                    for v in W:
                        t += T[v * 8 + y] * G[v * 8 + x]
                    R[(by + y) * n + bx + x] = min(255, max(0, q + (t >> 26)))
    P.append(R)
""" + J.OUT3
D3 = DEC.replace('MODEBIT', 'bit(g + md)')
D2 = DEC.replace('MODEBIT', '0')

def pred(mode, A, L, cr):
    s = (8 + sum(A[:8]) + sum(L)) >> 4; out = []
    for y in range(8):
        for x in range(8):
            if mode == 0: q = s
            elif mode == 1: q = A[x]
            elif mode == 2: q = L[y]
            elif mode == 3: q = A[x + y + 1]
            elif x > y: q = A[x - y - 1]
            elif x < y: q = L[y - x - 1]
            else: q = cr
            out.append(q)
    return out

def idct_block(F, a, e):
    G = [0] * 64; W = []
    for v in range(8):
        for u in range(8):
            f = F[v * 8 + u] * (a + e * (u + v))
            if f:
                if not W or W[-1] != v: W.append(v)
                for x in range(8): G[v * 8 + x] += J.T[u * 8 + x] * f
    out = []
    for y in range(8):
        for x in range(8):
            t = 1 << 25
            for v in W: t += J.T[v * 8 + y] * G[v * 8 + x]
            out.append(t >> 26)
    return out

def fdct(blk):   # blk: 64 個值（row-major），回傳 64 個係數（v*8+u）
    tmp = [[sum(J.CB[u][x] * blk[y * 8 + x] for x in range(8)) for u in range(8)] for y in range(8)]
    return [sum(J.CB[v][y] * tmp[y][u] for y in range(8)) for v in range(8) for u in range(8)]

def num(E, b, v):
    v += 1; k = v.bit_length() - 1
    for j in range(k): E.bit(b + j, 1)
    E.bit(b + k, 0)
    for t in range(k - 1, -1, -1): E.bit(b + 20 + (k - 1 - t), (v >> t) & 1)

def encode(img, Q, modes=True):
    Y, Cb, Cr = J.planes_ycc(img); E = arith.Enc(NP); planes = []
    for p, (X, n) in enumerate(((Y, 256), (Cb, 128), (Cr, 128))):
        a, e = Q[2 * (p > 0)], Q[2 * (p > 0) + 1]; g = 300 * (p > 0); R = [0] * (n * n); md = 0
        for by in range(0, n, 8):
            for bx in range(0, n, 8):
                A = [R[(by - 1) * n + min(bx + k, n - 1)] if by else 128 for k in range(16)]
                L = [R[(by + k) * n + bx - 1] if bx else 128 for k in range(8)]
                cr = R[(by - 1) * n + bx - 1] if bx and by else 128
                orig = [X[(by + y) * n + bx + x] for y in range(8) for x in range(8)]
                best = None
                for m in (range(5) if modes else [md]):
                    pr = pred(m, A, L, cr); co = fdct([o - q for o, q in zip(orig, pr)])
                    qc = [int(round(c / (a + e * (i % 8 + i // 8)))) for i, c in enumerate(co)]
                    rec = [min(255, max(0, q + d)) for q, d in zip(pr, idct_block(qc, a, e))]
                    sse = sum((o - r) ** 2 for o, r in zip(orig, rec))
                    bits = sum(2 + 2 * abs(c).bit_length() for c in qc if c) + (0 if m == md else 3)
                    cost = sse + 12 * (a + 4) * bits   # 粗略的率失真取捨
                    if best is None or cost < best[0]: best = (cost, m, qc, rec)
                _, m, qc, rec = best
                if modes:
                    E.bit(g + md, 0 if m == md else 1)
                    if m != md: t = (m - md - 1) % 5; E.bit(g + 6, t >> 1); E.bit(g + 7, t & 1)
                    md = m
                zq = [qc[J.Z[k]] for k in range(64)]; nz = [k for k in range(64) if zq[k]]
                E.bit(g + 20 + (md > 0), 1 if nz else 0)
                for k in range(nz[-1] + 1 if nz else 0):
                    E.bit(g + 30 + k, 1 if zq[k] else 0)
                    if zq[k]:
                        num(E, g + 100, abs(zq[k]) - 1); E.bit(g + 98, 1 if zq[k] < 0 else 0)
                        if k < 63: E.bit(g + 150 + k, 1 if k == nz[-1] else 0)
                for y in range(8):
                    for x in range(8): R[(by + y) * n + bx + x] = rec[y * 8 + x]
        planes.append(R)
    out = []
    for y in range(256):
        for x in range(256):
            Lm = planes[0][y * 256 + x]; c = planes[1][(y >> 1) * 128 + (x >> 1)] - 128; d = planes[2][(y >> 1) * 128 + (x >> 1)] - 128
            out += [min(255, max(0, Lm + (91881 * d >> 16))), min(255, max(0, Lm - (22554 * c + 46802 * d >> 16))), min(255, max(0, Lm + (116130 * c >> 16)))]
    return E.finish(), out

def search(img, tol, grid, modes):
    best = None
    for Q in grid:
        data, rec = encode(img, Q, modes); good, ps = J.ok(img, rec, tol)
        print('  ', 'intra' if modes else 'dc', Q, len(data) * 8, round(ps, 2), good, flush=True)
        if good and (best is None or len(data) < len(best[0])): best = (data, Q)
    return best

GRID = [(a, b, c, d) for a in (14, 16, 18) for b in (1, 2, 3) for c in (10, 14) for d in (1, 2)]
def sols(L):
    img = L['data']
    b1, Q1 = J.search3(img, L['tol'], [(a, b, c, d) for a in (10, 12, 14) for b in (1, 2, 3) for c in (10, 14) for d in (1, 2)])
    d2, Q2 = search(img, L['tol'], GRID, False)
    d3, Q3 = search(img, L['tol'], GRID, True)
    return [(J.dec3(Q1), [b1], f'JPEG as in 3-14 (Huffman), luma {Q1[:2]} chroma {Q1[2:]}'),
            (D2.replace('QQ', repr(list(Q2))), [d2], f'DCT with adaptive arithmetic coding (significance/last flags per position), DC prediction only; luma {Q2[:2]} chroma {Q2[2:]}'),
            (D3.replace('QQ', repr(list(Q3))), [d3], f'intra prediction per 8x8 block (DC, vertical, horizontal, two diagonals) + DCT of the rest + adaptive arithmetic coding; luma {Q3[:2]} chroma {Q3[2:]}')]
