# 3-17（挑戰）桌面的截圖：256² 24-bit 無損。重複的圖示和視窗、文字、漸層的桌布。
# 一星：每個通道各自 MED + Huffman。二星：G 和色差（3-9）。
# 三星：像 WebP 無損：往回抄（LZ77，位移 = dy·256 + dx，記得上一次的位移）+ 抄不到的像素用 G／色差的 MED 預測，
#       全部用自適應算術編碼。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import arith
from common import zz, med
from sols.l3_9 import D2 as D9_2, D3 as D9_3, dec as dec9, enc as enc9, diffplanes

TQ = [2, 5, 10, 20, 40, 80, 160]
D3 = arith.ARITH_DEC.replace('NP', '2530') + """def res(b):
    k = 0
    while k < 10 and bit(b + k):
        k += 1
    if k == 0:
        return 0
    v = 1
    for t in range(k - 1):
        v = v * 2 + bit(b + 10 + k * 8 + t)
    return v
def num(b):
    k = 0
    while bit(b + k):
        k += 1
    v = 1
    for t in range(k):
        v = v * 2 + bit(b + 20 + t)
    return v - 1
T = [2, 5, 10, 20, 40, 80, 160]
img = [0] * 196608
D = [0] * 196608
i = 0
m = 0
o = 0
f = 0
while i < 65536:
    if bit(2400 + m):
        if o == 0 or not bit(2402):
            dy = num(2410)
            v = num(2450)
            o = dy * 256 + (-(v + 1 >> 1) if v & 1 else v >> 1)
        for k in range(num(2490) + 1):
            for c in range(3):
                img[3 * i + c] = img[3 * (i - o) + c]
                D[3 * i + c] = D[3 * (i - o) + c]
            i += 1
        m = 1
    elif i % 256 and bit(2403 + f):
        for c in range(3):
            img[3 * i + c] = img[3 * i + c - 3]
            D[3 * i + c] = D[3 * i + c - 3]
        i += 1
        m = 0
        f = 1
    elif i > 255 and bit(2406 + f):
        for c in range(3):
            img[3 * i + c] = img[3 * i + c - 768]
            D[3 * i + c] = D[3 * i + c - 768]
        i += 1
        m = 0
        f = 2
    else:
        x = i % 256
        f = 0
        for c in (1, 0, 2):
            j = 3 * i + c
            a = D[j - 3] if x else 0
            b = D[j - 768] if i > 255 else 0
            d = D[j - 771] if x and i > 255 else 0
            if d >= max(a, b):
                p = min(a, b)
            elif d <= min(a, b):
                p = max(a, b)
            else:
                p = a + b - d
            if c == 1:
                e = abs(a - d) + abs(b - d)
                q = 0
                for t in T:
                    if e > t:
                        q += 1
            v = res((c * 8 + q) * 100)
            D[j] = p + (-(v + 1 >> 1) if v & 1 else v >> 1)
        img[3 * i + 1] = D[3 * i + 1]
        img[3 * i] = D[3 * i] + D[3 * i + 1]
        img[3 * i + 2] = D[3 * i + 2] + D[3 * i + 1]
        i += 1
        m = 0
"""

