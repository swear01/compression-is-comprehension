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
    'hull': (8, 16, 25, 0, 0),
    'void': (1, 1, 1, 0, 0),
    'metal': (17, 37, 82, 2, 1),
    'hand': (95, 162, 216, 2, 1),
    'cloth': (17, 44, 85, 7, 1),
    'cloth2': (26, 65, 115, 4, 1),
    'skin': (79, 182, 244, 7, 1),
    'hair': (11, 33, 77, 3, 1),
    'lock': (21, 56, 102, 2, 1),
    'ink': (12, 12, 12, 0, 0),
    'white': (231, 231, 231, 0, 0),
    'badge': (64, 112, 151, 1, 1),
    'lip': (54, 54, 54, 0, 0),
    'zip': (52, 108, 165, 2, 1),
    'mist': (36, 77, 84, 3, 0),
    'tape': (145, 195, 224, 1, 1),
}
MN = list(MATS)
LIGHT = (-16, 23)

def hexa(x, y, r, n=6, a0=0.0): return [(x + r * math.cos(a0 + 2 * math.pi * i / n), y + r * math.sin(a0 + 2 * math.pi * i / n)) for i in range(n)]

OBJ = {}
def obj(name, shapes): OBJ[name] = [(m, c, [(round(x), round(y)) for x, y in pts]) for m, c, pts in shapes]

# 共用頭型。領子在頸前，下巴在領前。
obj('face', [
    ('skin', 3, [(-22,-19),(-9,-29),(16,-26),(23,-10),(20,8),(14,19),(2,27),(-4,27),(-17,15),(-22,1)]),
    ('skin', 2, [(0,-4),(2,9),(-3,10)]),
])
obj('eyes', [s for x in (-11, 9) for s in (
    ('white', 0, [(x-6,0),(x+6,-1),(x+3,3),(x-3,3)]),
    ('ink', 0, [(x-6,0),(x-3,-2),(x+3,-2),(x+6,0),(x+2,0),(x+1,3),(x-2,3),(x-3,0)]))])
sly = [s for x in (-11, 9) for s in (
    ('white', 0, [(x-6,0),(x+6,-1),(x+4,4),(x-3,4)]),
    ('ink', 0, [(x-7,1),(x-4,-2),(x+4,-2),(x+7,0),(x,0),(x-1,3),(x-3,3),(x-4,0)]))]
browsA = [('hair', 1, [(-19,-7),(-14,-10),(-4,-9),(-4,-7),(-14,-8)]),
               ('hair', 1, [(3,-8),(14,-11),(18,-9),(12,-9),(4,-6)])]
obj('browsB', [('hair', 1, [(-18,-8),(-13,-11),(-5,-8),(-13,-9)]),
               ('hair', 1, [(3,-8),(11,-12),(17,-10),(11,-10)])])
