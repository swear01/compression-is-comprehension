# 5-1 泵浦：一星存一個週期（157 個值，各 8 bits），重複播；二星週期裡存相鄰的差（Rice）；三星用前兩個值往下猜（二階差，Rice）。
import sys, os; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
from common import Bits

def best_k(v): return min(range(8), key=lambda k: sum((x >> k) + 1 + k for x in v))
def zz(d): return 2 * d if d >= 0 else -2 * d - 1

D1 = """n = read(8)
w = []
for i in range(n):
    w.append(read(8))
snd = []
for i in range(16000):
    snd.append(w[i % n])
"""
D2 = """n = read(8)
k = read(3)
w = [read(8)]
for i in range(n - 1):
    z = rice(k)
    w.append(w[-1] + (z >> 1 if z % 2 == 0 else -(z + 1 >> 1)))
snd = []
for i in range(16000):
    snd.append(w[i % n])
"""
D3 = """n = read(8)
k = read(3)
w = [read(8), read(8)]
for i in range(n - 2):
    z = rice(k)
    w.append(2 * w[-1] - w[-2] + (z >> 1 if z % 2 == 0 else -(z + 1 >> 1)))
snd = []
for i in range(16000):
    snd.append(w[i % n])
"""

def period(d):
    return next(p for p in range(1, 200) if all(d[i] == d[i % p] for i in range(len(d))))

def sols(L):
    d = L['data']; p = period(d); w = d[:p]
    B1 = Bits(); B1.w(p, 8)
    for v in w: B1.w(v, 8)
    z2 = [zz(w[i] - w[i - 1]) for i in range(1, p)]; k2 = best_k(z2)
    B2 = Bits(); B2.w(p, 8); B2.w(k2, 3); B2.w(w[0], 8)
    for z in z2: B2.rice(z, k2)
    z3 = [zz(w[i] - 2 * w[i - 1] + w[i - 2]) for i in range(2, p)]; k3 = best_k(z3)
    B3 = Bits(); B3.w(p, 8); B3.w(k3, 3); B3.w(w[0], 8); B3.w(w[1], 8)
    for z in z3: B3.rice(z, k3)
    return [(D1, [B1.b], 'one period, 8 bits each, repeated'), (D2, [B2.b], 'one period as differences (Rice)'),
            (D3, [B3.b], 'one period, each value guessed from the two before it (Rice)')]
