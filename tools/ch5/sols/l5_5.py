# 5-5 新歌（一星是轉換編碼，見 tc.py；下面的一星、三星是二星、三星）：合成器就是 decoder。主旋律是基頻加兩個泛音，低音是一個正弦波，每個音開頭相位歸零。
# 一星每個音存頻率（Hz）和長度；二星每段只存一次（A B B C B B）；三星發現每個音不是一個就是兩個八分音符長：長度 1 bit。
import sys, os; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import Bits
import gen

PLAY = """snd = [128] * 96000
t = [0]
def play(s, h):
    for f, d in s:
        ph = 0
        for i in range(d):
            ph += f
            q = ph >> 13
            if h:
                snd[t[0]] += 28 * sin(q) + 14 * sin(2 * q) + 7 * sin(3 * q) + 16384 >> 15
            else:
                snd[t[0]] += 30 * sin(q) + 16384 >> 15
            t[0] += 1
"""
D1 = PLAY + """def sect():
    s = []
    for j in range(read(6)):
        s.append([read(10) * 4096 * 8192 // 8000, read(3) * 2000])
    return s
for h in range(2):
    t[0] = 0
    play(sect(), 1 - h)
"""
D2 = PLAY + """def sect():
    s = []
    for j in range(read(3)):
        s.append([read(10) * 4096 * 8192 // 8000, read(3) * 2000])
    return s
for h in range(2):
    t[0] = 0
    a = sect()
    b = sect()
    c = sect()
    play(a + b + b + c + b + b, 1 - h)
"""
D3 = D2.replace("read(3) * 2000", "(read(1) + 1) * 2000")

def hz(m): return round(gen.hz(m))
def _sols(L):
    secs = [[gen.SECT[c][v] for c in 'ABC'] for v in (0, 1)]
    B1 = Bits()
    for v in (0, 1):
        notes = gen.SONG[v]; B1.w(len(notes), 6)
        for m, d in notes: B1.w(hz(m), 10); B1.w(d, 3)
    B2 = Bits(); B3 = Bits()
    for sec in secs:
        for s in sec:
            B2.w(len(s), 3); B3.w(len(s), 3)
            for m, d in s:
                B2.w(hz(m), 10); B2.w(d, 3); B3.w(hz(m), 10)
                B3.w(d - 1, 1)
    return [(D1, [B1.b], 'every note: frequency (Hz) and length; a tiny synth plays them'),
            (D2, [B2.b], 'each section stored once, played A B B C B B'),
            (D3, [B3.b], 'sections once; every note is one or two eighths long (1 bit)')]


sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import tc
sols = tc.with_tc(_sols, 16,6,.03)   # 一星：一般的轉換編碼（fft），原本的一星變二星
