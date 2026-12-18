# 5-4 追蹤音（一星是轉換編碼，見 tc.py；下面的一星、三星是二星、三星）：一個正弦波，只存頻率曲線，相位一直往前加（接得上，不會喀一聲）。
# 一星每 256 個取樣存一次頻率（Hz，11 bits）；二星每 512 個取樣存一次，存和前一個的差（Rice）；
# 三星每 1024 個取樣存一次就夠（頻率判定的解析度），存差（Rice）。滑的那一下就在曲線上。
import sys, os, math; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import Bits, zz, best_k
import gen

N = 32000
D1 = """f = []
for j in range(125):
    f.append(read(11))
snd = []
ph = 0
for i in range(32000):
    ph += f[i >> 8] * 4096 * 8192 // 8000
    snd.append(128 + (64 * sin(ph >> 13) + 16384 >> 15))
"""
D2 = """k = read(3)
f = [read(11)]
for j in range(62):
    z = rice(k)
    f.append(f[-1] + (z >> 1 if z % 2 == 0 else -(z + 1 >> 1)))
snd = []
ph = 0
for i in range(32000):
    ph += f[i >> 9] * 4096 * 8192 // 8000
    snd.append(128 + (64 * sin(ph >> 13) + 16384 >> 15))
"""
D3 = D2.replace("range(62)", "range(31)").replace("f[i >> 9]", "f[i >> 10]")

def pts(step, n, mid):   # 每 step 個取樣一個頻率（取那一段中間的值）
    return [round(gen.track_freq(((j * step + step // 2) if mid else j * step) / gen.RATE)) for j in range(n)]

def deltas(B, f):
    z = [zz(f[j] - f[j - 1]) for j in range(1, len(f))]; k = best_k(z, range(8)); B.w(k, 3); B.w(f[0], 11)
    for v in z: B.rice(v, k)

def _sols(L):
    B1 = Bits()
    for v in pts(256, 125, True): B1.w(v, 11)
    B2 = Bits(); deltas(B2, pts(512, 63, True))
    B3 = Bits(); deltas(B3, pts(1024, 32, True))
    return [(D1, [B1.b], 'frequency every 256 samples, 11 bits each; phase keeps running'),
            (D2, [B2.b], 'frequency every 512 samples as differences (Rice)'),
            (D3, [B3.b], 'frequency every 1024 samples as differences (Rice): the ear does not need more')]


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import tc
sols = tc.with_tc(_sols, 8,8,.01)   # 一星：一般的轉換編碼（fft），原本的一星變二星
