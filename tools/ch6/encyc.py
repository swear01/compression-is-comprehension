# 挑戰題 6-7「百科」的作者解：鴻雁號船上的百科，不能呼叫節點。
# 作者解是自己寫的小 context mixing：零階到四階的前文各數一份次數，照「看過幾次、有幾種」打折後加權合起來，邊解邊數；大整數算術解碼（和第六章劇情題同一種 rANS）。
# 星數：一星只用零階，二星到二階，三星到四階（gzip -9 加上 decoder 會比零階還大，不拿來當門檻）（make_levels.py 的 star3 再放寬一點）。寫進 tools/stars/ch6.json。
# 用法：python3 -I tools/ch6/encyc.py
import os, sys, json, zlib
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path[:0] = [HERE, ROOT]
from texts import ENCYCLOPEDIA
from engine import judge

SYM = sorted(set(ENCYCLOPEDIA)); n = len(SYM)

H = 1 << 14   # 三階、四階的前文雜湊到 H 格
W = [1, 2, 4, 8, 16]   # 第 k 階的權重：越長的前文越可信

def ctx(hist, k):   # 第 k 階前文的編號（和 decoder 一樣算）
    if k == 0: return 0
    if k == 1: return hist[-1]
    if k == 2: return hist[-1] * n + hist[-2]
    h = hist[-1] * n + hist[-2]
    for j in range(3, k + 1): h = (h * n + hist[-j]) % H
    return h

def model(order, hist, T):   # 回傳每個符號的次數
    f = [64] * n
    for k in range(order + 1):
        if len(hist) < k: break
        h = ctx(hist, k); cnt, tot, dif = T[k]
        if tot[h]:
            d = tot[h] + 2 * dif[h]; w = W[k] << 12
            for s in range(n): f[s] += w * cnt[h * n + s] // d
    return f

def tables(order): return [([0] * (sz * n), [0] * sz, [0] * sz) for sz in [1, n, n * n, H, H][:order + 1]]

def learn(order, hist, T, s):
    for k in range(order + 1):
        if len(hist) < k: break
        h = ctx(hist, k); cnt, tot, dif = T[k]
        if not cnt[h * n + s]: dif[h] += 1
        cnt[h * n + s] += 1; tot[h] += 1

def enc(order):
    idx = [SYM.index(ch) for ch in ENCYCLOPEDIA]; T = tables(order); hist = []; steps = []
    for s in idx:
        f = model(order, hist, T); steps.append((f[s], sum(f[:s]), sum(f))); learn(order, hist, T, s); hist.append(s)
    x = 1
    for f, c, t in reversed(steps): x = (x // f) * t + c + x % f
    return bin(x)[2:]

def dec(order):   # 遊戲語言版的 model + learn + 算術解碼
    sizes = [1, n, n * n, H, H][:order + 1]
    hs = ['0', 'a', 'a * n + b', f'(h2 * n + c) % {H}', f'(h3 * n + e) % {H}'][:order + 1]
    lines = [f'n = {n}', 'w = [' + ', '.join(str(W[k] << 12) for k in range(order + 1)) + ']',
             'cnt = []', 'tot = []', 'dif = []']
    for sz in sizes: lines += [f'cnt.append([0] * {sz * n})', f'tot.append([0] * {sz})', f'dif.append([0] * {sz})']
    lines += ['data = []', 'x = read(len(pack))', 'a = 0', 'b = 0', 'c = 0', 'e = 0', f'for i in range({len(ENCYCLOPEDIA)}):']
    hv = []
    for k in range(order + 1):
        lines.append(f'    h{k} = {hs[k]}')
        hv.append(f'h{k}')
    lines.append('    h = [' + ', '.join(f'h{k}' for k in range(order + 1)) + ']')
    lines.append(f'    m = min(i, {order}) + 1')   # 前面還沒那麼多字：高階的不用
    lines += ['    f = [64] * n', '    for k in range(m):', '        q = h[k]', '        if tot[k][q]:',
              '            d = tot[k][q] + 2 * dif[k][q]', '            wk = w[k]', '            ck = cnt[k]', '            z = q * n',
              '            for s in range(n):', '                f[s] += wk * ck[z + s] // d',
              '    t = 0', '    for v in f:', '        t += v',
              '    v = x % t', '    s = 0', '    u = 0', '    while u + f[s] <= v:', '        u += f[s]', '        s += 1',
              '    x = f[s] * (x // t) + v - u', '    data.append(s)',
              '    for k in range(m):', '        q = h[k]', '        if cnt[k][q * n + s] == 0:', '            dif[k][q] += 1',
              '        cnt[k][q * n + s] += 1', '        tot[k][q] += 1',
              '    e = c', '    c = b', '    b = a', '    a = s']
    return '\n'.join(lines) + '\n'

if __name__ == '__main__':
    L = {'id': '6-7', 'sym': SYM, 'data': ENCYCLOPEDIA, 'limit': 50_000_000}
    got = {}
    for order in (0, 2, 4):
        bits = enc(order)
        r = json.loads(judge(json.dumps(L), 'pack = [' + ','.join(bits) + ']', dec(order)))
        assert r['ok'], r.get('error')
        got[order] = r['program'] + r['pack']
        print(f'order {order}: program {r["program"]} pack {r["pack"]} total {got[order]} steps {r["steps"]:,}')
    g = len(zlib.compress(ENCYCLOPEDIA.encode(), 9)) * 8
    stars = [got[0], got[2], got[4]]; print('stars', stars, 'gzip', g)   # gzip 加上 decoder 比不上二星：這份資料太短，一星改用零階
    p = os.path.join(os.path.dirname(HERE), 'stars', 'ch6.json')
    json.dump({'6-7': stars}, open(p, 'w')); print('->', p)
