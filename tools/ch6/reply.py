# 6-6「回信」：地球也只回 48 bits（節點位置＋新時間），鴻雁號拿它去問節點，接出十七歲星璃的一筆畫。和 1-12 同一種傅立葉圓圈，圓更多、線更細（從 tools/earth.py 抄來改的）。
# 這裡算係數、寫出地球的 decoder 和 blob；make_levels.py 呼叫 build() 併進 levels.js。
# 用法：python3 -I tools/ch6/reply.py 用目前的 engine 跑一遍，確認解得出來並印出大小。
import os, sys, json, math, cmath

N = 1024          # 輸出幾個點
K = 160           # 正反各 K 個頻率，共 2K 個圓：一個剪影 200 個就清楚
P = 8 * N        # cos 表的大小：起始角度用 0..P-1 表示（比 N 細，圓多了角度誤差才不會疊起來）；N 是 2 的次方
R = 16           # 半徑以 1/R 像素為單位：四捨五入到整數像素的話，兩百個圓各差半格，加起來線會抖好幾格
S = 1 << 30      # 定點數的 1
LIMIT = 20_000_000
SYM = [chr(0x4E00 + i) for i in range(1024)]   # 座標 0..1023，一個座標一個符號


# ---- 畫：十七歲的星璃畫的。同一座發射場、同一個位置，她站在媽媽旁邊揮手；發射塔空著，一筆回到天上那個點 ----
# 外框由 reply_shape.py 用幾何圖形拼出來（要 shapely），存成 reply_path.json；這裡只讀。
def drawing():
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'reply_path.json'), encoding='utf-8') as f:
        return [tuple(p) for p in json.load(f)]


def _resample(p, n):
    d = [0]
    for a, b in zip(p, p[1:]): d.append(d[-1] + math.dist(a, b))
    out, j = [], 0
    for i in range(n):
        s = d[-1] * i / n
        while j < len(d) - 2 and (d[j + 1] < s or d[j + 1] == d[j]): j += 1
        f = (s - d[j]) / (d[j + 1] - d[j]); a, b = p[j], p[j + 1]
        out.append(complex(a[0] + f * (b[0] - a[0]), a[1] + f * (b[1] - a[1])))
    return out

def coefficients():
    """回傳 (圓心, [(頻率, 半徑, 起始角度)])，全部是整數；順序 1, -1, 2, -2, ..."""
    z = _resample(drawing(), N)
    c = lambda k: sum(v * cmath.exp(-2j * math.pi * k * t / N) for t, v in enumerate(z)) / N
    o = c(0)
    circles = []
    for k in (s * f for f in range(1, K + 1) for s in (1, -1)):
        v = c(k)
        circles.append((k, round(abs(v) * R), round(cmath.phase(v) / (2 * math.pi) * P) % P))
    return (round(o.real), round(o.imag)), circles


