import sys, os, io, json, zlib, random, math, datetime, base64, heapq, contextlib
SP = os.path.dirname(os.path.abspath(__file__))   # tools/
sys.path.insert(0, SP)
from prose import HUFFMAN, LZ_V1, LZ_EDITS, GZIP, ROMAJI
W = os.path.dirname(SP)   # 專案根目錄
OUT = W + '/levels.js'

def gz(s): return len(zlib.compress(s.encode('utf-8'), 9)) * 8
def src_slice(fn, start, end, pre='import random, math, datetime\n'):
    t = open(f'{SP}/{fn}').read(); a = t.index(start); b = t.index(end)
    ns = {}; exec(pre + t[a:b], ns); return ns

ledger_ns = src_slice('ledger.py', 'r=random.Random(4)', '# ---- encoder', 'import random, math, datetime\n')
signup_ns = src_slice('signup.py', 'SPECIES=', "PROG='''")
logbar_ns = src_slice('logbar.py', 'def gen', "PROG='''")
LEDGER = ledger_ns['make'](100)[0]

def lv(id, name, sym, data=None, cases=None, stars=None, challenge=False, limit=None):
    L = {'id': id, 'name': name, 'sym': sym}
    if limit: L['limit'] = limit   # decode 合計步數上限，預設 5,000,000
    if cases is None:
        L['data'] = data; txt = [data]
    else:
        L['cases'] = cases; L['shared'] = True; txt = cases
    g = sum(gz(t) for t in txt)
    L['stars'] = stars or [g, None, None]; L['gzip'] = g; L['challenge'] = challenge
    return L
def sorted_sym(*texts): return sorted(set(''.join(texts)))
def text_lv(id, name, data, stars=None, challenge=False):
    return lv(id, name, sorted_sym(data), data=data, stars=stars, challenge=challenge)

