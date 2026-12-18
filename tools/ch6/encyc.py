# 挑戰題 6-7「百科」的作者解：鴻雁號船上的百科，不能呼叫節點。
# 作者解是自己寫的小 context mixing：零階到四階的前文各數一份次數，照「看過幾次、有幾種」打折後加權合起來，邊解邊數；
# 換算成合計 65536 後用串流的 rANS 解（狀態 32 bits，不夠就讀一個 bit）。
# 星數：一星 gzip -9（像 Hutter Prize 的起點：要比通用壓縮好），三星是作者解（make_levels.py 的 star3 再放寬一點），二星在兩者中間。
# 資料只有 8 KB，邊解邊學的模型贏 gzip 的空間本來就小（三階、四階只差幾 bits），所以二星不另外寫一份解。寫進 tools/stars/ch6.json。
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

def ctx(hist, k):   # 第 k 階前文在表裡的編號（和 decoder 一樣算）
    if k == 0: return 0
    if k == 1: return OFF[1] + hist[-1]
    h = hist[-1] * n + hist[-2]
    if k == 2: return OFF[2] + h
    for j in range(3, k + 1): h = (h * n + hist[-j]) % H
    return OFF[k] + h

def tables(): return [0] * (SIZE * n), [0] * SIZE, [0] * SIZE, [[] for _ in range(SIZE)]

def model(order, hist, T):   # 回傳換算成合計 M 的次數
    cnt, tot, dif, seen = T; f = [BASE] * n
    for k in range(min(order, len(hist)) + 1):
        h = ctx(hist, k)
        if tot[h]:
            d = tot[h] + 2 * dif[h]; w = 4096 << k
            for s in seen[h]: f[s] += w * cnt[h * n + s] // d
    t = sum(f); g = [1 + v * (M - n) // t for v in f]; g[1] += M - sum(g)   # 換算剩下的給空白
    return g

def learn(order, hist, T, s):
    cnt, tot, dif, seen = T
    for k in range(min(order, len(hist)) + 1):
        h = ctx(hist, k)
        if not cnt[h * n + s]: dif[h] += 1; seen[h].append(s)
        cnt[h * n + s] += 1; tot[h] += 1

def enc(order):   # rANS：倒著編，bit 倒過來放；pack 開頭是最後的狀態（32 bits）
    idx = [SYM.index(ch) for ch in ENCYCLOPEDIA]; T = tables(); hist = []; steps = []
    for s in idx:
        g = model(order, hist, T); steps.append((g[s], sum(g[:s]))); learn(order, hist, T, s); hist.append(s)
    x = LO; out = []
    for f, c in reversed(steps):
        while x >= ((LO // M) << 1) * f: out.append(x & 1); x >>= 1
        x = (x // f) * M + x % f + c
    return format(x, '032b') + ''.join(map(str, reversed(out)))

def dec(order):   # 遊戲語言版的 model + learn + 解碼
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

if __name__ == '__main__':
    L = {'id': '6-7', 'sym': SYM, 'data': ENCYCLOPEDIA, 'limit': 50_000_000}
    got = {}
    for order in (4,):
        bits = enc(order)
        r = json.loads(judge(json.dumps(L), 'pack = [' + ','.join(bits) + ']', dec(order)))
        assert r['ok'], r.get('error')
        got[order] = r['program'] + r['pack']
        print(f'order {order}: program {r["program"]} pack {r["pack"]} total {got[order]} steps {r["steps"]:,}')
    g = len(zlib.compress(ENCYCLOPEDIA.encode(), 9)) * 8
    stars = [g, (g + got[4]) // 2, got[4]]; print('stars', stars)
    assert g > got[4]
    p = os.path.join(os.path.dirname(HERE), 'stars', 'ch6.json')
    json.dump({'6-7': stars}, open(p, 'w')); print('->', p)
