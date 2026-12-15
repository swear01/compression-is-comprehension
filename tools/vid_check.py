# 第四章（影片題）的萬用解檢查：萬用解不能拿三星。只讀 levels.js（也可以由 ch4/uni.py 直接拿產生器的輸出）。
# 和 img_check.py 一樣用「理想的自適應編碼」（PPM-C 式）估碼長的下限，再加估計的 decoder 大小。
#   第三章的萬用解（每一幀當一張圖，幀和幀之間共用統計）：raw0、left、leftup、med、medctx；有損題另有 near、down、quant、jpeg
#   幀間（4-1 教的，之後每一題都算萬用解）：
#     prev     上下文 = 前一幀同一個位置的值                                      decoder 約 500
#     tdiff    和前一幀的差，上下文 = (左邊的差, 上面的差) 各分 3 級                约 650
#     t3d      預測 = 前一幀 + (左 − 前一幀的左)，殘差用局部梯度分級的上下文        约 750
#     tnear    有損題：和前一幀（重建後）的差量化到 2k+1 的倍數，k 取過得了門檻的最大值   约 750
#   lz       第二章的往回抄：LZMA（raw，最強的設定）的實際大小，加 decoder 約 1,500
# 某一題教的就是某一種時，那一種不算萬用解（EXCLUDE）。有損的萬用解每一幀各自要過門檻（比整段影片一起算嚴一點）。
# 用法：python3 -I tools/vid_check.py [題號 …]
import os, sys, re, json, math, lzma
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import levelgen   # 第三、四章的圖片影片由產生器即時算
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ROOT); sys.path.insert(0, os.path.join(ROOT, 'tools'))
import engine, img_check
from img_check import PPM, med
PROG = {'prev': 500, 'tdiff': 650, 't3d': 750, 'tnear': 750, 'lz': 1500}
TEMPORAL = {'prev', 'tdiff', 't3d', 'tnear'}
EXCLUDE = {'4-1': TEMPORAL}


def lvl(d): return 0 if d == 0 else 1 if abs(d) < 4 else 2 if abs(d) < 16 else 3


def temporal(frames, w, h, s):
    out = {}
    for name in ('prev', 'tdiff', 't3d'):
        m = PPM(); prev = [0] * len(frames[0])
        for f in frames:
            D = [f[i] - prev[i] for i in range(len(f))]
            for i, v in enumerate(f):
                px = i // s; x = px % w; y = px // w; ch = i % s
                if name == 'prev': m.code((ch, prev[i]), v); continue
                dl = D[i - s] if x else 0; du = D[i - s * w] if y else 0
                if name == 'tdiff': m.code((ch, lvl(dl), lvl(du)), D[i] & 255); continue
                a = f[i - s] if x else 0; b = f[i - s * w] if y else 0; c = f[i - s - s * w] if x and y else 0
                p = max(0, min(255, prev[i] + dl)); g = abs(a - c) + abs(b - c)
                m.code((ch, lvl(dl), 0 if g == 0 else 1 if g < 4 else 2 if g < 16 else 3), (v - p) & 255)
            prev = f
        out[name] = PROG[name] + math.ceil(m.bits)
    return out


def tnear(frames, w, h, s, tol, fmt):
    best = None; whole = [v for f in frames for v in f]
    for k in range(1, 60):
        q = 2 * k + 1; m = PPM(); prev = [0] * len(frames[0]); rec_all = []
        for f in frames:
            rec = [0] * len(f); E = [0] * len(f)
            for i, v in enumerate(f):
                px = i // s; x = px % w; y = px // w
                e = v - prev[i]; qe = (e + k) // q if e >= 0 else -((-e + k) // q)
                rec[i] = min(255, max(0, prev[i] + qe * q)); E[i] = qe
                m.code((i % s, lvl(E[i - s] if x else 0), lvl(E[i - s * w] if y else 0)), qe)
            prev = rec; rec_all += rec
        se, mx, n = engine.img_error(bytes(whole), bytes(rec_all), fmt)
        if not engine.tol_ok(tol, se, mx, n): break
        best = PROG['tnear'] + math.ceil(m.bits)
    return best


def lz(frames):
    raw = bytes(v for f in frames for v in f)
    b = lzma.compress(raw, format=lzma.FORMAT_RAW, filters=[{'id': lzma.FILTER_LZMA2, 'preset': 9 | lzma.PRESET_EXTREME}])
    return 8 * len(b) + PROG['lz']


def check(L, data):
    sp = L['image']; w, h, s = sp['w'], sp['h'], engine.FORMATS[sp['fmt']]; n = w * h * s
    frames = [list(data[k:k + n]) for k in range(0, len(data), n)]
    IL = {'id': L['id'], 'image': {k: sp[k] for k in ('w', 'h', 'fmt')}, 'tol': L.get('tol')}
    res = img_check.check(IL, frames)
    res.update(temporal(frames, w, h, s)); res['lz'] = lz(frames)
    if engine.parse_tol(L.get('tol'))[0] != 'lossless': res['tnear'] = tnear(frames, w, h, s, L['tol'], sp['fmt'])
    return {k: v for k, v in res.items() if v is not None and k not in EXCLUDE.get(L['id'], ())}


if __name__ == '__main__':
    js = open(os.path.join(ROOT, 'levels.js'), encoding='utf-8').read()
    js = re.sub(r"^  '(\d)':", r'  "\1":', js[js.index('{'):js.rindex('}') + 1], flags=re.M).replace('],\n}', ']\n}')
    want = sys.argv[1:]; bad = 0
    for L in (L for ch in levelgen.levels_json(js).values() for L in ch if 'image' in L and L['image'].get('frames', 1) > 1 and (not want or L['id'] in want)):
        res = check(L, list(engine.load_target(L['data']))); k, u = min(res.items(), key=lambda kv: kv[1]); three = L['stars'][2]
        good = three is not None and u > three; bad += not good
        print(f"{L['id']:5s} 萬用解最小 {k:6s} {u:7d}  三星 {three}  {'OK' if good else '萬用解可能拿三星'}   " + ' '.join(f'{a}={b}' for a, b in res.items()))
    print('all ok' if not bad else f'{bad} problem(s)'); raise SystemExit(bool(bad))
