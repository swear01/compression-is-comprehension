# 2-6 寫給學校的專欄：資料改了以後，重新產生三份作者解（stars/2-6/1-3.json）。--write 才寫檔。
import sys, os, json, heapq, runpy
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ROOT)   # 用法：K=40 python3 -I tools/regen_2-6.py [--write]
from engine import judge
m = runpy.run_path(f'{ROOT}/tools/multi/2-6.py'); T = m['T']; SYM = m['SYM']; N = len(SYM)
assert N == 429
cases = [[SYM.index(c) for c in t] for t in T]
def bits(v, w): return [int(b) for b in format(v, f'0{w}b')] if w else []
def huff_lengths(freq):   # freq: dict sym->count ; returns dict sym->len
    h = [(n, i, [s]) for i, (s, n) in enumerate(sorted(freq.items()))]; heapq.heapify(h); L = dict.fromkeys(freq, 0); k = len(h)
    while len(h) > 1:
        a, b = heapq.heappop(h), heapq.heappop(h)
        for s in a[2] + b[2]: L[s] += 1
        heapq.heappush(h, (a[0] + b[0], k, a[2] + b[2])); k += 1
    return L
def canon(L, nsym):   # like decoder: order by (len, index); codes canonical
    order = sorted([s for s in range(nsym) if L.get(s, 0)], key=lambda s: (L[s], s))
    code = 0; prev = L[order[0]]; out = {}
    for j, s in enumerate(order):
        if j: code = (code + 1) << (L[s] - prev)
        prev = L[s]; out[s] = bits(code, L[s])
    return out
def check(name, dec, pack, sol_extra):
    enc = 'pack = ' + repr(pack)
    level = {'sym': SYM, 'limit': 3_000_000, 'cases': T}
    r = json.loads(judge(json.dumps(level), enc, dec, '', 'en'))
    assert r['ok'], (name, r.get('error'))
    tot = r['program'] + r['pack']
    print(name, r['program'], r['pack'], tot, r['steps'])
    return {'decoder': dec, 'blob': '', 'total': tot, 'steps': r['steps'], 'encoder': enc, 'bits': True, 'libs': None, 'program': r['program'], **sol_extra}, tot, r['steps']
old = {n: json.load(open(f'{ROOT}/tools/stars/2-6/{n}.json')) for n in (1, 2, 3)}
out = {}
# --- 1: 32 common chars
from collections import Counter
cnt = Counter(c for cs in cases for c in cs)
top = [s for s, _ in cnt.most_common(32)]
sh = [b for s in top for b in bits(s, 9)]
per = [[b for c in cs for b in ([1] + bits(top.index(c), 5) if c in top else [0] + bits(c, 9))] for cs in cases]
out[1] = check(1, old[1]['decoder'], [sh] + per, {})
# --- 2: canonical huffman 4-bit lengths
L = huff_lengths(cnt); assert max(L.values()) <= 15, max(L.values())
C = canon(L, N)
sh = [b for s in range(N) for b in bits(L.get(s, 0), 4)]
per = [[b for c in cs for b in C[c]] for cs in cases]
out[2] = check(2, old[2]['decoder'], [sh] + per, {})
# --- 3: BPE 83 merges + huffman
toks = [list(cs) for cs in cases]; merges = []
for v in range(429, 512):
    pc = Counter()
    for t in toks:
        for a, b in zip(t, t[1:]): pc[(a, b)] += 1
    import math
    def cost(ts):
        c = Counter(x for t in ts for x in t); n = sum(c.values())
        return sum(k * math.log2(n / k) for k in c.values()) + 5 * len(c)
    def apply(ts, a, b, v):
        nt = []
        for t in ts:
            r = []; i = 0
            while i < len(t):
                if i + 1 < len(t) and t[i] == a and t[i + 1] == b: r.append(v); i += 2
                else: r.append(t[i]); i += 1
            nt.append(r)
        return nt
    cands = sorted(pc.items(), key=lambda kv: (-kv[1], kv[0]))[:int(os.environ.get('K', '40'))]
    (a, b), n = min(cands, key=lambda kv: cost(apply(toks, kv[0][0], kv[0][1], v)))
    merges.append((a, b))
    nt = []
    for t in toks:
        r = []; i = 0
        while i < len(t):
            if i + 1 < len(t) and t[i] == a and t[i + 1] == b: r.append(v); i += 2
            else: r.append(t[i]); i += 1
        nt.append(r)
    toks = nt
assert all(len(t) < 2048 for t in toks), [len(t) for t in toks]
tc = Counter(x for t in toks for x in t)
L3 = huff_lengths(tc); assert max(L3.values()) <= 15
C3 = canon(L3, 512)
sh = []
for s in range(512):
    l = L3.get(s, 0)
    sh += bits(l - 9, 2) if 10 <= l <= 12 else [0, 0] + bits(l, 4)
for a, b in merges: sh += bits(a, 9) + bits(b, 9)
per = [bits(len(t), 11) + [b for x in t for b in C3[x]] for t in toks]
dec3 = old[3]['decoder'].replace('read(10)', 'read(11)')
out[3] = check(3, dec3, [sh] + per, {})
print('old totals', [old[n]['total'] for n in (1, 2, 3)])
if '--write' in sys.argv:
    for n in (1, 2, 3):
        json.dump(out[n][0], open(f'{ROOT}/tools/stars/2-6/{n}.json', 'w'), ensure_ascii=False)
