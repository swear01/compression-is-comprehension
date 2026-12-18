# 桌面版 Python（原生 MicroPython）一開始先跑這支：補上 engine.py 需要、MicroPython 沒有的東西。
# compile() 收到 ast 節點（engine 插樁後的語法樹）時，先寫回原始碼再編譯。
import sys, builtins
import ast

_compile = builtins.compile

# 網頁版的 exec 給 '__builtins__': {}，玩家的程式碰不到 print、sorted、str 這些內建函式（NameError）。
# 我們的 MicroPython 也照 CPython 看 globals['__builtins__']（py/runtime.c），不用再改名字。


def compile(src, filename='<string>', mode='exec', *a):
    if isinstance(src, ast.AST):
        lines = []; src = ast.unparse(src, lines)
        sys._linemap(filename, lines)   # 寫回的原始碼行號可能錯開：frame 和 traceback 換回原本的行號
    return _compile(src, filename, mode)


builtins.compile = compile
builtins.RecursionError = RuntimeError   # MicroPython 遞迴太深是 RuntimeError
builtins.format = lambda v, spec='': ('{:' + spec + '}').format(v)   # MicroPython 沒有內建的 format()
