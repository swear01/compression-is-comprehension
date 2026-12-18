# 第六章「往外」的劇情題（6-1 到 6-5）。不計分，玩家只按執行。
# 6-1、6-2、6-3、6-5 的 decoder 呼叫節點的 relay(data)：回傳下一個符號的次數（合計 65536），decoder 用大整數做算術解碼（rANS）：
#   整個 pack 讀成一個數 x；v = x % 65536 落在哪個符號的區間，就是那個符號；x 換成 f[s] * (x // 65536) + v - c。
# 6-1 到 6-3：鴻雁號送一句（寫在程式裡），節點接下去，接到空一行為止。pack 只有節點回的部分。
# 6-5：天線對著空的天空錄到的雜訊直接交給 decoder。那串雜訊就是作者安排好的那一段在 relay 下的編碼（作者用 encode() 算，固定）。
# 6-4：往地球的窗口只剩 48 bits，送的是節點的位置和一個時間；decoder 是地球那邊的，不呼叫節點。
# 用法：python3 -I tools/ch6/story.py 用目前的 engine 跑一遍，印出大小。
import os, sys, json
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path[:0] = [HERE, ROOT]
from texts import HEARD, ARECIBO
from engine import Relay, RELAY_M

SYM = ['\n'] + [chr(i) for i in range(32, 127)]   # 換行是 0
AT = {c: i for i, c in enumerate(SYM)}

ARITH = '''        f = relay(data)
        v = x % 65536
        s = 0
        c = 0
        while c + f[s] <= v:
            c += f[s]
            s += 1
        data.append(s)
        x = f[s] * (x // 65536) + v - c
'''

def talk_dec(note, sent):
    lines = ''.join(f'#{k} {v}\n' for k, v in note.items())
    body = ',\n        '.join(json.dumps(q) for q in sent)
    return f'''{lines}sent = [{body}]
data = []
x = read(len(pack))
for q in sent:
    data.append('TX  ' + q + '\\nRX  ')
    s = -1
    p = 0
    while s or p:
        p = s
{ARITH}'''

def dream_dec(note):
    lines = ''.join(f'#{k} {v}\n' for k, v in note.items())
    return f'''{lines}data = []
x = read(len(pack))
while x > 65536:
{ARITH.replace('        ', '    ')}'''

