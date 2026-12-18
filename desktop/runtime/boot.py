# 桌面版 Python（原生 MicroPython）一開始先跑這支：補上 engine.py 需要、MicroPython 沒有的東西。
# compile() 收到 ast 節點（engine 插樁後的語法樹）時，先寫回原始碼再編譯。
import sys, builtins
import ast

_compile = builtins.compile

# 網頁版的 exec 給 '__builtins__': {}，玩家的程式碰不到 print、sorted 這些內建函式（NameError）。
# MicroPython 的 exec 不看 __builtins__，所以編譯前把這些名字改掉（_b_ 開頭，玩家自己不能用底線開頭的名字，不會撞到）：
# 沒定義就用 → NameError，和網頁版一樣；自己 def 或賦值的同名變數照常可以用。
# range、len、abs、int、min、max、str 是 engine 放進 globals 的，不改。
KEEP = {'range', 'len', 'abs', 'int', 'min', 'max', 'str'}
HIDE = {k for k in dir(builtins) if not k.startswith('_')} - KEEP


class _Hide(ast.NodeTransformer):
    def visit_Name(self, n):
        if n.id in HIDE: n.id = '_b_' + n.id
        return n

    def visit_FunctionDef(self, n):
        if n.name in HIDE: n.name = '_b_' + n.name
        for a in n.args.args:
            if a.arg in HIDE: a.arg = '_b_' + a.arg
        self.generic_visit(n)
        return n


def compile(src, filename='<string>', mode='exec', *a):
    if isinstance(src, ast.AST):
        lines = []; src = ast.unparse(_Hide().visit(src), lines)
        sys._linemap(filename, lines)   # 寫回的原始碼行號可能錯開：frame 和 traceback 換回原本的行號
    return _compile(src, filename, mode)


builtins.compile = compile
builtins.RecursionError = RuntimeError   # MicroPython 遞迴太深是 RuntimeError
builtins.format = lambda v, spec='': ('{:' + spec + '}').format(v)   # MicroPython 沒有內建的 format()
