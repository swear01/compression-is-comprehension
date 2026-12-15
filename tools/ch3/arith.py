# 二元的自適應算術編碼（LZMA 的 range coder）：機率 11 bits，每次往結果移 1/32。
# decoder 是遊戲語言（見 ARITH_DEC），pack 是 byte 的 list（每個值 8 bits）。
class Enc:
    def __init__(self, nprob):
        self.low = 0; self.range = 0xFFFFFFFF; self.cache = 0; self.csize = 1; self.out = []; self.P = [1024] * nprob
    def _shift(self):
        if self.low < 0xFF000000 or self.low >= 1 << 32:
            carry = self.low >> 32; t = self.cache
            while True:
                self.out.append((t + carry) & 0xFF); t = 0xFF; self.csize -= 1
                if self.csize == 0: break
            self.cache = (self.low >> 24) & 0xFF
        self.csize += 1; self.low = (self.low & 0x00FFFFFF) << 8
    def bit(self, k, b):
        p = self.P[k]; bound = (self.range >> 11) * p
        if b == 0: self.range = bound; self.P[k] = p + ((2048 - p) >> 5)
        else: self.low += bound; self.range -= bound; self.P[k] = p - (p >> 5)
        while self.range < 1 << 24: self.range <<= 8; self._shift()
    def finish(self):
        for _ in range(5): self._shift()
        return self.out


class Dec:   # 和遊戲裡的 decoder 一樣，給 Python 這邊自我檢查
    def __init__(self, data, nprob):
        self.d = data; self.i = 0; self.r = 0xFFFFFFFF; self.c = 0; self.P = [1024] * nprob
        for _ in range(5): self.c = (self.c << 8) | self._b()
    def _b(self):
        v = self.d[self.i] if self.i < len(self.d) else 0; self.i += 1; return v
    def bit(self, k):
        p = self.P[k]; bound = (self.r >> 11) * p
        if self.c < bound: self.r = bound; self.P[k] = p + ((2048 - p) >> 5); v = 0
        else: self.c -= bound; self.r -= bound; self.P[k] = p - (p >> 5); v = 1
        while self.r < 1 << 24: self.r <<= 8; self.c = (self.c << 8) | self._b()
        return v


# 遊戲語言：狀態放在 S = [range, code, 讀到第幾個 byte]，機率表 Pr 的長度是 NP。
ARITH_DEC = """Pr = [1024] * NP
S = [4294967295, 0, 5]
for i in range(5):
    S[1] = S[1] << 8 | pack[i]
def bit(k):
    r = S[0]
    b = (r >> 11) * Pr[k]
    if S[1] < b:
        S[0] = b
        Pr[k] += 2048 - Pr[k] >> 5
        v = 0
    else:
        S[1] -= b
        S[0] = r - b
        Pr[k] -= Pr[k] >> 5
        v = 1
    while S[0] < 16777216:
        S[0] = S[0] << 8
        S[1] = S[1] << 8 | pack[S[2]]
        S[2] += 1
    return v
"""
