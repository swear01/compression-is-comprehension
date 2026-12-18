# 5-7 好幾座站：封包轉送。一個封包 500 個取樣：8 個的檔頭加 492 個的資料塊；同一塊會被不同的站在不同的時間轉送。
# 一星每個封包存檔頭（8 bits × 8），資料塊沒見過就照存（6 bits，值在 97–159），見過就只存是第幾塊；
# 二星看懂檔頭：站號每個頻道固定、序號一個加一，只存兩個不知道是什麼的值；三星資料塊再用 Huffman。
import sys, os; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), 'ch3'))
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import Bits
import gen, huff

BODY = """snd = []
blocks = []
for ch in range(4):
    HEAD
    for k in range(12):
        PKT
        if read(1):
            blk = []
            for i in range(492):
                blk.append(97 + VAL)
            blocks.append(blk)
        else:
            blk = blocks[read(4)]
        snd += blk
"""
D1 = BODY.replace("    HEAD\n", "").replace("        PKT\n", """        for i in range(8):
            snd.append(read(8))
""").replace("VAL", "read(6)")
H2 = """    st = read(8)
    q = read(8)
"""
P2 = """        snd += [97, st, q + k, 97 + read(6), 97 + read(6), 159, 128, 128]
"""
D2 = BODY.replace("    HEAD\n", H2).replace("        PKT\n", P2).replace("VAL", "read(6)")
D3 = """c = [0]
for L in range(read(4)):
    c.append(read(6))
s = []
for i in range(63):
    s.append(read(6))
""" + BODY.replace("    HEAD\n", H2).replace("        PKT\n", P2).replace("VAL", "huffman(c, s)")

def parse(d):
    out = []
    for p in range(48):
        x = d[p * 500:(p + 1) * 500]; out.append((x[:8], x[8:]))
    return out

def sols(L):
    pk = parse(L['data']); seen = []
    new = []
    for h, b in pk:
        if b in seen: new.append(seen.index(b))
        else: new.append(None); seen.append(b)
    vals = [v - 97 for b in seen for v in b]; c, s, code = huff.build(vals); assert len(s) == 63
    B1, B2, B3 = Bits(), Bits(), Bits()
    B3.w(len(c) - 1, 4)
    for n in c[1:]: B3.w(n, 6)
    for v in s: B3.w(v, 6)
    for ch in range(4):
        h0 = pk[ch * 12][0]
        for B in (B2, B3): B.w(h0[1], 8); B.w(h0[2], 8)
        for k in range(12):
            h, b = pk[ch * 12 + k]; j = new[ch * 12 + k]
            assert h[:3] == [97, h0[1], h0[2] + k] and h[5:] == [159, 128, 128]
            for v in h: B1.w(v, 8)
            for B in (B2, B3): B.w(h[3] - 97, 6); B.w(h[4] - 97, 6)
            for B in (B1, B2, B3): B.w(j is None, 1)
            if j is None:
                for v in b: B1.w(v - 97, 6); B2.w(v - 97, 6); B3.b += [int(x) for x in code[v - 97]]
            else:
                for B in (B1, B2, B3): B.w(j, 4)
    return [(D1, [B1.b], 'every packet: header as is; a block seen before is just its number'),
            (D2, [B2.b], 'headers understood: station fixed per channel, sequence counts up'),
            (D3, [B3.b], 'and Huffman for the blocks')]
