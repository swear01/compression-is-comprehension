# 第四章（影片）的資料產生器。每一題一個函式，回傳 dict：id、name、en、image（多了 frames）、tol、data（所有幀攤平接起來）。
# 只用 random.Random(固定種子)，產生的資料每次都一樣。
import math, random, os, sys
import importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); CH3 = os.path.join(os.path.dirname(HERE), 'ch3')
if CH3 not in sys.path: sys.path.append(CH3)   # 第三章的 font.py
_s = importlib.util.spec_from_file_location('ch3gen', os.path.join(CH3, 'gen.py')); ch3gen = importlib.util.module_from_spec(_s); _s.loader.exec_module(ch3gen)
value_noise, terrain = ch3gen.value_noise, ch3gen.terrain   # 第三章的平滑雜訊


def clip(v): return max(0, min(255, int(round(v))))
def frames_of(L):   # 攤平的 data → 每一幀一個 list
    n = L['image']['w'] * L['image']['h'] * (3 if L['image']['fmt'] == 'rgb24' else 1)
    return [L['data'][k:k + n] for k in range(0, len(L['data']), n)]


# ---------------- 4-1 兩張星空（閃視比較） ----------------
def lv_4_1():
    r = random.Random(41); n = 128; img = [0] * (n * n); stars = []
    while len(stars) < 220:
        x, y = r.randrange(n), r.randrange(n)
        if img[y * n + x]: continue
        v = int(30 + 225 * r.random() ** 3); img[y * n + x] = v; stars.append((x, y, v))
    a = list(img); b = list(img)
    x, y, v = stars[17]; b[y * n + x] = 0; b[(y + 2) * n + x + 3] = v   # 動了一點點的那一顆（小行星）
    b[90 * n + 37] = 160                                                  # 新出現的一顆
    return dict(id='4-1', name='兩張星空', en='Two Skies', image=dict(w=n, h=n, fmt='gray', frames=2), tol=0, data=a + b)


# ---------------- 4-2 掠過地表（鏡頭平移） ----------------
PAN = [(0, 0), (3, 1), (3, 1), (2, 2), (3, 1), (4, 0), (3, -1), (2, -2), (3, -1), (3, 0), (2, 1), (3, 2)]   # 每一幀相對前一幀
def lv_4_2():
    H, r = terrain(128, 42, ((32, 1.0), (16, .5), (8, .3), (4, .2), (2, .1)))
    big = [[clip(128 + 70 * H[y][x] + r.gauss(0, 3)) for x in range(128)] for y in range(128)]
    x0, y0 = 10, 30; out = []
    for dx, dy in PAN:
        x0 += dx; y0 += dy
        out += [big[y0 + y][x0 + x] for y in range(64) for x in range(64)]
    return dict(id='4-2', name='掠過地表', en='A Pass over the Surface', image=dict(w=64, h=64, fmt='gray', frames=len(PAN)), tol=0, data=out)


# ---------------- 4-3 窗外飄過的石頭（固定背景、移動的物體） ----------------
def rock(r, w, h):   # 不規則的小石塊：遮罩加紋理，0 是透明
    cx, cy = (w - 1) / 2, (h - 1) / 2; out = []
    ph = [r.uniform(0, 6.3) for _ in range(3)]
    for y in range(h):
        row = []
        for x in range(w):
            a = math.atan2(y - cy, x - cx); rad = 1 + .18 * math.sin(3 * a + ph[0]) + .1 * math.sin(5 * a + ph[1])
            d = math.hypot((x - cx) / (w / 2), (y - cy) / (h / 2))
            row.append(clip(150 + 60 * (cx - x + cy - y) / (w + h) * 2 + r.gauss(0, 12)) or 1 if d < rad * .95 else 0)
        out.append(row)
    return out
def lv_4_3():
    n = 64; T = 16; H, r = terrain(n, 43, ((32, 1.0), (16, .5), (8, .3), (4, .2)))
    bg = [[clip(60 + 30 * H[y][x] + r.gauss(0, 3)) for x in range(n)] for y in range(n)]
    sprites = [(rock(r, 12, 10), -6, 8, 5, 1), (rock(r, 9, 9), 66, 30, -4, 1), (rock(r, 14, 11), 20, -10, 1, 5)]   # 圖、起點 x、y、每幀 dx、dy
    out = []
    for t in range(T):
        f = [row[:] for row in bg]
        for spr, x0, y0, vx, vy in sprites:   # 後面的蓋前面的
            for y, row in enumerate(spr):
                for x, v in enumerate(row):
                    X, Y = x0 + vx * t + x, y0 + vy * t + y
                    if v and 0 <= X < n and 0 <= Y < n: f[Y][X] = v
        out += [v for row in f for v in row]
    return dict(id='4-3', name='窗外飄過的石頭', en='Rocks Drifting By', image=dict(w=n, h=n, fmt='gray', frames=T), tol=0, data=out,
                meta=dict(bg=bg, sprites=sprites))


