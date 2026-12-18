# 第三、四、五章的圖片、影片和聲音不存在 levels.js 裡，改由產生器（ch3/gen.py、ch4/gen.py）即時算出來。
# 瀏覽器（Pyodide）和 Python 工具都用這個檔：make(id) 產生一題的像素，打包成 levels.js 原本的格式（base64(zlib)），
# 並附上每一筆的指紋（sha256 前 16 字），和 levels.js 記下的 gen.sha 比對，對不上就是資料變了。
# 產生器只用 random.Random(固定種子) 和 math；Pyodide（WebAssembly）在每個瀏覽器算出來都一樣，
# tests/test_levelgen.py 會確認 CPython 和 Pyodide 產生的每一題都和記下的指紋相同。
import os, sys, json, zlib, base64, hashlib, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
if os.path.dirname(HERE) not in sys.path: sys.path.append(os.path.dirname(HERE))   # engine.py（瀏覽器裡是 /game）
SKIP = {'3-10'}   # 3-10 是有劇情意義的照片（clip64.txt），照舊存在 levels.js
# 劇情題 3-19（附件）：照片本來就是用這一題自己的 decoder（dec）和 blob 存的，levels.js 只放 blob（bits 打包成 base64），
# 像素由 dec 解 blob 得到（make(id, dec, blob)）。dec 用遊戲語言寫，和 Python 語意一樣，這裡直接用 Python 跑（不計步，比較快）。


def _load(ch):
    p = os.path.join(HERE, ch, 'gen.py')
    if ch == 'ch3' and os.path.join(HERE, 'ch3') not in sys.path: sys.path.insert(0, os.path.join(HERE, 'ch3'))   # font.py
    s = importlib.util.spec_from_file_location('levelgen_' + ch, p); m = importlib.util.module_from_spec(s); s.loader.exec_module(m)
    return m


_MODS = {}
def _funcs():
    if not _MODS:
        for ch in ('ch3', 'ch4', 'ch5'):
            m = _load(ch)
            for f in m.LEVELS:
                _MODS[f.__name__[3:].replace('_', '-')] = (ch, f)
    return _MODS


def ids(): return [i for i in _funcs() if i not in SKIP]
def source(id): return _funcs()[id][0]
def raw(id):   # 這一題的每一筆像素（list of list of 0–255）
    G = _funcs()[id][1]()
    return G['cases'] if 'cases' in G else [G['data']]
def pack(px): return base64.b64encode(zlib.compress(bytes(px), 9)).decode('ascii')   # 和 engine.pack_target 一樣
def sha(px): return hashlib.sha256(bytes(px)).hexdigest()[:16]


