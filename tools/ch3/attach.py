# 第三章結尾的劇情題「附件」：修補程式裝好以後，信天翁號把佇列送出來。佇列最後是一張照片：
# 船員在 3-10 剪報那個圓艙門前又拍了一次，只剩三個人。好幾封寄給不同家庭的信，附件都是這一張。
# 照片用 Haar（3-11 的整數 S-transform）一層層存：粗的在前面，線路斷在哪裡都還看得到一點。
# 玩家只按執行；過關後中間的畫布照頻率一層層還原（index.html 的 reveal），最後船長說一句。
# 用法：python3 -I tools/ch3/attach.py 跑一遍，確認解得出來並印出大小、步數、PSNR。
import os, sys, json
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(os.path.dirname(HERE)))
import haar
from common import Bits, huff_table

W, LV = 256, 8   # 256×256，八層（256 → 1）


def photo():   # tools/ch3/attach256.pgm：256×256 的灰階（P5）
    b = open(os.path.join(HERE, 'attach256.pgm'), 'rb').read()
    head = b.split(b'\n', 3); assert head[0] == b'P5' and head[1] == b'256 256' and head[2] == b'255'
    return list(head[3][:W * W])


DECODER = """#zh 七封信，同一個附件。
#en Seven letters, the same attachment.
def tab(m):
    c = [0] * 66
    s = []
    for i in range(read(8)):
        c[read(4)] += 1
        s.append(read(m))
    return [c, s]
R = tab(8)
V = tab(10)
Q = QQ
C = [0] * 65536
Z = []
G = []
for l in range(9):
    n = 1 << l
    for y in range(n):
        for x in range(n):
            if max(y, x) >= n >> 1:
                Z.append(y * 256 + x)
                G.append(Q[l])
i = 0
while i < 65536:
    r = huffman(R[0], R[1])
    i += r
    if r < 255 and i < 65536:
        v = huffman(V[0], V[1])
        C[Z[i]] = G[i] * (-(v + 1 >> 1) if v & 1 else v >> 1)
        i += 1
n = 2
while n <= 256:
    h = n >> 1
    for x in range(n):
        T = []
        for y in range(n):
            T.append(C[y * 256 + x])
        for k in range(h):
            a = T[k] + (T[h + k] + 1 >> 1)
            C[2 * k * 256 + x] = a
            C[2 * k * 256 + 256 + x] = a - T[h + k]
    for y in range(n):
        T = []
        for x in range(n):
            T.append(C[y * 256 + x])
        for k in range(h):
            a = T[k] + (T[h + k] + 1 >> 1)
            C[y * 256 + 2 * k] = a
            C[y * 256 + 2 * k + 1] = a - T[h + k]
    n = n * 2
img = []
for v in C:
    img.append(min(255, max(0, v)))
"""
ORDER = [(y, x) for l in range(LV + 1) for y in range(1 << l) for x in range(1 << l) if max(y, x) >= (1 << l) >> 1]
Q = [1, 1, 1, 2, 3, 5, 8, 12, 16]   # 每層的量化步長（粗的幾層幾乎不失真，最細的兩層放寬）


def encode(img):
    P = [img[y * W:(y + 1) * W] for y in range(W)]; C = haar.fwd(P, W, LV)
    lv = lambda y, x: max(y, x).bit_length()
    q = {}
    for y in range(W):
        for x in range(W):
            s = Q[lv(y, x)]; c = C[y][x]; q[y, x] = (abs(c) + s // 2) // s * (1 if c >= 0 else -1)
    D = [[q[y, x] * Q[lv(y, x)] for x in range(W)] for y in range(W)]
    R = haar.inv(D, W, LV); rec = [max(0, min(255, R[y][x])) for y in range(W) for x in range(W)]
    toks, run = [], 0
    for (y, x) in ORDER:
        v = q[y, x]
        if v == 0:
            run += 1
            if run == 255: toks.append((255, None)); run = 0
        else: toks.append((run, 2 * abs(v) - (v < 0))); run = 0
    if run: toks.append((run, None))
    B = Bits(); rc = huff_table(B, Counter(t[0] for t in toks), 8); vc = huff_table(B, Counter(t[1] for t in toks if t[1] is not None), 10)
    for r_, v_ in toks:
        B.w(*rc[r_])
        if v_ is not None: B.w(*vc[v_])
    return B.b, rec


def build():   # 給 make_levels.py：轉成 levels.js 的格式（data 是 decoder 解出來的樣子，容許值 0）
    import engine
    bits, rec = encode(photo())
    return {'id': '3-19', 'name': '附件', 'en': 'Attachment', 'image': {'w': W, 'h': W, 'fmt': 'gray'}, 'tol': 0, 'data': rec,
            'limit': 10_000_000, 'free': True,
            'draw': {'kind': 'reveal',
                     'zh': '一張照片從一片黑裡一層層變清楚：圓形艙門裡三個人擠在一起，上面那個倒著抓扶手，右邊那個偷瞄著，在左邊那人頭上比了兔耳朵',
                     'en': 'A photo sharpens out of the dark, layer by layer: three people squeezed into a round hatch, the one on top upside down on a handrail, the one on the right sneaking a glance and giving the person on the left bunny ears'},
            'dec': DECODER.replace('QQ', repr(Q)), 'blob': '\n'.join(''.join(map(str, bits[i:i + 64])) for i in range(0, len(bits), 64)),
            'outro': '他每次都說這樣才擠得下。', 'outroEn': 'He always said that was the only way everyone would fit.'}


if __name__ == '__main__':
    import engine
    L = build(); img = photo()
    J = {'image': L['image'], 'tol': 0, 'limit': L['limit'], 'data': engine.pack_target(L['data'])}
    r = json.loads(engine.judge(json.dumps(J), 'pack = [' + ','.join(L['blob'].replace('\n', '')) + ']', L['dec'], '', 'en'))
    assert r.get('ok'), r
    se, mx, n = engine.img_error(bytes(img), bytes(L['data']), 'gray')
    print(f"program {r['program']} + pack {r['pack']} = {r['program'] + r['pack']} bits  steps {r['steps']:,}  psnr vs photo {engine.psnr_of(se, n):.1f}")