LEVELS = [lv_4_1, lv_4_2, lv_4_3]



# ---------------- 4-4 雲與雲之間（時間內插） ----------------
# 相機只錄了偶數幀；播放的時候，奇數幀是前後兩幀的平均（四捨五入），像把影片補成兩倍的幀率。
# 偶數幀：雲（兩層平滑雜訊，格點每一幀隨機走一點）加上不動的地表細節。
def lv_4_4():
    r = random.Random(44); n = 64; K = 9   # 偶數幀 9 張 → 全部 17 幀
    D, _ = terrain(n, 440, ((8, 1.0), (4, .6), (2, .35)))
    lat = {c: [[r.uniform(-1, 1) for _ in range(n // c + 2)] for _ in range(n // c + 2)] for c in (32, 16, 8)}
    amp = {32: 1.0, 16: .6, 8: .3}; sm = lambda t: t * t * (3 - 2 * t); ev = []
    for k in range(K):
        f = []
        for y in range(n):
            for x in range(n):
                v = 0
                for c, G in lat.items():
                    gx, fx = divmod(x / c, 1); gy, fy = divmod(y / c, 1); gx, gy = int(gx), int(gy); fx, fy = sm(fx), sm(fy)
                    a = G[gy][gx] + (G[gy][gx + 1] - G[gy][gx]) * fx; b = G[gy + 1][gx] + (G[gy + 1][gx + 1] - G[gy + 1][gx]) * fx
                    v += amp[c] * (a + (b - a) * fy)
                f.append(clip(120 + 55 * v + 18 * D[y][x]))
        ev.append(f)
        for c, G in lat.items():   # 雲慢慢變
            for row in G:
                for i in range(len(row)): row[i] = max(-1.3, min(1.3, row[i] + r.gauss(0, .35)))
    out = []
    for k in range(K):
        if k: out += [(a + b + 1) >> 1 for a, b in zip(ev[k - 1], ev[k])]
        out += ev[k]
    return dict(id='4-4', name='雲與雲之間', en='Between Clouds', image=dict(w=n, h=n, fmt='gray', frames=2 * K - 1), tol=30, data=out)


LEVELS.append(lv_4_4)


# ---------------- 4-5 旅途剪影（場景切換） ----------------
# 三段不同的地表，各自平移；第 6、11 幀突然換到下一段。
SCENES = [(451, 6, [(2, 1), (3, 0), (2, 1), (3, 1), (2, 0)]), (452, 5, [(-2, 2), (-3, 1), (-2, 2), (-2, 1)]), (453, 5, [(1, -2), (2, -3), (1, -2), (2, -2)])]
def lv_4_5():
    out = []
    for seed, k, mv in SCENES:
        H, r = terrain(128, seed, ((32, 1.0), (16, .5), (8, .3), (4, .2), (2, .1)))
        base = r.randrange(70, 140); amp = r.randrange(40, 80)
        big = [[clip(base + amp * H[y][x] + r.gauss(0, 3)) for x in range(128)] for y in range(128)]
        x0, y0 = 32, 32
        for t in range(k):
            if t: x0 += mv[t - 1][0]; y0 += mv[t - 1][1]
            out += [big[y0 + y][x0 + x] for y in range(64) for x in range(64)]
    return dict(id='4-5', name='旅途剪影', en='Scenes from the Journey', image=dict(w=64, h=64, fmt='gray', frames=16), tol=0, data=out)


LEVELS.append(lv_4_5)


# ---------------- 4-6 條紋行星（各區各自移動） ----------------
# 八條 8 列高的雲帶，各自以不同的速度往左或往右流（整張沒有一個共同的位移）。
BANDV = [2, -1, 3, -2, 1, -3, 2, -1]
def lv_4_6():
    n = 64; T = 16; r = random.Random(46); H, _ = terrain(256, 460, ((32, .6), (16, .5), (8, .35), (4, .25), (2, .12)))
    strips = []
    for b in range(8):
        base = 90 + 25 * (b % 3) + r.randrange(-10, 10)
        strips.append([[clip(base + 60 * H[b * 8 + y + 20][x] + r.gauss(0, 2.5)) for x in range(256)] for y in range(8)])
    out = []
    for t in range(T):
        f = []
        for y in range(n):
            b = y // 8; off = 96 - BANDV[b] * t
            f += strips[b][y % 8][off:off + n]
        out += f
    return dict(id='4-6', name='條紋行星', en='The Banded Planet', image=dict(w=n, h=n, fmt='gray', frames=T), tol=0, data=out)


LEVELS.append(lv_4_6)


# ---------------- 4-7 慢慢飄過的地面（半像素） ----------------
# 鏡頭每一幀只移半個像素（或斜著移半個像素）：先做一張兩倍解析度的地表，每一幀取 2×2 的平均，起點每次在大圖上移 1 格。
MV7 = [(1, 0), (1, 1), (1, 0), (0, 1), (1, 1), (1, 0), (1, 1), (0, 1), (1, 0), (1, 1), (1, 0), (0, 1), (1, 1), (1, 0), (1, 1)]   # 大圖上的格數 = 半個像素
def lv_4_7():
    n = 64; H, r = terrain(256, 47, ((32, 1.0), (16, .6), (8, .45), (4, .3), (2, .2)))
    hi = [[128 + 70 * H[y][x] for x in range(256)] for y in range(256)]
    ox = oy = 20; out = []
    for t in range(len(MV7) + 1):
        if t: ox += MV7[t - 1][0]; oy += MV7[t - 1][1]
        out += [clip((hi[oy + 2 * y][ox + 2 * x] + hi[oy + 2 * y + 1][ox + 2 * x] + hi[oy + 2 * y][ox + 2 * x + 1] + hi[oy + 2 * y + 1][ox + 2 * x + 1]) / 4)
                for y in range(n) for x in range(n)]
    return dict(id='4-7', name='慢慢飄過的地面', en='Drifting Ground', image=dict(w=n, h=n, fmt='gray', frames=len(MV7) + 1), tol=32, data=out)


LEVELS.append(lv_4_7)


# ---------------- 4-8 最後一段錄影（全部用上） ----------------
# 24-bit。前 10 幀：彩色的星雲，鏡頭每幀往右移 1 格，一個小探測器斜著飛過；第 10 幀起換到另一個方向的星雲，鏡頭不動，另一個探測器飛過。
def nebula(seed, n=128):
    Hs = [terrain(n, seed + k, ((32, 1.0), (16, .55), (8, .35), (4, .2)))[0] for k in range(3)]
    return [[(clip(60 + 70 * Hs[0][y][x] + 30 * Hs[1][y][x]), clip(40 + 50 * Hs[1][y][x] + 20 * Hs[2][y][x]), clip(90 + 80 * Hs[2][y][x] - 20 * Hs[0][y][x]))
             for x in range(n)] for y in range(n)]
def probe(r, w, h, col):
    out = []
    for y in range(h):
        row = []
        for x in range(w):
            d = ((x - (w - 1) / 2) / (w / 2)) ** 2 + ((y - (h - 1) / 2) / (h / 2)) ** 2
            row.append(tuple(clip(c * (1.1 - .5 * d) + r.gauss(0, 6)) for c in col) if d < 1 else None)
        out.append(row)
    return out
def lv_4_8():
    n = 64; r = random.Random(48); A = nebula(480); Bn = nebula(490); out = []
    pa = probe(r, 10, 6, (230, 220, 160)); pb = probe(r, 8, 8, (160, 230, 240))
    for t in range(16):
        if t < 10: bg, ox, oy, spr, sx, sy = A, 20 + t, 30, pa, -4 + 6 * t, 10 + 3 * t
        else: bg, ox, oy, spr, sx, sy = Bn, 40, 20, pb, 60 - 5 * (t - 10), 50 - 4 * (t - 10)
        f = [list(bg[oy + y][ox + x]) for y in range(n) for x in range(n)]
        for y, row in enumerate(spr):
            for x, c in enumerate(row):
                if c and 0 <= sx + x < n and 0 <= sy + y < n: f[(sy + y) * n + sx + x] = list(c)
        out += [v for p in f for v in p]
    return dict(id='4-8', name='最後一段錄影', en='The Last Recording', image=dict(w=n, h=n, fmt='rgb24', frames=16), tol=32, data=out, limit=20_000_000)


LEVELS.append(lv_4_8)


# ---------------- 4-9 交錯的波紋（挑戰：推論卡） ----------------
# 水面上不同方向的波互相干涉，水流讓每道波的波峰彎曲。
def lv_4_9():
    n = 64; T = 12; r = random.Random(49); out = []
    waves = [(u, v, r.uniform(-1, 1), r.uniform(0, math.tau), r.uniform(11, 22))
             for u, v in r.sample([(u, v) for u in range(1, 9) for v in range(-8, 9)], 12)]
    for t in range(T):
        for y in range(n):
            for x in range(n):
                X, Y = math.tau * x / n, math.tau * y / n
                drift = 1.1 * math.sin(X + 2 * Y + .3 * t)
                out.append(clip(128 + sum(a * math.sin(u * X + v * Y + w * t + b + drift) for u, v, w, b, a in waves)))
    return dict(id='4-9', name='交錯的波紋', en='Crossing Ripples', image=dict(w=n, h=n, fmt='gray', frames=T),
                tol=32, data=out, challenge=True)


LEVELS.append(lv_4_9)


LIMIT = {}   # 沒寫的是 10M（影片一幀幀解，比圖片題重）
def build(ids=None):
    out = []
    for f in LEVELS:
        L = f()
        if ids and L['id'] not in ids: continue
        L.setdefault('limit', LIMIT.get(L['id'], 10_000_000)); out.append(L)
    return out
