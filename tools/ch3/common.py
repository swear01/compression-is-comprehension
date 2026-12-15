# 第三章（圖片）共用的工具：寫 bits（和 engine.py 的 read/rice/gamma 同一套）、預測、誤差。
import math, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, ROOT)
import engine


class Bits:
    """寫 bits，高位在前，和函式庫的 read(n) 對得上。"""
    def __init__(self): self.b = []
    def w(self, v, n):
        assert 0 <= v < (1 << n) or n == 0 and v == 0, (v, n)
        for k in range(n - 1, -1, -1): self.b.append((v >> k) & 1)
    def rice(self, v, k):   # 函式庫 rice(k)：v >> k 個 1、一個 0、低 k bits
        assert v >= 0
        self.b += [1] * (v >> k) + [0]; self.w(v & ((1 << k) - 1), k)
    def gamma(self, n):   # 函式庫 gamma()：n ≥ 1
        assert n >= 1
        z = n.bit_length() - 1; self.b += [0] * z + [1]; self.w(n - (1 << z), z)
    def __len__(self): return len(self.b)


def zz(v): return 2 * v if v >= 0 else -2 * v - 1   # 有號 → 非負：0,-1,1,-2,2 → 0,1,2,3,4
def med(a, b, c):   # a 左、b 上、c 左上（LOCO-I / JPEG-LS）
    if c >= max(a, b): return min(a, b)
    if c <= min(a, b): return max(a, b)
    return a + b - c


def psnr(a, b, fmt='gray'):
    se, mx, n = engine.img_error(bytes(a), bytes(b), fmt)
    return engine.psnr_of(se, n), mx


def rice_cost(vals, k): return sum((v >> k) + 1 + k for v in vals)
def best_k(vals, ks=range(0, 9)): return min(ks, key=lambda k: rice_cost(vals, k))


# MED 預測 + Rice，k 跟著最近的殘差大小自己調（LOCO-I 的做法）。decoder 見 sols/l3_7.py 的 MEDRICE。
# near = 0 是無損；near = k 時殘差量化到 2k+1 的倍數（近無損，每個值最多差 k）。
# 平面 plane 可以是 24-bit 的一個通道：s = 每個像素幾個值，ch = 第幾個通道。
def med_rice(B, img, w, h, near=0, s=1, ch=0, A0=4, NMAX=64, pred=None, sub=None):
    q = 2 * near + 1; rec = list(img) if near == 0 else [0] * len(img)
    A, N = A0, 1
    for y in range(h):
        for x in range(w):
            i = (y * w + x) * s + ch
            a = rec[i - s] if x else 0; b = rec[i - s * w] if y else 0; c = rec[i - s - s * w] if x and y else 0
            p = med(a, b, c) if pred is None else pred(rec, i, a, b, c)
            v = img[i] if sub is None else img[i] - sub[i]   # sub：色差（例如 R − G）
            if sub is not None: p = p if pred else p
            e = v - p
            if near: e = (e + near) // q if e >= 0 else -((-e + near) // q)
            k = 0
            while (N << k) < A: k += 1
            B.rice(zz(e), k)
            if near: rec[i] = min(255, max(0, p + q * e))
            A += abs(e); N += 1
            if N == NMAX: A >>= 1; N >>= 1
    return rec


def huff_lengths(freq, maxlen=15):
    """頻率 dict → 碼長 dict（Huffman）。只有一種符號時給它長度 1。"""
    import heapq
    if len(freq) == 1: return {next(iter(freq)): 1}
    h = [(f, i, [s]) for i, (s, f) in enumerate(sorted(freq.items()))]; heapq.heapify(h); L = {s: 0 for s in freq}; t = len(h)
    while len(h) > 1:
        a = heapq.heappop(h); b = heapq.heappop(h)
        for s in a[2] + b[2]: L[s] += 1
        heapq.heappush(h, (a[0] + b[0], t, a[2] + b[2])); t += 1
    if max(L.values()) > maxlen:   # 太長：把少見的符號的次數墊高再做一次（碼長要放得進 4 bits）
        add = max(1, max(freq.values()) >> 12)
        return huff_lengths({k: v + add for k, v in freq.items()}, maxlen)
    return L


def huff_table(B, freq, vbits, cb=8):
    """把 Huffman 表寫進 B：符號個數（8 bits），接著照「碼長、符號」排好的順序，每個寫碼長（4 bits）和符號（vbits bits）。
    回傳 {符號: (碼, 長度)}，和函式庫 huffman(c, s) 的 canonical 碼一致。decoder 見 HUFFTABLE。"""
    L = huff_lengths(freq); order = sorted(L, key=lambda s: (L[s], s))
    B.w(len(order), cb)
    for s in order: B.w(L[s], 4); B.w(s, vbits)
    codes = {}; code = 0; prev = L[order[0]]
    for i, s in enumerate(order):
        if i: code = (code + 1) << (L[s] - prev)
        else: code <<= 0
        prev = L[s]; codes[s] = (code, L[s])
    return codes
HUFFTABLE = """c = [0] * 66
s = []
for i in range(read(8)):
    c[read(4)] += 1
    s.append(read(VB))
"""


def kmeans(img, k, it=15):
    """24-bit 的像素（交錯排）分成 k 群：回傳 (代表色的 list, 每個像素的編號)。起點：每個通道切 8 段，從夠多像素的格子裡挑彼此最遠的。"""
    from collections import Counter
    px = [tuple(img[3 * i:3 * i + 3]) for i in range(len(img) // 3)]; cnt = Counter(px); bk = {}
    for p, n in cnt.items():
        a = bk.setdefault((p[0] >> 5, p[1] >> 5, p[2] >> 5), [0, 0, 0, 0])
        for t in range(3): a[t] += p[t] * n
        a[3] += n
    cand = [tuple(round(a[t] / a[3]) for t in range(3)) for a in sorted(bk.values(), key=lambda a: -a[3]) if a[3] * 500 >= len(px)]
    d2 = lambda p, q: (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2
    cent = [cand[0]]   # 起點：最多的那格，接著每次加離現有代表色最遠的一格（只看夠多像素的格）
    while len(cent) < min(k, len(cand)): cent.append(max(cand, key=lambda p: min(d2(p, c) for c in cent)))
    near = lambda p: min(range(len(cent)), key=lambda j: (p[0] - cent[j][0]) ** 2 + (p[1] - cent[j][1]) ** 2 + (p[2] - cent[j][2]) ** 2)
    for _ in range(it):
        acc = [[0, 0, 0, 0] for _ in cent]
        for p, n in cnt.items():
            a = acc[near(p)]
            for t in range(3): a[t] += p[t] * n
            a[3] += n
        new = [tuple(round(a[t] / a[3]) for t in range(3)) if a[3] else cent[j] for j, a in enumerate(acc)]
        if new == cent: break
        cent = new
    memo = {p: near(p) for p in cnt}
    return cent, [memo[p] for p in px]
