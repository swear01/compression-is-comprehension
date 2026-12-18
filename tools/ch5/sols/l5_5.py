# 5-5 吉他：撥弦。每個泛音一開始的大小不同，而且各自照固定的比例一直變小（越高的泛音變小得越快）。
# 一星樂器（每個泛音的大小 6 bits、每個取樣乘上的比例 16 bits）和每個音的頻率（Hz）、長度（2 bits）都照存；
# 二星比例只存 1 減掉它的部分（8 bits），大小 5 bits；三星音高存成比 C 高幾個半音（每個半音頻率乘 2^(1/12)），長度只有一拍或兩拍（1 bit），停的那一下是 15。
import sys, os, math; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import Bits
import gen

SYN = """snd = []
for j in range(read(5)):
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
""" + SYN.replace('LEN', 'read(2) * 3200')
D2 = """a = []
r = []
for k in range(6):
    a.append(read(5) << 11)
    r.append(65535 - read(8))
""" + SYN.replace('LEN', 'read(2) * 3200')
D3 = D2.replace("SYNLEN", "") 

def inst(B, ab, rb):
    for k, A in enumerate(gen.PLUCK_AMP):
        r = round(65536 * math.exp(-1 / (gen.RATE * gen.pluck_tau(k))))
        if ab == 6: B.w(A, 6); B.w(r, 16)
        else: B.w(round(A / 2), 5); B.w(65535 - r, 8)
def notes(B, db):
    B.w(len(gen.GUITAR), 5)
    for m, d in gen.GUITAR:
        B.w(0 if m is None else round(440 * 2 ** ((m - 69) / 12)), 10); B.w(d if db == 2 else d - 1, db)

def sols(L):
    B1 = Bits(); inst(B1, 6, 16); notes(B1, 2)
    B2 = Bits(); inst(B2, 5, 8); notes(B2, 2)
    B3 = Bits(); inst(B3, 5, 8); B3.w(len(gen.GUITAR), 5)
    for m, d in gen.GUITAR: B3.w(15 if m is None else m - 60, 4); B3.w(d - 1, 1)
    d3 = D2.replace('read(2) * 3200', '(read(1) + 1) * 3200').replace('''    f = read(10) * 4096 * 8192 // 8000''', '''    m = read(4)
    f = 1097352
    for i in range(m):
        f = f * 69433 >> 16
    if m == 15:
        f = 0''')
    return [(D1, [B1.b], 'instrument: each harmonic\'s strength and how fast it fades; then every note'),
            (D2, [B2.b], 'fewer bits for the instrument: the ear does not need them'),
            (d3, [B3.b], 'notes as semitones above C (each one 2^(1/12) higher), one or two beats long')]
