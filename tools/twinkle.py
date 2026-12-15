# 第二章中間的劇情題「練習」：地球傳上來星璃彈〈小星星〉的紀錄（鋼琴 app 記下來的簡譜）。不計分，玩家只按執行。
# 曲子是公版的兒歌。紀錄是她真的彈的樣子：第三段彈錯一個音，那一小節重來。
# 地球寫好 LZ 的 decoder：一個 bit 分開「新的字」和「往前複製」，複製的距離和長度用 gamma。
# 結尾不放任何字，最上面那行「星璃 練習」就夠了。
# 畫面：簡譜一個字一個字解出來，複製的那段從前面拉一條弧線過來；同時照音高在夜空點亮一顆顆星，發出琴聲。
# 用法：python3 -I tools/twinkle.py 用目前的 engine 跑一遍，確認解得出來並印出大小。
import os, sys, json

TEXT = ('星璃 練習\n'
        '1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - |\n'
        '5 5 4 4 | 3 3 2 - | 5 5 4 4 | 3 3 2 - |\n'
        '1 1 5 5 | 6 6 5 - | 4 4 3 4 |\n'
        '4 4 3 3 | 2 2 1 - |\n')
SYM = sorted(set(TEXT), key=lambda c: (not c.isdigit(), c))   # 數字排前面，編號就是音高（1 到 6）往前移一格
K = (len(SYM) - 1).bit_length()   # 一個新字幾 bits
MIN = 3   # 複製至少 3 個字才划算

DECODER = f'''# 地球寫好的：0 是一個新的字，1 是從前面複製一段
data = []
while len(data) < {len(TEXT)}:
    if read(1):
        copy(data, gamma(), gamma() + {MIN - 1})
    else:
        data.append(read({K}))
'''

def gamma_bits(n): b = bin(n)[2:]; return '0' * (len(b) - 1) + '1' + b[1:]

def encode(text):   # 貪心：每一格找最長的往前複製，找不到就送新的字。回傳 bits 和複製的清單（給畫面畫弧線）
    bits, copies, i = '', [], 0
    while i < len(text):
        best = (0, 0)
        for j in range(i):
            n = 0
            while i + n < len(text) and text[j + n] == text[i + n]: n += 1   # 可以和自己重疊
            if n > best[1] or (n == best[1] and n and i - j < best[0]): best = (i - j, n)
        back, n = best
        if n >= MIN:
            bits += '1' + gamma_bits(back) + gamma_bits(n - MIN + 1); copies.append([i, back, n]); i += n
        else:
            bits += '0' + format(SYM.index(text[i]), f'0{K}b'); i += 1
    return bits, copies

def build():   # 給 make_levels.py：轉成 levels.js 的格式
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from engine import run_program
    bits, copies = encode(TEXT)
    out, _ = run_program(DECODER, [int(c) for c in bits], SYM)
    assert ''.join(SYM[i] for i in out) == TEXT
    return {'id': '2-23', 'name': '練習', 'en': 'Practice', 'sym': SYM, 'data': TEXT,
            'stars': [None, None, None], 'challenge': False, 'free': True, 'after': 8,
            'draw': {'kind': 'song', 'copies': copies,
                     'zh': '星璃彈的〈小星星〉：簡譜一個字一個字解出來，每個音在夜空亮起一顆星；第三段彈錯一個音，那一小節重來',
                     'en': 'Stella playing Twinkle Twinkle Little Star: the notation decodes letter by letter and each note lights a star in the night sky; in the third part she hits a wrong note and plays the bar again'},
            'dec': DECODER, 'blob': '\n'.join(bits[i:i + 64] for i in range(0, len(bits), 64)),
            'outro': '', 'outroEn': ''}   # 結尾不說話


if __name__ == '__main__':
    L = build()
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from engine import judge
    r = json.loads(judge(json.dumps(L, ensure_ascii=False), 'pack = [' + ','.join(L['blob'].replace('\n', '')) + ']', L['dec']))
    assert r['ok'], r.get('error')
    print(f"program {r['program']} + pack {r['pack']} = {r['program'] + r['pack']} bits（原始 {len(TEXT) * K}）  steps {r['steps']}  copies {len(L['draw']['copies'])}")
