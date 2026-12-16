# 第三章結尾的劇情題「附件」：信天翁號佇列最後的那張合照，用多邊形存。
# 資料只放形狀：每塊的輪廓頂點、材質、疊的順序。光、自己的暗面、邊緣光、投在下層的影子都由 decoder 算：
# 整張圖只有一個光源（艙門裡的螢幕），每塊照著光的方向平移自己就知道哪裡照得到。三張臉共用同一張臉型。
# 用法：python3 -I tools/ch3/lowpoly.py [out.png] 畫一張並印出 bits；build() 給 make_levels.py。
import os, sys, math
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(os.path.dirname(HERE)))
from common import Bits, zz

W = 256
# 材質：暗面、本色、邊緣光、暗面寬（像素）、邊緣光寬
MATS = {
    'hull':  (18, 26, 34, 0, 0),
    'void':  (6, 6, 6, 0, 0),
    'glow':  (10, 13, 16, 0, 0),
    'metal': (46, 84, 150, 3, 1),
    'cloth': (52, 92, 140, 6, 1),
    'cloth2': (70, 110, 150, 3, 1),
    'skin':  (124, 178, 218, 5, 1),
    'hair':  (22, 38, 84, 3, 1),
    'ink':   (22, 22, 22, 0, 0),
    'white': (228, 228, 228, 0, 0),
    'badge': (96, 128, 160, 1, 1),
    'lip':   (96, 96, 96, 0, 0),
    'seam':  (54, 54, 54, 0, 0),
    'zip':   (140, 140, 140, 0, 0),
    'tape':  (150, 170, 190, 1, 1),
}
MN = list(MATS)
LIGHT = (-7, 14)   # 往光的方向（1/16 像素）：螢幕在前面偏左下

def hexa(x, y, r, n=6, a0=0.0): return [(x + r * math.cos(a0 + 2 * math.pi * i / n), y + r * math.sin(a0 + 2 * math.pi * i / n)) for i in range(n)]

# 物件：一串 (材質, 投影距離, 頂點)；座標是像素，存成整數
OBJ = {}
def obj(name, shapes): OBJ[name] = [(m, c, [(round(x), round(y)) for x, y in pts]) for m, c, pts in shapes]

# ---- 臉：三個人共用，以臉的中心為原點，正面朝前
obj('face', [
    ('skin', 0, [(-9,20),(9,20),(10,40),(-10,40)]),                                  # 脖子
    ('skin', 0, [(-21,-24),(21,-24),(23,0),(17,17),(7,28),(-3,30),(-13,23),(-21,6)]),
    ('skin', 0, [(1,3),(4,12),(-1,12)]),                                             # 鼻子
])
obj('eyes', [('ink', 0, [(ex-7,-3),(ex-1,-6),(ex+6,-4),(ex+5,-1),(ex-2,0)]) for ex in (-12, 9)]
    + [('white', 0, [(ex-3,-5),(ex-1,-5),(ex-2,-3)]) for ex in (-12, 9)])
obj('sly', [s for ex in (-12, 9) for s in (('white', 0, [(ex-7,-3),(ex,-6),(ex+7,-3),(ex,0)]),
                                           ('ink', 0, [(ex-7,-3),(ex-3,-5),(ex-1,-1),(ex-6,-1)]),
                                           ('hair', 0, [(ex-8,-6),(ex,-8),(ex+8,-5),(ex,-5)]))])
