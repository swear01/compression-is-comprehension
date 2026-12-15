# 主線（3-1..3-15）的一星解：「基本演算法」，不是直接存原圖（作者 2026-12-15 決定）。
#   無損題：左邊預測，殘差 zigzag 後用 Rice（k 每筆各自挑），第二章學過的組合。
#   色塊多的題：行程長度或調色盤（挑沒用到那一題要教的東西、又比原圖小的那個）。
#   有損題：每個值各自均勻量化（步長挑過得了容許值的最大的），編號用固定 bits。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Bits, zz, best_k, psnr

def chans(L): return 3 if L['image']['fmt'] == 'rgb24' else 1

LEFT_RICE = """k = read(3)
img = []
for i in range(NN):
    a = img[i - S] if i % RW >= S else 0
    v = rice(k)
    img.append(a + (-(v + 1 >> 1) if v & 1 else v >> 1))
"""

def left_rice(L):
    w, h = L['image']['w'], L['image']['h']; s = chans(L); n = w * h * s
    dec = LEFT_RICE.replace('NN', str(n)).replace('RW', str(w * s)).replace('S', str(s))
    def enc(img):
        res = [zz(img[i] - (img[i - s] if i % (w * s) >= s else 0)) for i in range(n)]
        k = best_k(res, range(8)); B = Bits(); B.w(k, 3)
        for r in res: B.rice(r, k)
        return B.b
    parts = [[]] + [enc(c) for c in L['cases']] if 'cases' in L else [enc(L['data'])]
    return dec, parts, 'basic: predict from the left, residuals in a Rice code (k per case)'

QUANT = """img = []
for i in range(NN):
    img.append(min(255, read(BB) * QQ + HH))
"""

def passes(L, img, rec):
    tol = L.get('tol', 0); fmt = L['image']['fmt']
    p, mx = psnr(img, rec, fmt)
    if isinstance(tol, str): return mx <= int(tol.split(':')[1])
    return p is None or p >= tol

def quant(L):
    w, h = L['image']['w'], L['image']['h']; n = w * h * chans(L); img = L['data']
    for q in range(64, 0, -1):
        rec = [min(255, v // q * q + q // 2) for v in img]
        if passes(L, img, rec): break
    b = (255 // q).bit_length(); B = Bits()
    for v in img: B.w(v // q, b)
    dec = QUANT.replace('NN', str(n)).replace('BB', str(b)).replace('QQ', str(q)).replace('HH', str(q // 2))
    return dec, [B.b], f'basic: quantize every value on its own (step {q}, {b} bits each)'


# 行程長度：值（8 bits）＋長度（gamma），一列一列，不跨列
RLE = """img = []
for y in range(HH):
    x = 0
    while x < WW:
        v = read(8)
        n = gamma()
        x += n
        for j in range(n):
            img.append(v)
"""

def rle(L):
    w, h = L['image']['w'], L['image']['h']
    if chans(L) != 1: return None
    def enc(img):
        B = Bits()
        for y in range(h):
            r = img[y * w:(y + 1) * w]; x = 0
            while x < w:
                n = 1
                while x + n < w and r[x + n] == r[x]: n += 1
                B.w(r[x], 8); B.gamma(n); x += n
        return B.b
    parts = [[]] + [enc(c) for c in L['cases']] if 'cases' in L else [enc(L['data'])]
    return RLE.replace('HH', str(h)).replace('WW', str(w)), parts, 'basic: run length row by row (8-bit value + gamma length)'

# 調色盤：用到的值列出來，每個像素存編號（固定 bits）
PAL = """b = read(4)
P = []
for i in range(read(9)):
    P.append(read(8))
img = []
for i in range(NN):
    img.append(P[read(b)])
"""

def palette(L):
    w, h = L['image']['w'], L['image']['h']
    if chans(L) != 1: return None
    def enc(img):
        pal = sorted(set(img)); b = max(1, (len(pal) - 1).bit_length()); B = Bits()
        B.w(b, 4); B.w(len(pal), 9)
        for v in pal: B.w(v, 8)
        for v in img: B.w(pal.index(v), b)
        return B.b
    parts = [[]] + [enc(c) for c in L['cases']] if 'cases' in L else [enc(L['data'])]
    return PAL.replace('NN', str(w * h)), parts, 'basic: palette of the values used, fixed-width index per pixel'


# 每題用哪一種：要比原圖小，也要明顯比二星大（不能就是那一題要教的方法，例如 3-5、3-6 的行程）
PICK = {'3-1': rle, '3-2': rle, '3-3': rle, '3-4': palette, '3-5': palette, '3-6': palette,
        '3-7': left_rice, '3-8': quant, '3-9': left_rice, '3-10': palette}
def one_star(L):
    return PICK.get(L['id'], quant)(L)