def plan(img):
    """每個位置先估「單獨編這個像素」要幾 bits（MED 殘差），再用動態規劃決定哪裡抄、哪裡不抄。回傳 {位置: (長度, 位移)}。"""
    import math
    px = [tuple(img[3 * i:3 * i + 3]) for i in range(65536)]; D = diffplanes(img); lit = []
    for i in range(65536):
        x = i % 256; t = 0
        if x and px[i] == px[i - 1] or i > 255 and px[i] == px[i - 256]: lit.append(1.5); continue
        for c in range(3):
            j = 3 * i + c; a = D[j - 3] if x else 0; b = D[j - 768] if i > 255 else 0; d = D[j - 771] if x and i > 255 else 0
            e = zz(D[j] - med(a, b, d)); t += 0.4 if e == 0 else 2 + 1.6 * e.bit_length()
        lit.append(t + 1)
    H = {}; cand = [None] * 65536
    for i in range(65536 - 2):
        key = (px[i], px[i + 1], px[i + 2]); best = []
        for j in reversed(H.get(key, [])[-24:]):
            o = i - j; dy, dx = divmod(o + 128, 256); dx -= 128
            if dy > 255: continue
            n = 0
            while i + n < 65536 and px[i + n] == px[i + n - o]: n += 1
            best.append((n, o))
        H.setdefault(key, []).append(i)
        best.sort(reverse=True); cand[i] = best[:4]
    INF = float('inf'); C = [INF] * 65537; C[65536] = 0; choice = [None] * 65536
    for i in range(65535, -1, -1):
        C[i] = lit[i] + C[i + 1]; choice[i] = None
        for n, o in cand[i] or []:
            dy, dx = divmod(o + 128, 256); dx -= 128
            oc = 4 + 2 * (dy + 1).bit_length() + 2 * (zz(dx) + 1).bit_length()
            for L in {n, max(3, n // 2), max(3, n - 8)}:
                if L < 3 or L > n: continue
                c = 3 + oc + 2 * L.bit_length() + C[i + L]
                if c < C[i]: C[i] = c; choice[i] = (L, o)
    return choice

def encode(img, MINNEW=4, MINLAST=2, use_plan=True):
    E = arith.Enc(2530); D = diffplanes(img); px = [tuple(img[3 * i:3 * i + 3]) for i in range(65536)]
    def res(b, v):
        k = v.bit_length()
        for j in range(min(k + 1, 10)): E.bit(b + j, 1 if j < k else 0)
        for t in range(k - 2, -1, -1): E.bit(b + 10 + k * 8 + (k - 2 - t), (v >> t) & 1)
    def num(b, v):
        v += 1; k = v.bit_length() - 1
        for j in range(k): E.bit(b + j, 1)
        E.bit(b + k, 0)
        for t in range(k - 1, -1, -1): E.bit(b + 20 + (k - 1 - t), (v >> t) & 1)
    def mlen(i, o):
        n = 0
        while i + n < 65536 and px[i + n] == px[i + n - o]: n += 1
        return n
    H = {}; i = 0; m = 0; o = 0; f = 0; ntok = [0, 0]
    def add(j):
        if j + 2 < 65536: H.setdefault(px[j:j + 3] if False else (px[j], px[j + 1], px[j + 2]), []).append(j)
    P = plan(img) if use_plan else None
    while i < 65536:
        best = (0, 0)
        if P is not None:
            best = P[i] or (0, 0)
            if o and P[i] and i - o >= 0 and mlen(i, o) >= P[i][0]: best = (P[i][0], o)   # 上一次的位移抄得一樣長就用它
        elif o and i - o >= 0: best = (mlen(i, o), o)
        if P is None and best[0] < MINLAST: best = (0, 0)
        if P is None and i + 2 < 65536:
            for j in reversed(H.get((px[i], px[i + 1], px[i + 2]), [])[-16:]):
                oo = i - j; dy, dx = divmod(oo + 128, 256); dx -= 128   # 位移拆成 dy、dx（dx 在 -128..127）
                if dy > 255: continue
                L = mlen(i, oo)
                if L >= MINNEW and L > best[0] + (2 if best[0] else 0): best = (L, oo)
        L, oo = best
        E.bit(2400 + m, 1 if L else 0)
        if L:
            if o:
                E.bit(2402, 1 if oo == o else 0)
            if oo != o or not o:
                dy, dx = divmod(oo + 128, 256); dx -= 128; num(2410, dy); num(2450, zz(dx))
            num(2490, L - 1); o = oo; ntok[0] += 1
            for j in range(i, i + L): add(j)
            i += L; m = 1
        elif i % 256 and E.bit(2403 + f, int(px[i] == px[i - 1])) is None and px[i] == px[i - 1]:
            add(i); i += 1; m = 0; f = 1; ntok[1] += 1
        elif i > 255 and E.bit(2406 + f, int(px[i] == px[i - 256])) is None and px[i] == px[i - 256]:
            add(i); i += 1; m = 0; f = 2; ntok[1] += 1
        else:
            x = i % 256; f = 0
            for c in (1, 0, 2):
                j = 3 * i + c
                a = D[j - 3] if x else 0; b = D[j - 768] if i > 255 else 0; d = D[j - 771] if x and i > 255 else 0
                if c == 1: e = abs(a - d) + abs(b - d); q = sum(e > t for t in TQ)
                res((c * 8 + q) * 100, zz(D[j] - med(a, b, d)))
            add(i); i += 1; m = 0; ntok[1] += 1
    print('   3-17 tokens: copies', ntok[0], 'literal pixels', ntok[1])
    return E.finish()

def sols(L):
    img = L['data']
    return [(dec9(D9_2, 256, 256, 9), [enc9(img, 256, 256, 9)], 'each channel: MED + a Huffman table per channel'),
            (D3, [encode(img, 10 ** 9, 10 ** 9, use_plan=False)], 'same decoder as 3 stars but never copies: same-as-left/up flags, G/colour-difference MED, adaptive arithmetic coding'),
            (D3, [encode(img)], 'WebP-lossless style: copy from (dy, dx) back (last-offset shortcut), same-as-left/up flags, else G/colour-difference MED; adaptive arithmetic coding')]
