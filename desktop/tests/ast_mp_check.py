# desktop/runtime/lib/ast.py 在 MicroPython 上跑，結果要和它在 CPython 上跑一樣（ast_check.py 只在 CPython 上比對它和真的 ast）。
# 印出每段原始碼剖析出來的樹（或 SyntaxError 的訊息和行號），兩邊的輸出要完全一樣：
#   python3 -I desktop/tests/ast_mp_check.py corpus.json > a.txt
#   MICROPYPATH=desktop/runtime/lib:desktop/runtime micropython -X heapsize=1024M desktop/tests/ast_mp_check.py corpus.json > b.txt
import sys, json
if sys.implementation.name == 'micropython':
    import boot, ast as M
    HERE = sys.argv[0].rsplit('/', 1)[0]
else:
    import os, importlib.util
    HERE = os.path.dirname(os.path.abspath(__file__))
    sys.path.append(os.path.join(HERE, '..', 'runtime', 'lib'))
    spec = importlib.util.spec_from_file_location('mini_ast', os.path.join(HERE, '..', 'runtime', 'lib', 'ast.py'))
    M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)

t = open(HERE + '/ast_check.py').read()
a = t.index('EXTRA = ['); b = t.index('\n]\n', a)
EXTRA = eval(t[a + 8:b + 2])
MORE = ['x = 0x1f + 0o17 + 0b1_0 + 0X_FF\n', 'x = 0x1g\n', 'x = 0b2\n', 'x = 0o8\n', 'x = 0x\n', 'x = 012\n', 'x = 0_0\n',
        'x = 1e5 + 1.5j + .5 + 5.\n', 'x = 1_000.000_1e1_0\n', 'x = 1__0\n', 'x = 1_\n', 'def f(:\n', 'x = (1,\ny = 2\n']


def dump(n):
    if isinstance(n, list): return '[' + ', '.join(dump(x) for x in n) + ']'
    if not isinstance(n, M.AST): return repr(n)
    f = ', '.join(k + '=' + dump(v) for k, v in M.iter_fields(n))
    return type(n).__name__ + '@' + str(getattr(n, 'lineno', '')) + '(' + f + ')'


for i, src in enumerate(json.load(open(sys.argv[1])) + EXTRA + MORE):
    try: out = dump(M.parse(src))
    except SyntaxError as e: out = 'SyntaxError ' + str(getattr(e, 'msg', e)) + ' @' + str(getattr(e, 'lineno', ''))
    except Exception as e: out = 'CRASH ' + type(e).__name__ + ': ' + str(e)
    print(i, out)
