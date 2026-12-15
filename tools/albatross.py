# 2-22「對上了」：第二章的結尾劇情題，不計分，玩家只按執行。
# 船長把 2-21 封包開頭的 465 bits（霍夫曼碼表：有幾種字，再一個一個列出字和碼長）照 2-1 第一個頻道的 8 個字母
# 一個字母 3 bits 寫出來，寫出來的正是那段雜訊的開頭。畫面上一格一格對上，再把碼表畫成一棵霍夫曼樹。
# 樹長完後葉子依序亮起，拼出帳本上的字（Rent、Coffee、Snacks、Soap）：信天翁號上也有人在幫家裡記帳，和 1-4 呼應。
# 結尾是船長認出自己寫的程式（2-21 是用他為信天翁號寫的程式壓的）。
# 只揭露「是誰」：雜訊後面的內容留給第三章解。
# 用法：python3 -I tools/albatross.py 用目前的 engine 跑一遍，確認寫出來的就是 2-1 的雜訊開頭。
import os, sys, json, importlib.util

SP = os.path.dirname(os.path.abspath(__file__))
SYM = list('ABCDEFGHIJKLMNOPQRSTUVWXYZ')   # 和 2-1 同一張符號表

def _load(name, f):
    spec = importlib.util.spec_from_file_location(name, os.path.join(SP, 'multi', f))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

def _header():   # 2-21 第一個封包的檔頭（和 multi/2-1.py 的 _head 同一個算法）
    b = _load('m2_21', '2-21.py').cases()[0]; n = 8 + 13 * int(b[:8], 2); n += -n % 3
    return b[:n]

DECODER = '''# 船長收著的封包（2-21），開頭這一段是碼表：
# 有幾種字，再一個一個列出每個字和它的碼長
# 第一個頻道的雜訊只出現 8 個字母，一個字母剛好 3 bits
letters = [5, 6, 14, 16, 17, 18, 23, 25]
data = []
for i in range(155):
    data.append(letters[read(3)])
'''

def build():   # 給 make_levels.py：轉成 levels.js 的格式
    sys.path.insert(0, os.path.dirname(SP))
    from engine import run_program
    bits = _header(); noise = _load('m2_1', '2-1.py').cases()[0]
    letters = sorted(set(noise))
    assert [SYM.index(c) for c in letters] == [5, 6, 14, 16, 17, 18, 23, 25] and len(bits) == 3 * 155
    out, _ = run_program(DECODER, [int(c) for c in bits], SYM)
    data = ''.join(SYM[i] for i in out)
    table = {chr(int(bits[8 + 13 * i:16 + 13 * i], 2)) for i in range(int(bits[:8], 2))}
    assert set('RentCoffeeSnacksSoap') <= table, '畫面上拼的字（index.html 的 WORDS）要在碼表裡'
    assert data == noise[:len(data)], '寫出來的要和 2-1 第一個頻道的開頭一模一樣'
    return {'id': '2-22', 'name': '對上了', 'en': 'A Match', 'sym': SYM, 'data': data,
            'stars': [None, None, None], 'challenge': False, 'free': True,
            'draw': {'kind': 'header',
                     'zh': '十個頻道的雜訊，第一個頻道的開頭一個字母換成 3 bits，和船長收著的封包檔頭一格一格對上；檔頭解開是一份霍夫曼碼表，畫成一棵樹；葉子一個個亮起來，拼出 Rent、Coffee、Snacks、Soap',
                     'en': 'The first noise channel, each letter turned into 3 bits, lines up bit for bit with the header of the captain\'s packet; the header unpacks into a Huffman code table, drawn as a tree; its leaves light up one by one to spell Rent, Coffee, Snacks, Soap'},
            'dec': DECODER, 'blob': '\n'.join(bits[i:i + 64] for i in range(0, len(bits), 64)),
            'outro': '一模一樣。船長看了很久：「這是我寫給它的程式。」他又說：「它還在說話。」',
            'outroEn': 'A perfect match. The captain looks at it for a long time. "That\'s the program I wrote for her." Then: "She\'s still talking."'}


if __name__ == '__main__':
    L = build()
    sys.path.insert(0, os.path.dirname(SP))
    from engine import judge
    enc = 'pack = [' + ','.join(L['blob'].replace('\n', '')) + ']'
    r = json.loads(judge(json.dumps(L), enc, L['dec']))
    assert r['ok'], r.get('error')
    print(f"program {r['program']} + pack {r['pack']} = {r['program'] + r['pack']} bits  steps {r['steps']}")
