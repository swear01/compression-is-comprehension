# 5-6 兩段雜訊：一星發現第二個頻道是第一個晚了一段的樣子：第一個照存（8 bits），第二個只存前面那段檔頭和晚了多少，其餘往回抄；
# 二星再發現每個值都在 97–159（6 bits）；三星照每個值出現的次數用 Huffman（中間的值比較常見）。
import sys, os; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Bits
import gen, huff

N = gen.HISS_N
D1 = """a = []
for i in range(12000):
    a.append(read(8))
d = read(11)
b = []
for i in range(d):
    b.append(read(8))
snd = a + b
copy(snd, 12000 + d, 12000 - d)
"""
D2 = """a = []
for i in range(12000):
    a.append(97 + read(6))
d = read(11)
b = []
for i in range(d):
    b.append(97 + read(6))
snd = a + b
copy(snd, 12000 + d, 12000 - d)
"""
D3 = """c = [0]
for L in range(read(4)):
    c.append(read(6))
s = []
for i in range(63):
    s.append(read(6))
a = []
for i in range(12000):
    a.append(97 + huffman(c, s))
d = read(11)
b = []
for i in range(d):
    b.append(97 + huffman(c, s))
snd = a + b
copy(snd, 12000 + d, 12000 - d)
"""

def sols(L):
    d = L['data']; a, b = d[:N], d[N:]
    dl = next(k for k in range(1, N) if b[k:] == a[:N - k])
    B1 = Bits()
    for v in a: B1.w(v, 8)
    B1.w(dl, 11)
    for v in b[:dl]: B1.w(v, 8)
    B2 = Bits()
    for v in a: B2.w(v - 97, 6)
    B2.w(dl, 11)
    for v in b[:dl]: B2.w(v - 97, 6)
    vals = [v - 97 for v in a + b[:dl]]; c, s, code = huff.build(vals); assert len(s) == 63, len(s)
    B3 = Bits(); B3.w(len(c) - 1, 4)
    for n in c[1:]: B3.w(n, 6)
    for v in s: B3.w(v, 6)
    for v in vals[:N]: B3.b += [int(x) for x in code[v]]
    B3.w(dl, 11)
    for v in vals[N:]: B3.b += [int(x) for x in code[v]]
    return [(D1, [B1.b], 'channel 1 is channel 0 sent again later: store its header and the delay, copy the rest'),
            (D2, [B2.b], 'the same, and every value is 97–159: 6 bits'),
            (D3, [B3.b], 'and Huffman: values near the middle are more common')]
