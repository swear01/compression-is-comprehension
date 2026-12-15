# 第三章（圖片）的資料產生器。每一題一個函式，回傳 dict：id、name、en、image、tol、cases（每一筆是 0–255 的 list）等。
# 只用 random.Random(固定種子)，產生的資料每次都一樣。
import math, random, os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from font import F as FONT


def c332(r, g, b): return (r << 5) | (g << 2) | b   # r, g: 0–7；b: 0–3


def upscale(rows, k):   # 小圖（list of rows）放大 k 倍，攤平
    return [v for row in rows for _ in range(k) for v in row for _ in range(k)]


# ---------------- 3-1 放大的像素畫 ----------------
SPRITES = [   # 8×8，每一格一個字，對到 PAL
    (["...WW...", "..WBBW..", "..WBBW..", ".WWWWWW.", "WWRWWRWW", "..WWWW..", ".Y....Y.", "YOY..YOY"],
     {'.': c332(0, 0, 1), 'W': c332(7, 7, 3), 'B': c332(1, 3, 3), 'R': c332(6, 1, 0), 'Y': c332(7, 6, 0), 'O': c332(7, 3, 0)}),
    (["..GGGG..", ".GGBBGG.", "GGBBBBGG", "GBBGGBBG", "GBGGGGBG", "GGBBBBGG", ".GGBBGG.", "..GGGG.."],
     {'.': c332(0, 0, 0), 'G': c332(1, 5, 1), 'B': c332(0, 2, 3)}),
    (["........", "...S....", "..SSS...", ".SSOSS..", "..SSS..s", "...S...s", "......sS", ".s....s."],
     {'.': c332(0, 0, 1), 'S': c332(7, 7, 2), 'O': c332(7, 4, 0), 's': c332(4, 4, 2)}),
]
def lv_3_1():
    cases = [upscale([[pal[c] for c in row] for row in spr], 16) for spr, pal in SPRITES]
    return dict(id='3-1', name='小小的船徽', en='Tiny Badges', image=dict(w=128, h=128, fmt='rgb332'), tol=0, cases=cases)


# ---------------- 3-2 終端機的畫面 ----------------
TERM = ["> CAMERA ON", "CAMERA 1 OK", "CAMERA 2 OK", "> FOCUS 120", "FOCUS SET", "> EXPOSE 30",
        "WAIT...", "IMAGE 0417 SAVED", "> SEND 0417", "LINK 100 BPS", "SIZE 393216", "ETA 65 MIN",
        "> COMPRESS 0417", "WORKING...", "SIZE 4096", "> _"]
def lv_3_2():
    bg, fg, hi = c332(0, 1, 0), c332(1, 6, 1), c332(6, 7, 2)
    img = [bg] * (128 * 128)
    for r, line in enumerate(TERM):
        col = hi if line.startswith('>') else fg
        for c, ch in enumerate(line):
            g = FONT[ch]
            for y in range(7):
                for x in range(5):
                    if g[y][x] == '#': img[(r * 8 + y) * 128 + 1 + c * 6 + x] = col
    return dict(id='3-2', name='終端機的畫面', en='The Terminal', image=dict(w=128, h=128, fmt='rgb332'), tol=0, data=img)


# ---------------- 3-3 校準板 ----------------
def board(x, y):
    if y < 32 and x < 32: return 255 * (((x >> 2) ^ (y >> 2)) & 1)          # 棋盤
    if y < 32: return 8 * (x - 32) if (y >> 3) & 1 else 255 - 8 * (x - 32)    # 正反的漸層條
    if x < 32: return 255 * ((((x - 16) ** 2 + (y - 48) ** 2) >> 4) & 1)      # 同心圓
    return 255 * (((x + 2 * y) >> 2) & 1)                                    # 斜線
def lv_3_3():
    return dict(id='3-3', name='校準板', en='Calibration Card', image=dict(w=64, h=64, fmt='gray'), tol=0,
                data=[board(x, y) for y in range(64) for x in range(64)])


