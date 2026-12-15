# 4-8 最後一段錄影：24-bit，PSNR ≥ 32。前面學過的全部用上。
# 同一支 decoder：每一幀 1 bit 說是不是關鍵幀（4-5）。關鍵幀整張近無損 MED（3-8，每個通道各自預測）；
# 其他幀分成 8×8 的區塊（4-6），每塊一個位移、可以沿用前一幀的；旗標 m = 1 的區塊補量化過的殘差（4-7 的零行程＋值）。
# 二星：整張一個位移、沒有關鍵幀（第一幀以外都從前一幀抄）。三星：分塊、換場景時插關鍵幀。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from collections import Counter
import engine
from common import Bits, huff_table, med

DEC = """def tab(m):
    c = [0] * 66
    s = []
    for i in range(read(8)):
        c[read(4)] += 1
        s.append(read(m))
    return [c, s]
R = tab(8)
V = tab(10)
K = [0, 0]
def get():
    while K[0] == 0 and K[1] == 0:
        r = huffman(R[0], R[1])
        K[0] = r
        K[1] = r < 255
    if K[0]:
        K[0] -= 1
        return 0
    K[1] = 0
    v = huffman(V[0], V[1])
    return -(v + 1 >> 1) if v & 1 else v >> 1
def put(f, i, p):
    if p < 0:
        a = f[i - 3] if i % 192 >= 3 else 0
        b = f[i - 192] if i >= 192 else 0
        d = f[i - 195] if i % 192 >= 3 and i >= 192 else 0
        if d >= max(a, b):
            p = min(a, b)
        elif d <= min(a, b):
            p = max(a, b)
        else:
            p = a + b - d
    f[i] = min(255, max(0, p + QQ * get()))
M = [0] * 192
img = []
for t in range(TT):
    f = [0] * 12288
    if read(1):
        for i in range(12288):
            put(f, i, -1)
    else:
        g = img[t - 1]
        j = 0
        for by in range(0, 64, BB):
            for bx in range(0, 64, BB):
                if not read(1):
                    M[j] = read(4) - 8
                    M[j + 1] = read(4) - 8
                    M[j + 2] = read(1)
                dx = M[j]
                dy = M[j + 1]
                m = M[j + 2]
                j += 3
                for y in range(by, by + BB):
                    for x in range(bx, bx + BB):
                        for c in range(3):
                            i = (y * 64 + x) * 3 + c
                            if 0 <= x + dx < 64 and 0 <= y + dy < 64:
                                p = g[i + (dy * 64 + dx) * 3]
                                if m:
                                    put(f, i, p)
                                else:
                                    f[i] = p
                            else:
                                put(f, i, -1)
    img.append(f)
"""

def medp(f, i):
    a = f[i - 3] if i % 192 >= 3 else 0; b = f[i - 192] if i >= 192 else 0; d = f[i - 195] if i % 192 >= 3 and i >= 192 else 0
    return med(a, b, d)

def plan(F, B, keys):
    """每一幀的位移（用原圖找，量化步長換了也不重找）。回傳 {(t, by, bx): (dx, dy)}。"""
    mv = {}
    for t in range(1, len(F)):
        if t in keys: continue
        g, f = F[t - 1], F[t]
        for by in range(0, 64, B):
            for bx in range(0, 64, B):
                best = None; st = 1 if B == 8 else 4
                for dy in range(-8, 8):
                    for dx in range(-8, 8):
                        e = n = 0
                        for y in range(by, by + B, st):
                            for x in range(bx, bx + B, st):
                                if 0 <= x + dx < 64 and 0 <= y + dy < 64:
                                    i = (y * 64 + x) * 3 + 1; e += abs(f[i] - g[i + (dy * 64 + dx) * 3]); n += 1
                                else: e += 40; n += 1   # 抄不到的要另外付錢
                        if best is None or e < best[0]: best = (e, dx, dy)
                mv[t, by, bx] = best[1:]
    return mv

