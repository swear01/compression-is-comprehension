# 第二章結尾的劇情題「練習」：地球傳上來星璃彈〈小星星〉的紀錄（鋼琴 app 記下來的簡譜）。不計分，玩家只按執行。
# 曲子是公版的兒歌。紀錄是她真的彈的樣子：第三段彈錯一個音，那一小節重來。
# 地球寫好 LZ 的 decoder：一個 bit 分開「新的字」和「往前複製」，複製的距離和長度用 gamma。
# 結尾不放任何字，最上面那行「星璃 練習」就夠了。
# 畫面：簡譜一個字一個字解出來，複製的那段從前面拉一條弧線過來；同時照音高在夜空點亮一顆顆星，發出琴聲。
# 用法：python3 -I tools/twinkle.py 用目前的 engine 跑一遍，確認解得出來並印出大小。
import os, sys, json

SCORE = ('1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - |\n'
        '5 5 4 4 | 3 3 2 - | 5 5 4 4 | 3 3 2 - |\n'
        '1 1 5 5 | 6 6 5 - | 4 4 3 4 |\n'
         '4 4 3 3 | 2 2 1 - |\n')
TEXTS = {'zh': '星璃 練習\n' + SCORE, 'en': 'Stella Practice\n' + SCORE}   # 英文版第一行換成英文名字，其他一樣
MIN = 3   # 複製至少 3 個字才划算

def variant(text):   # 一個語言的符號表、decoder、bits、複製清單
    sym = sorted(set(text), key=lambda c: (not c.isdigit(), c))   # 數字排前面，編號就是音高（1 到 6）往前移一格
    k = (len(sym) - 1).bit_length()   # 一個新字幾 bits
    dec = f'''data = []
while len(data) < {len(text)}:
    if read(1):
        copy(data, gamma(), gamma() + {MIN - 1})
    else:
        data.append(read({k}))
'''
    bits, copies = encode(text, sym, k)
    return sym, dec, bits, copies

def gamma_bits(n): b = bin(n)[2:]; return '0' * (len(b) - 1) + '1' + b[1:]

def encode(text, SYM, K):   # 貪心：每一格找最長的往前複製，找不到就送新的字。回傳 bits 和複製的清單（給畫面畫弧線）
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
    V = {}
    for lang, text in TEXTS.items():
        sym, dec, bits, copies = V[lang] = variant(text)
        out, _ = run_program(dec, [int(c) for c in bits], sym)
        assert ''.join(sym[i] for i in out) == text
    SYM, DECODER, bits, copies = V['zh']; sE, dE, bE, cE = V['en']
    blob = lambda b: '\n'.join(b[i:i + 64] for i in range(0, len(b), 64))
    return {'id': '2-23', 'name': '練習', 'en': 'Practice', 'sym': SYM, 'data': TEXTS['zh'],
            'stars': [None, None, None], 'challenge': False, 'free': True, 'after': 8,
            'draw': {'kind': 'song', 'copies': copies,
                     'zh': '星璃彈的〈小星星〉：簡譜一個字一個字解出來，每個音在夜空亮起一顆星；第三段彈錯一個音，那一小節重來',
                     'en': 'Stella playing Twinkle Twinkle Little Star: the notation decodes letter by letter and each note lights a star in the night sky; in the third part she hits a wrong note and plays the bar again'},
            'dec': DECODER, 'blob': blob(bits),
            'lang': {'en': {'sym': sE, 'data': TEXTS['en'], 'dec': dE, 'blob': blob(bE), 'copies': cE}},   # 英文介面換這一份
            'outro': '', 'outroEn': ''}   # 結尾不說話


if __name__ == '__main__':
    L = build()
    sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from engine import judge
    r = json.loads(judge(json.dumps(L, ensure_ascii=False), 'pack = [' + ','.join(L['blob'].replace('\n', '')) + ']', L['dec']))
    assert r['ok'], r.get('error')
    print(f"program {r['program']} + pack {r['pack']} = {r['program'] + r['pack']} bits  steps {r['steps']}  copies {len(L['draw']['copies'])}")
    E = dict(L, **L['lang']['en'])
    r = json.loads(judge(json.dumps(E, ensure_ascii=False), 'pack = [' + ','.join(E['blob'].replace('\n', '')) + ']', E['dec']))
    assert r['ok'], r.get('error')
    print(f"en: program {r['program']} + pack {r['pack']} = {r['program'] + r['pack']} bits  copies {len(E['copies'])}")
