# 取得被同名 .py 蓋掉的 MicroPython 內建模組（hashlib、random……）：暫時清空 sys.path 再 import 一次。
import sys


def builtin(name):
    saved = sys.path[:]; mine = sys.modules.pop(name, None)
    sys.path.clear()
    try:
        return __import__(name)
    finally:
        sys.path.extend(saved)
        if mine is not None: sys.modules[name] = mine
        else: sys.modules.pop(name, None)