# ---------------- 3-4 窗花 ----------------
PAL4 = [c332(1, 0, 1), c332(7, 6, 1), c332(6, 2, 0), c332(2, 4, 3), c332(7, 7, 3), c332(4, 1, 2), c332(0, 4, 2), c332(5, 6, 3)]
def tile(r):   # 32×32，上下、左右、對角線都對稱：只要 16×16 的一個三角形（0 ≤ x ≤ y < 16）
    tri = {}
    for y in range(16):
        for x in range(y + 1):
            d = (15 - x) ** 2 + (15 - y) ** 2   # 離中心的距離決定大致的顏色帶，再隨機換掉一些
            tri[x, y] = r.choice(PAL4) if r.random() < .2 else PAL4[(d // r.choice((20, 24, 28))) % 8]
    t = [[0] * 32 for _ in range(32)]
    for y in range(32):
        for x in range(32):
            a, b = min(x, 31 - x), min(y, 31 - y); a, b = min(a, b), max(a, b); t[y][x] = tri[a, b]
    return t
def lv_3_4():
    r = random.Random(34); T = [tile(r) for _ in range(4)]
    Q = [[T[(y >= 32) * 2 + (x >= 32)][y % 32][x % 32] for x in range(64)] for y in range(64)]   # 左上的 64×64：四塊不同的磚
    img = [Q[min(y, 127 - y)][min(x, 127 - x)] for y in range(128) for x in range(128)]       # 整張：左右、上下鏡射
    return dict(id='3-4', name='窗花', en='Paper Cut', image=dict(w=128, h=128, fmt='rgb332'), tol=0, data=img)


# ---------------- 3-5 色塊與直條紋 ----------------
def lv_3_5():
    r = random.Random(35); cases = []
    P5 = [c332(7, 7, 3), c332(0, 0, 0), c332(6, 1, 0), c332(1, 3, 3), c332(7, 6, 0), c332(1, 5, 1), c332(4, 4, 2), c332(5, 1, 2)]
    # 橫的長條圖：每一列一條，長度和顏色都不同，上下列沒有關係
    img = []
    for y in range(64):
        n = r.randint(4, 60); c = r.choice(P5[2:]); img += [c] * n + [P5[0]] * (64 - n)
    cases.append(img)
    # 直條紋：寬度不一
    cols = []
    while len(cols) < 64: cols += [r.choice(P5)] * r.randint(1, 7)
    cols = cols[:64]; cases.append([cols[x] for y in range(64) for x in range(64)])
    return dict(id='3-5', name='兩張旗子', en='Two Flags', image=dict(w=64, h=64, fmt='rgb332'), tol=0, cases=cases)


# ---------------- 3-6 幾何海報 ----------------
P6 = [c332(0, 0, 1), c332(7, 7, 3), c332(7, 1, 0), c332(1, 3, 3), c332(7, 6, 0), c332(1, 5, 1), c332(5, 1, 3), c332(7, 4, 0)]
def lv_3_6():
    r = random.Random(36)
    img = [P6[0]] * (128 * 128); shapes = []
    for k in range(24):
        c = P6[1 + k % 7]
        if r.random() < .5:
            cx, cy, rad = r.randrange(128), r.randrange(128), r.randint(4, 28); shapes.append(('c', cx, cy, rad, c))
            for y in range(128):
                for x in range(128):
                    if (x - cx) ** 2 + (y - cy) ** 2 < rad * rad: img[y * 128 + x] = c
        else:
            x0, y0 = r.randrange(120), r.randrange(120); x1, y1 = min(128, x0 + r.randint(6, 50)), min(128, y0 + r.randint(6, 50))
            shapes.append(('r', x0, y0, x1, y1, c))
            for y in range(y0, y1):
                for x in range(x0, x1): img[y * 128 + x] = c
    return dict(id='3-6', name='幾何海報', en='The Poster', image=dict(w=128, h=128, fmt='rgb332'), tol=0, data=img, shapes=shapes)



# ---------------- 3-7、3-8 行星 ----------------
def planet(w, R, light, bands, seed, noise=0.0, stars=6, freq=7):
    r = random.Random(seed); lx, ly, lz = light; ln = math.sqrt(lx * lx + ly * ly + lz * lz); lx, ly, lz = lx / ln, ly / ln, lz / ln
    c = (w - 1) / 2; img = [0] * (w * w)
    for _ in range(stars): img[r.randrange(w * w)] = r.randint(60, 200)
    for y in range(w):
        for x in range(w):
            dx, dy = (x - c) / R, (y - c) / R; d2 = dx * dx + dy * dy
            if d2 >= 1: continue
            dz = math.sqrt(1 - d2); lam = max(0.0, dx * lx + dy * ly + dz * lz)
            lat = math.asin(max(-1, min(1, dy)))
            band = 1 + bands * math.sin(lat * freq + 0.6 * math.sin(lat * 3 + dx))
            img[y * w + x] = 18 + 215 * lam * band / (1 + bands)
    if noise:
        img = [v + r.gauss(0, noise) if v else v for v in img]
    return [max(0, min(255, int(round(v)))) for v in img]
def lv_3_7():
    return dict(id='3-7', name='行星的明暗', en='Light and Shade', image=dict(w=64, h=64, fmt='gray'), tol=0,
                data=planet(64, 29.5, (-0.55, -0.6, 0.6), 0.18, 37), limit=10_000_000)
def lv_3_8():
    return dict(id='3-8', name='有雜訊的行星', en='A Noisy Planet', image=dict(w=64, h=64, fmt='gray'), tol='maxerr:1',
                data=planet(64, 45, (0.7, -0.5, 0.5), 0.3, 38, noise=4.0, stars=0, freq=11), limit=10_000_000)   # 近看，整張都是地表


# ---------------- 3-9 三張濾鏡照 ----------------
def lv_3_9():
    r = random.Random(39); w = 64
    tex = [[r.gauss(0, 7) for x in range(w)] for y in range(w)]   # 三個色版共用的紋理（地表）
    base = planet(w, 27.5, (-0.4, -0.5, 0.75), 0.2, 39, stars=0)
    img = []
    for y in range(w):
        for x in range(w):
            L = base[y * w + x]; t = tex[y][x] if L else 0
            for gain, off in ((1.0, 6), (0.86, 0), (0.62, 3)):
                img.append(max(0, min(255, int(round(gain * L + t + (off if L else 0) + r.gauss(0, 0.6))))))
    return dict(id='3-9', name='三張濾鏡照', en='Three Filters', image=dict(w=64, h=64, fmt='rgb24'), tol=0, data=img, limit=10_000_000)


# ---------------- 3-10 報紙上的照片 ----------------
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]
def halftone_levels():   # 32×32 的底圖，每一格是 0–48 的灰階（4×4 一格，印成 0、85、170、255 四種墨）
    base = planet(32, 13.5, (-0.3, -0.7, 0.65), 0.22, 310, stars=0)
    return [[base[y * 32 + x] * 48 // 255 for x in range(32)] for y in range(32)]
def lv_3_10():
    E = halftone_levels()
    img = [85 * ((E[y // 4][x // 4] + BAYER[y % 4][x % 4]) // 16) for y in range(128) for x in range(128)]
    return dict(id='3-10', name='報紙上的照片', en='Newspaper Photo', image=dict(w=128, h=128, fmt='gray'), tol=0, data=img, limit=10_000_000)


# ---------------- 3-11 儀表板 ----------------
def lv_3_11():
    r = random.Random(311); W = 128
    P = [[60 + 100 * math.exp(-((x - 90) ** 2 + (y - 30) ** 2) / 2500.0) + 0.4 * y for x in range(W)] for y in range(W)]
    for (x0, y0, x1, y1, a, b) in [(8, 10, 60, 60, 200, 120), (70, 70, 120, 120, 90, 210), (20, 80, 56, 116, 150, 150), (76, 14, 112, 40, 230, 180)]:
        for y in range(y0, y1):
            for x in range(x0, x1): P[y][x] = a + (b - a) * (y - y0) / (y1 - y0)
    img = [max(0, min(255, int(round(P[y][x] + r.gauss(0, 2))))) for y in range(W) for x in range(W)]   # 感測器雜訊
    return dict(id='3-11', name='儀表板', en='The Dashboard', image=dict(w=128, h=128, fmt='gray'), tol=36, data=img, limit=20_000_000)


# ---------------- 3-12 沒訊號的電視 ----------------
# 正弦用拋物線近似：t 在 0–255 一圈，h = t & 127，h·(128 − h) 是半個週期（最大 4096），後半圈翻號。
# 資料直接用這條公式產生，玩家照著寫就能完全擬合。值 = (底色·4096 + Σ A·S(fx·x + fy·y + φ)) >> 12，再加雜訊。
TV_BARS = [235, 205, 180, 150, 120, 95, 60, 30]
TV_WAVES = [(7, 3, 0, 24), (250, 11, 90, 14), (21, 252, 170, 10)]   # (fx, fy, φ, A)，fx、fy 都是 mod 256
def tv_clean(x, y):
    v = TV_BARS[x >> 4] * 4096
    for fx, fy, ph, A in TV_WAVES:
        t = (fx * x + fy * y + ph) & 255; h = t & 127; s = h * (128 - h) * A; v += -s if t & 128 else s
    return v >> 12
def lv_3_12():
    r = random.Random(312)
    img = [max(0, min(255, tv_clean(x, y) + int(round(r.gauss(0, 2))))) for y in range(128) for x in range(128)]
    return dict(id='3-12', name='沒訊號的電視', en='No Signal', image=dict(w=128, h=128, fmt='gray'), tol=35, data=img, limit=20_000_000)


# ---------------- 3-13 彩色圖表 ----------------
CHART = [(230, 40, 40), (250, 150, 20), (250, 230, 30), (60, 200, 60), (30, 160, 230), (110, 60, 220), (230, 60, 180), (40, 40, 60)]
def lv_3_13():
    r = random.Random(313); W = 128; img = []
    for y in range(W):
        for x in range(W):
            c = (245, 245, 240); dx, dy = x - 40, y - 64
            if dx * dx + dy * dy < 900: c = CHART[int((math.atan2(dy, dx) + math.pi) / (2 * math.pi) * 7) % 7]   # 圓餅圖
            for k in range(6):   # 長條圖
                bx = 78 + k * 8; hgt = [70, 40, 85, 55, 25, 60][k]
                if bx <= x < bx + 6 and 110 - hgt <= y < 110: c = CHART[k + 1]
            if y in (110, 111) and 74 <= x < 126: c = CHART[7]
            img += [max(0, min(255, int(round(v + r.gauss(0, 3))))) for v in c]   # 掃描的雜訊
    return dict(id='3-13', name='彩色圖表', en='The Chart', image=dict(w=128, h=128, fmt='rgb24'), tol=32, data=img, limit=20_000_000)


# ---------------- 3-14 地表的照片 ----------------
def value_noise(r, n, cell):   # n×n，格子大小 cell 的平滑雜訊（雙三次的 smoothstep 內插），值約在 -1..1
    g = n // cell + 2; G = [[r.uniform(-1, 1) for _ in range(g)] for _ in range(g)]
    sm = lambda t: t * t * (3 - 2 * t); out = []
    for y in range(n):
        gy, fy = divmod(y / cell, 1); gy = int(gy); fy = sm(fy); row = []
        for x in range(n):
            gx, fx = divmod(x / cell, 1); gx = int(gx); fx = sm(fx)
            a = G[gy][gx] + (G[gy][gx + 1] - G[gy][gx]) * fx; b = G[gy + 1][gx] + (G[gy + 1][gx + 1] - G[gy + 1][gx]) * fx
            row.append(a + (b - a) * fy)
        out.append(row)
    return out
def terrain(n, seed, octaves=((64, 1.0), (32, .5), (16, .3), (8, .18), (4, .1), (2, .06))):
    r = random.Random(seed); H = [[0.0] * n for _ in range(n)]
    for cell, amp in octaves:
        N = value_noise(r, n, cell)
        for y in range(n):
            for x in range(n): H[y][x] += amp * N[y][x]
    return H, r
def lv_3_14():
    n = 256; H, r = terrain(n, 314)
    for _ in range(9):   # 撞擊坑
        cx, cy, R = r.randrange(n), r.randrange(n), r.uniform(6, 26)
        for y in range(max(0, int(cy - 2 * R)), min(n, int(cy + 2 * R))):
            for x in range(max(0, int(cx - 2 * R)), min(n, int(cx + 2 * R))):
                d = math.hypot(x - cx, y - cy) / R
                if d < 1: H[y][x] -= .5 * (1 - d * d)
                elif d < 1.5: H[y][x] += .25 * (1.5 - d) * 2
    img = []
    for y in range(n):
        for x in range(n):
            h = H[y][x]; gx = H[y][min(n - 1, x + 1)] - H[y][max(0, x - 1)]; gy = H[min(n - 1, y + 1)][x] - H[max(0, y - 1)][x]
            shade = max(0.15, min(1.6, 1 + 4 * (-gx - gy)))   # 光從左上
            base = (150 + 60 * h, 110 + 45 * h, 80 + 30 * h)   # 紅褐色的岩地
            img += [max(0, min(255, int(round(c * shade)))) for c in base]
    return dict(id='3-14', name='地表的照片', en='Surface Photo', image=dict(w=256, h=256, fmt='rgb24'), tol=30, data=img,
                limit=30_000_000, elimit=60_000_000)


# ---------------- 3-15 掃描的簡報 ----------------
SLIDE = [("REPORT", 0, 2, 4), ("DAY 418", 1, 2, 22), ("CAMERA 1 OK", 0, 1, 44), ("CAMERA 2 OK", 0, 1, 56),
         ("LINK 100 BPS", 0, 1, 68), ("QUEUE 12 IMAGES", 2, 1, 80), ("SEND TIME 9 H", 2, 1, 92), ("COMPRESS FIRST", 1, 1, 104), ("THEN SEND", 1, 1, 116)]
SLIDE_FG = [(250, 250, 245), (255, 215, 40), (255, 90, 70)]
def slide_bg(x, y):   # 平滑的背景：天空色的漸層加兩團光
    g1 = math.exp(-((x - 100) ** 2 + (y - 20) ** 2) / 1800.0); g2 = math.exp(-((x - 20) ** 2 + (y - 110) ** 2) / 2500.0)
    return (20 + 40 * y / 127 + 120 * g1 + 30 * g2, 40 + 30 * y / 127 + 70 * g1 + 90 * g2, 90 + 60 * (1 - y / 127) + 20 * g1 + 60 * g2)
def lv_3_15():
    r = random.Random(315); W = 128; lab = [0] * (W * W)
    for text, col, sc, y0 in SLIDE:
        x0 = (W - (len(text) * 6 - 1) * sc) // 2
        for k, ch in enumerate(text):
            for y in range(7 * sc):
                for x in range(5 * sc):
                    if FONT[ch][y // sc][x // sc] == '#': lab[(y0 + y) * W + x0 + (k * 6) * sc + x] = col + 1
    for x in range(10, 118): lab[36 * W + x] = 3; lab[37 * W + x] = 3   # 標題底下的線
    img = []
    for i in range(W * W):
        c = SLIDE_FG[lab[i] - 1] if lab[i] else slide_bg(i % W, i // W)
        img += [max(0, min(255, int(round(v + r.gauss(0, 2))))) for v in c]
    return dict(id='3-15', name='掃描的簡報', en='A Scanned Slide', image=dict(w=128, h=128, fmt='rgb24'), tol=32, data=img, mask=lab, limit=20_000_000)


# ================= 挑戰題 =================
# ---------------- 3-16 地表的原片（無損，自然的照片） ----------------
def lv_3_16():
    n = 256; H, r = terrain(n, 316, octaves=((64, 1.0), (32, .5), (16, .3), (8, .16), (4, .07)))
    for _ in range(12):
        cx, cy, R = r.randrange(n), r.randrange(n), r.uniform(5, 30)
        for y in range(max(0, int(cy - 2 * R)), min(n, int(cy + 2 * R))):
            for x in range(max(0, int(cx - 2 * R)), min(n, int(cx + 2 * R))):
                d = math.hypot(x - cx, y - cy) / R
                if d < 1: H[y][x] -= .5 * (1 - d * d)
                elif d < 1.5: H[y][x] += .5 * (1.5 - d)
    img = []
    for y in range(n):
        for x in range(n):
            gx = H[y][min(n - 1, x + 1)] - H[y][max(0, x - 1)]; gy = H[min(n - 1, y + 1)][x] - H[max(0, y - 1)][x]
            v = (120 + 50 * H[y][x]) * max(0.2, min(1.6, 1 + 3 * (-gx - gy))) + r.gauss(0, 1)
            img.append(max(0, min(255, int(round(v)))))
    return dict(id='3-16', name='地表的原片', en='The Raw Surface', image=dict(w=256, h=256, fmt='gray'), tol=0, data=img,
                challenge=True, limit=50_000_000, elimit=100_000_000)


# ---------------- 3-17 桌面的截圖（無損，24-bit） ----------------
DOC = ["LOG 418", "CAMERA 1 OK", "CAMERA 2 OK", "LINK 100 BPS", "QUEUE 12", "SEND 9 H", "COMPRESS", "THEN SEND"]
def lv_3_17():
    r = random.Random(317); n = 256
    img = [[(int(30 + 60 * y / 255 + 30 * x / 255), int(60 + 50 * x / 255), int(110 + 80 * y / 255)) for x in range(n)] for y in range(n)]   # 桌布：平滑的漸層
    def put(x0, y0, pat):
        for y, row in enumerate(pat):
            for x, c in enumerate(row):
                if c is not None and 0 <= y0 + y < n and 0 <= x0 + x < n: img[y0 + y][x0 + x] = c
    icons = []
    for k in range(6):   # 6 種 20×20 的圖示，花花的；每種放 3 次
        base = [(r.randrange(256), r.randrange(256), r.randrange(256)) for _ in range(3)]
        icons.append([[None if (x - 9.5) ** 2 + (y - 9.5) ** 2 > 100 else tuple(max(0, min(255, base[(x // 4 + y // 5) % 3][t] + r.randint(-30, 30))) for t in range(3))
                       for x in range(20)] for y in range(20)])
    for j in range(18): put(8 + (j % 3) * 26, 8 + (j // 3) * 30, icons[j % 6] if j < 6 else icons[(j * 5) % 6])
    def window(x0, y0, w, h, lines):
        frame = [[(200, 200, 205)] * w for _ in range(h)]
        for y in range(14):
            for x in range(w): frame[y][x] = (40 + y * 6, 70 + y * 5, 150 + y * 4)   # 標題列的漸層
        for x, c in ((w - 12, (230, 80, 70)), (w - 24, (240, 200, 60)), (w - 36, (90, 190, 90))):   # 三顆按鈕
            for y in range(4, 10):
                for xx in range(x, x + 6): frame[y][xx] = c
        for y in range(16, h - 2):
            for x in range(2, w - 2): frame[y][x] = (250, 250, 248)
        for row, txt in enumerate(lines):
            for k, ch in enumerate(txt):
                for y in range(7):
                    for x in range(5):
                        if FONT[ch][y][x] == '#' and 4 + k * 6 + x < w - 2: frame[20 + row * 10 + y][4 + k * 6 + x] = (30, 30, 40)
        put(x0, y0, frame)
    window(92, 10, 150, 104, DOC)
    window(100, 130, 150, 104, DOC)   # 同一份文件開了兩次
    window(20, 196, 70, 54, DOC[:3])
    return dict(id='3-17', name='桌面的截圖', en='Desktop Screenshot', image=dict(w=256, h=256, fmt='rgb24'), tol=0,
                data=[v for row in img for c in row for v in c], challenge=True, limit=50_000_000, elimit=100_000_000)


# ---------------- 3-18 空拍的地面（有損，24-bit） ----------------
def lv_3_18():
    n = 256; H, r = terrain(n, 318, octaves=((32, .6), (16, .4), (8, .25), (4, .12), (2, .05)))
    img = []
    bld = []   # 斜放的建築：中心、半寬、半高、角度、顏色
    for _ in range(14):
        bld.append((r.uniform(20, 236), r.uniform(110, 236), r.uniform(8, 22), r.uniform(5, 14), r.choice((0.785, 0.0)),
                    (r.randint(150, 230), r.randint(140, 220), r.randint(130, 210))))
    for y in range(n):
        for x in range(n):
            if y < 96 + 10 * math.sin(x / 40):   # 天空：平滑的漸層加一團雲
                t = y / 96; cl = math.exp(-((x - 170) ** 2 / 2000 + (y - 40) ** 2 / 300))
                c = (90 + 80 * t + 120 * cl, 140 + 60 * t + 90 * cl, 220 + 20 * t + 30 * cl)
            else:
                h = H[y][x]; gx = H[y][min(n - 1, x + 1)] - H[y][max(0, x - 1)]; sh = max(.4, min(1.4, 1 + 1.25 * (-gx)))
                c = ((110 + 40 * h) * sh, (120 + 35 * h) * sh, (70 + 25 * h) * sh)
                for cx, cy, hw, hh, a, col in bld:
                    dx, dy = x - cx, y - cy; u = dx * math.cos(a) + dy * math.sin(a); v = -dx * math.sin(a) + dy * math.cos(a)
                    if abs(u) < hw and abs(v) < hh: c = tuple(k * (0.8 if u > 0 else 1.0) for k in col)   # 屋頂兩面，一面暗一點
            img += [max(0, min(255, int(round(k)))) for k in c]
    return dict(id='3-18', name='空拍的地面', en='From Above', image=dict(w=256, h=256, fmt='rgb24'), tol=34, data=img,
                challenge=True, limit=50_000_000, elimit=100_000_000)


LEVELS = [lv_3_1, lv_3_2, lv_3_3, lv_3_4, lv_3_5, lv_3_6, lv_3_7, lv_3_8, lv_3_9, lv_3_10, lv_3_11, lv_3_12, lv_3_13, lv_3_14, lv_3_15, lv_3_16, lv_3_17, lv_3_18]
def build(ids=None):
    out = []
    for f in LEVELS:
        L = f()
        if ids and L['id'] not in ids: continue
        out.append(L)
    return out
