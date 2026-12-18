# 5-2 隆隆聲：第一題有損，照聲音壓縮的歷史走。
# 一星少存幾個 bit：每個取樣只存高 4 bits（PCM 量化）；二星 ADPCM：存和上一個的差，差用 3 bits，
# 單位跟著聲音大小自己變大變小（每次都頂到就放大、很小就縮小）；三星發現聲音都在 500 Hz 以下：
# 每 16 個取樣只存一個（差值 Rice），中間用直線連起來（取樣率：每秒 500 個就夠描述 250 Hz 以下的東西，這裡再多一點也還聽不出來）。
import sys, os; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
from common import Bits, zz, best_k

D1 = """snd = []
for i in range(24000):
    snd.append(read(4) * 16 + 8)
"""
D2 = """p = read(8)
s = 4
snd = []
for i in range(24000):
    q = read(3) - 4
    p = max(0, min(255, p + q * s))
    snd.append(p)
    if q > 2 or q < -3:
        s = s * 3 // 2
    elif q < 2 and q > -2:
        s = max(1, s * 3 // 4)
"""
D3 = """k = read(3)
v = [read(8)]
for j in range(1500):
    z = rice(k)
    v.append(v[-1] + (z >> 1 if z % 2 == 0 else -(z + 1 >> 1)))
snd = []
for i in range(24000):
    j = i >> 4
    snd.append(v[j] + ((v[j + 1] - v[j]) * (i & 15) >> 4))
"""

def adpcm(x):
    B = Bits(); p = x[0]; s = 4; B.w(p, 8)
    for v in x:
        q = max(-4, min(3, (2 * (v - p) + s) // (2 * s)))   # 最接近的
        B.w(q + 4, 3); p = max(0, min(255, p + q * s))
        if q > 2 or q < -3: s = s * 3 // 2
        elif -2 < q < 2: s = max(1, s * 3 // 4)
    return B

def sols(L):
    x = L['data']; n = len(x)
    B1 = Bits()
    for v in x: B1.w(v >> 4, 4)
    key = [x[min(16 * j, n - 1)] for j in range(n // 16 + 1)]
    z = [zz(key[j] - key[j - 1]) for j in range(1, len(key))]; k = best_k(z, range(8))
    B3 = Bits(); B3.w(k, 3); B3.w(key[0], 8)
    for v in z: B3.rice(v, k)
    return [(D1, [B1.b], 'keep only the top 4 bits of every sample'),
            (D2, [adpcm(x).b], 'ADPCM: 3-bit differences, the step grows when it hits the edge and shrinks when small'),
            (D3, [B3.b], 'everything is below 500 Hz: keep one sample in 16, connect them with straight lines')]
