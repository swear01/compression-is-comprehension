# zlib 格式的壓縮和解壓（MicroPython 的 deflate 模組）。壓出來的 bytes 和 CPython 不一定一樣，但互相解得開。
import deflate, io


def compress(data, level=-1):
    b = io.BytesIO()
    d = deflate.DeflateIO(b, deflate.ZLIB, 15 if level else 8)
    d.write(data); d.close()
    return b.getvalue()


def decompress(data):
    return deflate.DeflateIO(io.BytesIO(data), deflate.ZLIB).read()
