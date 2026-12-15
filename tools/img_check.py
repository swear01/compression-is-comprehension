# 第三章（圖片題）的萬用解檢查：萬用解不能拿三星。只讀 levels.js。
# 萬用解 = 不看懂這張圖、拿來就用的做法。每一種都用「理想的自適應編碼」估大小的下限（PPM-C 式：每個上下文各自邊解邊數，
# 新值付跳脫的錢再付 8 bits），再加上 decoder 的估計大小。真的寫出來只會更大，所以下限都超過三星門檻就安全。
#   raw0   不看鄰居，數每個值出現幾次                                  decoder 約 390 bits（第二章的萬用解）
#   left   上下文 = 左邊的值                                           約 450
#   leftup 上下文 = (左, 上)                                           約 500
#   med    MED 預測（3-7 教的），殘差再用 raw0                          約 600
#   medctx MED 殘差，上下文 = 局部梯度分 4 級                           約 750
#   有損題另外：
#   near   近無損：MED 加殘差量化到 2k+1 的倍數（3-8 教的），k 取過得了門檻的最大值，殘差用 medctx      約 750
#   down   降解析度 f 倍（區塊平均、放大時照抄），小圖用 med                                        約 600
#   quant  每個值各自量化成 q 階（不預測），再用 left／leftup，q 取過得了門檻的最大值                       約 500
#   jpeg   8×8 DCT、均勻量化、(run, level) 用理想自適應編碼；24-bit 轉 YCbCr 4:2:0                约 2,700（實測）
# 某一題教的就是某一種時，那一種不算萬用解（EXCLUDE）。
# 用法：python3 -I tools/img_check.py [題號 …]
import os, sys, re, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import levelgen   # 第三、四章的圖片影片由產生器即時算
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ROOT)
import engine
PROG = {'raw0': 390, 'left': 450, 'leftup': 500, 'med': 600, 'medctx': 750, 'near': 750, 'down': 600, 'quant': 500, 'jpeg': 2700}
EXCLUDE = {'3-7': {'med', 'medctx'}, '3-8': {'med', 'medctx', 'near'}, '3-14': {'jpeg'}}


class PPM:
    def __init__(self, alpha=256): self.t = {}; self.bits = 0.0; self.alpha = alpha
    def code(self, ctx, s):
        c = self.t.setdefault(ctx, {}); n = sum(c.values()) if c else 0; d = len(c)
        if s in c: self.bits += math.log2((n + d) / c[s])
        else: self.bits += (math.log2((n + d) / d) if d else 0) + math.log2(self.alpha)
        c[s] = c.get(s, 0) + 1


def nbrs(img, w, h, s, i):   # 同一個通道的 左、上、左上；出界當 0
    px = i // s; x = px % w; y = px // w
    a = img[i - s] if x else 0; b = img[i - s * w] if y else 0; c = img[i - s - s * w] if x and y else 0
    return a, b, c


def med(a, b, c):
    if c >= max(a, b): return min(a, b)
    if c <= min(a, b): return max(a, b)
    return a + b - c


def lossless_models(cases, w, h, s):
    out = {}
    for name in ('raw0', 'left', 'leftup', 'med', 'medctx'):
        m = PPM()
        for img in cases:
            for i, v in enumerate(img):
                a, b, c = nbrs(img, w, h, s, i); ch = i % s
                if name == 'raw0': m.code(ch, v)
                elif name == 'left': m.code((ch, a), v)
                elif name == 'leftup': m.code((ch, a, b), v)
                else:
                    r = (v - med(a, b, c)) & 255
                    g = abs(a - c) + abs(b - c); q = 0 if g == 0 else 1 if g < 4 else 2 if g < 16 else 3
                    m.code((ch,) if name == 'med' else (ch, q), r)
        out[name] = PROG[name] + math.ceil(m.bits)
    return out


def ok(tol, a, b, fmt): se, mx, n = engine.img_error(bytes(a), bytes(b), fmt); return engine.tol_ok(tol, se, mx, n)


def near(img, w, h, s, k):   # 回傳 (重建的圖, 量化後殘差的 list, 上下文)
    rec = [0] * len(img); res = []; q = 2 * k + 1
    for i, v in enumerate(img):
        a, b, c = nbrs(rec, w, h, s, i); p = med(a, b, c); e = v - p
        qe = (e + k) // q if e >= 0 else -((-e + k) // q)
        r = min(255, max(0, p + qe * q)); rec[i] = r
        g = abs(a - c) + abs(b - c); res.append(((i % s, 0 if g == 0 else 1 if g < 4 else 2 if g < 16 else 3), qe))
    return rec, res


