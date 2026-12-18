# 轉換編碼（一般的做法，像 MP3 的骨架）：每 256 個取樣切一段，一段 512 個取樣（前後各重疊一半），乘上正弦窗做 fft，
# 每段只留最大聲的幾個頻率（位置 8 bits、實部虛部各 qb bits，同一段共用一個左移量 e），decoder 用 ifft 還原、再乘一次窗、疊起來。
# 窗是 sin(π(i+½)/512)：乘兩次、隔半段疊起來剛好是 1，所以不改的話原音會完整回來。
import sys, os, math
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
import numpy as np
from common import Bits

N, H = 512, 256
DEC = """w = []
for i in range(512):
    w.append(sin(4 * i + 2))
nf = read(9)
qb = read(4)
out = [0] * (nf * 256 + 256)
for f in range(nf):
    re = [0] * 512
    im = [0] * 512
    e = read(4)
    for j in range(read(6)):
        k = read(8)
        a = read(qb) - (1 << qb - 1) << e
        b = read(qb) - (1 << qb - 1) << e
        re[k] = a
        im[k] = b
        re[512 - k] = a
        im[512 - k] = -b
    y = ifft(re, im)
    for i in range(512):
        out[f * 256 + i] += y[i] * w[i] + 16384 >> 15
snd = []
for i in range(LEN):
    snd.append(max(0, min(255, 128 + out[256 + i])))
"""
WIN = np.array([round(math.sin(math.pi * (i + .5) / N) * 32768) for i in range(N)]) / 32768   # 和遊戲的 sin 表差不多


def encode(x, K, qb, thr):
    """回傳 (bits, 用浮點數估的輸出)"""
    x = np.array(x, float) - 128; n = len(x); nf = (n + H - 1) // H + 1
    pad = np.concatenate([np.zeros(H), x, np.zeros(N + H)]); out = np.zeros(nf * H + N)
    B = Bits(); B.w(nf, 9); B.w(qb, 4); half = 1 << (qb - 1)
    for f in range(nf):
        X = np.fft.rfft(pad[f * H:f * H + N] * WIN)
        mag = np.abs(X); mag[0] = 0; mag[256] = 0
        idx = [int(k) for k in np.argsort(-mag)[:K] if mag[k] > 0 and mag[k] >= mag.max() * thr]
        m = max([max(abs(X[k].real), abs(X[k].imag)) for k in idx], default=0)
        e = 0
        while m / (1 << e) > half - 1: e += 1
        B.w(e, 4); B.w(len(idx), 6); G = np.zeros(N // 2 + 1, complex)
        for k in idx:
            a = int(round(X[k].real / (1 << e))); b = int(round(X[k].imag / (1 << e)))
            a = max(-half, min(half - 1, a)); b = max(-half, min(half - 1, b))
            B.w(k, 8); B.w(a + half, qb); B.w(b + half, qb); G[k] = complex(a << e, b << e)
        out[f * H:f * H + N] += np.fft.irfft(G, N) * WIN
    y = [max(0, min(255, int(round(128 + v)))) for v in out[H:H + n]]
    return B.b, y


def dec(n): return DEC.replace('LEN', str(n))


def sol(L, K, qb, thr):
    b, _ = encode(L['data'], K, qb, thr)
    return (dec(len(L['data'])), [b], f'transform coding: 512-sample windows, keep the {K} loudest frequencies of each ({qb}-bit parts)')


def with_tc(old, K, qb, thr):   # 一星改成轉換編碼，原本的一星變二星，三星不變
    def sols(L):
        s = old(L); return [sol(L, K, qb, thr), s[0], s[2]]
    return sols
