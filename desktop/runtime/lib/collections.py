# MicroPython 的 collections 加上 Counter（engine.price 用：沒有的 key 當 0）。
from _builtin import builtin
_c = builtin('collections')
OrderedDict = _c.OrderedDict; namedtuple = _c.namedtuple


def deque(iterable=(), maxlen=None):   # MicroPython 的 deque 只收位置參數，而且一定要 maxlen（engine 的回放用 deque(maxlen=…)）
    return _c.deque(iterable, (1 << 16) if maxlen is None else maxlen)


class Counter:
    def __init__(self, it=None):
        self._d = {}
        if it:
            for x in it: self._d[x] = self._d.get(x, 0) + 1
    def __getitem__(self, k): return self._d.get(k, 0)
    def __setitem__(self, k, v): self._d[k] = v
    def __contains__(self, k): return k in self._d
    def __len__(self): return len(self._d)
    def __iter__(self): return iter(self._d)
    def keys(self): return self._d.keys()
    def values(self): return self._d.values()
    def items(self): return self._d.items()
    def get(self, k, d=None): return self._d.get(k, d)
