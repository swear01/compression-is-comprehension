# zlib 格式的壓縮和解壓（MicroPython 的 deflate 模組）。壓出來的 bytes 和 CPython 不一樣，但任何 zlib 都解得開。
# 遊戲裡只有產生器的 pack 會壓（傳給畫面、馬上又解開），所以桌面版直接存成不壓縮的 zlib 格式。
import deflate, io


try: from _cicmeter import zlib_stored as _stored   # C 版：不壓縮的 zlib 格式（MicroPython 的壓縮很慢又壓不小）
except ImportError: _stored = None


def compress(data, level=-1):
    if _stored: return _stored(bytes(data))
    b = io.BytesIO()
    d = deflate.DeflateIO(b, deflate.ZLIB, 15 if level else 8)
    d.write(data); d.close()
    return b.getvalue()


def decompress(data):
    return deflate.DeflateIO(io.BytesIO(data), deflate.ZLIB).read()
