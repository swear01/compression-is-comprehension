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


# ---------------- 5-2 隆隆聲（第一題有損：聲音都在低頻） ----------------
# 船尾艙壁上的麥克風錄到的隆隆聲：雜訊經過兩個共振（約 70 Hz、190 Hz），音量每 1.4 秒起伏一次，三秒。
# 每個取樣都不一樣、也沒有週期，但幾乎都在 500 Hz 以下：判定看頻率，差一點點、或是高頻多一點雜訊都還算一樣。
def lv_5_2():
    r = random.Random(52); n = 3 * RATE; out = []; y = [0.0] * 4
    def pole(f, q):
        w = 2 * math.pi * f / RATE; rr = math.exp(-w / (2 * q)); return 2 * rr * math.cos(w), -rr * rr
    a1, b1 = pole(70, 6); a2, b2 = pole(190, 4)
    for i in range(n):
        x = r.gauss(0, 1)
        y0 = a1 * y[0] + b1 * y[1] + x; y[1] = y[0]; y[0] = y0
        z0 = a2 * y[2] + b2 * y[3] + x; y[3] = y[2]; y[2] = z0
        out.append(1.6 * y0 + z0)
    m = max(abs(v) for v in out)
    data = [clip(128 + v * 90 / m * (1 + .3 * math.sin(2 * math.pi * .7 * i / RATE))) for i, v in enumerate(out)]
    return dict(id='5-2', name='隆隆聲', en='The Rumble', image=snd(n), tol='lsd:3.5', data=data, limit=12_000_000)


# ---------------- 5-3 風扇（頻譜上三組亮線） ----------------
# 維生系統的三台風扇，轉速不同（約 114、257、418 Hz）。每台是基頻加幾個泛音，各有自己的相位；
# 很小的氣流聲在判定的底線（比最大聲小 40 dB）以下。三秒。週期不是整數個取樣，存一個週期行不通。
FANS = [(114.1, (36, 20, 13, 9, 6, 4, 3, 2)), (256.9, (22, 12, 7, 4, 2)), (418.0, (14, 7, 4, 2))]
def lv_5_3():
    r = random.Random(52); n = 3 * RATE
    parts = [(f * (k + 1), a, r.uniform(0, 2 * math.pi)) for f, amps in FANS for k, a in enumerate(amps)]
    data = [clip(128 + sum(a * math.sin(2 * math.pi * f * i / RATE + ph) for f, a, ph in parts) + r.uniform(-.8, .8)) for i in range(n)]
    return dict(id='5-3', name='風扇', en='The Fans', image=snd(n), tol='lsd:2.5', data=data, limit=12_000_000)


# ---------------- 5-4 追蹤音（頻率曲線） ----------------
# 鴻雁號的追蹤載波，降到聽得見的音高。船慢慢加速，音高一直往下飄；擦過第九行星的那幾百毫秒，重力把船往它拉了一下，
# 音高往上跳了約 28 Hz 再停住（都卜勒），之後照樣往下飄。四秒，一個正弦波，音量不變。
def track_freq(t): return 1500 - 6 * t + 28 * math.atan((t - 2.35) / .12) / math.pi
def lv_5_4():
    r = random.Random(53); n = 4 * RATE; ph = r.uniform(0, 2 * math.pi); data = []
    for i in range(n):
        data.append(clip(128 + 64 * math.sin(ph) + r.uniform(-.8, .8))); ph += 2 * math.pi * track_freq(i / RATE) / RATE
    return dict(id='5-4', name='追蹤音', en='The Tracking Tone', image=snd(n), tol='lsd:1', data=data, limit=12_000_000)


# ---------------- 5-5 新歌（合成器當 decoder） ----------------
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
def lv_5_5():
    n = 8 * len(FORM) * EIGHTH; mel = voice(SONG[0], (1, .5, .25), 40, 16, n); bass = voice(SONG[1], (1,), 30, 30, n)
    return dict(id='5-5', name='新歌', en='The New Song', image=snd(n), tol='lsd:3', data=[clip(128 + a + b) for a, b in zip(mel, bass)], limit=40_000_000)