obj('browsA', [('ink', 0, [(-20,-11),(-5,-12),(-5,-10),(-19,-9)]), ('ink', 0, [(4,-12),(18,-11),(18,-9),(4,-10)])])
obj('browsB', [('ink', 0, [(-20,-13),(-6,-15),(-5,-13),(-19,-11)]), ('ink', 0, [(3,-15),(17,-14),(17,-12),(3,-13)])])
obj('mouthA', [('lip', 0, [(-7,20),(7,20),(7,22),(-7,22)])])
obj('mouthB', [('lip', 0, [(-7,19),(0,21),(7,17),(8,18),(0,23),(-7,21)])])
obj('mouthC', [('lip', 0, [(-6,20),(0,19),(6,20),(0,22)])])
obj('hairA', [
    ('hair', 2, [(-28,-20),(-24,-34),(-10,-42),(10,-42),(26,-32),(30,-14),(24,-20),(20,-10),(14,-22),(6,-12),(2,-24),(-8,-14),(-12,-24),(-20,-12)]),
])
obj('backA', [('hair', 0, [(-26,-26),(-16,-40),(4,-44),(24,-36),(30,-18),(28,2),(-28,2)])])
obj('hairB', [
    ('hair', 2, [(-26,-18),(-22,-34),(-4,-44),(18,-40),(30,-24),(32,-4),(26,-12),(20,-26),(10,-16),(8,-28),(-4,-14),(-8,-28),(-18,-8)]),
    ('hair', 2, [(28,-20),(32,-4),(36,18),(28,4)]),
])
obj('backB', [('hair', 0, [(-28,-30),(0,-40),(28,-30),(34,0),(36,30),(30,52),(22,40),(20,10),(-20,10),(-24,44),(-32,56),(-36,26),(-34,-4)])])
obj('hairC', [('hair', 2, [(-26,-14),(-22,-30),(-6,-38),(14,-36),(28,-26),(30,-6),(24,-14),(12,-20),(-4,-18),(-16,-12)])])
obj('backC', [('hair', 0, [(-30,-26),(-46,-44),(-26,-38),(-20,-52),(-6,-42),(4,-58),(12,-42),(28,-54),(26,-36),(44,-40),(32,-20),(40,-4),(26,-6),(30,8),(-30,8),(-40,-8),(-28,-14)])])
obj('phones', [
    ('metal', 1, [(-26,-24),(-30,-6),(-24,-6),(-20,-20),(0,-30),(20,-20),(24,-6),(30,-6),(26,-24),(0,-36)]),
    ('metal', 1, [(-32,-10),(-24,-12),(-22,8),(-30,10)]),
    ('metal', 1, [(24,-12),(32,-10),(30,10),(22,8)]),
    ('tape', 0, [(-33,-2),(-21,-4),(-21,0),(-33,2)]),
])
obj('badge', [('badge', 0, hexa(0, 0, 6, 8)), ('ink', 0, [(-4,1),(0,-3),(4,1),(0,-1)])])
obj('bg', [
    ('hull', 0, [(0,0),(256,0),(256,256),(0,256)]),
    ('void', 0, hexa(128, 128, 116, 24, math.pi / 24)),
    ('glow', 0, [(40,256),(70,150),(128,130),(186,150),(216,256)]),
])
# 倒著的那個（C）：腳從上面出去，兩手抓著橫過艙門的扶手
obj('C', [
    ('metal', 2, [(66,28),(190,28),(190,35),(66,35)]),
    ('cloth', 3, [(104,-4),(152,-4),(158,26),(154,60),(102,60),(98,26)]),
    ('cloth', 2, [(102,46),(88,30),(98,24),(112,40)]),
    ('cloth', 2, [(154,46),(168,30),(158,24),(146,40)]),
    ('skin', 1, hexa(90, 30, 6, 5, 0.4)), ('skin', 1, hexa(166, 30, 6, 5, 0.2)),
])
# 右邊那個（B）的手：肩膀 → 手肘在中間的空位 → 手藏在左邊那人的頭後面，兩根手指比兔耳朵
obj('arm', [
    ('cloth', 0, [(156,206),(148,190),(124,166),(114,178),(140,208)]),
    ('cloth', 0, [(114,178),(124,166),(100,128),(88,134)]),
    ('skin', 0, [(80,106),(72,86),(74,80),(78,80),(85,104)]),
    ('skin', 0, [(89,104),(94,80),(98,80),(99,86),(94,106)]),
    ('skin', 0, [(78,104),(98,102),(100,120),(80,122)]),
])
obj('A', [
    ('cloth', 3, [(14,256),(22,208),(48,192),(74,198),(104,190),(130,206),(136,256)]),
    ('seam', 0, [(24,216),(60,220),(100,218),(132,222),(132,225),(100,221),(60,223),(24,219)]),
    ('seam', 0, [(24,236),(60,240),(100,238),(132,242),(132,245),(100,241),(60,243),(24,239)]),
    ('zip', 0, [(62,198),(68,196),(76,256),(70,256)]),
    ('cloth2', 3, [(50,190),(70,184),(86,196),(108,186),(116,196),(88,206),(68,206),(48,200)]),
])
obj('B', [
    ('cloth', 3, [(132,256),(140,212),(160,194),(190,190),(222,196),(244,214),(250,256)]),
    ('seam', 0, [(138,224),(180,220),(214,222),(246,218),(246,221),(214,225),(180,223),(138,227)]),
    ('seam', 0, [(138,244),(180,240),(214,242),(246,238),(246,241),(214,245),(180,243),(138,247)]),
    ('zip', 0, [(184,196),(190,194),(196,256),(190,256)]),
    ('cloth2', 3, [(160,196),(182,186),(198,200),(220,188),(228,200),(200,210),(180,210),(162,204)]),
])
def ring():
    o = lambda r, a: (128 + r * math.cos(a), 128 + r * math.sin(a))
    out = [o(128, 2 * math.pi * i / 24 + math.pi / 24) for i in range(25)] + [o(116, -2 * math.pi * i / 24 + math.pi / 24) for i in range(25)]
    return [('metal', 3, out)] + [('metal', 1, hexa(*o(122, 2 * math.pi * (i + .5) / 8), 3.6, 6, 2 * math.pi * (i + .5) / 8)) for i in range(8)]
