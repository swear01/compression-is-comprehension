# 3-2 終端機的畫面：5×7 的字，一格 6×8，16 行。三種顏色：底色、一般的字、指令（> 開頭）。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from common import Bits
from gen import TERM, c332
from font import F
BG, FG, HI = c332(0, 1, 0), c332(1, 6, 1), c332(6, 7, 2)

D1 = "img = pack\n"
D2 = f"""img = []
for r in range(16):
    c = {HI} if read(1) else {FG}
    for y in range(8):
        for x in range(128):
            img.append(c if read(1) else {BG})
"""
D3 = f"""G = []
for i in range(read(6) * 35):
    G.append(read(1))
img = [{BG}] * 16384
for r in range(16):
    c = {HI} if read(1) else {FG}
    for k in range(read(5)):
        g = read(6) * 35
        for y in range(7):
            for x in range(5):
                if G[g + y * 5 + x]:
                    img[(r * 8 + y) * 128 + 1 + k * 6 + x] = c
"""

def sols(L):
    img = L['data']
    B2 = Bits()
    for r in range(16):
        B2.w(TERM[r].startswith('>'), 1)
        for y in range(8):
            for x in range(128): B2.w(img[(r * 8 + y) * 128 + x] != BG, 1)
    chars = sorted(set(''.join(TERM))); assert len(chars) < 64
    B3 = Bits(); B3.w(len(chars), 6)
    for ch in chars:
        for row in F[ch]:
            for p in row: B3.w(p == '#', 1)
    for line in TERM:
        B3.w(line.startswith('>'), 1); B3.w(len(line), 5)
        for ch in line: B3.w(chars.index(ch), 6)
    return [(D1, '=img', 'raw'), (D2, [B2.b], '1 bit a pixel (lit or not), one colour bit per text line'),
            (D3, [B3.b], f'glyph dictionary: {len(chars)} glyphs x 35 bits, then 6 bits a character')]
