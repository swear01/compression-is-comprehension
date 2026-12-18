# 挑戰題 6-7「百科」的作者解：鴻雁號船上的百科（約 28 KB），不能呼叫節點。
# 星數（作者 2026-12-18：一星是前面學過最好的方法，二星開始才是真的挑戰）：
#   一星 gzip -9：第二章教過的 Deflate（LZ77 + Huffman）就是它，前面學過的方法裡在這份資料上最好。
#   二星 逐字的 context mixing：零階到四階的前文各數一份次數，照「看過幾次、有幾種」打折後加權合起來，邊解邊學，串流 rANS（sym_dec）。
#   三星 逐位元的 context mixing（像 lpaq）：每個字照 Huffman 碼長拆成幾個 bit（平均 4.8 個，比固定 7 個少三成步數），
#        零到五階的前文和「目前這個英文字」各給一個機率，用一層小神經網路（logistic mixing，權重邊解邊學）合起來，
#        再用二進位算術編碼解（bit_dec）。make_levels.py 的 star3 再放寬一點。
# 實測（28 KB）：gzip 92,088；二星 80,966；三星 76,578（4,050 萬步，瀏覽器約 35 秒）；paq8px -8 只算資料 61,552。
# 資料怎麼挑：照抄句型的條目（「The eighth element. About 21 percent of the air…」）gzip 也壓得好，句子多變、詞彙在條目之間互相呼應的條目，
# 會猜的模型才贏得多，所以後加的條目都寫成後者。寫進 tools/stars/ch6.json。
# 用法：python3 -I tools/ch6/encyc.py
import os, sys, json, zlib
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path[:0] = [HERE, ROOT]
from texts import ENCYCLOPEDIA
from engine import judge

SYM = sorted(set(ENCYCLOPEDIA)); n = len(SYM)

H = 1 << 14   # 三階以上的前文雜湊到 H 格
W = [1, 2, 4, 8, 16]   # 第 k 階的權重：越長的前文越可信
BASE = 40   # 沒看過的字也留一點機率（權重的單位是 4096）
M = 1 << 16   # 每個字的次數先換算成合計 65536（rANS 要固定的總和）
LO = 1 << 31   # 狀態維持在 [2^31, 2^32)，不夠就讀一個 bit

OFF = [0, 1, 1 + n, 1 + n + n * n, 1 + n + n * n + H, 1 + n + n * n + 2 * H]   # 每一階的前文在同一張表裡從哪裡開始
SIZE = OFF[-1] + H

def sym_ctx(hist, k):   # 第 k 階前文在表裡的編號（和 decoder 一樣算）
    if k == 0: return 0
    if k == 1: return OFF[1] + hist[-1]
    h = hist[-1] * n + hist[-2]
    if k == 2: return OFF[2] + h
    for j in range(3, k + 1): h = (h * n + hist[-j]) % H
    return OFF[k] + h

def sym_tables(): return [0] * (SIZE * n), [0] * SIZE, [0] * SIZE, [[] for _ in range(SIZE)]

