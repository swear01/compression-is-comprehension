# 5-3 風扇（一星是轉換編碼，見 tc.py；下面的一星、三星是二星、三星）：一星把頻譜上的 17 條線各存頻率（Hz）和強度；二星發現每台是基頻的整數倍，只存兩個基頻和每個泛音的強度；
# 三星強度只存最接近的 2 的次方（耳朵聽大小是看倍數）。decoder 都是一條線一個正弦波，相位一直往前加。
import sys, os; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import Bits
import gen, math

SYN = """snd = []
for i in range(24000):
    v = 128
    for j in range(len(f)):
        ph[j] += f[j]
        v += a[j] * sin(ph[j] >> 13) + 16384 >> 15
    snd.append(v)
"""
D1 = """f = []
a = []
ph = []
for j in range(read(5)):
    f.append(read(11) * 4096 * 8192 // 8000)
    a.append(read(6))
    ph.append(0)
""" + SYN
D2 = """f = []
a = []
ph = []
for m in range(3):
    b = read(9)
    for k in range(read(4)):
        f.append(b * (k + 1) * 4096 * 8192 // 8000)
        a.append(read(6))
        ph.append(0)
""" + SYN
D3 = """f = []
a = []
ph = []
for m in range(3):
    b = read(9)
    for k in range(read(4)):
        f.append(b * (k + 1) * 4096 * 8192 // 8000)
        a.append(1 << read(3))
        ph.append(0)
""" + SYN

def _sols(L):
    lines = [(round(f0 * (k + 1)), a) for f0, amps in gen.FANS for k, a in enumerate(amps)]
    B1 = Bits(); B1.w(len(lines), 5)
    for f, a in lines: B1.w(f, 11); B1.w(a, 6)
    B2 = Bits(); B3 = Bits()
    for f0, amps in gen.FANS:
        for B in (B2, B3): B.w(round(f0), 9); B.w(len(amps), 4)
        for a in amps: B2.w(a, 6); B3.w(round(math.log2(a)), 3)
    return [(D1, [B1.b], 'every line: frequency and strength each, a sine per line'),
            (D2, [B2.b], 'three fundamentals; every line is a multiple of one'),
            (D3, [B3.b], 'three fundamentals; strengths as powers of two')]


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import tc
sols = tc.with_tc(_sols, 48,6,.03)   # 一星：一般的轉換編碼（fft），原本的一星變二星
