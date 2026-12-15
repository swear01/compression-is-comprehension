# 3-7 行星的明暗：平滑的球面。預測（左、MED）加 Huffman 存殘差（第二章的 huffman 函式庫）。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from collections import Counter
from common import Bits, zz, med, huff_table, HUFFTABLE

def unzz(): return "e = -(v + 1 >> 1) if v & 1 else v >> 1"
D1 = "img = pack\n"
D2 = HUFFTABLE.replace('VB', '9') + """img = []
for i in range(4096):
    a = img[i - 1] if i % 64 else 0
    v = huffman(c, s)
    img.append(a + (-(v + 1 >> 1) if v & 1 else v >> 1))
"""
# MED；殘差用 Huffman。STORE 換成存回去的式子（近無損時要乘 Q）
MEDHUFF = HUFFTABLE + """img = [0] * NN
for i in range(NN):
    a = img[i - 1] if i % W else 0
    b = img[i - W] if i >= W else 0
    d = img[i - W - 1] if i % W and i >= W else 0
    if d >= max(a, b):
        p = min(a, b)
    elif d <= min(a, b):
        p = max(a, b)
    else:
        p = a + b - d
    v = huffman(c, s)
    e = -(v + 1 >> 1) if v & 1 else v >> 1
    img[i] = STORE
"""
def medhuff(w, h, vb, store='p + e'):
    return MEDHUFF.replace('NN', str(w * h)).replace('W', str(w)).replace('VB', str(vb)).replace('STORE', store)

def med_res(img, w, h, near=0):
    """回傳 (zz 殘差的 list, 重建的圖)。near > 0 時殘差量化到 2·near+1 的倍數。"""
    q = 2 * near + 1; rec = list(img) if not near else [0] * len(img); out = []
    for i in range(w * h):
        x, y = i % w, i // w
        a = rec[i - 1] if x else 0; b = rec[i - w] if y else 0; c = rec[i - w - 1] if x and y else 0
        p = med(a, b, c); e = img[i] - p
        if near:
            e = (e + near) // q if e >= 0 else -((-e + near) // q); rec[i] = min(255, max(0, p + q * e))
        out.append(zz(e))
    return out, rec

def huff_pack(res, vb, cb=8):
    B = Bits(); codes = huff_table(B, Counter(res), vb, cb)
    for r in res: B.w(*codes[r])
    return B.b

def sols(L):
    img = L['data']
    left = []
    for i in range(4096): left.append(zz(img[i] - (img[i - 1] if i % 64 else 0)))
    m, _ = med_res(img, 64, 64)
    return [(D1, '=img', 'raw'), (D2, [huff_pack(left, 9)], 'predict from the left; residuals in a Huffman code'),
            (medhuff(64, 64, 9), [huff_pack(m, 9)], 'MED predictor (left, up, upper-left); residuals in a Huffman code')]