def sym_model(order, hist, T):   # 回傳換算成合計 M 的次數
    cnt, tot, dif, seen = T; f = [BASE] * n
    for k in range(min(order, len(hist)) + 1):
        h = sym_ctx(hist, k)
        if tot[h]:
            d = tot[h] + 2 * dif[h]; w = 4096 << k
            for s in seen[h]: f[s] += w * cnt[h * n + s] // d
    t = sum(f); g = [1 + v * (M - n) // t for v in f]; g[1] += M - sum(g)   # 換算剩下的給空白
    return g

def sym_learn(order, hist, T, s):
    cnt, tot, dif, seen = T
    for k in range(min(order, len(hist)) + 1):
        h = sym_ctx(hist, k)
        if not cnt[h * n + s]: dif[h] += 1; seen[h].append(s)
        cnt[h * n + s] += 1; tot[h] += 1

def sym_enc(order):   # rANS：倒著編，bit 倒過來放；pack 開頭是最後的狀態（32 bits）
    idx = [SYM.index(ch) for ch in ENCYCLOPEDIA]; T = sym_tables(); hist = []; steps = []
    for s in idx:
        g = sym_model(order, hist, T); steps.append((g[s], sum(g[:s]))); sym_learn(order, hist, T, s); hist.append(s)
    x = LO; out = []
    for f, c in reversed(steps):
        while x >= ((LO // M) << 1) * f: out.append(x & 1); x >>= 1
        x = (x // f) * M + x % f + c
    return format(x, '032b') + ''.join(map(str, reversed(out)))

def sym_dec(order):   # 遊戲語言版的 model + learn + 解碼
    hs = ['0', f'{OFF[1]} + a', f'{OFF[2]} + p', f'{OFF[3]} + (p * n + c) % {H}', f'{OFF[4]} + ((p * n + c) * n + e) % {H}', f'{OFF[5]} + (((p * n + c) * n + e) * n + u) % {H}'][:order + 1]
    L = [f'n = {n}', f'cnt = [0] * {SIZE * n}', f'tot = [0] * {SIZE}', f'dif = [0] * {SIZE}', 'seen = []', f'for i in range({SIZE}):', '    seen.append([])',
         'data = []', 'x = read(32)', 'a = 0', 'b = 0', 'c = 0', 'e = 0', 'u = 0', f'for i in range({len(ENCYCLOPEDIA)}):', '    p = a * n + b',
         '    h = [' + ', '.join(hs) + ']', f'    m = min(i, {order}) + 1',
         f'    f = [{BASE}] * n', '    for k in range(m):', '        q = h[k]', '        if tot[q]:',
         '            d = tot[q] + 2 * dif[q]', '            w = 4096 << k', '            z = q * n',
         '            for s in seen[q]:', '                f[s] += w * cnt[z + s] // d',
         '    t = 0', '    for v in f:', '        t += v',
         '    g = []', '    r = 0', '    for v in f:', f'        v = 1 + v * {M - n} // t', '        g.append(v)', '        r += v',
         f'    g[1] += {M} - r',
         f'    v = x % {M}', '    s = 0', '    r = 0', '    while r + g[s] <= v:', '        r += g[s]', '        s += 1',
         f'    x = g[s] * (x // {M}) + v - r', f'    while x < {LO}:', '        x = x * 2 + read(1)', '    data.append(s)',
         '    for k in range(m):', '        q = h[k]', '        if cnt[q * n + s] == 0:', '            dif[q] += 1', '            z = seen[q]', '            z.append(s)',
         '        cnt[q * n + s] += 1', '        tot[q] += 1',
         '    u = e', '    e = c', '    c = b', '    b = a', '    a = s']
    return '\n'.join(L) + '\n'

iA, ia = SYM.index('A'), SYM.index('a')
BK, BLB = 7, 17   # 逐位元：6 個前文（零到五階）+ 目前的英文字；每個 2^17 格
BS = 1 << BLB

def huff_lengths():   # 每個字的 Huffman 碼長（照整份資料的次數）；逐位元模型照它拆 bit，平均 4.8 個 bit 一個字，比固定 7 個少三成步數
    from collections import Counter
    import heapq
    cnt = Counter(ENCYCLOPEDIA); h = [(cnt[c], i, (i,)) for i, c in enumerate(SYM)]; heapq.heapify(h); ln = [0] * n; k = n
    while len(h) > 1:
        a = heapq.heappop(h); b = heapq.heappop(h)
        for i in a[2] + b[2]: ln[i] += 1
        heapq.heappush(h, (a[0] + b[0], k, a[2] + b[2])); k += 1
    return ln

def huff_codes(ln):   # 正規 Huffman：碼長短的在前，同長照編號（和 decoder 建 LEAF 的順序一樣）
    codes = [None] * n; c = 0
    for l in range(1, max(ln) + 1):
        for i in range(n):
            if ln[i] == l: codes[i] = format(c, f'0{l}b'); c += 1
        c += c
    return codes

LN = huff_lengths(); NODES = 1 << (max(LN) + 1)

def bit_model():   # 回傳 (開頭, 每個字的迴圈內容)；內容裡的 CODE 換成解碼或編碼
    K = BK; S = BS; NS = NODES
    top = f"""LN = {LN}
LEAF = [0] * {NS}
c = 0
for l in range(1, {max(LN) + 1}):
    for i in range({n}):
        if LN[i] == l:
            LEAF[(1 << l) + c] = i + 1
            c += 1
    c += c
SQ = [2048] * 4095
v = 65536
for d in range(1, 2048):
    v = v * 65793 >> 16
    SQ[2047 + d] = 4096 * v // (v + 65536)
    SQ[2047 - d] = 4096 - SQ[2047 + d]
ST = []
d = 0
for j in range(4096):
    while SQ[d] < j and d < 4094:
        d += 1
    ST.append(d - 2047)
P = [32768] * {K * S}
C = [0] * {K * S}
V = [0] * {K * S}
W = [16384] * {(K + 1) * NS * (K + 1)}
H = [0] * {K}
X = [0] * {K + 1}
X[{K}] = 256
Q = [0] * {K}
R = 4294967295
"""
    body = f"""    node = 1
    while LEAF[node] == 0:
        m = 0
        for k in range({K}):
            h = H[k] * {NS} + node
            q = (h * 2654435761 >> 16) % {S} + k * {S}
            Q[k] = q
            if V[q] != h:
                V[q] = h
                C[q] = 0
                P[q] = 32768
                X[k] = 0
            else:
                X[k] = ST[P[q] >> 4]
                m += 1
        z = (m * {NS} + node) * {K + 1}
        t = 0
        for k in range({K + 1}):
            t += W[z + k] * X[k]
        p = SQ[max(0 - 2047, min(2047, t >> 16)) + 2047]
        p = max(1, min(4095, p))
        r = (R >> 12) * p
CODE
        e = ((bit << 12) - p) * 4
        for k in range({K + 1}):
            W[z + k] += X[k] * e >> 12
        g = bit << 16
        for k in range({K}):
            q = Q[k]
            P[q] += (g - P[q]) * 2 // (C[q] * 2 + 3)
            C[q] = min(C[q] + 1, 255)
        node += node + bit
    s = LEAF[node] - 1
    data.append(s)
    for k in range({K - 2}, 0, 0 - 1):
        H[k] = H[k - 1] * 773 + s + 1
    if s >= {iA} and s < {iA + 26}:
        s += {ia - iA}
    if s >= {ia} and s < {ia + 26}:
        H[{K - 1}] = (H[{K - 1}] * 263 + s) % 1000003 + 1
    else:
        H[{K - 1}] = 0
"""
    return top, body

BIT_DEC = """        bit = 0
        if x < r:
            R = r
            bit = 1
        else:
            x -= r
            R -= r
        while R < 2147483648:
            R += R
            x += x + read(1)"""
BIT_ENC = """        bit = CB[SRC[i]][len(bin(node)) - 3]
        if bit:
            R = r
        else:
            L += r
            R -= r
        while R < 2147483648:
            R += R
            L += L
            N += 1"""

def bit_dec():
    top, body = bit_model()
    return top + f'x = read(32)\ndata = []\nfor i in range({len(ENCYCLOPEDIA)}):\n' + body.replace('CODE', BIT_DEC)

def bit_enc():   # 用同一段模型（Python 直接跑），輸出 L 寫成 N + 32 bits
    top, body = bit_model()
    g = {'SRC': [SYM.index(ch) for ch in ENCYCLOPEDIA], 'max': max, 'min': min, 'range': range, 'bin': bin, 'len': len,
         'CB': [[int(b) for b in c] for c in huff_codes(LN)]}
    exec(top + f'L = 0\nN = 0\ndata = []\nfor i in range({len(ENCYCLOPEDIA)}):\n' + body.replace('CODE', BIT_ENC), g)
    bits = format(g['L'], f"0{g['N'] + 32}b"); assert len(bits) == g['N'] + 32
    return bits

def check(bits, prog):
    L = {'id': '6-7', 'sym': SYM, 'data': ENCYCLOPEDIA, 'limit': 100_000_000}
    r = json.loads(judge(json.dumps(L), 'pack = [' + ','.join(bits) + ']', prog))
    assert r['ok'], r.get('error')
    return r

if __name__ == '__main__':
    r2 = check(sym_enc(4), sym_dec(4)); two = r2['program'] + r2['pack']
    print(f'二星 order 4: program {r2["program"]} pack {r2["pack"]} total {two} steps {r2["steps"]:,}')
    r3 = check(bit_enc(), bit_dec()); three = r3['program'] + r3['pack']
    print(f'三星 bitwise: program {r3["program"]} pack {r3["pack"]} total {three} steps {r3["steps"]:,}')
    g = len(zlib.compress(ENCYCLOPEDIA.encode(), 9)) * 8
    stars = [g, two, three]; print('stars', stars)
    assert g > two > three
    p = os.path.join(os.path.dirname(HERE), 'stars', 'ch6.json')
    json.dump({'6-7': stars}, open(p, 'w')); print('->', p)
