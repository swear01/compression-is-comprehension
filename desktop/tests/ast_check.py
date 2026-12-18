# 用 CPython 的 ast 當標準答案，逐個節點比對 desktop/runtime/lib/ast.py（桌面版 MicroPython 用的剖析器）：
# 類別、欄位、行號都要一樣；剖析不過的程式兩邊都要報 SyntaxError（行號要一樣，訊息只列出不同）。
# 用法：python3 -I desktop/tests/ast_check.py corpus.json   （corpus：原始碼字串的 JSON list）
import ast, json, sys, os, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.join(HERE, '..', 'runtime', 'lib'))   # ast.py 用到 _unicode（非 ASCII 名字、\N{…}）
spec = importlib.util.spec_from_file_location('mini_ast', os.path.join(HERE, '..', 'runtime', 'lib', 'ast.py'))
M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)

EXTRA = [
    'x = 1\n', 'a, b = b, a\n', 'x = y = 0\n', 'x[i] += 1\n', 'for i, v in f(x):\n    pass\n',
    'if a:\n    b\nelif c:\n    d\nelse:\n    e\n', 'while not read(1):\n    z += 1\n',
    'def f(a, b):\n    return a + b * c ** -d // e % f\n', 'x = -1 if a < b <= c else ~d\n', 'x = a and b or not c\n',
    'x = [1, 2, [3]]\n', 'x = (1, 2)\n', 'x = ()\n', 'x = (1,)\n', "s = 'a' \"b\"\n", "s = '''\nx\ny'''\nz = 1\n",
    'x = a[1:2]\n', 'x = [i for i in y]\n', 'x = {1: 2}\n', 'x = {1}\n', 'f = lambda: 1\n', 'import os\n', 'from a import b\n',
    'class A:\n    pass\n', 'x = 1.5\n', 'x = 0x1F + 0b101 + 0o17 + 1_000\n', 'x = True\n', 'x = None\n', "x = f'{a}'\n",
    'x = (a +\n     b)\n', 'x = [1,\n  2,\n  3]\n', 'x = f(a,\n  b)\n', 'x = a \\\n  + b\n', 'if (n := 3) > 1:\n    pass\n',
    'x = a if b else c if d else e\n', 'x = a is not b\n', 'x = a not in b\n', 'x = - - a\n', 'x = 2 ** 3 ** 2\n',
    'x.append(y)\n', 'x = a.b.c\n', 'f(*a)\n', 'f(x=1)\n', 'def f(a=1):\n    pass\n', 'def f(*a):\n    pass\n',
    'for i in range(3):\n    pass\nelse:\n    pass\n', 'x = 1; y = 2\n', 'if a: b = 1\n', 'x = 1  # c\n# only\n\ny = 2\n',
    "x = '\\n\\t\\x41\\u00e9\\\\'\n", "x = r'\\n'\n", "x = b'ab'\n", 'global x\n', 'del x\n', 'assert x\n', 'x = a[i][j]\n',
    'x = a[i, j]\n', 'try:\n    pass\nexcept E as e:\n    pass\n', 'with a as b:\n    pass\n', '@d\ndef f():\n    pass\n',
    'x = (yield)\n', 'x = {**a}\n', 'x: int = 1\n', 'x = [*a]\n', 'x = 1 if 2 else 3\n',
    'x = (\n  1\n)\n', 'def f():\n\n    # c\n    return\n', 'x = a\n    \n', '\n\n\nx=1', 'x = 1\n\n\n',
    # 錯誤
    'x = \n', 'if x\n    pass\n', '  x = 1\n', 'if x:\nx = 1\n', 'x = (1\n', "x = 'abc\n", 'f(x) = 1\n', '1 = x\n',
    'x = 1 +\n', 'def f(:\n', 'x = 09\n', 'x = 1a\n', 'x = a b\n', 'for in x:\n    pass\n', 'if x:\n    a\n  b\n',
    'x += 1 = 2\n', 'x = $\n', 'return\n', 'x = [1, 2\n', 'x = )\n', 'else:\n    pass\n',
]


def cmp(a, b, path):
    if type(a).__name__ != type(b).__name__: return f'{path}: {type(a).__name__} ≠ {type(b).__name__}'
    if isinstance(a, ast.JoinedStr): return None
    if isinstance(a, ast.AST):
        for f in a._fields:
            if f in ('type_comment', 'kind') and getattr(a, f, None) is None and getattr(b, f, None) is None: continue
            va, vb = getattr(a, f, None), getattr(b, f, None)
            r = cmp(va, vb, f'{path}.{f}')
            if r: return r
        if 'lineno' in a._attributes and getattr(a, 'lineno', None) != getattr(b, 'lineno', None):
            return f'{path}: lineno {a.lineno} ≠ {getattr(b, "lineno", None)}'
        return None
    if isinstance(a, list):
        if len(a) != len(b): return f'{path}: len {len(a)} ≠ {len(b)}'
        for k, (x, y) in enumerate(zip(a, b)):
            r = cmp(x, y, f'{path}[{k}]')
            if r: return r
        return None
    if a != b or type(a) is not type(b): return f'{path}: {a!r} ≠ {b!r}'
    return None


srcs = json.load(open(sys.argv[1])) if len(sys.argv) > 1 else []
bad = msgdiff = parsed = errs = 0
for src in srcs + EXTRA:
    try: want = ast.parse(src); we = None
    except SyntaxError as e: want = None; we = e
    try: got = M.parse(src); ge = None
    except SyntaxError as e: got = None; ge = e
    if we or ge:
        errs += 1
        if not (we and ge) or we.lineno != ge.lineno:
            bad += 1; print('ERROR MISMATCH', repr(src[:80]), '| cpython:', we and (we.lineno, we.msg), '| mini:', ge and (ge.lineno, ge.msg))
        elif we.msg != ge.msg: msgdiff += 1; print('  msg differs', repr(src[:60]), '|', we.msg, '|', ge.msg)
        continue
    parsed += 1
    r = cmp(want, got, 'Module')
    if r: bad += 1; print('AST MISMATCH', repr(src[:80]), r)
    else:   # 寫回原始碼再剖析一次，語意要一樣（unparse 只認得遊戲語言的節點，其他略過）
        try: back = M.unparse(got)
        except ValueError: continue
        if ast.dump(ast.parse(back)) != ast.dump(want, include_attributes=False):
            # 括號不同不影響語意：比較兩邊 unparse 後的 CPython 寫法
            if ast.unparse(ast.parse(back)) != ast.unparse(want):
                bad += 1; print('UNPARSE MISMATCH', repr(src[:80]))
print(f'{parsed} parsed, {errs} syntax errors, {msgdiff} error messages differ, {bad} mismatches')
sys.exit(1 if bad else 0)