def encode(F, q, B, keys, mv):
    h = q // 2; qs = []; hdr = []; rec = []   # hdr[t]：這一幀開頭要寫的 (值, bits) 們，和 qs 交錯；用 ('q', 值) 和 ('h', 值, bits) 排成一串
    seq = []; prev = {}
    def put(f, i, p, want):
        if p < 0: p = medp(f, i)
        e = want - p; e = (e + h) // q if e >= 0 else -((-e + h) // q); seq.append(('q', e)); f[i] = min(255, max(0, p + q * e))
    for t, want in enumerate(F):
        f = [0] * 12288
        if t == 0 or t in keys:
            seq.append(('h', 1, 1))
            for i in range(12288): put(f, i, -1, want[i])
        else:
            seq.append(('h', 0, 1)); g = rec[t - 1]
            for by in range(0, 64, B):
                for bx in range(0, 64, B):
                    dx, dy = mv[t, by, bx]; worst = 0
                    for y in range(by, by + B):
                        for x in range(bx, bx + B):
                            if 0 <= x + dx < 64 and 0 <= y + dy < 64:
                                for c in range(3):
                                    i = (y * 64 + x) * 3 + c; worst = max(worst, abs(want[i] - g[i + (dy * 64 + dx) * 3]))
                    m = int(worst > h)
                    if prev.get((by, bx)) == (dx, dy, m): seq.append(('h', 1, 1))
                    else: seq += [('h', 0, 1), ('h', dx + 8, 4), ('h', dy + 8, 4), ('h', m, 1)]
                    prev[by, bx] = (dx, dy, m)
                    for y in range(by, by + B):
                        for x in range(bx, bx + B):
                            for c in range(3):
                                i = (y * 64 + x) * 3 + c
                                if 0 <= x + dx < 64 and 0 <= y + dy < 64:
                                    p = g[i + (dy * 64 + dx) * 3]
                                    if m: put(f, i, p, want[i])
                                    else: f[i] = p
                                else: put(f, i, -1, want[i])
        rec.append(f)
    return seq, [v for f in rec for v in f]

def write(seq):
    toks, run = [], 0
    for s in seq:
        if s[0] != 'q': continue
        if s[1] == 0:
            run += 1
            if run == 255: toks.append((255, None)); run = 0
        else: toks.append((run, 2 * abs(s[1]) - (s[1] < 0))); run = 0
    if run: toks.append((run, None))
    Bt = Bits(); rc = huff_table(Bt, Counter(t[0] for t in toks), 8); vc = huff_table(Bt, Counter(t[1] for t in toks if t[1] is not None), 10)
    K = [0, 0]; it = iter(toks); cur = [None]
    for s in seq:   # 照 decoder 的 get() 的時機寫 token
        if s[0] == 'h': Bt.w(s[1], s[2]); continue
        while K[0] == 0 and K[1] == 0:
            cur[0] = next(it); r_ = cur[0][0]; Bt.w(*rc[r_]); K[0] = r_; K[1] = r_ < 255
        if K[0]: K[0] -= 1
        else: K[1] = 0; Bt.w(*vc[cur[0][1]])
    return Bt.b

def best(L, B, keys):
    from gen import frames_of
    F = frames_of(L); mv = plan(F, B, keys); out = None
    for q in range(5, 61, 2):
        seq, rec = encode(F, q, B, keys, mv)
        se, mx, n = engine.img_error(bytes(L['data']), bytes(rec), 'rgb24')
        if not engine.tol_ok(L['tol'], se, mx, n): break
        b = write(seq)
        if out is None or len(b) < len(out[0]): out = (b, q)
    return out

def sols(L):
    T = L['image']['frames']
    b2, q2 = best(L, 64, set()); b3, q3 = best(L, 8, {10})
    d = DEC.replace('TT', str(T))
    return [('img = pack\n', '=img', 'raw'),
            (d.replace('QQ', str(q2)).replace('BB', '64').replace('[0] * 192', '[0] * 3'), [b2], f'one shift for the whole frame, no key frames; residual step {q2}'),
            (d.replace('QQ', str(q3)).replace('BB', '8'), [b3], f'key frame at the scene cut, 8x8 block motion with reuse, residual step {q3} only in flagged blocks')]
