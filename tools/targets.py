# 2-24「任務清單」：第二章結尾，不計分。地球傳來第七版觀測清單，玩家只按執行。
# 木衛二的觀測從六小時縮到兩小時。末行只留天空座標，第四章 4-1 才對準它。
# 清單下方是通訊艙的收訊紀錄。先播信天翁號失聯前的封包，再聽第一頻道三次帶雜訊的接收。
# 同一串長短音在沙沙聲裡重複，畫面也逐行留下脈衝。結尾沒有台詞。
# 用法：python3 -I tools/targets.py 驗證地球寫好的霍夫曼 decoder 和封包。
import os, sys, json, heapq, runpy
from pathlib import Path

MULTI = Path(__file__).resolve().parent / 'multi'
archive = runpy.run_path(str(MULTI / '2-21.py'))['cases']()[0]
channel = runpy.run_path(str(MULTI / '2-1.py'))['cases']()[0]
received = runpy.run_path(str(MULTI / '2-17.py'))['cases']()
alphabet = sorted(set(channel))

def prefix(message):
    return ''.join(format(alphabet.index(c), '03b') for c in message[:4])

bursts = [prefix(received[i]) for i in (4, 7, 9)]
assert prefix(channel) == archive[:12] and bursts == [prefix(channel)] * 3
TEXT = ('鴻雁號  觀測清單  第七版\n'
        '靈神星  金屬分布  13h52m  −10.2°\n'
        '133P  塵尾  15h07m  −17.9°\n'
        '木衛二  冰層裂紋  21h48m  −13.6°  6h → 2h\n'
        '    02h52m  +04.6°\n'
        '\n'
        '信天翁號  失聯前\n' + archive[:12] + '\n'
        '第一頻道雜訊  接收中  02h55m  +05.1°\n' + '\n'.join(bursts) + '\n')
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
                     'zh': '觀測清單末行只有座標。信天翁號失聯前的長短音，在第一頻道的雜訊裡又響了三次。',
                     'en': 'The last target has only coordinates. The last pulses from Albatross recur three times in the static on channel one.'},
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
