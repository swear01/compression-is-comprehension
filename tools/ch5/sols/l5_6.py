# 5-6 琵琶（一星是轉換編碼，見 tc.py；下面的一星、三星是二星、三星）：撥弦。每個泛音一開始的大小不同，而且各自照固定的比例一直變小（越高的泛音變小得越快）。
# 一星樂器（每個泛音的大小 6 bits、每個取樣乘上的比例 16 bits）和每一下撥弦的頻率（Hz）、長度（幾個 800 取樣，3 bits）都照存，輪指的每一下也各存一次；
# 二星比例只存 1 減掉它的部分（8 bits），大小 5 bits；三星音高存成比低音 5（G3）高幾個半音（每個半音頻率乘 2^(1/12)，31 是停），
# 長度 2 bits：八分、四分、附點四分、全音符輪指（16 下）。
import sys, os, math; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import Bits
import gen

SYN = """snd = []
for j in range(read(7)):
    f = read(10) * 4096 * 8192 // 8000
    d = LEN
    g = a + []
    ph = 0
    for i in range(d):
        ph += f
        v = 0
        for k in range(6):
            v += g[k] * sin((k + 1) * (ph >> 13))
            g[k] = g[k] * r[k] >> 16
        snd.append(128 + (v + (1 << 24) >> 25))
"""
D1 = """a = []
r = []
for k in range(6):
    a.append(read(6) << 10)
    r.append(read(16))
""" + SYN.replace('LEN', 'read(3) * 800')
D2 = """a = []
r = []
for k in range(6):
    a.append(read(5) << 11)
    r.append(65535 - read(8))
""" + SYN.replace('LEN', 'read(3) * 800')

def inst(B, ab, rb):
    for k, A in enumerate(gen.PLUCK_AMP):
        r = round(65536 * math.exp(-1 / (gen.RATE * gen.pluck_tau(k))))
        if ab == 6: B.w(A, 6); B.w(r, 16)
        else: B.w(round(A / 2), 5); B.w(65535 - r, 8)
def notes(B):
    P = gen.pipa_plucks(); B.w(len(P), 7)
    for m, L in P:
        B.w(0 if m is None else round(440 * 2 ** ((m - 69) / 12)), 10); B.w(L // 800, 3)

D3 = """a = []
r = []
for k in range(6):
    a.append(read(5) << 11)
    r.append(65535 - read(8))
snd = []
C = []
for j in range(128):
    C.append([])
for j in range(read(6)):
    m = read(5)
    f = 822074
    for i in range(m):
        f = f * 69433 >> 16
    if m == 31:
        f = 0
    c = read(2)
    n = 1
    d = (c + 1) * 1600
    if c == 2:
        d = 4800
    if c == 3:
        n = 16
        d = 800
    w = C[m * 4 + c]
    if len(w) == 0:
        g = a + []
        ph = 0
        for i in range(d):
            ph += f
            v = 0
            for k in range(6):
                v += g[k] * sin((k + 1) * (ph >> 13))
                g[k] = g[k] * r[k] >> 16
            w.append(128 + (v + (1 << 24) >> 25))
    for q in range(n):
        snd += w
"""
DUR = {1: 0, 2: 1, 3: 2, 8: 3}

def _sols(L):
    B1 = Bits(); inst(B1, 6, 16); notes(B1)
    B2 = Bits(); inst(B2, 5, 8); notes(B2)
    B3 = Bits(); inst(B3, 5, 8); B3.w(len(gen.PIPA), 6)
    for m, d in gen.PIPA: B3.w(31 if m is None else m - 55, 5); B3.w(DUR[d], 2)
    return [(D1, [B1.b], 'instrument: each harmonic\'s strength and how fast it fades; then every pluck'),
            (D2, [B2.b], 'fewer bits for the instrument: the ear does not need them'),
            (D3, [B3.b], 'notes as semitones above low G (each one 2^(1/12) higher), four lengths; a whole note is 16 quick plucks; each note is computed once and reused')]


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import tc
sols = tc.with_tc(_sols, 63,7,.03)   # 一星：一般的轉換編碼（fft），原本的一星變二星