mouthA = [('lip', 0, [(-8,18),(-3,16),(6,17),(7,18),(-3,18)])]
mouthB = [('lip', 0, [(-7,16),(1,17),(7,15),(9,13),(9,16),(2,18),(-4,18)])]
mouthC = [('lip', 0, [(-7,15),(1,17),(7,15),(2,19),(-4,18)])]
obj('hairA', [
    ('hair', 4, [(-22,6),(-29,-15),(-24,-14),(-27,-26),(-13,-35),(-16,-40),(3,-37),(17,-39),(14,-35),(28,-26),(25,-23),(29,-14),(21,5),(17,-14),(10,-22),(13,-13),(1,-21),(-6,-12),(-5,-18),(-16,-10),(-11,-21),(-20,-10)]),
    ('lock', 2, [(-24,-20),(-14,-31),(3,-33),(-9,-27),(-18,-16),(-15,-24)]),
])
obj('backB', [('hair', 0, [(-28,-19),(-10,-35),(20,-32),(31,-10),(36,12),(48,34),(35,25),(47,60),(19,42),(19,5),(-15,7),(-24,34),(-20,51),(-33,39),(-34,20),(-41,29),(-33,4)])])
hairB = [
    ('hair', 4, [(-27,15),(-30,-18),(-19,-33),(4,-39),(25,-31),(33,-13),(38,12),(24,-2),(12,-24),(1,-14),(5,-23),(-16,-10),(-22,1),(-19,18),(-25,8)]),
    ('lock', 2, [(-32,8),(-26,-23),(-9,-33),(10,-31),(-4,-26),(-19,-13),(-15,-21),(-26,-6)]),
    ('hair', 2, [(20,-14),(29,0),(29,24),(23,40),(24,17),(17,27),(23,7)]),
    ('lock', 2, [(16,-25),(29,-13),(34,9),(46,24),(28,13)]),
]
hairC = [('hair', 3, [(-23,7),(-32,-18),(-39,-31),(-27,-26),(-29,-38),(-16,-35),(-6,-46),(1,-38),(16,-44),(12,-36),(31,-33),(27,-23),(36,-11),(22,4),(15,-16),(5,-10),(6,-19),(-9,-13),(-16,-18)])]
phones = [
    ('zip', 1, [(-31,-7),(-28,-24),(-12,-36),(11,-36),(29,-24),(31,-6),(26,-10),(24,-21),(10,-32),(-11,-32),(-24,-21),(-26,-9)]),
    ('zip', 1, [(-35,-7),(-31,-12),(-23,-12),(-21,9),(-31,11),(-35,6)]),
    ('zip', 1, [(22,-11),(31,-10),(35,-5),(34,7),(24,11)]),
    ('tape', 0, [(-36,-4),(-21,-1),(-21,4),(-36,1)]),
]
obj('badge', [('badge', 0, hexa(0, 0, 8, 8)), ('ink', 0, [(-6,-2),(-2,-1),(0,1),(6,-3),(3,1),(0,3)])])
obj('bg', [('void', 0, [(0,0),(256,0),(256,256),(0,256)])])

# 袖子在桿後，屈指蓋住桿。
obj('C', [
    ('cloth', 0, [(91,0),(167,0),(170,36),(143,59),(117,60),(89,34)]),
    ('zip', 0, [(128,0),(131,0),(130,44),(127,44)]),
    ('skin', 0, [(121,43),(136,43),(136,65),(121,65)]),
    ('cloth2', 2, [(99,46),(116,43),(130,48),(151,41),(157,48),(137,63),(134,51),(126,53),(122,50),(120,63)]),
] + [s for sign in (-1, 1) for s in (
    ('cloth', 1, [(128+sign*x,y) for x,y in [(20,22),(33,20),(63,45),(66,55),(55,63),(42,58),(23,44)]]),
    ('cloth2', 2, [(128+sign*x,y) for x,y in [(66,55),(60,63),(50,61),(34,36),(46,29),(62,43)]]),
)] + [('metal', 1, [(48,26),(208,26),(208,31),(48,31)])])
# 四指從上方搭過桿，拇指從靠身體中線的一側反扣下緣。
for name, side in [('gripL', 1), ('gripR', -1)]:
    obj(name, [(m, c, [(side*x,y) for x,y in pts]) for m,c,pts in [
        ('hand', 1, [(-8,4),(-9,-1),(-7,-6),(-1,-8),(6,-6),(8,-2),(7,2),(5,2),(4,-3),(3,3),(1,3),(0,-3),(-1,3),(-4,3),(-5,-1),(-5,2)]),
        ('hand', 1, [(7,-2),(10,1),(9,7),(4,10),(-1,8),(-2,6),(1,4),(5,4)]),
    ]])
# B 肩、肘、腕、指根的構圖座標（z 向艙內，僅存投影輪廓）：
# (144,157,0) → (66,176,30) → (76,145,95) → (76,113,62)。
obj('raised', [
    ('cloth', 0, [(171,256),(150,202),(141,185),(129,178),(66,194),(49,176),(62,139),(89,142),(86,162),(127,142),(141,140),(160,154),(191,169),(227,163),(256,202),(256,256)]),
    ('cloth2', 1, [(113,150),(132,140),(145,142),(156,159),(139,173),(123,169)]),
])
obj('v', [
    ('hand', 0, [(-9,29),(-13,10),(-8,-2),(-13,-25),(-12,-28),(-9,-28),(-2,-5),(4,-25),(7,-26),(9,-23),(5,-2),(12,5),(9,29)]),
])
obj('body', [
    ('cloth', 0, [(-84,120),(-60,58),(-51,43),(-24,31),(15,28),(45,40),(51,56),(65,120)]),
])
obj('seams', [
    ('skin', 0, [(-11,13),(11,15),(12,39),(-15,38)]),
    ('zip', 0, [(-3,45),(0,45),(5,111),(2,111)]),
    ('ink', 0, [(-36,64),(-3,81),(48,62),(43,68),(-3,84),(-36,67)]),
])
obj('trim', [
    ('cloth2', 2, [(-41,32),(-29,17),(-19,19),(-16,29),(0,41),(23,20),(35,19),(43,33),(17,48),(0,62),(-28,49)]),
    ('cloth', 1, [(-39,54),(-31,45),(-8,55),(-1,70),(-28,62)]),
])
obj('collar', [
    ('cloth2', 2, [(-49,9),(-36,-4),(-26,3),(-20,22),(0,41),(23,20),(35,19),(43,33),(17,48),(0,62),(-32,39)]),
])
obj('breath', [('mist', 0, [(0,0),(9,-4),(14,-3),(19,-8),(26,-7),(31,-2),(24,-3),(18,2),(11,0),(8,2)])])