def lossy_near(cases, w, h, s, tol, fmt):
    best = None
    for k in range(1, 40):
        m = PPM(); good = True
        for img in cases:
            rec, res = near(img, w, h, s, k)
            if not ok(tol, img, rec, fmt): good = False; break
            for ctx, e in res: m.code(ctx, e)
        if not good: break
        best = PROG['near'] + math.ceil(m.bits)   # k 越大越小（大致上）；取過得了的最大 k
    return best


def lossy_down(cases, w, h, s, tol, fmt):
    best = None
    for f in (2, 4, 8, 16):
        if w % f or h % f: break
        smalls = []; good = True
        for img in cases:
            sw, sh = w // f, h // f; sm = [0] * (sw * sh * s)
            for yy in range(sh):
                for xx in range(sw):
                    for ch in range(s):
                        t = sum(img[((yy * f + j) * w + xx * f + i) * s + ch] for j in range(f) for i in range(f))
                        sm[(yy * sw + xx) * s + ch] = (t + f * f // 2) // (f * f)
            rec = [sm[(((i // s) // w // f) * sw + ((i // s) % w) // f) * s + i % s] for i in range(len(img))]
            if not ok(tol, img, rec, fmt): good = False; break
            smalls.append(sm)
        if not good: break
        best = lossless_models(smalls, w // f, h // f, s)['med'] - PROG['med'] + PROG['down']
    return best


def lossy_quant(cases, w, h, s, tol, fmt):
    best = None
    for q in range(2, 129):
        qs = []; good = True
        for img in cases:
            qv = [v // q for v in img]; rec = [min(255, x * q + (min(q, 256 - x * q) - 1) // 2) for x in qv]
            if not ok(tol, img, rec, fmt): good = False; break
            qs.append(qv)
        if not good: break
        r = lossless_models(qs, w, h, s); best = min(r['left'], r['leftup']) - 50
    return best


def dct_basis():
    return [[(math.sqrt(.5) if u == 0 else 1) * math.cos((2 * x + 1) * u * math.pi / 16) / 2 for x in range(8)] for u in range(8)]
B8 = dct_basis()
ZIG = sorted(((u, v) for u in range(8) for v in range(8)), key=lambda p: (p[0] + p[1], p[1] if (p[0] + p[1]) % 2 else p[0]))


def plane_jpeg(P, w, h, q, m, ctx):   # 一個通道的平面（list of rows），回傳重建
    rec = [[0.0] * w for _ in range(h)]
    for by in range(0, h, 8):
        for bx in range(0, w, 8):
            blk = [[P[by + y][bx + x] - 128 for x in range(8)] for y in range(8)]
            tmp = [[sum(B8[u][x] * blk[y][x] for x in range(8)) for u in range(8)] for y in range(8)]
            co = [[sum(B8[v][y] * tmp[y][u] for y in range(8)) for u in range(8)] for v in range(8)]
            qc = [[round(co[v][u] / (q if u + v else max(1, q / 2))) for u in range(8)] for v in range(8)]
            run = 0
            for (v, u) in ZIG:
                lv = qc[v][u]
                if lv == 0 and (u or v): run += 1; continue
                m.code((ctx, 'rl'), (min(run, 15), min(abs(lv).bit_length(), 15))); m.bits += abs(lv).bit_length() - (1 if lv else 0) + (1 if lv else 0); run = 0
            m.code((ctx, 'rl'), 'eob')
            dq = [[qc[v][u] * (q if u + v else max(1, q / 2)) for u in range(8)] for v in range(8)]
            tmp = [[sum(B8[v][y] * dq[v][u] for v in range(8)) for u in range(8)] for y in range(8)]
            for y in range(8):
                for x in range(8): rec[by + y][bx + x] = sum(B8[u][x] * tmp[y][u] for u in range(8)) + 128
    return rec


def lossy_jpeg(cases, w, h, s, tol, fmt):
    if w % 16 or h % 16: return None
    best = None
    for q in (2, 3, 4, 6, 8, 11, 16, 22, 32, 45, 64, 90):
        m = PPM(); good = True
        for img in cases:
            if s == 1:
                P = [[img[y * w + x] for x in range(w)] for y in range(h)]
                if fmt == 'rgb332':   # 8-bit 色：三個通道各自做
                    chans = [[[engine.EXPAND332[img[y * w + x]][c] for x in range(w)] for y in range(h)] for c in range(3)]
                    recs = [plane_jpeg(ch, w, h, q, m, c) for c, ch in enumerate(chans)]
                    def back(v): return max(0, min(255, round(v)))
                    rec = []
                    for y in range(h):
                        for x in range(w):
                            r, g, b = (back(recs[c][y][x]) for c in range(3))
                            rec.append(min(range(256), key=lambda k: sum((p - t) ** 2 for p, t in zip(engine.EXPAND332[k], (r, g, b)))))
                else:
                    R = plane_jpeg(P, w, h, q, m, 0); rec = [max(0, min(255, round(R[y][x]))) for y in range(h) for x in range(w)]
            else:
                Y = [[0.0] * w for _ in range(h)]; Cb = [[0.0] * (w // 2) for _ in range(h // 2)]; Cr = [[0.0] * (w // 2) for _ in range(h // 2)]
                for y in range(h):
                    for x in range(w):
                        r, g, b = img[3 * (y * w + x):3 * (y * w + x) + 3]
                        Y[y][x] = .299 * r + .587 * g + .114 * b
                        Cb[y // 2][x // 2] += (-.168736 * r - .331264 * g + .5 * b) / 4 + 32
                        Cr[y // 2][x // 2] += (.5 * r - .418688 * g - .081312 * b) / 4 + 32
                RY = plane_jpeg(Y, w, h, q, m, 0); RB = plane_jpeg(Cb, w // 2, h // 2, q, m, 1); RR = plane_jpeg(Cr, w // 2, h // 2, q, m, 2)
                rec = []
                for y in range(h):
                    for x in range(w):
                        yy, cb, cr = RY[y][x], RB[y // 2][x // 2] - 128, RR[y // 2][x // 2] - 128
                        rec += [max(0, min(255, round(v))) for v in (yy + 1.402 * cr, yy - .344136 * cb - .714136 * cr, yy + 1.772 * cb)]
            if not ok(tol, img, rec, fmt): good = False; break
        if not good: break
        best = PROG['jpeg'] + math.ceil(m.bits)
    return best


def check(L, pixels):
    sp = L['image']; w, h, s = sp['w'], sp['h'], engine.FORMATS[sp['fmt']]
    res = lossless_models(pixels, w, h, s)
    if engine.parse_tol(L.get('tol'))[0] != 'lossless':
        res['near'] = lossy_near(pixels, w, h, s, L['tol'], sp['fmt'])
        res['down'] = lossy_down(pixels, w, h, s, L['tol'], sp['fmt'])
        res['quant'] = lossy_quant(pixels, w, h, s, L['tol'], sp['fmt']) if sp['fmt'] != 'rgb332' else None
        res['jpeg'] = lossy_jpeg(pixels, w, h, s, L['tol'], sp['fmt'])
    return {k: v for k, v in res.items() if v is not None and k not in EXCLUDE.get(L['id'], ())}


if __name__ == '__main__':
    js = open(os.path.join(ROOT, 'levels.js'), encoding='utf-8').read()
    js = re.sub(r"^  '(\d)':", r'  "\1":', js[js.index('{'):js.rindex('}') + 1], flags=re.M).replace('],\n}', ']\n}')
    want = sys.argv[1:]; bad = 0
    for L in (L for ch in levelgen.levels_json(js).values() for L in ch if 'image' in L and (not want or L['id'] in want)):
        px = [list(engine.load_target(x)) for x in (L['cases'] if 'cases' in L else [L['data']])]
        res = check(L, px); k, u = min(res.items(), key=lambda kv: kv[1]); three = L['stars'][2]
        good = three is not None and u > three; bad += not good
        print(f"{L['id']:5s} 萬用解最小 {k:6s} {u:7d}  三星 {three}  {'OK' if good else '萬用解可能拿三星'}   " + ' '.join(f'{a}={b}' for a, b in res.items()))
    print('all ok' if not bad else f'{bad} problem(s)'); raise SystemExit(bool(bad))