# ---- 地球的回信：48 bits，和 6-4 同一個格式（節點的位置和一個新的時間） ----
# 地球拿到 6-4 的鑰匙後，把十七歲星璃的畫送給那個節點（TAUGHT：檔頭就是那把鑰匙，後面是圓圈的係數）；
# 節點收下了。地球只回鴻雁號一把新鑰匙：同一個位置、新的時間。鴻雁號把鑰匙當前文去問節點，每次拿它最有把握的下一個字，
# 不花任何 bit 就接出整段係數，再像 1-12 一樣用圓圈畫出來。係數寫成 90 進位、四個字一個圓（半徑 × P + 角度），
# 字夠亂，節點的前文（最多 6 個字）才不會在兩個地方一樣、接錯。
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from story import FIELDS, SYM as ASCII   # 6-4 的欄位寬度和節點的字
MET = (11, 213)   # 6-4 送出鑰匙是第 11 年第 204 天；地球的畫送到節點、新鑰匙回到船上是第 213 天
KEYF = FIELDS[:4] + [(MET[0], FIELDS[4][1]), (MET[1], FIELDS[5][1])]
SYM6 = SYM + ASCII   # 前 1024 個是座標（畫面照編號畫），後面是節點的字
B = len(SYM) + 2     # '!' 的編號：90 進位的 0
D90 = lambda v, n: ''.join(chr(33 + v // 90 ** i % 90) for i in range(n - 1, -1, -1))

def key_text():
    (h, _), (m, _), (d, _), (au, _), (y, _), (dd, _) = KEYF
    return f'SGL  RA {h:02d}h{m:02d}m  DEC +{d // 10}.{d % 10}  {au} AU\nMET  {y}y {dd}d\n'

def taught(o, circles):   # 地球送給節點的
    return key_text() + D90(o[0], 3) + D90(o[1], 3) + ''.join(D90(r * P + a, 4) for _, r, a in circles) + '\n\n'

DECODER = f'''#zh 上行：48 bits
#en Uplink: 48 bits
q = []
def num(n, w):
    if w > 2 and n < 100:
        q.append(' ')
    if w > 1 and n < 10:
        q.append('0' if w == 2 else ' ')
    if n > 99:
        q.append('0123456789'[n // 100])
    if n > 9:
        q.append('0123456789'[n // 10 % 10])
    q.append('0123456789'[n % 10])
q.append('SGL  RA ')
num(read(5), 2)
q.append('h')
num(read(6), 2)
q.append('m  DEC +')
d = read(10)
num(d // 10, 1)
q.append('.')
num(d % 10, 1)
q.append('  ')
num(read(10), 1)
q.append(' AU\\nMET  ')
num(read(5), 1)
q.append('y ')
num(read(9), 1)
q.append('d\\n')
v = []
s = -1
p = 0
while s != {len(SYM)} or p != {len(SYM)}:
    f = relay(q)
    m = max(f)
    p = s
    s = 0
    while f[s] < m:
        s += 1
    q.append(s)
    v.append(s - {B})
x0 = v[0] * 8100 + v[1] * 90 + v[2]
y0 = v[3] * 8100 + v[4] * 90 + v[5]
S = {S}
c = S
s = 0
cos = []
for i in range({P}):
    cos.append(c)
    c, s = (c * {round(S * math.cos(2 * math.pi / P))} - s * {round(S * math.sin(2 * math.pi / P))}) // S, (s * {round(S * math.cos(2 * math.pi / P))} + c * {round(S * math.sin(2 * math.pi / P))}) // S
circles = []
i = 6
for f in range({K}):
    for k in [f + 1, -(f + 1)]:
        n = ((v[i] * 90 + v[i + 1]) * 90 + v[i + 2]) * 90 + v[i + 3]
        circles.append((k, n // {P}, n % {P}))
        i += 4
data = []
for t in range({N}):
    x = x0 * {S * R}
    y = y0 * {S * R}
    for k, r, a in circles:
        a = (k * t * {P // N} + a) % {P}
        x += r * cos[a]
        y += r * cos[(a + {3 * P // 4}) % {P}]
    data.append(x // {S * R})
    data.append(y // {S * R})
'''

def blob():
    return ''.join(format(v, f'0{w}b') for v, w in KEYF)

def encoder(text):   # 和 index.html 一樣：把 blob 的每個 bit 原樣寫進 pack
    return 'pack = [' + ','.join(''.join(text.split())) + ']'

def build():   # 給 make_levels.py：轉成 levels.js 的格式
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))
    from engine import run_program, Relay
    from texts import HEARD
    o, circles = coefficients()
    T = taught(o, circles); bits = [int(c) for c in blob()]
    out, _ = run_program(DECODER, bits, SYM6, LIMIT, relay=Relay(HEARD + T, SYM6))   # 題目的 data 就是解出來的點
    return {'id': '6-6', 'name': '回信', 'en': 'The Reply', 'prev': '6-5', 'sym': SYM6, 'data': ''.join(SYM6[i] for i in out),
            'stars': [None, None, None], 'challenge': False, 'free': True, 'relay': True, 'taught': T, **({'limit': LIMIT} if LIMIT != 5_000_000 else {}),
            'draw': {'o': o, 'k': [(k, r / R, a * N / P) for k, r, a in circles], 'finale': True,   # 畫面上的圓：半徑用像素、角度用 0..N 的單位；finale：畫完接結局
                     'zh': '地球回了 48 bits：同一個節點、新的時間。拿去問節點，它接出一筆畫：十七歲的星璃，同一座發射場，她站在媽媽旁邊揮手，已經比媽媽高了；發射塔空著，最後一筆回到天上那個點',
                     'en': 'Earth replies with 48 bits: the same node, a new time. Asked, the node continues into a continuous-line drawing: Stella at seventeen, the same launch site, waving beside her mother, taller than her now; the tower stands empty and the last stroke returns to the point in the sky'},
            'dec': DECODER, 'blob': blob(),
            'outro': '小即是曉。', 'outroEn': 'Compression is comprehension.'}


if __name__ == '__main__':
    L = build()
    from engine import judge
    from texts import HEARD
    r = json.loads(judge(json.dumps({**L, 'relay': HEARD + L['taught']}), encoder(L['blob']), L['dec']))   # 畫面判定時帶的是節點聽過的加上地球教它的
    assert r['ok'], r.get('error')
    pts = [ord(c) - 0x4E00 for c in L['data']]
    off = [math.dist((pts[2 * t], pts[2 * t + 1]), (v.real, v.imag)) for t, v in enumerate(_resample(drawing(), N))]
    assert len(pts) == 2 * N and sum(off) / N < 12 and max(off) < 40, (sum(off) / N, max(off))   # 畫出來的線要貼著原圖
    print(f"program {r['program']} + pack {r['pack']} bits（地球教節點的 {len(L['taught'])} 字）  steps {r['steps']}  平均偏差 {sum(off) / N:.1f}  最大 {max(off):.0f}")
