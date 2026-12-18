# 第五章共用：canonical Huffman（和函式庫 huffman(c, s) 一樣的 JPEG 寫法）。回傳 (c, s, code)。
import heapq, collections
def build(vals):
    cnt = collections.Counter(vals)
    h = [(n, i, (v,)) for i, (v, n) in enumerate(sorted(cnt.items()))]; heapq.heapify(h); L = {v: 0 for v in cnt}; k = len(h)
    while len(h) > 1:
        a, b = heapq.heappop(h), heapq.heappop(h)
        for v in a[2] + b[2]: L[v] += 1
        heapq.heappush(h, (a[0] + b[0], k, a[2] + b[2])); k += 1
    mx = max(L.values()); c = [0] * (mx + 1)
    for v in L: c[L[v]] += 1
    s = sorted(L, key=lambda v: (L[v], v)); code = {}; x = 0; prev = 0
    for v in s:
        x <<= L[v] - prev; prev = L[v]; code[v] = format(x, f'0{L[v]}b'); x += 1
    return c, s, code
