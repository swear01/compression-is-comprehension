# 3-16（挑戰）地表的原片：256² 灰階，無損。
# 一星：MED + Huffman（3-7）。二星：MED + 依局部起伏分 8 級的自適應算術編碼。
# 三星：CALIC 式：GAP 預測（看水平和垂直的梯度）+ 每個上下文的偏差修正 + 自適應算術編碼。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import arith
from common import zz, med
from sols.l3_7 import medhuff, med_res, huff_pack

TH = [5, 15, 25, 42, 60, 85, 140]
BODY = arith.ARITH_DEC.replace('NP', '200') + """def res(q):
    k = 0
    while k < 9 and bit(q * 10 + k):
        k += 1
    if k == 0:
        return 0
    v = 1
    for t in range(k - 1):
        v = v * 2 + bit(100 + k * 10 + t)
    return v
T = [5, 15, 25, 42, 60, 85, 140]
Sb = [0] * 128
Nb = [1] * 128
img = [0] * 65536
ew = 0
for y in range(256):
    for x in range(256):
        i = y * 256 + x
        w = img[i - 1] if x else 0
        ww = img[i - 2] if x > 1 else 0
        n = img[i - 256] if y else 0
        nn = img[i - 512] if y > 1 else 0
        nw = img[i - 257] if x and y else 0
        ne = img[i - 255] if y and x < 255 else 0
        nne = img[i - 511] if y > 1 and x < 255 else 0
        dh = abs(w - ww) + abs(n - nw) + abs(n - ne)
        dv = abs(w - nw) + abs(n - nn) + abs(ne - nne)
PRED
        D = dh + dv + 2 * abs(ew)
        q = 0
        for t in T:
            if D > t:
                q += 1
STORE
"""
GAP = """        if dv - dh > 80:
            p = 4 * w
        elif dh - dv > 80:
            p = 4 * n
        else:
            p = 2 * (w + n) + ne - nw
            if dv - dh > 32:
                p = p + 4 * w >> 1
            elif dv - dh > 8:
                p = 3 * p + 4 * w >> 2
            elif dh - dv > 32:
                p = p + 4 * n >> 1
            elif dh - dv > 8:
                p = 3 * p + 4 * n >> 2"""
MEDP = """        if nw >= max(w, n):
            p = min(w, n)
        elif nw <= min(w, n):
            p = max(w, n)
        else:
            p = w + n - nw"""
STORE2 = """        v = res(q)
        ew = -(v + 1 >> 1) if v & 1 else v >> 1
        img[i] = p + ew"""
STORE3 = """        c = q * 16 + (4 * n < p) + 2 * (4 * w < p) + 4 * (4 * nw < p) + 8 * (4 * ne < p)
        pp = min(255, max(0, p + 4 * Sb[c] // Nb[c] >> 2))
        v = res(q)
        ew = -(v + 1 >> 1) if v & 1 else v >> 1
        img[i] = pp + ew
        Sb[c] += ew
        Nb[c] += 1
        if Nb[c] == 64:
            Sb[c] = Sb[c] >> 1
            Nb[c] = Nb[c] >> 1"""
D2 = BODY.replace('PRED', MEDP).replace('STORE', STORE2)
D3 = BODY.replace('PRED', GAP).replace('STORE', STORE3)

def encode(img, calic):
    E = arith.Enc(200); Sb = [0] * 128; Nb = [1] * 128; ew = 0
    def res(q, v):
        k = v.bit_length()
        for j in range(min(k + 1, 9)): E.bit(q * 10 + j, 1 if j < k else 0)
        for t in range(k - 2, -1, -1): E.bit(100 + k * 10 + (k - 2 - t), (v >> t) & 1)
    for y in range(256):
        for x in range(256):
            i = y * 256 + x; g = lambda j, ok: img[j] if ok else 0
            w = g(i - 1, x); ww = g(i - 2, x > 1); n = g(i - 256, y); nn = g(i - 512, y > 1); nw = g(i - 257, x and y)
            ne = g(i - 255, y and x < 255); nne = g(i - 511, y > 1 and x < 255)
            dh = abs(w - ww) + abs(n - nw) + abs(n - ne); dv = abs(w - nw) + abs(n - nn) + abs(ne - nne)
            if calic:
                if dv - dh > 80: p = 4 * w
                elif dh - dv > 80: p = 4 * n
                else:
                    p = 2 * (w + n) + ne - nw
                    if dv - dh > 32: p = (p + 4 * w) >> 1
                    elif dv - dh > 8: p = (3 * p + 4 * w) >> 2
                    elif dh - dv > 32: p = (p + 4 * n) >> 1
                    elif dh - dv > 8: p = (3 * p + 4 * n) >> 2
            else: p = med(w, n, nw)
            D = dh + dv + 2 * abs(ew); q = sum(D > t for t in TH)
            if calic:
                c = q * 16 + (4 * n < p) + 2 * (4 * w < p) + 4 * (4 * nw < p) + 8 * (4 * ne < p)
                pp = min(255, max(0, (p + 4 * Sb[c] // Nb[c]) >> 2))
            else: pp = p
            e = img[i] - pp; res(q, zz(e)); ew = e
            if calic:
                Sb[c] += e; Nb[c] += 1
                if Nb[c] == 64: Sb[c] >>= 1; Nb[c] >>= 1
    return E.finish()

def sols(L):
    img = L['data']; m, _ = med_res(img, 256, 256)
    return [(medhuff(256, 256, 9).replace('range(read(8))', 'range(read(9))'), [huff_pack(m, 9, 9)], 'MED + one Huffman table (3-7)'),
            (D2, [encode(img, False)], 'MED + adaptive binary arithmetic coding, 8 contexts by local activity'),
            (D3, [encode(img, True)], 'CALIC-style: GAP predictor, bias correction per context (128), adaptive arithmetic coding')]
