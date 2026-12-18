# Unicode 字元名稱查詢（"\N{名稱}"）和 NFKC 正規化（非 ASCII 的變數名），結果和 CPython 3.12（網頁版 Pyodide，Unicode 15.0）一樣。
# 資料在 _unicode.bin（desktop/runtime/tools/make_unicode.py 產生），第一次用到才讀。MicroPython 沒有 unicodedata。
import zlib

_D = None


def _load():
    global _D
    if _D is None:
        import sys
        here = __file__.rsplit('/', 1)[0] if '/' in __file__ else '.'
        with open(here + '/_unicode.bin', 'rb') as f: raw = zlib.decompress(f.read()).decode('ascii')
        names, unified, decomp, ccc, comp = raw.split('\0')
        N = {}
        for ln in names.split('\n'):
            n, cp = ln.split(';'); N[n] = int(cp, 16)
        U = [tuple(int(x, 16) for x in r.split('-')) for r in unified.split(',')]
        D = {}
        for ln in decomp.split('\n'):
            k, v = ln.split(':'); D[int(k, 16)] = [int(x, 16) for x in v.split()]
        C = {}
        for ln in ccc.split('\n'):
            k, v = ln.split(':'); C[int(k, 16)] = int(v)
        P = {}
        for ln in comp.split('\n'):
            k, v = ln.split(':'); a, b = k.split(); P[(int(a, 16), int(b, 16))] = int(v, 16)
        _D = (N, U, D, C, P)
    return _D


# 諺文音節（公式算，和 CPython 的 unicodedata 一樣）
_SB, _LB, _VB, _TB, _LC, _VC, _TC = 0xAC00, 0x1100, 0x1161, 0x11A7, 19, 21, 28
_NC = _VC * _TC
_JL = ('G', 'GG', 'N', 'D', 'DD', 'R', 'M', 'B', 'BB', 'S', 'SS', '', 'J', 'JJ', 'C', 'K', 'T', 'P', 'H')
_JV = ('A', 'AE', 'YA', 'YAE', 'EO', 'E', 'YEO', 'YE', 'O', 'WA', 'WAE', 'OE', 'YO', 'U', 'WEO', 'WE', 'WI', 'YU', 'EU', 'YI', 'I')
_JT = ('', 'G', 'GG', 'GS', 'N', 'NJ', 'NH', 'D', 'L', 'LG', 'LM', 'LB', 'LS', 'LT', 'LP', 'LH', 'M', 'B', 'BS', 'S', 'SS', 'NG', 'J', 'C', 'K', 'T', 'P', 'H')


def _syl(s, i, tab):   # 最長的那個（和 CPython 的 find_syllable 一樣）
    best, pos = -1, -1
    for k, t in enumerate(tab):
        if len(t) > best and s[i:i + len(t)] == t: best, pos = len(t), k
    return max(best, 0), pos


def lookup(name):
    """名稱 → 字元；查不到回傳 None。一般名稱和別名不分大小寫（ASCII），諺文音節和 CJK 統一表意文字要照大寫寫。"""
    if name.startswith('HANGUL SYLLABLE '):
        i = 16
        n, L = _syl(name, i, _JL); i += n
        n, V = _syl(name, i, _JV); i += n
        n, T = _syl(name, i, _JT); i += n
        if L >= 0 and V >= 0 and T >= 0 and i == len(name): return chr(_SB + (L * _VC + V) * _TC + T)
        return None
    if name.startswith('CJK UNIFIED IDEOGRAPH-'):
        h = name[22:]
        if len(h) not in (4, 5) or any(c not in '0123456789ABCDEF' for c in h): return None
        v = int(h, 16)
        return chr(v) if any(a <= v <= b for a, b in _load()[1]) else None
    up = ''.join(chr(ord(c) - 32) if 'a' <= c <= 'z' else c for c in name)
    cp = _load()[0].get(up)
    return None if cp is None else chr(cp)


def nfkc(s):
    if all(ord(c) < 128 for c in s): return s
    N, U, D, C, P = _load()
    d = []   # 完全分解（相容）
    for ch in s:
        o = ord(ch)
        if _SB <= o < _SB + _LC * _NC:
            i = o - _SB; d.append(_LB + i // _NC); d.append(_VB + i % _NC // _TC)
            if i % _TC: d.append(_TB + i % _TC)
        else: d.extend(D.get(o, (o,)))
    i = 0   # 標準排序：連續的組合字元照 ccc 穩定排序
    while i < len(d):
        if C.get(d[i], 0):
            j = i
            while j < len(d) and C.get(d[j], 0): j += 1
            d[i:j] = sorted(d[i:j], key=lambda x: C.get(x, 0)); i = j
        else: i += 1
    res = []; st = -1; last = -1   # 合成；last：起始字之後最後一個字的 ccc，-1 = 緊接著起始字
    for o in d:
        cc = C.get(o, 0)
        if st >= 0 and (last == -1 or 0 < last < cc):
            s0 = res[st]; c = None
            if _LB <= s0 < _LB + _LC and _VB <= o < _VB + _VC: c = _SB + ((s0 - _LB) * _VC + o - _VB) * _TC
            elif _SB <= s0 < _SB + _LC * _NC and (s0 - _SB) % _TC == 0 and _TB < o < _TB + _TC: c = s0 + o - _TB
            else: c = P.get((s0, o))
            if c is not None: res[st] = c; continue
        if cc == 0: st = len(res); last = -1
        else: last = cc
        res.append(o)
    return ''.join(chr(x) for x in res)
