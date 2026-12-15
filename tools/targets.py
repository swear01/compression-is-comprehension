# 第二章結尾的劇情題「任務清單」：地球傳上來新一版的觀測目標清單。不計分，玩家只按執行。
# 每個目標都有名字，只有一行是空白的：只有天空座標，備註「信天翁號遺留目標，原因不明」（第四章 4-1 對準的就是這裡）。
# 清單最後是地球加上去的一行：2-1 那十個頻道雜訊的來源方向。它和空白那行幾乎在同一個位置，
# 畫面不說破，只讓兩個點疊在一起、雜訊那點一直閃：雜訊就是信天翁號，它還在說話。
# 限電的暗線：木星那行觀測時間 2H，括號裡是原本的 6H。
# 地球寫好霍夫曼的 decoder（huffman() 函式庫，標準碼），程式裡只留碎片，不解釋演算法。
# 用法：python3 -I tools/targets.py 用目前的 engine 跑一遍，確認解得出來並印出大小。
import os, sys, json, heapq

ROWS = [   # 名字、赤經（時、分）、赤緯、備註；座標是虛構的，只求大致合理（行星、太陽都在黃道附近）
    ('16 PSYCHE',         13, 52, -10.2, 'DONE'),
    ('133P',              15,  7, -17.9, 'DONE'),
    ('JUPITER, EUROPA',   21, 48, -13.6, 'NEXT  2H (WAS 6H)'),
    ('SUN',                8, 14, +20.3, 'PERIHELION'),
    ('EARTH',              9, 40, +14.9, 'LOOK BACK'),
    ('ARROKOTH',          19, 16, -20.6, ''),
    ('TERMINATION SHOCK', 17, 13, +12.0, ''),
    ('',                   2, 52,  +4.6, 'ALBATROSS LEGACY TARGET, REASON UNKNOWN'),
    ('CH1-10 NOISE',       2, 55,  +5.1, 'ACTIVE'),
]
def line(n, h, m, d, note): return f'{n:<18}RA {h:02d}h{m:02d}m  DEC {d:+05.1f}  {note}'.rstrip()
TEXT = 'HONGYAN TARGETS  REV 7\n' + ''.join(line(*r) + '\n' for r in ROWS)
SYM = sorted(set(TEXT))

def lengths(text):   # 霍夫曼碼長
    f = {c: text.count(c) for c in SYM}
    h = [(n, i, [c]) for i, (c, n) in enumerate(sorted(f.items()))]; heapq.heapify(h); L = dict.fromkeys(f, 0); k = len(h)
    while len(h) > 1:
        a, b = heapq.heappop(h), heapq.heappop(h)
        for c in a[2] + b[2]: L[c] += 1
        heapq.heappush(h, (a[0] + b[0], k, a[2] + b[2])); k += 1
    return L

def canon(L):   # 標準碼：照（碼長、符號）排；c[n] = 碼長 n 的有幾個，s = 依序的符號編號
    order = sorted(SYM, key=lambda c: (L[c], SYM.index(c)))
    c = [0] * (max(L.values()) + 1); code, prev, codes = 0, 0, {}
    for j, ch in enumerate(order):
        n = L[ch]; c[n] += 1
        if j: code = (code + 1) << (n - prev)
        prev = n; codes[ch] = format(code, f'0{n}b')
    return c, [SYM.index(ch) for ch in order], codes

L_ = lengths(TEXT); C, S, CODES = canon(L_)
DECODER = f'''# 第七版
c = {C}
s = {S}
data = []
while len(data) < {len(TEXT)}:
    data.append(huffman(c, s))
'''

def build():   # 給 make_levels.py：轉成 levels.js 的格式
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from engine import run_program
    bits = ''.join(CODES[ch] for ch in TEXT)
    out, _ = run_program(DECODER, [int(b) for b in bits], SYM)
    assert ''.join(SYM[i] for i in out) == TEXT
    return {'id': '2-24', 'name': '任務清單', 'en': 'Target List', 'sym': SYM, 'data': TEXT,
            'stars': [None, None, None], 'challenge': False, 'free': True,
            'draw': {'kind': 'targets',
                     'zh': '地球傳上來的觀測目標清單，一行一行解出來，每個目標在星圖上亮起；只有一行沒有名字，最後那行雜訊的來源落在它旁邊，一直閃著',
                     'en': 'The target list from Earth decodes line by line and each target lights up on a star chart; one line has no name, and the last line, the source of the noise, lands right beside it and keeps blinking'},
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