obj('ring', ring())

# 場景：物件、位置、旋轉縮放（a, b：x' = (a x - b y) / 64）
def rot(ang, sc=1.0): return round(64 * sc * math.cos(ang)), round(64 * sc * math.sin(ang))
I0 = (0, 0, 64, 0)
SCENE = [('bg', I0), ('C', I0)]
for o in ('backC', 'face', 'eyes', 'browsA', 'mouthC', 'hairC', 'phones'): SCENE.append((o, (128, 88) + rot(math.pi, .82)))
SCENE.append(('badge', (114, 40) + rot(math.pi)))
SCENE.append(('arm', I0))
SCENE.append(('A', I0)); SCENE.append(('badge', (112, 222, 64, 0)))
for o in ('backA', 'face', 'eyes', 'browsA', 'mouthA', 'hairA'): SCENE.append((o, (88, 150) + rot(0.06)))
SCENE.append(('B', I0)); SCENE.append(('badge', (224, 226, 64, 0)))
for o in ('backB', 'face', 'sly', 'browsB', 'mouthB', 'hairB'): SCENE.append((o, (184, 150) + rot(-0.2)))
SCENE.append(('ring', I0))

DECODER = """#zh 七封信，同一個附件。
#en Seven letters, the same attachment.
def num(n):
    return read(n) - (1 << n - 1)
def dz():
    v = gamma() - 1
    return -(v + 1 >> 1) if v & 1 else v >> 1
LX = num(6)
LY = num(6)
T = []
D = []
for m in range(read(5)):
    T.append([read(8), read(8), read(8)])
    D.append([read(3), read(2)])
OB = []
for k in range(read(6)):
    S = []
    for s in range(read(5)):
        m = read(4)
        c = read(3)
        n = read(6) + 2
        V = [num(10), num(10)]
        for i in range(n):
            V.append(V[-2] + dz())
            V.append(V[-2] + dz())
        S.append([m, c, V])
    OB.append(S)
M = [0] * 65536
L = [1] * 65536
A = [0] * 65536
B = [0] * 65536
def fill(V, dx, dy):
    n = len(V) >> 1
    lo = 4096
    hi = -4096
    for k in range(n):
        lo = min(lo, V[2 * k + 1])
        hi = max(hi, V[2 * k + 1])
    out = []
    for r in range(max(0, lo + dy + 7 >> 4), min(256, hi + dy + 7 >> 4)):
        c = r * 16 + 8 - dy
        X = []
        j = n - 1
        for k in range(n):
            ay = V[2 * j + 1]
            by = V[2 * k + 1]
            if (ay <= c) != (by <= c):
                x = V[2 * j] + (V[2 * k] - V[2 * j]) * (c - ay) // (by - ay) + dx
                i = len(X)
                X.append(x)
                while i and X[i - 1] > x:
                    X[i] = X[i - 1]
                    i -= 1
                X[i] = x
            j = k
        for i in range(0, len(X), 2):
            for x in range(max(0, X[i] + 7 >> 4), min(256, X[i + 1] + 7 >> 4)):
                out.append(r * 256 + x)
    return out
t = 0
for q in range(read(7)):
    S = OB[read(6)]
    ox = num(10) * 16
    oy = num(10) * 16
    a = num(8)
    b = num(8)
    for s in S:
        m = s[0]
        V = []
        for i in range(0, len(s[2]), 2):
            x = s[2][i]
            y = s[2][i + 1]
            V.append((a * x - b * y >> 2) + ox)
            V.append((b * x + a * y >> 2) + oy)
        if s[1]:
            for i in fill(V, -LX * s[1], -LY * s[1]):
                L[i] = 0
        t += 1
        d = D[m][0]
        if d:
            for i in fill(V, LX * d, LY * d):
                A[i] = t
        e = D[m][1]
        if e:
            for i in fill(V, -LX * e, -LY * e):
                B[i] = t
        for i in fill(V, 0, 0):
            M[i] = m
            L[i] = 1
            if d and A[i] != t:
                L[i] = 0
            elif e and B[i] != t:
                L[i] = 2
img = []
for i in range(65536):
    img.append(T[M[i]][L[i]])
"""


