# 5-9 歌聲（挑戰）：人聲加撥弦低音（一星是轉換編碼，見 tc.py；下面的一星、三星是二星、三星）
# 一星（前面學過的）：每個音照存頻率、拍數，和每個泛音的大小（7 bits）；低音照 5-6 存樂器和每一下的頻率。
# 二星：泛音的大小不存，改存五個母音的三個共振峰，decoder 自己算每個泛音落在共振峰的哪裡（要開根號：自己寫牛頓法）；每個音只存頻率、拍數、母音。
# 三星：音高存成比 D3 高幾個半音，拍數只有 1、2、4 三種，低音也存半音；共振峰用 10 Hz 當單位。
import sys, os, math
sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import Bits
import gen

# 人聲：f 是每個取樣的相位增量（一圈 4096 << 13），抖音每秒 5.5 次（相位增量 23068672 * 5.5 / 8000 的整數），0.2 秒後花 0.2 秒加深到 ±1.2%
SING = """def sing(f, L, amp):
    ph = 0
    vp = 0
    for i in range(L):
        vp += 23069
        dq = min(1600, max(0, i - 1600))
        ph += f + f * dq * sin(vp >> 13) // 4369066667
        e = min(240, i, (L - i) * 3 // 4)
        v = 0
        q = ph >> 13
        for k in range(len(amp)):
            v += amp[k] * sin((k + 1) * q)
        snd[t[0]] = 128 + (v * e // 240 + 32768 >> 16)
        t[0] += 1
"""
# 低音：5-6 的撥弦，三個泛音，加到 snd 上
BASS = """def pluck(f, L):
    g = a + []
    ph = 0
    for i in range(L):
        ph += f
        v = 0
        for k in range(3):
            v += g[k] * sin((k + 1) * (ph >> 13))
            g[k] = g[k] * r[k] >> 16
        snd[t[0]] += v + (1 << 24) >> 25
        t[0] += 1
"""
INST = """a = []
r = []
for k in range(3):
    a.append(read(5) << 11)
    r.append(65535 - read(8))
"""
D1 = SING + BASS + INST + """snd = []
t = [0]
for j in range(read(5)):
    f = read(10) * 4096 * 8192 // 8000
    L = read(3) * 3200
    amp = []
    for k in range(read(5)):
        amp.append(read(7))
    snd += [0] * L
    sing(f, L, amp)
t[0] = 0
for j in range(read(5)):
    pluck(read(8) * 4096 * 8192 // 8000, 6400)
"""
ISQ = """def isq(x):
    if x < 2:
        return x
    r = x
    y = r + 1 >> 1
    while y < r:
        r = y
        y = r + x // r >> 1
    return r
"""
# 共振的增益（放大 2^12）：F² / √((F² − f²)² + (fB)²)；f、F、B 都是 Hz
GAIN = """def amps(hz, fm):
    out = []
    k = 1
    while k * hz <= 3900:
        f = k * hz
        g = AMP << 24
        for j in range(3):
            F = fm[j]
            g = g * F * F // isq((F * F - f * f) ** 2 + (f * BW[j]) ** 2)
        out.append(g // isq(k << 24) >> 17)
        k += 1
    return out
"""
FM2 = """fms = []
for v in range(5):
    fm = []
    for j in range(3):
        fm.append(read(12))
    fms.append(fm)
"""


def pack_bass_inst(B):
    for k, A in enumerate(gen.BASS_AMP):
        rr = round(65536 * math.exp(-1 / (gen.RATE * gen.bass_tau(k))))
        B.w(round(A / 2), 5); B.w(65535 - rr, 8)
VOW = 'aeiou'


def _sols(L):
    S = gen.S_AMP
    # 一星
    B1 = Bits(); pack_bass_inst(B1); B1.w(len(gen.LULLABY), 5)
    for m, d, v in gen.LULLABY:
        am = gen.sing_amps(m, v); B1.w(round(gen.hz(m)), 10); B1.w(d, 3); B1.w(len(am), 5)
        for x in am: B1.w(min(127, round(x * 2)), 7)
    B1.w(len(gen.LBASS), 5)
    for m in gen.LBASS: B1.w(round(gen.hz(m)), 8)
    d1 = D1.replace('amp.append(read(7) << 15)', 'amp.append(read(7) << 15)')
    # 二星
    head = f"AMP = {round(S * 64)}\nBW = [{', '.join(map(str, gen.VBW))}]\n"
    D2 = head + ISQ + GAIN + SING + BASS + INST + FM2 + """snd = []
t = [0]
for j in range(read(5)):
    hz = read(10)
    L = read(3) * 3200
    amp = amps(hz, fms[read(3)])
    snd += [0] * L
    sing(hz * 4096 * 8192 // 8000, L, amp)
t[0] = 0
for j in range(read(5)):
    pluck(read(8) * 4096 * 8192 // 8000, 6400)
"""
    B2 = Bits(); pack_bass_inst(B2)
    for v in VOW:
        for F in gen.VOWEL[v]: B2.w(F, 12)
    B2.w(len(gen.LULLABY), 5)
    for m, d, v in gen.LULLABY: B2.w(round(gen.hz(m)), 10); B2.w(d, 3); B2.w(VOW.index(v), 3)
    B2.w(len(gen.LBASS), 5)
    for m in gen.LBASS: B2.w(round(gen.hz(m)), 8)
    # 三星
    D3 = head + ISQ + GAIN + SING + BASS + INST + """def semi(h, n):
    for i in range(n):
        h = h * 69433 >> 16
    return h
fms = []
for v in range(5):
    fm = []
    for j in range(3):
        fm.append(read(9) * 10)
    fms.append(fm)
snd = []
t = [0]
for j in range(read(5)):
    f = semi(615860, read(4))
    L = (1 << read(2)) * 3200
    amp = amps(f * 8000 >> 25, fms[read(3)])
    snd += [0] * L
    sing(f, L, amp)
t[0] = 0
for j in range(read(5)):
    pluck(semi(307930, read(3)), 6400)
"""
    B3 = Bits(); pack_bass_inst(B3)
    for v in VOW:
        for F in gen.VOWEL[v]: B3.w(F // 10, 9)
    B3.w(len(gen.LULLABY), 5)
    for m, d, v in gen.LULLABY: B3.w(m - 50, 4); B3.w({1: 0, 2: 1, 4: 2}[d], 2); B3.w(VOW.index(v), 3)
    B3.w(len(gen.LBASS), 5)
    for m in gen.LBASS: B3.w(m - 38, 3)
    return [(d1, [B1.b], 'every harmonic of every note stored, like the earlier levels'),
            (D2, [B2.b], 'five vowels as three formants each; the decoder works out every harmonic'),
            (D3, [B3.b], 'notes as semitones above D3 (bass above D2), three lengths, formants in 10 Hz steps')]


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import tc
sols = tc.with_tc(_sols, 24,6,.03)   # 一星：一般的轉換編碼（fft），原本的一星變二星
