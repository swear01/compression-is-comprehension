# 1-12「地球的回信」：地球送上來的一筆畫（傅立葉圓圈）。劇情題，不計分，玩家只按執行。
# 這裡畫圖、算係數、寫出地球的 decoder 和 blob；make_levels.py 呼叫 build() 併進 levels.js。
# 用法：python3 -I tools/earth.py 用目前的 engine 跑一遍，確認解得出來並印出大小。
import os, sys, json, math, cmath

N = 1024          # 輸出幾個點
K = 100           # 正反各 K 個頻率，共 2K 個圓：一個剪影 200 個就清楚
P = 8 * N        # cos 表的大小：起始角度用 0..P-1 表示（比 N 細，圓多了角度誤差才不會疊起來）；N 是 2 的次方
R = 16           # 半徑以 1/R 像素為單位：四捨五入到整數像素的話，兩百個圓各差半格，加起來線會抖好幾格
S = 1 << 30      # 定點數的 1
RICE = 7
LIMIT = 5_000_000
SYM = [chr(0x4E00 + i) for i in range(1024)]   # 座標 0..1023，一個座標一個符號


# ---- 畫：星璃畫的。她站在左下揮手，火箭剛升空，煙一路散到她腳下。一筆、封閉 ----
# 外框由 earth_shape.py 用幾何圖形拼出來（要 shapely），存成 earth_path.json；這裡只讀。
def drawing():
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'earth_path.json'), encoding='utf-8') as f:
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


# ---- 地球寫的 decoder 和 blob ----
DECODER = f'''S = {S}
c = S
s = 0
cos = []
for i in range({P}):
    cos.append(c)
    c, s = (c * {round(S * math.cos(2 * math.pi / P))} - s * {round(S * math.sin(2 * math.pi / P))}) // S, (s * {round(S * math.cos(2 * math.pi / P))} + c * {round(S * math.sin(2 * math.pi / P))}) // S
x0 = read(10)
y0 = read(10)
circles = []
for f in range({K}):
    for k in [f + 1, -(f + 1)]:
        circles.append((k, rice({RICE}), read({P.bit_length() - 1})))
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

def blob(o, circles):
    x0, y0 = o
    num = lambda v, n: [v >> i & 1 for i in range(n - 1, -1, -1)]
    bits = num(x0, 10) + num(y0, 10)
    for _, r, a in circles:
        bits += [1] * (r >> RICE) + [0] + num(r, RICE) + num(a, P.bit_length() - 1)
    return bits

def encoder(text):   # 和 index.html 一樣：把 blob 的每個 bit 原樣寫進 pack
    return 'pack = [' + ','.join(''.join(text.split())) + ']'

def build():   # 給 make_levels.py：轉成 levels.js 的格式
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from engine import run_program
    o, circles = coefficients()
    bits = blob(o, circles)
    out, _ = run_program(DECODER, bits, SYM, LIMIT)   # 題目的 data 就是地球的 decoder 解出來的點
    return {'id': '1-12', 'name': '地球的回信', 'en': 'A Reply from Earth', 'sym': SYM, 'data': ''.join(SYM[i] for i in out),
            'stars': [None, None, None], 'challenge': False, 'free': True, **({'limit': LIMIT} if LIMIT != 5_000_000 else {}),
            'draw': {'o': o, 'k': [(k, r / R, a * N / P) for k, r, a in circles],   # 畫面上的圓：半徑用像素、角度用 0..N 的單位
                     'zh': '星璃畫的一筆畫：她站在左下揮手，一枚火箭剛升空，煙一路散成雲落到她腳邊',
                     'en': 'A continuous-line drawing by Stella: she waves from the lower left as a rocket lifts off, its smoke rolling out into clouds at her feet'},
            'dec': DECODER, 'blob': '\n'.join(''.join(map(str, bits[i:i + 64])) for i in range(0, len(bits), 64)),
            'outro': '星璃畫的。她在揮手。', 'outroEn': 'Stella drew this. That’s her waving.'}


if __name__ == '__main__':
    L = build()
    from engine import judge
    r = json.loads(judge(json.dumps(L), encoder(L['blob']), L['dec']))
    assert r['ok'], r.get('error')
    pts = [ord(c) - 0x4E00 for c in L['data']]
    off = [math.dist((pts[2 * t], pts[2 * t + 1]), (v.real, v.imag)) for t, v in enumerate(_resample(drawing(), N))]
    assert len(pts) == 2 * N and sum(off) / N < 12 and max(off) < 40, (sum(off) / N, max(off))   # 畫出來的線要貼著原圖
    print(f"program {r['program']} + pack {r['pack']} = {r['program'] + r['pack']} bits（原始座標 {len(pts) * 10}）  steps {r['steps']}  平均偏差 {sum(off) / N:.1f}  最大 {max(off):.0f}")
