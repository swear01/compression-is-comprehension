# 4-1 兩張星空：第二張和第一張只差兩處。一星行程長度，二星兩張各自存星星的清單，三星存第一張、第二張只存差別（幀間差分）。
import sys, os; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
from common import Bits

N = 128 * 128
def stars(f): return [(i, v) for i, v in enumerate(f) if v]
def best_k(gaps): return min(range(12), key=lambda k: sum((g >> k) + 1 + k for g in gaps))
def star_list(B, f):   # 星星的清單：個數、Rice 的 k，接著每一顆「和前一顆差幾格」（Rice）和亮度（8 bits）
    s = stars(f); gaps = [i - (s[j - 1][0] if j else -1) - 1 for j, (i, v) in enumerate(s)]; k = best_k(gaps)
    B.w(len(s), 10); B.w(k, 4)
    for g, (i, v) in zip(gaps, s): B.rice(g, k); B.w(v, 8)

LIST = """def sky():
    f = [0] * 16384
    n = read(10)
    k = read(4)
    i = -1
    for j in range(n):
        i += rice(k) + 1
        f[i] = read(8)
    return f
"""
D1 = "img = pack\n"
D2 = LIST + "img = [sky(), sky()]\n"
D3 = LIST + """a = sky()
b = a + []
for j in range(read(3)):
    b[read(14)] = read(8)
img = [a, b]
"""

def sols(L):
    a, b = L['data'][:N], L['data'][N:]
    B2 = Bits(); star_list(B2, a); star_list(B2, b)
    B3 = Bits(); star_list(B3, a); d = [(i, b[i]) for i in range(N) if a[i] != b[i]]; B3.w(len(d), 3)
    for i, v in d: B3.w(v, 8); B3.w(i, 14)   # Python 先算右邊：b[read(14)] = read(8) 先讀亮度
    return [(D1, '=img', 'raw'), (D2, [B2.b], 'each frame as its own list of stars'),
            (D3, [B3.b], 'first frame as a list of stars; second frame = first frame plus the pixels that changed')]
