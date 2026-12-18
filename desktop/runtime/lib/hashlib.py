# MicroPython 的 hashlib 加上 hexdigest。
from _builtin import builtin
import binascii
_h = builtin('hashlib')


class sha256:
    def __init__(self, data=b''):
        self._h = _h.sha256()
        if data: self._h.update(data)
    def update(self, data): self._h.update(data)
    def digest(self): return self._h.digest()
    def hexdigest(self): return binascii.hexlify(self._h.digest()).decode()