def ring():
    o = lambda r, a: (128 + r * math.cos(a), 128 + r * math.sin(a))
    def circle(r, direction):
        return [o(r, direction * 2 * math.pi * i / 24) for i in range(25)]
    mask = [(256,128),(256,256),(0,256),(0,0),(256,0),(256,128)] + circle(126, -1)
    return [('hull', 0, mask), ('metal', 3, circle(127, 1) + circle(116, -1))]
obj('ring', ring())

def rot(ang, sc=1.0): return round(64 * sc * math.cos(ang)), round(64 * sc * math.sin(ang))
I0 = (0, 0, 64, 0)
# 總是一起擺放的五官只傳一次位置。
obj('A', browsA + mouthA + OBJ['hairA'])
obj('B', sly + OBJ['browsB'] + mouthB + hairB)
obj('top', OBJ['browsB'] + mouthC + hairC + phones)

def group(names, x, y, angle, scale=1):
    return [(o, (x, y) + rot(angle, scale)) for o in names.split()]

FRAME = [('ring', I0)]
TOP = [('bg', I0), ('C', I0), ('gripL', (86,29,64,4)), ('gripR', (170,29,64,-6)),
         ('badge', (112,38,-55,0))]
TOP += group('face eyes top', 128, 79, math.pi, .83)
V_SIGN = group('v', 78, 116, .06)
LEFT = group('body seams trim face eyes A', 73, 147, .16) + group('badge', 86, 210, .16)
RIGHT = group('backB', 170, 145, -.36) + [('raised', I0)]
RIGHT += group('seams collar', 170, 145, -.31) + group('face B', 170, 145, -.36)
RIGHT += group('badge', 173, 209, -.34)
SCENE = TOP + RIGHT + V_SIGN + LEFT + group('breath', 85, 165, .11, .77) + FRAME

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


# ---- 3-10 剪報：同一個艙門、同一個手勢，剛出發時拍的。四個人，中間那個也在；兔耳朵是他比的。艙門開著，後面有光。
# D 的肩、肘、腕、指根：(115,171,0) → (50,165,35) → (76,140,86) → (76,112,58)。
obj('armD', [('cloth', 0, [(125,195),(50,181),(38,163),(63,132),(86,137),(79,146),(115,154)])])
obj('coatD', [(m, c, [(x * .58, y) for x, y in pts]) for m, c, pts in OBJ['body'] + OBJ['seams'] + OBJ['trim']])
obj('mouthD', [('lip', 0, [(-8,16),(0,18),(8,15),(4,21),(-3,21)])])
MATS_CLIP = dict(MATS, hand=(38, 76, 119, 2, 1), void=(175, 175, 175, 0, 0), hull=(40, 52, 64, 0, 0))
obj('shoulderD', [('cloth2', 1, [(94,148),(109,151),(120,164),(116,185),(103,176)])])
SCENE_CLIP = TOP + [('armD', I0), ('shoulderD', I0)] + group('v', 78, 115, .06, .86)
SCENE_CLIP += LEFT + group('backB body seams trim face B', 187, 140, -.12) + group('badge', 201, 199, -.12)
SCENE_CLIP += group('coatD', 132, 160, .04, .86)
SCENE_CLIP += group('face eyes browsB mouthD hairA', 132, 160, .04, .86)
SCENE_CLIP += group('badge', 145, 213, .04, .9) + FRAME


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