def encode(SCENE=SCENE, MATS=MATS):
    B = Bits(); num = lambda v, n: B.w(v + (1 << n - 1), n)
    num(LIGHT[0], 6); num(LIGHT[1], 6)
    B.w(len(MN), 5)
    for k in MN:
        s, b, r, d, e = MATS[k]; B.w(s, 8); B.w(b, 8); B.w(r, 8); B.w(d, 3); B.w(e, 2)
    names = [k for k in OBJ if any(k == o for o, _ in SCENE)]; B.w(len(names), 6)   # 只送這張圖用到的物件
    for nm in names:
        B.w(len(OBJ[nm]), 5)
        for m, c, pts in OBJ[nm]:
            B.w(MN.index(m), 4); B.w(c, 3); B.w(len(pts) - 3, 6)
            num(pts[0][0], 10); num(pts[0][1], 10)
            for (px, py), (x, y) in zip(pts, pts[1:]): B.gamma(zz(x - px) + 1); B.gamma(zz(y - py) + 1)
    B.w(len(SCENE), 7)
    for nm, (x, y, a, b) in SCENE:
        B.w(names.index(nm), 6); num(x, 10); num(y, 10); num(a, 8); num(b, 8)
    return B.b


def run(bits):   # 直接用 CPython 跑 decoder（和遊戲裡同一份程式，只是不計步），畫圖用
    g = {'pack': bits}; p = [0]
    def read(n):
        v = 0
        for _ in range(n): v += v + bits[p[0]]; p[0] += 1
        return v
    def gamma():
        z = 0
        while not read(1): z += 1
        return (1 << z) + read(z)
    g['read'] = read; g['gamma'] = gamma; exec(DECODER, g); return g['img']


