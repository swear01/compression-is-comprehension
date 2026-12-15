# 3-8 有雜訊的行星：maxerr:4。近無損：MED 的殘差量化到 9 的倍數，每個值最多差 4，雜訊就丟掉了。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from sols.l3_7 import medhuff, med_res, huff_pack

def sols(L):
    img = L['data']; k = int(L['tol'].split(':')[1]); q = 2 * k + 1
    m, _ = med_res(img, 64, 64)
    n, rec = med_res(img, 64, 64, near=k)
    return [("img = pack\n", '=img', 'raw'),
            (medhuff(64, 64, 9), [huff_pack(m, 9)], 'lossless MED + Huffman (pays for every bit of the noise)'),
            (medhuff(64, 64, 8, f'min(255, max(0, p + {q} * e))'), [huff_pack(n, 8)], f'near-lossless: MED residual rounded to a multiple of {q}, + Huffman')]