# ---------- fonts ----------
F = {
 'R': ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
 'U': ["#...#"] * 6 + [".###."],
 'N': ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
 'L': ["#...."] * 6 + ["#####"],
 'E': ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
 'G': [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
 'T': ["#####"] + ["..#.."] * 6,
 'H': ["#...#"] * 3 + ["#####"] + ["#...#"] * 3,
}
def render(word, sx, sy, slant=0, pad=2):
    # slant: columns shifted per `slant` pixel rows (0 = none); returns list of rows
    cols = []
    rows_px = 7
    cells = []  # per glyph column list
    line = [''] * rows_px
    for ch in word:
        if ch == ' ':
            for r in range(rows_px): line[r] += '.' * 3
        else:
            for r in range(rows_px): line[r] += F[ch][r].replace('#', '#') + '.'
    H = rows_px * sy
    shift_total = (H - 1) // slant if slant else 0
    width = len(line[0]) * sx + shift_total + 2 * pad
    out = []
    for y in range(H):
        row = ''.join(c * sx for c in line[y // sy])
        off = pad + (shift_total - y // slant if slant else 0)
        out.append(' ' * off + row.replace('.', ' ') + ' ' * (width - off - len(row)))
    return out

LV1, LV2, LV3, LV4 = [], [], [], []
# ================= Chapter 1 =================
LV1.append(lv('1-1', '一切正常', list('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), data='A' * 937, stars=[136, 90, 63]))
LV1.append(lv('1-2', '又見那顆星', list('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), data='QWERTYUIOPASD' * 40, stars=[208, 160, 128]))
pr = [n for n in range(2, 10001) if all(n % d for d in range(2, int(n ** .5) + 1))]
LV1.append(lv('1-3', '校準訊號', list('0123456789') + [' '], data=' '.join(map(str, pr)), stars=[2000, 600, 413]))
LV1.append(text_lv('1-4', '月底記帳', LEDGER, stars=[gz(LEDGER), None, 4043]))
# spiral
n = 16; M = [[0] * n for _ in range(n)]; x = y = 0; dx, dy = 1, 0
for k in range(1, n * n + 1):
    M[y][x] = k
    nx, ny = x + dx, y + dy
    if not (0 <= nx < n and 0 <= ny < n and M[ny][nx] == 0): dx, dy = -dy, dx; nx, ny = x + dx, y + dy
    x, y = nx, ny
SPIRAL = ''.join(''.join('%4d' % v for v in row) + '\n' for row in M)
LV1.append(text_lv('1-5', '小行星的探勘路線', SPIRAL))
# life
def lframes(cells, Wd, Ht, G):
    live = set(cells); o = []
    for g in range(G):
        for y in range(Ht): o.append(''.join('#' if (x, y) in live else '.' for x in range(Wd)) + '\n')
        o.append('\n'); nb = {}
        for (x, y) in live:
            for ddx in (-1, 0, 1):
                for ddy in (-1, 0, 1):
                    if ddx or ddy:
                        p = (x + ddx, y + ddy)
                        if 0 <= p[0] < Wd and 0 <= p[1] < Ht: nb[p] = nb.get(p, 0) + 1
        live = {p for p, c in nb.items() if c == 3 or (c == 2 and p in live)}
    return ''.join(o)
def lpat(rows, ox, oy): return [(ox + x, oy + y) for y, r in enumerate(rows) for x, ch in enumerate(r) if ch == '#']
P = [([ '.##', '##.', '.#.'], 24, 24, 40, None), (['......#.', '##......', '.#...###'], 20, 14, 131, None),
     (['.#.', '..#', '###'], 12, 12, 30, None), (['.#.....', '...#...', '##..###'], 32, 24, 40, None),
     (['..###...###..', '.............', '#....#.#....#', '#....#.#....#', '#....#.#....#', '..###...###..', '.............',
       '..###...###..', '#....#.#....#', '#....#.#....#', '#....#.#....#', '.............', '..###...###..'], 15, 15, 30, None),
     (['.#..#', '#....', '#...#', '####.'], 30, 10, 40, 22)]
LIFE = [lframes(lpat(r, ox if ox is not None else (Wd - len(r[0])) // 2, (Ht - len(r)) // 2), Wd, Ht, G) for r, Wd, Ht, G, ox in P]
LV1.append(lv('1-6', '培養皿觀察簿', ['.', '#', '\n'], cases=LIFE, stars=[sum(gz(c) for c in LIFE), None, 2156], limit=15_000_000))
SIGNUP = signup_ns['gen'](200)[0]
LV1.append(text_lv('1-7', '巡天紀錄', SIGNUP))
LOGBAR = logbar_ns['gen'](20)[0]
LV1.append(text_lv('1-8', '等不完的下載', LOGBAR, stars=[gz(LOGBAR), None, 2916]))
# pi
def pi_digits(nd):
    scale = 10 ** (nd + 10)
    def arctan_inv(x):
        t = s = scale // x; x2 = x * x; k = 3; sign = -1
        while t:
            t //= x2; s += sign * (t // k); k += 2; sign = -sign
        return s
    return str(4 * (4 * arctan_inv(5) - arctan_inv(239)))[:nd]
PI = pi_digits(1000); PI = PI[0] + '.' + PI[1:]
assert PI.startswith('3.14159265358979') and PI.endswith('216420198')
MONKEY = open(f'{SP}/monkey.txt').read()   # secrets 產生一次後固定；沒有任何規則可找
LV1.append(lv('1-10', '來路不明的訊號', list("abcdefghijklmnopqrstuvwxyz .,'!?"), data=MONKEY,
              stars=[gz(MONKEY), 6170, 6016], limit=200_000))   # 一星 = gzip（比原檔還大）；三星 = 原封不動
LV1.append(lv('1-11', '生日快樂', ['\n'], data='\n'))   # 資料在 multi/1-11.py
LV1.append(lv('1-9', '背誦大賽，獎品是派', list('0123456789.'), data=PI, stars=[3600, 1500, 927], challenge=True))

# ================= Chapter 2 =================
r = random.Random(11)
CASES = []
for _ in range(10):
    ls = sorted(r.sample('ABCDEFGHIJKLMNOPQRSTUVWXYZ', 8)); CASES.append(''.join(r.choice(ls) for _ in range(r.randint(300, 1500))))
LV2.append(lv('2-1', '十個頻道的雜訊', list('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), cases=CASES))
B64 = base64.b64encode(LEDGER.encode()).decode()
g64 = gz(B64)
LV2.append(text_lv('2-2', '郵件附件', B64, stars=[g64, gz(LEDGER), 4043]))
BAN = render('RUN LENGTH', 3, 2, slant=0, pad=3)
BANNER = '\n'.join(['' + ' ' * 0 + ' ' * len(BAN[0])] * 2 + BAN + [' ' * len(BAN[0])] * 2) + '\n'
LV2.append(text_lv('2-3', '家鄉的招牌', BANNER))
r = random.Random(23)
BENF = '\n'.join(str(int(10 ** r.uniform(2, 5))) for _ in range(500))
LV2.append(text_lv('2-4', '各區的小行星數量', BENF))
LV2.append(text_lv('2-5', '每日回報', HUFFMAN))
ZH = open(W + '/第5題中文草稿.txt', encoding='utf-8').read().strip()
LV2.append(text_lv('2-6', '寫給學校的專欄', ZH))
r = random.Random(61)
SRV = ''.join('E' if r.random() < 0.02 else '.' for _ in range(86400))
LV2.append(text_lv('2-7', '小行星上的地震儀', SRV))
r = random.Random(71)
def gam():
    k = 0
    while r.random() < 0.5 and k < 14: k += 1
    return r.randrange(2 ** k, 2 ** (k + 1))
DW = ['\n'.join(str(gam()) for _ in range(m)) for m in (180, 260, 320, 220, 400)]
LV2.append(lv('2-8', '小行星在視野裡停留了幾秒', sorted_sym(*DW), cases=DW))
TERMS = """abacus,abstract,address,almanac,antenna,archive,ardour,arrow,atlas,audit,backlog,ballast,beacon,binder,bit,block,bobbin,bookmark,bridge,buffer,bulletin,cabinet,cable,cache,cadence,canvas,carbon,cartridge,catalogue,channel,chapter,checksum,cipher,circuit,clerk,clock,code,codebook,column,compass,counter,courier,cursor,dial,diary,dictionary,digit,dispatch,docket,drawer,dynamo,echo,edition,envelope,errata,exchange,fax,ferry,filament,filing,folio,footnote,frequency,fuse,gauge,gazette,glossary,graph,grid,harbour,header,hinge,index,ink,junction,keyboard,ledger,lever,lexicon,library,lighthouse,line,lookup,magnet,manifest,margin,memo,meter,microfilm,node,notation,octave,office,packet,page,parcel,pointer,postmark,pulse,quill,queue,receipt,register,relay,ribbon,roster,schedule,signal,spool,stamp,switchboard,tape,telegram,terminal,timetable,transcript,transmitter,tube,wire""".split(',')
r = random.Random(81); IDX = []
for t in sorted(TERMS):
    k = r.choice([2, 2, 3, 3, 4, 5, 6, 8, 10]); p = r.randint(1, 60); pg = [p]
    while len(pg) < k:
        p += 1 + int(r.expovariate(1 / 30))
        if p > 480: break
        pg.append(p)
    IDX.append(t.capitalize() + ' ' + ', '.join(map(str, pg)))
LV2.append(text_lv('2-9', '小行星的照片索引', '\n'.join(IDX)))
# download log with real-ish distribution
def gen2(N, seed=3):
    r = random.Random(seed); t = 9 * 3600 + 12 * 60 + 3; o = []
    clk = lambda: '2026-03-15 %02d:%02d:%02d' % (t // 3600 % 24, t // 60 % 60, t % 60)
    for k in range(1, N + 1):
        name = 'pkg-%02d' % k; size = int(10 ** r.uniform(1.3, 4))
        o.append(f'{clk()} INFO  start {name} ({size} KB)')
        fail = r.randint(2, 9) if r.random() < .25 else 0; p = 1
        while p <= 10:
            t += 0 if r.random() < .85 else 1 + int(r.expovariate(1 / 6))
            o.append(f'{clk()} INFO  {name} [{"#" * p}{"-" * (10 - p)}] {p * 10:3d}%')
            if p == fail:
                t += 0 if r.random() < .85 else 1 + int(r.expovariate(1 / 6))
                o.append(f'{clk()} WARN  retry {name}'); fail = 0; p = 0
            p += 1
        o.append(f'{clk()} INFO  done {name}'); t += 5 + int(r.expovariate(1 / 40))
    return '\n'.join(o) + '\n'
LOG2 = gen2(25)
LV2.append(text_lv('2-10', '又在下載', LOG2))
LZ_V2 = LZ_V1
for a, b in LZ_EDITS:
    assert a in LZ_V2, a; LZ_V2 = LZ_V2.replace(a, b)
LV2.append(text_lv('2-11', '第七課講義', LZ_V1 + '\n\n' + LZ_V2))
r = random.Random(101)
st = dict(turn=1, hp=100, gold=40, x=8, y=9, items=['sword']); V = []
ITEMS = ['potion', 'key', 'map', 'shield', 'lamp', 'rope', 'torch']
for i in range(120):
    if i:
        st = json.loads(json.dumps(st)); st['turn'] += 1
        ax = r.choice('xy'); st[ax] += r.choice([-1, 1])
        if r.random() < .12: st['hp'] = max(1, st['hp'] - r.randint(3, 15))
        if r.random() < .15: st['gold'] += r.randint(5, 30)
        if r.random() < .06 and len(st['items']) < 7: st['items'].append(ITEMS[len(st['items']) - 1])
    V.append(json.dumps(st, indent=2))
LV2.append(text_lv('2-12', '勇者的自動存檔', '\n'.join(V) + '\n'))
LV2.append(text_lv('2-13', '寄給船長的信', GZIP))
r = random.Random(131)
LV2.append(text_lv('2-14', '感測器自我檢查', ''.join('F' if r.random() < .05 else 'P' for _ in range(8000))))
r = random.Random(141)
SEG = [(0, 7, [.80, .15, .04, .01]), (7, 12, [.05, .15, .40, .40]), (12, 19, [.02, .08, .20, .70]), (19, 24, [.45, .35, .15, .05])]
TR = ''
for a, b, w in SEG: TR += ''.join(r.choices('.-+#', weights=w)[0] for _ in range((b - a) * 360))
LV2.append(text_lv('2-15', '通訊線路的一天', TR))
LV2.append(text_lv('2-16', '日本筆友的來信', ROMAJI))
# challenge A
LV2.append(lv('2-17', '第一頻道，請再說一次', list('ABCDEFGHIJKLMNOPQRSTUVWXYZ'), data='A', challenge=True))   # 資料在 multi/2-17.py
# words.txt：macOS /usr/share/dict/words 的小寫單字，存一份才不受機器影響
ws = [x for x in open(f'{SP}/words.txt').read().split('\n') if x.isalpha() and x.islower()]
WORDS = '\n'.join(ws[::40][:2000])
LV2.append(text_lv('2-18', '用過的字', WORDS, challenge=True))
ITAL = render('LETTER', 1, 2, slant=2, pad=1)
ITALIC = '\n'.join(ITAL) + '\n'
LV2.append(text_lv('2-19', '斜斜的霓虹燈', ITALIC, challenge=True))
MIX = BANNER + '\n'.join(BENF.split('\n')[:120]) + '\n' + '\n\n'.join(HUFFMAN.split('\n\n')[:3]) + '\n' + '\n'.join(IDX[:30]) + '\n' + SRV[:1200] + '\n'
LV2.append(text_lv('2-20', '船長的資料夾', MIX, challenge=True))
# challenge E: Unix pack style
def pack(text):
    b = text.encode(); cnt = {}
    for c in b: cnt[c] = cnt.get(c, 0) + 1
    h = [(f, c, c) for c, f in sorted(cnt.items())]; heapq.heapify(h)
    depth = {c: 0 for c in cnt}; tie = 256; mem = {}
    items = [(f, c, [c]) for f, c, _ in h]; heapq.heapify(items)
    while len(items) > 1:
        a = heapq.heappop(items); bb = heapq.heappop(items)
        for c in a[2] + bb[2]: depth[c] += 1
        heapq.heappush(items, (a[0] + bb[0], tie, a[2] + bb[2])); tie += 1
    assert len(cnt) > 1 and max(depth.values()) < 32
    order = sorted(cnt, key=lambda c: (depth[c], c)); code = 0; prevl = depth[order[0]]; codes = {}
    for i, c in enumerate(order):
        if i: code = (code + 1) << (depth[c] - prevl)
        prevl = depth[c]; codes[c] = format(code, f'0{prevl}b')
    bits = format(len(cnt), '08b') + ''.join(format(c, '08b') + format(depth[c], '05b') for c in order) + ''.join(codes[c] for c in b)
    return bits, len(cnt), max(depth.values())
PK, nd, ml = pack(LEDGER)
packgz = len(zlib.compress(int(PK.ljust((len(PK)+7)//8*8,'0'),2).to_bytes((len(PK)+7)//8,'big'),9))*8
LV2.append(lv('2-21', '船長收著的封包', ['0', '1'], data=PK, stars=[packgz, gz(LEDGER), 4500], challenge=True))

# ================= write =================
# 多筆版本：multi/<id>.py 有 cases() 和 SYM 的話，換掉原本那一筆
import importlib.util
for L in LV1 + LV2:
    f = f'{SP}/multi/{L["id"]}.py'
    if not os.path.exists(f): continue
    spec = importlib.util.spec_from_file_location('m' + L['id'].replace('-', '_'), f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    L.pop('data', None); L['cases'] = m.cases(); L['sym'] = list(m.SYM); L['shared'] = True
    L['gzip'] = sum(gz(t) for t in L['cases'])

# 三星 = 作者解再容許一點小失誤（作者 2026-12-15 決定）：多 5%，至少 32 bits（約一兩行多寫的程式），
# 但最多到和二星差距的一半；給了 univ（萬用解的下限，見 universal_check.py）時也不能超過它。
def star3(s, univ=None):
    if None in s: return s
    slack = min(max(round(s[2] * 0.05), 32), (s[1] - s[2]) // 2)
    if univ is not None and univ > s[2]: slack = min(slack, univ - 1 - s[2])
    return [s[0], s[1], s[2] + slack]

def univ_bound(L):   # 和 universal_check.py 同一個式子；步數擋得住萬用解、或真亂數（1-10）時不設限
    ts = L['cases'] if 'cases' in L else [L['data']]
    if L['id'] == '1-10' or sum(map(len, ts)) * 10 > L.get('limit', 5_000_000): return None
    bits = 0.0
    for t in ts:
        cnt = {}
        for i, c in enumerate(t):
            bits += math.log2((i + len(L['sym'])) / (cnt.get(c, 0) + 1)); cnt[c] = cnt.get(c, 0) + 1
    return 390 + math.ceil(bits)

# 實測的星數與步數上限（stars/ch*.json，每題三份作者解量出來的）蓋過上面的暫定值
LIMIT_FIX = {'1-6': 20_000_000}   # 二星的笨模擬要 1,270 萬步，留點空間
for fn in ('ch1', 'ch2a', 'ch2b'):
    if not os.path.exists(f'{SP}/stars/{fn}.json'): continue
    S = json.load(open(f'{SP}/stars/{fn}.json')); lim = S.pop('limit', {})
    if os.path.exists(f'{SP}/stars/{fn}_limits.json'): lim = {**json.load(open(f'{SP}/stars/{fn}_limits.json')), **lim}
    for L in LV1 + LV2:
        if L['id'] in lim: L['limit'] = LIMIT_FIX.get(L['id'], lim[L['id']])
        if L['id'] in S: L['stars'] = star3(S[L['id']], univ_bound(L))
from earth import build as earth_build
LV1.append(earth_build())   # 1-12：劇情題，不計分
LV1[-1]['gzip'] = gz(LV1[-1]['data'])
from twinkle import build as twinkle_build
TW = twinkle_build(); TW['gzip'] = gz(TW['data'])
LV2.insert(next(i for i, L in enumerate(LV2) if L['id'] == '2-8') + 1, TW)   # 2-23：第二章中間的劇情題，主線過 8 題才開（after）
from targets import build as targets_build
TG = targets_build(); TG['gzip'] = gz(TG['data'])
LV2.append(TG)   # 2-24：第二章結尾的劇情題，主線全過才開
# ================= Chapter 3（圖片） =================
# 資料由 ch3/gen.py 產生；星數和步數上限是 ch3/run.py 用作者解量出來的（stars/ch3.json）。
sys.path.insert(0, W); sys.path.insert(0, SP + '/ch3')
import engine as _engine, gen as ch3gen
S3 = json.load(open(f'{SP}/stars/ch3.json')) if os.path.exists(f'{SP}/stars/ch3.json') else {}
for G in ch3gen.build():
    L = {'id': G['id'], 'name': G['name'], 'en': G['en'], 'image': G['image'], 'tol': G['tol'],
         'stars': star3(S3.get(G['id'], [None, None, None])), 'challenge': G.get('challenge', False)}
    for k in ('limit', 'elimit'):
        if k in G: L[k] = G[k]
    if 'cases' in G: L['cases'] = [_engine.pack_target(c) for c in G['cases']]; L['shared'] = True
    else: L['data'] = _engine.pack_target(G['data'])
    LV3.append(L)
from lowpoly import build as attach_build
AT = attach_build(); AT['data'] = _engine.pack_target(AT['data']); AT.update(stars=[None, None, None], challenge=False)
LV3.append(AT)   # 3-19：第三章結尾的劇情題，主線全過才開
# ================= Chapter 4（影片） =================
# 資料由 ch4/gen.py 產生（image 多了 frames，data 是所有幀攤平接起來）；星數和步數上限是 ch4/run.py 量的（stars/ch4.json），三星的放寬和第三章一樣。
import importlib.util as _iu
_s4 = _iu.spec_from_file_location('ch4gen', SP + '/ch4/gen.py'); ch4gen = _iu.module_from_spec(_s4); _s4.loader.exec_module(ch4gen)
S4 = json.load(open(f'{SP}/stars/ch4.json')) if os.path.exists(f'{SP}/stars/ch4.json') else {}
for G in ch4gen.build():
    L = {'id': G['id'], 'name': G['name'], 'en': G['en'], 'image': G['image'], 'tol': G['tol'],
         'stars': star3(S4.get(G['id'], [None, None, None])), 'challenge': G.get('challenge', False)}
    for k in ('limit', 'elimit'):
        if k in G: L[k] = G[k]
    L['data'] = _engine.pack_target(G['data'])
    LV4.append(L)
from occult import build as occult_build
OC = occult_build(); OC['gzip'] = gz(OC['data'])
LV4.append(OC)   # 4-10：第四章結尾的劇情題，主線全過才開
# ================= Chapter 5（聲音） =================
# 資料由 ch5/gen.py 產生（image 多了 sound：w = 取樣數、h = 聲道數，8 kHz、8-bit）；星數和步數上限是 ch5/run.py 量的（stars/ch5.json）。
_s5 = _iu.spec_from_file_location('ch5gen', SP + '/ch5/gen.py'); ch5gen = _iu.module_from_spec(_s5); _s5.loader.exec_module(ch5gen)
S5 = json.load(open(f'{SP}/stars/ch5.json')) if os.path.exists(f'{SP}/stars/ch5.json') else {}
LV5 = []
for G in ch5gen.build():
    L = {'id': G['id'], 'name': G['name'], 'en': G['en'], 'image': G['image'], 'tol': G['tol'],
         'stars': star3(S5.get(G['id'], [None, None, None])), 'challenge': G.get('challenge', False)}
    if ch5gen.info(G['id']): L['info'] = ch5gen.info(G['id'])   # 錄音標籤（format 分頁）
    for k in ('limit', 'elimit'):
        if k in G: L[k] = G[k]
    L['data'] = _engine.pack_target(G['data'])
    LV5.append(L)
# ================= Chapter 6（往外） =================
# 劇情章：6-1 到 6-6 一題接一題開（prev），只有挑戰題「百科」計分。relay 題的資料要節點的狀態（HEARD）才解得出來，直接存，不走 levelgen。
sys.path.insert(0, SP + '/ch6')
from ch6.texts import HEARD, ENCYCLOPEDIA
from ch6.story import build as ch6_story
from ch6.reply import build as ch6_reply
LV6 = ch6_story() + [ch6_reply()]
for L in LV6:
    L['gzip'] = gz(L['data'])
    rl = _engine.Relay(HEARD + L.get('taught', ''), L['sym']) if L.get('relay') else None   # 6-6：加上地球教節點的   # 題目自己的 decoder 解自己的 blob，要得到 data
    out, _ = _engine.run_program(L['dec'], [int(c) for c in ''.join(L['blob'].split())], L['sym'], L.get('limit', 5_000_000), relay=rl)
    assert ''.join(L['sym'][i] for i in out) == L['data'], L['id']
LV6[0]['heard'] = HEARD   # 節點聽過的東西只存一份，畫面判定 relay 題時帶上
S6 = json.load(open(f'{SP}/stars/ch6.json')) if os.path.exists(f'{SP}/stars/ch6.json') else {}
LV6.append(dict(text_lv('6-7', '百科', ENCYCLOPEDIA, stars=star3(S6.get('6-7', [None, None, None])), challenge=True), en='Encyclopedia', limit=100_000_000))
# 資料的指紋：資料換了，舊的最佳成績就不算數（index.html 比對 ver）
import hashlib
for L in LV1 + LV2 + LV3 + LV4 + LV5 + LV6:   # 圖片、影片題的 data／cases 是壓縮過的像素；容許值也算進去（換了就不是同一題）。文字題的雜湊維持原樣，不然舊存檔的最佳成績會被清掉
    key = [L['sym'], L.get('data'), L.get('cases')] if 'image' not in L else [L['image'], L.get('tol'), L.get('data'), L.get('cases')]
    L['ver'] = hashlib.sha1(json.dumps(key, ensure_ascii=False).encode()).hexdigest()[:8]
# 第三、四章由產生器算得出來的圖片和影片不寫進 levels.js：只記 gen（每一筆的指紋），瀏覽器用 levelgen.py 即時產生（ver 已經照原本的資料算好）
import levelgen
GEN = set(levelgen.ids())
for L in LV3 + LV4 + LV5:
    if L['id'] not in GEN: continue
    multi = 'cases' in L
    L['gen'] = {'sha': [levelgen.sha(_engine.load_target(x)) for x in (L['cases'] if multi else [L['data']])], **({'multi': True} if multi else {})}
    L.pop('cases', None); L.pop('data', None)
for lst in (LV1, LV2):   # 圖片題（第三章）沒有符號表
    for L in lst:
        for t in ([L['data']] if 'data' in L else L['cases']):
            assert set(t) <= set(L['sym']), (L['id'], set(t) - set(L['sym']))
# 第一、二章：資料不寫進 levels.js，改放一份作者解（decoder + pack），瀏覽器跑 decoder 得到資料（levelgen.text_cases）。
# 每題從三份作者解裡挑 levels.js 壓縮後最小的；比原本的資料大、或解一次要超過 0.15 秒（CPython，不計步）的不用。
import time as _time
def author_src(L, sol):
    multi = 'cases' in L; data = [[L['sym'].index(c) for c in d] for d in (L['cases'] if multi else [L['data']])]
    enc = sol.get('encoder', '').strip()
    if not enc:
        text = sol.get('blob', ''); lines = text.split('\n') if multi else [text]
        bits = sol.get('bits'); bits = all(set(''.join(x.split())) <= {'0', '1'} for x in lines) if bits is None else bits
        if bits:
            v = [[int(c) for c in ''.join(x.split())] for x in lines] if multi else [int(c) for c in ''.join(lines[0].split())]
            enc = 'pack = ' + repr(v)
        else:   # 手寫的文字 pack：和 judge 一樣，多筆時一行一份，第一行共用
            shared, per = lines[0], ((lines[1:] + [''] * len(data))[:len(data)] if multi else None)
            return {'dec': sol['decoder'], 'shared': levelgen.pack_enc(shared), **({'per': [levelgen.pack_enc(p) for p in per]} if multi else {})}
    prog, shared, per, _ = _engine.run_encoder(enc, data if multi else data[0], sol['decoder'], multi)
    return {'dec': prog, 'shared': levelgen.pack_enc(shared), **({'per': [levelgen.pack_enc(p) for p in per]} if multi else {})}
SRC_LOG = []
for L in LV1 + LV2:
    if not os.path.isdir(f'{SP}/stars/{L["id"]}'): continue
    multi = 'cases' in L; T = L['cases'] if multi else [L['data']]
    base = len(zlib.compress(json.dumps(L, ensure_ascii=False, separators=(",", ":")).encode(), 9)); best = None
    for n in (1, 2, 3):
        src = author_src(L, json.load(open(f'{SP}/stars/{L["id"]}/{n}.json')))
        t0 = _time.time(); got = levelgen.text_cases(src, L['sym']); dt = _time.time() - t0
        assert got == T, (L['id'], n)
        M = {k: v for k, v in L.items() if k not in ('data', 'cases')}; M['src'] = src
        M['gen'] = {'sha': [levelgen.sha_text(t) for t in T], **({'multi': True} if multi else {})}
        size = len(zlib.compress(json.dumps(M, ensure_ascii=False, separators=(",", ":")).encode(), 9))
        if dt < 0.15 and size < base and (best is None or size < best[0]): best = (size, n, M, dt)
    SRC_LOG.append((L['id'], base, best and best[0], best and best[1], best and round(best[3], 3)))
    if best: L.clear(); L.update(best[2])
for L in LV3:   # 3-19：照片由這一題自己的 dec 解 blob 得到；blob 打包成 base64
    if L['id'] != '3-19': continue
    b64, n = levelgen.bits_pack(L['blob']); assert levelgen.bits_unpack(b64, n) == L['blob']
    px = _engine.load_target(L['data']); assert bytes(levelgen.run_dec(L['dec'], L['blob'])) == px
    L['gen'] = {'sha': [levelgen.sha(px)], 'dec': True}
    L['blob64'], L['blobN'] = b64, n; L.pop('blob'); L.pop('data')
for L in LV1 + LV2 + LV3 + LV4 + LV5 + LV6:   # 文字的劇情題：資料就是自己的 dec 解自己的 blob
    if 'dec' not in L or 'blob' not in L or 'data' not in L or 'image' in L or 'lang' in L: continue   # 分語言的（2-23）換語言時整份資料跟著換，照舊存
    rl = {'relay': HEARD + L.get('taught', '')} if L.get('relay') else {}   # 第六章：瀏覽器帶上節點聽過的（index.html genPacked 一樣）
    assert levelgen.text_cases({'dec': L['dec'], 'blob': L['blob'], **rl}, L['sym']) == [L['data']], L['id']
    L['gen'] = {'sha': [levelgen.sha_text(L['data'])], 'dec': True}; L.pop('data')
def dump(L): return '    ' + json.dumps(L, ensure_ascii=False, separators=(',', ':'))
from ch0 import build as ch0_build
LV0 = ch0_build()   # 第零章：只教寫程式，不計分（free）
for L in LV0: L['ver'] = hashlib.sha1(json.dumps([L['sym'], L['data']], ensure_ascii=False).encode()).hexdigest()[:8]
js = '// generated by make_levels.py — do not edit by hand\nconst LEVELS = {\n'
for k, lst in (('0', LV0), ('1', LV1), ('2', LV2), ('3', LV3), ('4', LV4), ('5', LV5), ('6', LV6)):
    js += f"  '{k}': [\n" + ',\n'.join(dump(L) for L in lst) + '\n  ],\n'
js += '};\n'
open(OUT, 'w', encoding='utf-8').write(js)
if __name__ == '__main__':
    print(f'pack: {nd} distinct bytes, max code len {ml}, bits {len(PK)}; base64 gzip {g64}')
    for lst in (LV1, LV2):
        for L in lst:
            ts = [L['data']] if 'data' in L else L.get('cases', [])   # 換成作者解的（src）不印字數
            print(f"{L['id']:5s} {L['name']:8s} chars={sum(map(len,ts)):7d} syms={len(L['sym']):3d} gzip={L['gzip']:7d} stars={L['stars']}")
    for r in SRC_LOG: print('src', *r)
    print(os.path.getsize(OUT), 'bytes')
