# 和 CPython 3.12 的 random.Random 逐位元一樣的亂數（Mersenne Twister + 同樣的取數方法），
# 第三、四章的產生器才會在桌面版算出和網頁版同一張圖。只做了產生器用到的方法。
import math
try: from _cicrandom import MT as _MT   # 桌面版的 C 核心（desktop/micropython/cicmeter/cicrandom.c），一樣的結果、快幾十倍
except ImportError: _MT = None

_N = 624; _M = 397


class Random:
    def __init__(self, x=None):
        self.seed(x)

    def _init_genrand(self, s):
        mt = [0] * _N; mt[0] = s & 0xffffffff
        for i in range(1, _N):
            mt[i] = (1812433253 * (mt[i - 1] ^ (mt[i - 1] >> 30)) + i) & 0xffffffff
        self.mt = mt; self.mti = _N

    def seed(self, a=None):
        if a is None: a = 0
        if not isinstance(a, int): raise TypeError('seed must be an int here')
        a = abs(a); key = []
        while a: key.append(a & 0xffffffff); a >>= 32
        if not key: key = [0]
        if _MT:
            mt = _MT(key)
            self.random = mt.random; self.getrandbits = mt.getrandbits; self.gauss = mt.gauss; self._mtbelow = mt.randbelow
            return
        self._init_genrand(19650218); mt = self.mt
        i = 1; j = 0; k = max(_N, len(key))
        for _ in range(k):
            mt[i] = ((mt[i] ^ ((mt[i - 1] ^ (mt[i - 1] >> 30)) * 1664525)) + key[j] + j) & 0xffffffff
            i += 1; j += 1
            if i >= _N: mt[0] = mt[_N - 1]; i = 1
            if j >= len(key): j = 0
        for _ in range(_N - 1):
            mt[i] = ((mt[i] ^ ((mt[i - 1] ^ (mt[i - 1] >> 30)) * 1566083941)) - i) & 0xffffffff
            i += 1
            if i >= _N: mt[0] = mt[_N - 1]; i = 1
        mt[0] = 0x80000000
        self.gauss_next = None

    def _twist(self):
        mt = self.mt
        for kk in range(_N):
            y = (mt[kk] & 0x80000000) | (mt[(kk + 1) % _N] & 0x7fffffff)
            mt[kk] = mt[(kk + _M) % _N] ^ (y >> 1) ^ (0x9908b0df if y & 1 else 0)
        self.mti = 0

    def _genrand(self):
        if self.mti >= _N: self._twist()
        y = self.mt[self.mti]; self.mti += 1
        y ^= y >> 11
        y ^= (y << 7) & 0x9d2c5680
        y ^= (y << 15) & 0xefc60000
        y ^= y >> 18
        return y

    def random(self):
        a = self._genrand() >> 5; b = self._genrand() >> 6
        return (a * 67108864.0 + b) * (1.0 / 9007199254740992.0)

    def getrandbits(self, k):
        if k < 0: raise ValueError('number of bits must be non-negative')
        if k == 0: return 0
        if k <= 32: return self._genrand() >> (32 - k)
        r = 0; shift = 0
        while k > 0:
            w = self._genrand()
            if k < 32: w >>= 32 - k
            r |= w << shift; shift += 32; k -= 32
        return r

    def _randbelow(self, n):
        if _MT and n <= 0xffffffff: return self._mtbelow(n)
        k = n.bit_length()
        r = self.getrandbits(k)
        while r >= n: r = self.getrandbits(k)
        return r

    def randrange(self, start, stop=None, step=1):
        if stop is None:
            if start > 0: return self._randbelow(start)
            raise ValueError('empty range for randrange()')
        width = stop - start
        if step == 1:
            if width > 0: return start + self._randbelow(width)
            raise ValueError(f'empty range in randrange({start}, {stop})')
        if step > 0: n = (width + step - 1) // step
        elif step < 0: n = (width + step + 1) // step
        else: raise ValueError('zero step for randrange()')
        if n <= 0: raise ValueError('empty range for randrange()')
        return start + step * self._randbelow(n)

    def randint(self, a, b): return self.randrange(a, b + 1)

    def choice(self, seq):
        if not len(seq): raise IndexError('Cannot choose from an empty sequence')
        return seq[self._randbelow(len(seq))]

    def uniform(self, a, b): return a + (b - a) * self.random()

    def gauss(self, mu=0.0, sigma=1.0):
        z = self.gauss_next; self.gauss_next = None
        if z is None:
            x2pi = self.random() * (2 * math.pi)
            g2rad = math.sqrt(-2.0 * math.log(1.0 - self.random()))
            z = math.cos(x2pi) * g2rad
            self.gauss_next = math.sin(x2pi) * g2rad
        return mu + z * sigma

    def shuffle(self, x):
        for i in range(len(x) - 1, 0, -1):
            j = self._randbelow(i + 1)
            x[i], x[j] = x[j], x[i]

    def sample(self, population, k):
        n = len(population)
        if not 0 <= k <= n: raise ValueError('Sample larger than population or is negative')
        result = [None] * k; setsize = 21
        if k > 5: setsize += 4 ** math.ceil(math.log(k * 3) / math.log(4))
        if n <= setsize:
            pool = list(population)
            for i in range(k):
                j = self._randbelow(n - i); result[i] = pool[j]; pool[j] = pool[n - i - 1]
        else:
            selected = set()
            for i in range(k):
                j = self._randbelow(n)
                while j in selected: j = self._randbelow(n)
                selected.add(j); result[i] = population[j]
        return result


_inst = Random()
# seed() 會換掉 _inst.random／gauss／getrandbits（C 核心的新物件），所以模組層的函式每次都要從 _inst 拿，不能在載入時綁死
seed = _inst.seed; randint = _inst.randint; randrange = _inst.randrange; choice = _inst.choice
uniform = _inst.uniform; shuffle = _inst.shuffle; sample = _inst.sample
def random(): return _inst.random()
def gauss(mu=0.0, sigma=1.0): return _inst.gauss(mu, sigma)
def getrandbits(k): return _inst.getrandbits(k)
