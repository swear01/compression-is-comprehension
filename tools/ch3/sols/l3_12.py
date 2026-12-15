# 3-12 沒訊號的電視：八條色條，上面疊三道斜的正弦干擾。存頻率、相位、振幅，decoder 用拋物線近似的正弦合成。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import Bits
from gen import TV_BARS, TV_WAVES
from sols.l3_11 import HAAR, haar_encode

D3 = """B = []
for i in range(8):
    B.append(read(8))
W = []
for k in range(read(2)):
    W.append([read(8), read(8), read(8), read(6)])
img = []
for y in range(128):
    for x in range(128):
        v = B[x >> 4] * 4096
        for w in W:
            t = w[0] * x + w[1] * y + w[2] & 255
            h = t & 127
            s = h * (128 - h) * w[3]
            v += -s if t & 128 else s
        img.append(min(255, max(0, v >> 12)))
"""

def sols(L):
    B = Bits()
    for v in TV_BARS: B.w(v, 8)
    B.w(len(TV_WAVES), 2)
    for fx, fy, ph, A in TV_WAVES: B.w(fx, 8); B.w(fy, 8); B.w(ph, 8); B.w(A, 6)
    bits, Q = haar_encode(L['data'], L['tol'])
    return [("img = pack\n", '=img', 'raw'), (HAAR.replace('QQ', repr(Q)), [bits], f'Haar (3-11), step per level {Q}'),
            (D3, [B.b], 'eight bar levels + three waves (fx, fy, phase, amplitude), sine from a parabola')]