def encode(segments):
    """segments：[(先送進 data 的字串或 None, 要由 relay 解出來的字)]。回傳 (bits 字串, 解出來的整段文字)。"""
    rl = Relay(HEARD, SYM); data = []; steps = []
    for pre, out in segments:
        if pre is not None: data.append(pre)
        for ch in out:
            f = rl(data); s = AT[ch]; steps.append((f, s)); data.append(s)
    x = RELAY_M
    for f, s in reversed(steps):
        x = (x // f[s]) * RELAY_M + sum(f[:s]) + x % f[s]
    text = ''.join(p if isinstance(p, str) else SYM[p] for p in data)
    return bin(x)[2:], text

def talk(pairs):
    return encode([('TX  ' + q + '\nRX  ', a + '\n\n') for q, a in pairs])

# ---------------- 6-1 接下去 ----------------
P1 = [
    ('Anser to relay. Do you read?',
     '#R 7F 0E 00 02 =\nHere is the news. The second ship, Anser, has left Earth. Eight crew on board. Good night.'),
    ('The largest planet is',
     'Jupiter. Jupiter is the largest planet. Very good, children. Say it again with me.'),
    ('2 3 5 7 11 13 17 19 23',
     '29 31 37 41 43 47 53 59 61 67 71 73 79 83 89 97 101 103 107 109 113'),
    ('Mercury is the first planet. Venus is the second planet.',
     'Earth is the third planet. And now the weather.'),
]
N1 = {'zh': '它聽了一百年的廣播。', 'en': 'A hundred years of our radio.'}

# ---------------- 6-2 送出和收回 ----------------
P2 = [
    ('Jupiter is the fifth planet. Saturn is the sixth planet.',
     'Uranus is the seventh planet. Neptune is the eighth planet.'),
    ('EUROPA  A moon of Jupiter. Under its ice there is an ocean of salt water. CALLISTO  A moon of Jupiter.',
     'Under its ice there is an ocean of salt water.'),
    ('ALBATROSS  The first crewed ship to the outer solar system. It left Earth two years before Anser. '
     'Its reactor failed in the third year. The crew did not make it. It kept calling for years. '
     'It measured a pull from something no one could see. It was right. '
     'ANSER  The second human ship not coming home.',
     'INDEX\nHUMANS\n  EARTH\n  ALBATROSS\n  ANSER'),
]
N2 = {'zh': '船長改了一條。', 'en': 'The captain rewrote one entry.'}

# ---------------- 6-3 它的程式 ----------------
CORE = '''def next(seen):
    p = [1] * n
    for k in range(len(state)):
        for s, c in state[k].get(seen[-k:], {}).items():
            p[s] += c << 2 * k
    return p'''
P3 = [
    ('#R 0E 7F 00 01 ?PROG',
     '#R 7F 0E 00 01 =PROG\nCORE  1,184 bits\n' + CORE + '\nSTATE  2,301,948,113,024 bits\nHEARD  4,700,000,000,000,000,000 bits\n'
     'ROUTE  01 02 03 04 05 06 07 08 09 0A 0B 0C 0D 0E\nOLDEST  T-4812Y'),
]
N3 = {'zh': '照抄別的節點的檔頭。', 'en': 'Copied from the other nodes.'}

# ---------------- 6-5 深空 ----------------
CIRCLE = '\n'.join(''.join('o' if abs(((x - 12) / 2) ** 2 + (y - 6) ** 2 - 30) < 6 else ' ' for x in range(25)).rstrip() for y in range(13))
DREAM = ('. .. ... .... ..... ...... .......\n'
         '2 3 5 7 11 13 17 19 23 29 31 37 41 43 47 53 59 61 67 71\n'
         '1420405751\n'
         '#R 01 7F 3A 2C > |:.|::|.:||:.|\n'
         '#Q 7F 0C 4C2 <4C1 +8.7Y |.::|::.|\n'
         '#A 7F T-4812Y |.|..|...|.....|.......|\n'
         '#A 7F 1679\n' + ARECIBO + '\n'
         'This is London calling. Here is the news.\n'
         'At the tone the time will be twelve hours exactly.\n'
         'CQ CQ CQ DE W1AW K\n'
         "That's one small step for man, one giant leap for mankind.\n"
         'ALBATROSS BEACON . - - . - . - - . . - - . - . - - .\n'
         'Here is the news. Contact with Albatross has been lost.\n'
         'Dear Henry, the garden is fine. The children are well.\n'
         'Happy birthday, dear Stella.\n'
         '1 1 5 5 | 6 6 5 - | 4 4 3 3 | 2 2 1 - |\n'
         'Uranus is the seventh planet. Neptune is the eighth planet.\n'
         'ANSER  The second human ship not coming home.\n'
         + CIRCLE + '\n'
         'ANSER STATUS MET 11y 205d\n' + 'NNNNNNNNNN\n' * 12)
BEAT = DREAM.index('ANSER STATUS MET 11y 205d') + 26   # 從這裡起 N 照固定節拍跳（畫面）
N5 = {'zh': '天線對著什麼都沒有的地方。', 'en': 'The antenna points at nothing.'}

# ---------------- 6-4 最後一封 ----------------
# 窗口 48 bits。節點：太陽焦線、對著半人馬座 α 的那一條（方向和 α Cen 相反），離太陽 612 AU；時間：任務第 11 年第 204 天（MET）。
RA_H, RA_M, DEC10, R_AU, MET_Y, MET_D = 2, 39, 608, 612, 11, 204
FIELDS = [(RA_H, 5), (RA_M, 6), (DEC10, 10), (R_AU, 10), (MET_Y, 5), (MET_D, 9)]   # 45 bits
LETTER = f'SGL  RA {RA_H:02d}h{RA_M:02d}m  DEC +{DEC10 // 10}.{DEC10 % 10}  {R_AU} AU\nMET  {MET_Y}y {MET_D}d\n'
DEC4 = '''#zh 窗口：48 bits
#zh 第九行星的軌道：18,240 bits
#zh 網路的錄音，三年份：412,880,104 bits
#zh 信天翁號的日誌：26,214,400 bits
#zh 家書：3,145,728 bits
#en Window: 48 bits
#en Planet Nine orbit: 18,240 bits
#en Network recordings, three years: 412,880,104 bits
#en Albatross logs: 26,214,400 bits
#en Letters home: 3,145,728 bits
def num(n, w):
    if w > 2 and n < 100:
        data.append(' ')
    if w > 1 and n < 10:
        data.append('0' if w == 2 else ' ')
    if n > 99:
        data.append('0123456789'[n // 100])
    if n > 9:
        data.append('0123456789'[n // 10 % 10])
    data.append('0123456789'[n % 10])
data = ['SGL  RA ']
num(read(5), 2)
data.append('h')
num(read(6), 2)
data.append('m  DEC +')
d = read(10)
num(d // 10, 1)
data.append('.')
num(d % 10, 1)
data.append('  ')
num(read(10), 1)
data.append(' AU\\nMET  ')
num(read(5), 1)
data.append('y ')
num(read(9), 1)
data.append('d\\n')
'''

def letter_bits(): return ''.join(format(v, f'0{w}b') for v, w in FIELDS)

def blob(b): return '\n'.join(b[i:i + 64] for i in range(0, len(b), 64))

def build():
    """回傳 6-1 到 6-5 的關卡（給 make_levels.py）。relay 題的 data 直接存（要節點的狀態才解得出來，不走 levelgen）。"""
    out = []
    def lv(id, name, en, text, dec, bits, kind, zh_alt, en_alt, relay=True, outro=('', '')):
        L = {'id': id, 'name': name, 'en': en, 'sym': SYM, 'data': text, 'stars': [None, None, None], 'challenge': False, 'free': True,
             'draw': {'kind': kind, 'zh': zh_alt, 'en': en_alt}, 'dec': dec, 'blob': blob(bits), 'outro': outro[0], 'outroEn': outro[1],
             'limit': 50_000_000}
        if relay: L['relay'] = True   # make_levels.py 換成節點聽過的文字
        if id != '6-1': L['prev'] = '6-%d' % (int(id[2:]) - 1)   # 一題接一題開
        return L
    b, t = talk(P1)
    out.append(lv('6-1', '接下去', 'Go On', t, talk_dec(N1, [q for q, _ in P1]), b, 'talk',
                  '送出去的每一句，節點都接了下去：新聞、課堂、質數，語氣像收音機。', 'The node continues every line it is sent: news, a classroom, primes, in the voice of a radio.'))
    b, t = talk(P2)
    out.append(lv('6-2', '送出和收回', 'Sent and Returned', t, talk_dec(N2, [q for q, _ in P2]), b, 'talk',
                  '節點補上沒送過的行星和條目；船長改寫了信天翁號的條目，節點回了一份索引：人類，底下是地球、信天翁號、鴻雁號。',
                  'The node fills in planets and entries no one sent; the captain rewrites the Albatross entry, and the node returns an index: Humans, then Earth, Albatross, Anser.'))
    b, t = talk(P3)
    out.append(lv('6-3', '它的程式', 'Its Program', t, talk_dec(N3, [q for q, _ in P3]), b, 'talk',
                  '照抄的請求檔頭換回一段很短的程式，和兩個差了好幾個數量級的大小。', 'A copied request header brings back a very short program and two sizes many orders of magnitude apart.'))
    b = letter_bits()
    out.append(lv('6-4', '最後一封', 'The Last Letter', LETTER, DEC4, b, 'talk',
                  '往地球的窗口只剩 48 bits。送出去的是節點的位置和一個時間。', 'The window to Earth is down to 48 bits. What goes out is the node’s position and a time.', relay=False))
    b, t = encode([(None, DREAM)])
    out.append(lv('6-5', '深空', 'Deep Space', t, dream_dec(N5), b, 'talk',
                  '一串雜訊交給節點，解出來的是它聽過的世界：點、質數、廣播、信天翁號的信標、家書、小星星、一個圓，然後是日期為明天的狀態回報檔頭，之後只剩 N。',
                  'Noise goes into the node and out comes what it has heard: dots, primes, broadcasts, the Albatross beacon, letters, Twinkle, a circle, then a status header dated tomorrow and nothing but N.'))
    out[-1]['draw']['beat'] = BEAT
    return out


if __name__ == '__main__':
    from engine import judge
    for L in build():
        J = dict(L, relay=HEARD) if L.get('relay') else L
        dec = '\n'.join(l for l in L['dec'].split('\n') if not l.startswith('#zh'))
        r = json.loads(judge(json.dumps(J, ensure_ascii=False), 'pack = [' + ','.join(L['blob'].replace('\n', '')) + ']', dec))
        assert r['ok'], (L['id'], r.get('error'), r.get('line'))
        n = len(L['data'])
        print(f"{L['id']} program {r['program']} pack {r['pack']} chars {n} raw {n * 7}  steps {r['steps']:,}")
        if L['id'] == '6-5': print(L['data'])
