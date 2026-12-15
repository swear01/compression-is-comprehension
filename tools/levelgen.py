# 第三、四章的圖片和影片不存在 levels.js 裡，改由產生器（ch3/gen.py、ch4/gen.py）即時算出來。
# 瀏覽器（Pyodide）和 Python 工具都用這個檔：make(id) 產生一題的像素，打包成 levels.js 原本的格式（base64(zlib)），
# 並附上每一筆的指紋（sha256 前 16 字），和 levels.js 記下的 gen.sha 比對，對不上就是資料變了。
# 產生器只用 random.Random(固定種子) 和 math；Pyodide（WebAssembly）在每個瀏覽器算出來都一樣，
# tests/test_levelgen.py 會確認 CPython 和 Pyodide 產生的每一題都和記下的指紋相同。
import os, sys, json, zlib, base64, hashlib, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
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
        for ch in ('ch3', 'ch4'):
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
    return base64.b64encode(int(b.ljust((n + 7) // 8 * 8, '0') or '0', 2).to_bytes((n + 7) // 8, 'big')).decode('ascii'), n
def bits_unpack(b64, n):   # 反過來，排成每行 64 個（和 levels.js 原本的 blob 一樣；index.html 的 blobText 同一個做法）
    s = ''.join(f'{x:08b}' for x in base64.b64decode(b64))[:n]
    return '\n'.join(s[i:i + 64] for i in range(0, n, 64))
def run_dec(dec, blob):   # 題目自己的 decoder 解 blob，回傳攤平的 img
    import engine
    g = {'pack': [int(c) for c in ''.join(blob.split())]}
    exec(''.join(engine.LIBSRC.values()) + dec, g)   # 函式庫先放，decoder 自己 def 的同名函式蓋過去
    out, st = [], [g['img']]
    while st:
        v = st.pop()
        if isinstance(v, list): st.extend(reversed(v))
        else: out.append(v)
    return out


def make(id, dec=None, blob=None):   # 給瀏覽器：回傳 JSON {packed: [...], sha: [...]}
    cs = [run_dec(dec, blob)] if dec is not None else raw(id)
    return json.dumps({'packed': [pack(c) for c in cs], 'sha': [sha(c) for c in cs]})


def fill(L):   # 給 Python 工具：levels.js 讀進來的一題，有 gen 就補上 data／cases（打包過的字串），並核對指紋
    if 'blob64' in L: L['blob'] = bits_unpack(L.pop('blob64'), L.pop('blobN'))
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
    for ch in D.values():
        for L in ch: fill(L)
    return D
