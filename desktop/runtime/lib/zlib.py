# zlib 格式的壓縮和解壓。桌面版的 MicroPython 編進了 miniz（_ciczlib，速度和壓縮率和 CPython 的 zlib 同級）；
# 沒有它時退回 MicroPython 內建的 deflate 模組（壓縮很慢），或不壓縮的 zlib 格式。壓出來的 bytes 不一定和 CPython 一樣，但任何 zlib 都解得開。
try: from _ciczlib import compress, decompress
except ImportError:
    import deflate, io

    try: from _cicmeter import zlib_stored as _stored
    except ImportError: _stored = None

    def compress(data, level=-1):
        if _stored: return _stored(bytes(data))
        b = io.BytesIO()
        d = deflate.DeflateIO(b, deflate.ZLIB, 15 if level else 8)
        d.write(data); d.close()
        return b.getvalue()

    def decompress(data):
        return deflate.DeflateIO(io.BytesIO(data), deflate.ZLIB).read()
