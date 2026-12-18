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


# ---------------- 5-2 風扇（頻譜上三組亮線） ----------------
# 維生系統的三台風扇，轉速不同（約 114、257、418 Hz）。每台是基頻加幾個泛音，各有自己的相位；
# 很小的氣流聲在判定的底線（比最大聲小 40 dB）以下。三秒。週期不是整數個取樣，存一個週期行不通。
FANS = [(114.1, (36, 20, 13, 9, 6, 4, 3, 2)), (256.9, (22, 12, 7, 4, 2)), (418.0, (14, 7, 4, 2))]
def lv_5_2():
    r = random.Random(52); n = 3 * RATE
    parts = [(f * (k + 1), a, r.uniform(0, 2 * math.pi)) for f, amps in FANS for k, a in enumerate(amps)]
    data = [clip(128 + sum(a * math.sin(2 * math.pi * f * i / RATE + ph) for f, a, ph in parts) + r.uniform(-.8, .8)) for i in range(n)]
    return dict(id='5-2', name='風扇', en='The Fans', image=snd(n), tol='lsd:2.5', data=data, limit=12_000_000)


# ---------------- 5-3 追蹤音（頻率曲線） ----------------
# 鴻雁號的追蹤載波，降到聽得見的音高。船慢慢加速，音高一直往下飄；擦過第九行星的那幾百毫秒，重力把船往它拉了一下，
# 音高多滑了一小段再停住（都卜勒）。四秒，一個正弦波，音量不變。
def track_freq(t): return 1500 - 6 * t + 28 * math.atan((t - 2.35) / .12) / math.pi
def lv_5_3():
    r = random.Random(53); n = 4 * RATE; ph = r.uniform(0, 2 * math.pi); data = []
    for i in range(n):
        data.append(clip(128 + 64 * math.sin(ph) + r.uniform(-.8, .8))); ph += 2 * math.pi * track_freq(i / RATE) / RATE
    return dict(id='5-3', name='追蹤音', en='The Tracking Tone', image=snd(n), tol='lsd:1', data=data, limit=12_000_000)


# ---------------- 5-4 新歌（合成器當 decoder） ----------------
# 地球上行的最新流行歌（原創，不是真的歌）：主旋律加低音，段落是 A B B C B B（B 是副歌）。一個八分音符 2,000 個取樣（每分鐘 120 拍），十二秒。
# 主旋律：基頻加兩個泛音（1、1/2、1/4），每個音從 40 線性小到 16；低音：一個正弦波，30，不變小，每個音一拍。每個音開頭相位歸零。
MEL_A = [(64, 1), (67, 1), (69, 2), (67, 1), (64, 1), (62, 2)]   # (MIDI 音高, 幾個八分音符)
MEL_B = [(72, 2), (71, 1), (69, 1), (67, 2), (64, 1), (67, 1)]
BASS_A = [(45, 2), (52, 2), (43, 2), (50, 2)]
BASS_B = [(41, 2), (48, 2), (36, 2), (43, 2)]
MEL_C = [(65, 1), (69, 1), (72, 2), (71, 1), (67, 1), (74, 2)]
BASS_C = [(38, 2), (45, 2), (43, 2), (47, 2)]
FORM = 'ABBCBB'
SECT = {'A': (MEL_A, BASS_A), 'B': (MEL_B, BASS_B), 'C': (MEL_C, BASS_C)}
SONG = tuple([x for c in FORM for x in SECT[c][v]] for v in (0, 1))
EIGHTH = 2000
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def voice(notes, harm, a0, a1, n):
    out = [0.0] * n; t0 = 0
    for m, d in notes:
        L = d * EIGHTH; f = hz(m)
        for i in range(L):
            a = a0 + (a1 - a0) * i / L
            out[t0 + i] = a * sum(h * math.sin(2 * math.pi * f * (k + 1) * i / RATE) for k, h in enumerate(harm))
        t0 += L
    return out
def lv_5_4():
    n = 8 * len(FORM) * EIGHTH; mel = voice(SONG[0], (1, .5, .25), 40, 16, n); bass = voice(SONG[1], (1,), 30, 30, n)
    return dict(id='5-4', name='新歌', en='The New Song', image=snd(n), tol='lsd:3', data=[clip(128 + a + b) for a, b in zip(mel, bass)], limit=20_000_000)


LEVELS = [lv_5_1, lv_5_2, lv_5_3, lv_5_4]
def build(ids=None):
    return [f() for f in LEVELS if ids is None or f.__name__[3:].replace('_', '-') in ids]
