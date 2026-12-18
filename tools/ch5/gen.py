# 第五章（聲音）的資料產生器。每一題一個函式，回傳 dict：id、name、en、image（多了 sound：w = 取樣數、h = 聲道數、gray）、tol、data。
# 8 kHz、8-bit，值 0–255，128 是靜音。只用 random.Random(固定種子) 和 math，產生的資料每次都一樣（瀏覽器的 Pyodide 也一樣）。
import math, random

RATE = 8000
def clip(v): return max(0, min(255, int(round(v))))
def snd(n, ch=1): return dict(w=n, h=ch, fmt='gray', sound=True)


# ---------------- 5-1 泵浦（一個週期一直重複） ----------------
# 反應爐冷卻泵浦的嗡嗡聲：一個週期 157 個取樣（約 51 Hz），鋸齒波加一點泛音和閥門的一下，兩秒，每個週期一模一樣。
P51 = 157
def pump_period():
    r = random.Random(51); out = []
    for i in range(P51):
        t = i / P51
        v = 128 + 70 * (2 * t - 1) + 14 * math.sin(2 * math.pi * 3 * t + .7) + 6 * math.sin(2 * math.pi * 7 * t)
        if 100 <= i < 108: v -= (8, 20, 30, 34, 28, 18, 9, 3)[i - 100]   # 閥門
        out.append(clip(v + r.uniform(-.6, .6)))
    return out
def lv_5_1():
    p = pump_period(); n = 2 * RATE
    return dict(id='5-1', name='泵浦', en='The Pump', image=snd(n), tol=0, data=[p[i % P51] for i in range(n)])


LEVELS = [lv_5_1]
def build(ids=None):
    return [f() for f in LEVELS if ids is None or f.__name__[3:].replace('_', '-') in ids]