def bits_pack(blob):   # '0'/'1' 的文字（可以有換行）→ (base64, bit 數)；高位在前，最後補 0
    b = ''.join(blob.split()); n = len(b)
    return base64.b64encode(int(b + '0' * (-n % 8) or '0', 2).to_bytes((n + 7) // 8, 'big')).decode('ascii'), n
def bits_unpack(b64, n):   # 反過來，排成每行 64 個（和 levels.js 原本的 blob 一樣；index.html 的 blobText 同一個做法）
    s = ''.join(f'{x:08b}' for x in base64.b64decode(b64))[:n]
    return '\n'.join(s[i:i + 64] for i in range(0, n, 64))
def run_plain(dec, pack, env=None):   # 遊戲語言的 decoder 用一般的 Python 跑（不插樁、不計步，快很多）：環境和 engine._exec 一樣，函式庫先放
    import engine
    g = {'__builtins__': {}, 'range': range, 'len': len, 'abs': abs, 'int': int, 'min': min, 'max': max, 'pack': pack, **(env or {})}
    exec(''.join(engine.LIBSRC.values()).replace('p = [0]', '_p = [0]').replace('p[0]', '_p[0]'), g)   # 和 engine._LIBCODE 一樣改名，decoder 用 p 也不會撞到
    exec(dec, g)
    return g
def run_dec(dec, blob):   # 題目自己的 decoder 解 blob，回傳攤平的 img
    g = run_plain(dec, [int(c) for c in ''.join(blob.split())])
    out, st = [], [g['img']]
    while st:
        v = st.pop()
        if isinstance(v, list): st.extend(reversed(v))
        else: out.append(v)
    return out


# 第一、二章（文字題）：levels.js 不放資料，放一份作者解（src：decoder 和 pack），載入時跑 decoder 得到資料，和 gen.sha 比對。
# 文字的劇情題（1-12、2-24、4-10；分語言的 2-23 照舊）的資料就是題目自己的 dec 解自己的 blob（gen.dec），src 是 {dec, blob}。
# pack 是字串（{"s": …}）或非負整數的 list（{"w": 每個幾 bits, "n": 個數, "b": base64}）；多筆時 shared 是共用的，per 是每一筆的。
def pack_enc(v):
    if isinstance(v, str): return {'s': v}
    w = max(1, max(v, default=0).bit_length()); n = len(v); t = ''.join(format(x, f'0{w}b') for x in v)
    return {'w': w, 'n': n, 'b': bits_pack(t)[0]}
def pack_dec(o):
    if 's' in o: return o['s']
    w, n = o['w'], o['n']; mask = (1 << w) - 1; out = []; acc = k = 0   # 高位在前，每 w bits 一個數（不切字串：MicroPython 的字串切片是 O(n)）
    for x in base64.b64decode(o['b']):
        acc = acc << 8 | x; k += 8
        while k >= w and len(out) < n:
            k -= w; out.append(acc >> k & mask)
        acc &= (1 << k) - 1
    return out
def text_cases(src, sym):   # 回傳每一筆的資料（字串）
    import engine
    shared = [int(c) for c in ''.join(src['blob'].split())] if 'blob' in src else pack_dec(src['shared'])   # blob：劇情題自己的 0/1 文字
    per = [pack_dec(p) for p in src['per']] if 'per' in src else [None]
    out = []
    for p in per:
        env = {'relay': engine.Relay(src['relay'], sym)} if 'relay' in src else None   # 第六章：節點聽過的文字（每一筆重新開始）
        g = run_plain(src['dec'], engine.join_pack(shared, p) if p is not None else shared, env)
        out.append(''.join(sym[i] for i in engine._symbols(g['data'], sym)))
    return out
def sha_text(t): return hashlib.sha256(t.encode('utf-8')).hexdigest()[:16]
def make_text(src, sym):   # 給瀏覽器：src、sym 是 JSON 字串；回傳 JSON {texts: [...], sha: [...]}
    T = text_cases(json.loads(src), json.loads(sym))
    return json.dumps({'texts': T, 'sha': [sha_text(t) for t in T]}, ensure_ascii=False)


def make(id, dec=None, blob=None):   # 給瀏覽器：回傳 JSON {packed: [...], sha: [...]}
    cs = [run_dec(dec, blob)] if dec is not None else raw(id)
    return json.dumps({'packed': [pack(c) for c in cs], 'sha': [sha(c) for c in cs]})


# 快速體驗第三章：題目給的 pack 不存在 easy.js，由 encoder 分頁顯示的那份 encoder（encView）跑這一題的圖片產生（不計步，和 run_plain 一樣），
# 和 easy.js 記下的指紋（packSha）比對。回傳 JSON {given: pack 的 JSON 文字（多筆時是 [共用, 每筆…]）, sha}。
def easy_pack(enc, packed, multi, spec=''):   # packed：這一題每一筆的 base64(zlib)（JSON 字串）；multi：多筆；spec：影片題的 image（JSON），encoder 的 img 照正式題一樣分成每一幀
    import engine
    cs = [list(engine.load_target(x)) for x in json.loads(packed)]
    sp = json.loads(spec) if spec else {}
    snd = bool(sp.get('sound'))   # 聲音題：encoder 的變數叫 snd，多聲道時是每個聲道一個 list
    if sp.get('frames', 1) > 1 or snd and sp.get('h', 1) > 1: cs = [engine.split_frames(c, sp) for c in cs]
    g = {'__builtins__': {}, 'range': range, 'len': len, 'abs': abs, 'int': int, 'min': min, 'max': max, 'str': str, 'program': '', 'snd' if snd else 'img': cs if multi else cs[0]}
    exec(''.join(engine.LIBSRC.values()).replace('p = [0]', '_p = [0]').replace('p[0]', '_p[0]'), g)
    exec(enc, g)
    b = g['pack']
    if multi and len(b) == len(cs): b = [[]] + b
    t = json.dumps(b, separators=(',', ':'))
    return json.dumps({'given': t, 'sha': hashlib.sha256(t.encode('ascii')).hexdigest()[:16]})


def fill(L, heard=''):   # 給 Python 工具：levels.js 讀進來的一題，有 gen 就補上 data／cases（打包過的字串），並核對指紋；heard：第六章節點聽過的（存在 6-1）
    if 'blob64' in L: L['blob'] = bits_unpack(L.pop('blob64'), L.pop('blobN'))
    if 'gen' in L and 'image' not in L:   # 文字題：跑作者解，或劇情題自己的 dec
        src = L.pop('src') if 'src' in L else {'dec': L['dec'], 'blob': L['blob'], **({'relay': heard + L.get('taught', '')} if L.get('relay') else {})}
        T = text_cases(src, L['sym']); g = L.pop('gen')
        assert [sha_text(t) for t in T] == g['sha'], (L['id'], g['sha'])
        if g.get('multi'): L['cases'] = T
        else: L['data'] = T[0]
        return L
    g = L.get('gen')
    if not g: return L
    cs = [run_dec(L['dec'], L['blob'])] if g.get('dec') else raw(L['id']); got = [sha(c) for c in cs]
    assert got == g['sha'], (L['id'], got, g['sha'])
    P = [pack(c) for c in cs]
    if g.get('multi'): L['cases'] = P
    else: L['data'] = P[0]
    return L


def levels_json(js):   # 給 Python 工具：levels.js 的 JSON 文字 → dict，產生器的題目補好 data／cases
    D = json.loads(js)
    heard = next((L['heard'] for ch in D.values() for L in ch if 'heard' in L), '')
    for ch in D.values():
        for L in ch: fill(L, heard)
    return D