# ---------------- 5-6 琵琶（撥弦：泛音一起變小；長音用輪指一直重撥） ----------------
# 子睿學琵琶，彈〈彩雲追月〉（任光 1935，1941 年過世，曲子已是公共領域；只用旋律，不用後來的改編）。
# 第一句彈到第六個音按錯（該是 5 按成 4），停一下，從頭再彈，這次彈完前六小節。
# 1 = C，八分音符 1,600 個取樣（0.2 秒）；每個音是基頻加五個泛音，越高的泛音越小、也消失得越快（撥弦），下一個音一撥就停掉上一個。
# 全音符用輪指：每 800 個取樣（半個八分音符）重撥一次。
PLUCK_AMP = (36, 28, 20, 14, 9, 6)
def pluck_tau(k): return .32 / (k + 1) ** .6   # 第 k 個泛音（0 是基頻）幾秒小到 1/e
P_EIGHTH = 1600; TREM = 800
_DEG = {'5,': 55, '6,': 57, '7,': 59, '1': 60, '2': 62, '3': 64, '4': 65, '5': 67, '6': 69, "1'": 72}
def _ph(s): return [(_DEG[n], int(d)) for n, d in (x.split('/') for x in s.split())]   # 音/幾個八分音符；8 = 全音符（輪指）
CAIYUN = _ph("5,/3 6,/1 1/1 2/1 3/1 5/1  6/8  6/1 1'/2 6/1 5/1 3/1 5/2  6/1 1'/2 6/1 5/1 3/1 5/2  6/1 1'/2 6/1 5/1 3/1 5/1 6/1  3/8")
PIPA = CAIYUN[:5] + [(65, 1), (None, 2)] + CAIYUN   # 按錯（4），停一個四分音符，從頭
def pipa_plucks():   # 每一下撥弦：(MIDI 音高或 None, 取樣數)
    out = []
    for m, d in PIPA:
        if d == 8: out += [(m, TREM)] * (8 * P_EIGHTH // TREM)
        else: out.append((m, d * P_EIGHTH))
    return out
def lv_5_6():
    P = pipa_plucks(); n = sum(L for _, L in P); out = [128] * n; t0 = 0
    for m, L in P:
        if m is not None:
            f = 440 * 2 ** ((m - 69) / 12)
            env = [(a, math.exp(-1 / (RATE * pluck_tau(k))), 2 * math.pi * f * (k + 1) / RATE) for k, a in enumerate(PLUCK_AMP)]
            for i in range(L):
                out[t0 + i] = clip(128 + sum(a * e ** i * math.sin(w * i) for a, e, w in env))
        t0 += L
    return dict(id='5-6', name='琵琶', en='The Pipa', image=snd(n), tol='lsd:2', data=out, limit=40_000_000)


# 雜訊：每個取樣是兩個 0–31 的亂數加起來（97–159，中間多、兩邊少），頻譜一片平。
def hiss(r, n): return [97 + r.randrange(32) + r.randrange(32) for _ in range(n)]


# ---------------- 5-7 好幾座站（封包轉送） ----------------
# 四個頻道，每個頻道一個接一個的封包，一個封包 500 個取樣：8 個取樣的檔頭（站號、序號、兩個不知道是什麼的值）加 492 個取樣的資料塊。
# 資料塊是同一批，被不同的站在不同的時間轉送：同一塊會在好幾個頻道、好幾個時間出現，每次檔頭不一樣。每個頻道 12 個封包。
PKT, HDR, NPK = 500, 8, 12
def lv_5_7():
    r = random.Random(57); blocks = [hiss(r, PKT - HDR) for _ in range(15)]; out = []
    for c in range(4):
        st = 140 + 3 * c   # 站號
        for k in range(NPK):
            b = r.randrange(len(blocks)) if r.random() < .5 or c == 0 else (c * 5 + k * 2) % len(blocks)
            hdr = [97, st, 100 + k + 4 * c, 97 + r.randrange(63), 97 + r.randrange(63), 159, 128, 128]
            out += hdr + blocks[b]
    return dict(id='5-7', name='好幾座站', en='Many Stations', image=snd(PKT * NPK, 4), tol=0, data=out, limit=20_000_000)


# ---------------- 5-9 歌聲（挑戰：有人聲的歌） ----------------
# 恆宇在船上自己寫的一首歌（原創旋律），自己唱，要傳回地球。伴奏是一把撥弦低音。人聲用合成的：聲帶是一串泛音，
# 嘴巴是三個共振峰（母音不同，共振峰的頻率不同），第 k 個泛音的大小 = S_AMP / √k × 三個共振的增益。每個音開頭 30 毫秒慢慢變大、最後 40 毫秒變小，
# 0.2 秒後加上抖音（每秒 5.5 次、±1.2%）。一拍 3,200 個取樣（每分鐘 150 拍），八小節。男聲的共振峰。
VOWEL = {'a': (730, 1090, 2440), 'e': (530, 1840, 2480), 'i': (270, 2290, 3010), 'o': (570, 840, 2410), 'u': (300, 870, 2240)}
VBW = (90, 110, 160)   # 共振峰的頻寬（Hz）
BEAT = 3200; S_AMP = 3
LULLABY = [(57, 2, 'a'), (55, 1, 'o'), (52, 1, 'u'), (50, 4, 'a'),
           (52, 1, 'i'), (55, 1, 'e'), (57, 2, 'a'), (59, 2, 'o'), (55, 2, 'u'),
           (60, 2, 'a'), (59, 1, 'i'), (57, 1, 'e'), (55, 2, 'o'), (52, 2, 'a'),
           (50, 1, 'u'), (52, 1, 'e'), (55, 2, 'i'), (57, 4, 'a')]   # (MIDI 音高, 幾拍, 母音)
LBASS = [45, 40, 38, 41, 40, 43, 43, 40, 41, 45, 40, 45, 38, 43, 45, 45]   # 每兩拍撥一下
BASS_AMP = (26, 10, 4)
def bass_tau(k): return .5 / (k + 1) ** .6
def formant_gain(f, v):
    g = 1.0
    for F, B in zip(VOWEL[v], VBW):
        g *= F * F / math.sqrt((F * F - f * f) ** 2 + (f * B) ** 2)
    return g
def sing_amps(m, v):   # 每個泛音的大小（到 3,900 Hz 為止）
    f0 = hz(m); return [S_AMP * formant_gain(f0 * k, v) / math.sqrt(k) for k in range(1, int(3900 // f0) + 1)]
def lv_5_9():
    n = sum(d for _, d, _ in LULLABY) * BEAT; out = [0.0] * n; t0 = 0
    for m, d, v in LULLABY:
        L = d * BEAT; f0 = hz(m); amps = sing_amps(m, v); ph = 0.0
        for i in range(L):
            t = i / RATE; dep = .012 * min(1, max(0, (t - .2) / .2))
            ph += 2 * math.pi * f0 * (1 + dep * math.sin(2 * math.pi * 5.5 * t)) / RATE
            env = min(1, i / 240, (L - i) / 320)
            out[t0 + i] = env * sum(a * math.sin(k * ph) for k, a in enumerate(amps, 1))
        t0 += L
    t0 = 0
    for m in LBASS:
        f = hz(m)
        env = [(a, math.exp(-1 / (RATE * bass_tau(k))), 2 * math.pi * f * (k + 1) / RATE) for k, a in enumerate(BASS_AMP)]
        for i in range(2 * BEAT): out[t0 + i] += sum(a * e ** i * math.sin(w * i) for a, e, w in env)
        t0 += 2 * BEAT
    return dict(id='5-9', name='歌聲', en='The Singing Voice', image=snd(n), tol='lsd:3', data=[clip(128 + x) for x in out], limit=40_000_000, challenge=True)


# ---------------- 錄音標籤（format 分頁顯示，像錄音檔附帶的資訊）：只放碎片，不解釋 ----------------
INFO = {
    '5-1': [('SRC', 'REACTOR COOLANT PUMP B'), ('NOTE', 'ROUTINE. SAME AS LAST WEEK.')],
    '5-2': [('SRC', 'HULL MIC, AFT RING'), ('NOTE', 'HENRY SAYS IT CHANGED.'), ('', 'IT HAS NOT.')],
    '5-3': [('SRC', 'LIFE SUPPORT FANS 1-3'), ('NOTE', 'FAN 2 BEARING. LISTEN TO IT.')],
    '5-4': [('SRC', 'TRACKING CARRIER, EARTH LINK'), ('NOTE', 'RESIDUAL AT 2.35 S. CAUSE UNKNOWN.')],
    '5-5': [('SRC', 'UPLINK, EARTH. NO. 1 THIS WEEK'), ('NOTE', 'REQUESTED BY ENGINEERING.')],
    '5-6': [('SRC', 'UPLINK, EARTH. HOME RECORDING'), ('BY', 'JERRY'), ('NOTE', 'FOR DAD. TAKE 2.')],
    '5-7': [('SRC', 'CH 3, 7, 9, 12. UNIDENTIFIED'), ('NOTE', 'NOT AN ECHO.'), ('', 'NONE POINTED AT EARTH.')],
    '5-9': [('SRC', "CAPTAIN'S CABIN"), ('BY', 'HENRY'), ('NOTE', "FOR EARTH. WHEN THERE'S ROOM.")],
}
def info(id): return '\n'.join(f'{k:<5}{v}' for k, v in INFO.get(id, []))


LEVELS = [lv_5_1, lv_5_2, lv_5_3, lv_5_4, lv_5_5, lv_5_6, lv_5_7, lv_5_9]
def build(ids=None):
    return [f() for f in LEVELS if ids is None or f.__name__[3:].replace('_', '-') in ids]