def build():   # 給 make_levels.py：轉成 levels.js 的格式（data 是 decoder 解出來的樣子，容許值 0）
    bits = encode()
    return {'id': '3-19', 'name': '附件', 'en': 'Attachment', 'image': {'w': W, 'h': W, 'fmt': 'gray'}, 'tol': 0, 'data': run(bits),
            'limit': 10_000_000, 'free': True,
            'draw': {'kind': 'reveal',
                     'zh': '一塊一塊的多邊形從一片黑裡疊上來：圓形艙門裡三個人擠在一起，上面那個倒著抓扶手，右邊那個偷瞄著，在左邊那人頭上比了兔耳朵',
                     'en': 'Flat polygons stack up out of the dark, one by one: three people squeezed into a round hatch, the one on top upside down on a handrail, the one on the right sneaking a glance and giving the person on the left bunny ears'},
            'dec': DECODER, 'blob': '\n'.join(''.join(map(str, bits[i:i + 64])) for i in range(0, len(bits), 64)),
            'outro': '他每次都說這樣才擠得下。', 'outroEn': 'He always said that was the only way everyone would fit.'}


# ---- 3-10 剪報：同一個艙門、同一個姿勢，剛出發時拍的。四個人，中間那個也在；兔耳朵是他比的。艙門開著，後面有光。
obj('D', [
    ('cloth', 3, [(96,256),(100,222),(116,210),(140,210),(156,222),(160,256)]),
    ('zip', 0, [(126,214),(130,214),(132,256),(128,256)]),
    ('cloth2', 3, [(108,214),(122,206),(128,214),(136,206),(150,214),(136,222),(120,222)]),
])
obj('armD', [
    ('cloth', 0, [(112,222),(104,212),(96,160),(104,128),(112,132),(108,162),(120,210)]),
    ('skin', 0, [(80,106),(72,86),(74,80),(78,80),(85,104)]),
    ('skin', 0, [(89,104),(94,80),(98,80),(99,86),(94,106)]),
    ('skin', 0, [(78,104),(98,102),(108,120),(100,132),(80,122)]),
])
obj('mouthD', [('lip', 0, [(-8,18),(0,22),(8,18),(8,20),(0,25),(-8,20)]), ('white', 0, [(-6,19),(6,19),(0,22)])])
MATS_CLIP = dict(MATS, void=(70, 70, 70, 0, 0), glow=(92, 96, 100, 0, 0), hull=(40, 52, 64, 0, 0))
SCENE_CLIP = [x for x in SCENE if x[0] not in ('arm', 'ring')]
SCENE_CLIP.insert(SCENE_CLIP.index(('A', I0)), ('armD', I0))
SCENE_CLIP += [('D', I0), ('badge', (146, 236, 64, 0))] + [(o, (128, 176) + rot(0.04, .92)) for o in ('backA', 'face', 'eyes', 'browsA', 'mouthD', 'hairA')] + [('ring', I0)]


def clip64():   # 64×64、每格 0–12，給 gen.py 的 3-10 印網點
    px = run(encode(SCENE_CLIP, MATS_CLIP))
    E = [sum(px[(4 * y + j) * W + 4 * x + i] for j in range(4) for i in range(4)) / 16 for y in range(64) for x in range(64)]
    lo, hi = min(E), max(E)
    return [[round(12 * (E[y * 64 + x] - lo) / (hi - lo)) for x in range(64)] for y in range(64)]


if __name__ == '__main__':
    if sys.argv[1:] == ['--clip']:   # 重寫 tools/ch3/clip64.txt
        open(os.path.join(HERE, 'clip64.txt'), 'w').write(''.join(''.join('%x' % v for v in r) + '\n' for r in clip64())); sys.exit()
    bits = encode(); img = run(bits)
    print('pack', len(bits), 'bits;', sum(len(s) for s in OBJ.values()), 'shapes,', sum(len(p) for s in OBJ.values() for _, _, p in s), 'vertices,', len(SCENE), 'placements')
    if len(sys.argv) > 1:
        from PIL import Image
        im = Image.new('L', (W, W)); im.putdata(img); im.save(sys.argv[1]); im.resize((768, 768), Image.NEAREST).save(sys.argv[1].replace('.png', '_big.png'))
