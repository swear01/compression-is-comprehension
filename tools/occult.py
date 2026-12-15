# 第四章結尾的劇情題「觀測紀錄」（4-10）：不計分，玩家只按執行。
# 資料是一段長時間觀測裡被擋住的星：每行一顆，x y 熄掉的幀 亮回來前最後一幀。
# 第一行是 2-24 任務清單末行那個只有座標的目標。
# decoder 只存每顆星的位置，熄滅和復亮的時間由一個等速移動的圓算出來：那個圓（起點、每幀的位移、半徑）就寫在 decoder 的常數裡。
# 畫面（index.html 的 occult）：把整段影片側過來看，每顆星是一根貫穿時間的光柱，轉到圓移動的方向，缺口對成一個圓洞。
# 沒被擋的星、觀測的缺段和雜訊都由畫面用固定的種子產生，不放進資料。
# 用法：python3 -I tools/occult.py 驗證 decoder 解得出來並印出大小。
import os, sys, json, random

W, H, T = 160, 90, 120            # 一幀 160×90，共 120 幀
# 圓：以 1/240 像素計、量到像素中心。圓心第 t 幀在 (-20 + 5t/3, 29 + 4t/15)，半徑 14；整段 120 幀剛好橫過畫面
X0, Y0, DX, DY, R = -4920, 6840, 400, 64, 3360
HEAD = '02h52m  +04.6°\n'

def inside(x, y, t):
    return (240 * x - X0 - DX * t) ** 2 + (240 * y - Y0 - DY * t) ** 2 < R * R

def stars(seed=10, n=100):   # 掩星事件：只挑整段裡真的被擋過的星，照熄滅的時間排
    r = random.Random(seed); out = []
    while len(out) < n:
        x, y = r.randrange(W), r.randrange(H)
        ts = [t for t in range(T) if inside(x, y, t)]
        if ts and ts[0] > 0 and ts[-1] < T - 1 and (x, y) not in [(a, b) for a, b, *_ in out]:
            out.append((x, y, ts[0], ts[-1]))
    return sorted(out, key=lambda s: (s[2], s[3], s[0]))

STARS = stars()
TEXT = HEAD + ''.join(f'{x} {y} {a} {b}\n' for x, y, a, b in STARS)
SYM = sorted(set(TEXT), key=lambda c: (not c.isdigit(), c))

SP, NL = SYM.index(' '), SYM.index('\n')   # 數字排在符號表最前面，編號就是數字本身
DECODER = f'''def num(n, end):
    if n > 99:
        data.append(n // 100)
    if n > 9:
        data.append(n // 10 % 10)
    data.append(n % 10)
    data.append(end)
data = ['{HEAD[:-1]}\\n']
for i in range({len(STARS)}):
    x = read(8)
    y = read(7)
    a = -1
    for t in range({T}):
        if (240 * x + {-X0} - {DX} * t) ** 2 + (240 * y - {Y0} - {DY} * t) ** 2 < {R * R}:
            if a < 0:
                a = t
            b = t
    num(x, {SP})
    num(y, {SP})
    num(a, {SP})
    num(b, {NL})
'''

def build():   # 給 make_levels.py：轉成 levels.js 的格式
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from engine import run_program
    bits = ''.join(format(x, '08b') + format(y, '07b') for x, y, *_ in STARS)
    out, _ = run_program(DECODER, [int(c) for c in bits], SYM)
    assert ''.join(SYM[i] for i in out) == TEXT
    return {'id': '4-10', 'name': '觀測紀錄', 'en': 'Observation Log', 'sym': SYM, 'data': TEXT,
            'stars': [None, None, None], 'challenge': False, 'free': True,
            'draw': {'kind': 'occult', 'w': W, 'h': H, 't': T,
                     'zh': '一段星空影片的幀一張張往後疊成一塊，每顆星成了一根貫穿時間的光柱；轉到某個斜角，光柱上的缺口對成一個圓洞',
                     'en': 'The frames of a starfield video stack up into a block and each star becomes a pillar of light through time; turned to one angle, the gaps in the pillars line up into a round hole'},
            'dec': DECODER, 'blob': '\n'.join(bits[i:i + 64] for i in range(0, len(bits), 64)),
            'outro': '', 'outroEn': ''}   # 結尾不說話


if __name__ == '__main__':
    L = build()
    print(TEXT)
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from engine import judge
    r = json.loads(judge(json.dumps(L, ensure_ascii=False), 'pack = [' + ','.join(L['blob'].replace('\n', '')) + ']', L['dec']))
    assert r['ok'], r.get('error')
    print(f"program {r['program']} + pack {r['pack']} = {r['program'] + r['pack']} bits  steps {r['steps']}")
