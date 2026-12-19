# 判定引擎：計價（語法樹寫成 bits 的長度）、執行（計步、步數上限）、encoder。
# 瀏覽器裡由 Pyodide 執行，命令列用一般的 CPython，同一份。
import ast, math, collections, json, base64, zlib, sys

T = json.loads('{"stmt": {"Expr": 2, "Assign": 2, "AugAssign": 3, "For": 3, "While": 3, "If": 4, "Break": 7, "Continue": 7, "FunctionDef": 5, "Return": 6}, "expr": {"Call": 4, "Name": 2, "Int": 2, "Str": 4, "BinOp": 2, "UnaryOp": 7, "BoolOp": 7, "Compare": 5, "IfExp": 6, "Subscript": 5, "List": 6, "Tuple": 6}, "target": {"Name": 1, "Subscript": 2, "Tuple": 2}, "binop": {"Add": 2, "Sub": 3, "Mult": 2, "Mod": 3, "Pow": 6, "LShift": 6, "RShift": 6, "BitOr": 6, "BitXor": 5, "BitAnd": 5, "FloorDiv": 3}, "cmpop": {"Eq": 3, "NotEq": 4, "Lt": 2, "LtE": 3, "Gt": 3, "GtE": 4, "Is": 4, "IsNot": 4, "In": 4, "NotIn": 4}, "unop": {"USub": 2, "Not": 2, "Invert": 2, "UAdd": 2}, "boolop": {"And": 1, "Or": 1}}')
STMTS = (ast.Expr, ast.Assign, ast.AugAssign, ast.For, ast.While, ast.If, ast.Break, ast.Continue, ast.FunctionDef, ast.Return)
ALLOWED = STMTS + (ast.Module, ast.arguments, ast.arg, ast.Call, ast.Name, ast.Constant, ast.BinOp, ast.UnaryOp,
                   ast.BoolOp, ast.Compare, ast.IfExp, ast.Subscript, ast.List, ast.Tuple, ast.Load, ast.Store, ast.Attribute,
                   ast.unaryop, ast.boolop, ast.cmpop) + tuple(getattr(ast, k) for k in T['binop'])
STEP_LIMIT = 5_000_000


LANG = ['zh']   # judge() 依畫面語言設定
def tr(zh, en): return en if LANG[0] == 'en' else zh

class GameError(Exception):
    def __init__(self, msg, line=None):
        super().__init__(msg); self.line = line


class StepLimit(GameError):   # 超過步數：畫面的 steps 寫「> 上限」，不寫 0
    pass


def gamma(n): return 2 * n.bit_length() - 1
def lg(n): return math.ceil(math.log2(n)) if n > 1 else 0
def kind(n):
    if isinstance(n, ast.Constant): return 'Str' if isinstance(n.value, str) else 'Int'
    return type(n).__name__


def parse(src):
    try:
        tree = ast.parse(src)
    except SyntaxError as e:
        raise GameError(tr(f'語法錯誤：{e.msg}', f'Syntax error: {e.msg}'), e.lineno)
    calls = {id(n.func) for n in ast.walk(tree) if isinstance(n, ast.Call)}   # .append 只能拿來呼叫
    for n in ast.walk(tree):
        line = getattr(n, 'lineno', None)
        if not isinstance(n, ALLOWED):
            raise GameError(tr(f'不能用：{type(n).__name__}', f'Not allowed: {type(n).__name__}'), line)
        if isinstance(n, ast.Constant) and not (isinstance(n.value, str) or (type(n.value) is int and n.value >= 0)):
            raise GameError(tr('常數只能是非負整數或字串', 'Constants must be non-negative integers or strings'), line)
        if isinstance(n, ast.Name) and n.id.startswith('_') or isinstance(n, ast.FunctionDef) and n.name.startswith('_') or isinstance(n, ast.arg) and n.arg.startswith('_'):
            raise GameError(tr('名字不能以底線開頭', 'Names cannot start with an underscore'), line)
        if isinstance(n, ast.FunctionDef) and (n.decorator_list or n.args.defaults or n.args.vararg or n.args.kwarg or n.args.kwonlyargs):
            raise GameError(tr('函式只能有一般的參數', 'Functions take plain parameters only'), line)
        if isinstance(n, (ast.For, ast.While)) and n.orelse:
            raise GameError(tr('迴圈不能有 else', 'Loops cannot have else'), line)
        if isinstance(n, ast.Call) and (n.keywords or not isinstance(n.func, (ast.Name, ast.Attribute))):
            raise GameError(tr('呼叫只能是 名字(參數, ...)', 'Calls must look like name(args, ...)'), line)
        if isinstance(n, (ast.List, ast.Attribute)) and isinstance(n.ctx, ast.Store):   # [a, b] = …、x.append = … 不能當賦值的對象
            raise GameError(tr('賦值的左邊只能是名字、x[i] 或 a, b', 'You can only assign to a name, x[i], or a, b'), line)
        if isinstance(n, ast.Attribute) and (n.attr != 'append' or not isinstance(n.value, ast.Name) or id(n) not in calls):
            raise GameError(tr('點後面只能接 append：名字.append(值)', 'The only method is append: name.append(value)'), line)
    return tree


def price(src, w):
    """回傳 (總 bits, {行號: bits})。前序走訪，種類用看位置的 Huffman 碼，名字用自適應的表。"""
    tree = parse(src); per = collections.Counter(); seen = set()

    def name(ident, L):
        per[L] += lg(len(seen) + 1)
        if ident not in seen: per[L] += 3; seen.add(ident)

    def ex(n, group='expr'):
        per[n.lineno] += T[group][kind(n)]; visit(n)

    def stmts(body):
        per[body[0].lineno] += gamma(len(body) + 1)
        for s in body: per[s.lineno] += T['stmt'][kind(s)]; visit(s)

    def visit(n):
        L = n.lineno
        if isinstance(n, ast.Name): name(n.id, L)
        elif isinstance(n, ast.Constant):
            v = n.value
            per[L] += gamma(len(v) + 1) + w * len(v) if isinstance(v, str) else gamma(v + 1)
        elif isinstance(n, ast.BinOp): ex(n.left); per[L] += T['binop'][kind(n.op)]; ex(n.right)
        elif isinstance(n, ast.UnaryOp): per[L] += T['unop'][kind(n.op)]; ex(n.operand)
        elif isinstance(n, ast.BoolOp):
            per[L] += T['boolop'][kind(n.op)] + gamma(len(n.values) - 1); [ex(v) for v in n.values]
        elif isinstance(n, ast.Compare):
            per[L] += gamma(len(n.ops)); ex(n.left)
            for o, c in zip(n.ops, n.comparators): per[L] += T['cmpop'][kind(o)]; ex(c)
        elif isinstance(n, ast.IfExp): ex(n.test); ex(n.body); ex(n.orelse)
        elif isinstance(n, ast.Subscript): ex(n.value); ex(n.slice)
        elif isinstance(n, (ast.List, ast.Tuple)):
            per[L] += gamma(len(n.elts) + 1)
            for e in n.elts: ex(e, 'target' if isinstance(n.ctx, ast.Store) else 'expr')
        elif isinstance(n, ast.Call):
            if isinstance(n.func, ast.Attribute): name(n.func.value.id, L); name('.append', L)   # append 當成一個名字
            else: name(n.func.id, L)
            per[L] += gamma(len(n.args) + 1); [ex(a) for a in n.args]
        elif isinstance(n, ast.Expr): ex(n.value)
        elif isinstance(n, ast.Assign): per[L] += gamma(len(n.targets)); [ex(t, 'target') for t in n.targets]; ex(n.value)
        elif isinstance(n, ast.AugAssign): ex(n.target, 'target'); per[L] += T['binop'][kind(n.op)]; ex(n.value)
        elif isinstance(n, ast.For): ex(n.target, 'target'); ex(n.iter); stmts(n.body); per[L] += 1
        elif isinstance(n, (ast.While, ast.If)):
            ex(n.test); stmts(n.body); per[L] += gamma(len(n.orelse) + 1)
            for s in n.orelse: per[s.lineno] += T['stmt'][kind(s)]; visit(s)
        elif isinstance(n, ast.FunctionDef):
            name(n.name, L); per[L] += gamma(len(n.args.args) + 1)
            for a in n.args.args: name(a.arg, L)
            stmts(n.body)
        elif isinstance(n, ast.Return):
            per[L] += 1
            if n.value: ex(n.value)

    if tree.body: stmts(tree.body)
    return sum(per.values()), dict(per.items())


def _gen(n):   # 插樁自己產生的運算（原地算的小整數運算、型別檢查）：計價檢查放行
    n._gen = True
    return n


def check_fast(tree):   # fast／lean 的計價檢查：程式裡的運算和比較都要是插樁產生的（其他的都已經換成計價的呼叫）
    for n in ast.walk(tree):
        if isinstance(n, (ast.BinOp, ast.Compare)) and not getattr(n, '_gen', False):
            raise AssertionError(f'uncharged {type(n).__name__} line {getattr(n, "lineno", None)}')


def _ops(st):   # 一個敘述自己（不含裡面的敘述）有幾個運算：fast 模式每一行一次收
    if hasattr(st, '_ops'): return st._ops
    n = 0; todo = [st]
    while todo:
        x = todo.pop()
        if getattr(x, '_op', False): n += 1
        for f, v in ast.iter_fields(x):
            for y in (v if isinstance(v, list) else [v]):
                if isinstance(y, ast.AST) and not isinstance(y, ast.stmt): todo.append(y)
    return n


class _Instrument(ast.NodeTransformer):
    """每個敘述前插一個 _t()；每個運算改成 _op()，依運算元大小計步。
    wrap：玩家的函式包一層，return 時把「目前在第幾行」換回呼叫它的那一行（每行步數不會記到函式最後一行）。"""
    def __init__(self, wrap=False, fast=True, lean=False, bname='_B'):
        self.wrap = wrap and not lean; self.fast = fast or lean; self.lean = lean; self.blocks = []; self.bname = bname

    # lean：判定時用（不看每行步數、不回放）。每一段連續的敘述開頭一次收整段的步數（_S[0] += 這段的步數），再看一次上限，
    # 完全不呼叫函式；行號出錯時從 traceback 找。步數和 fast 一樣，只差在中途跳出（break、return、出錯）時整段已經先收了。

    # fast：小整數的運算直接在原地算（不呼叫函式），步數改成每一行照它有幾個運算一次收（_t(行號, 運算數)）；
    # 兩邊不是小整數（大整數、字串、list）才呼叫 _opx 照大小補收。步數和舊版接近但不完全一樣（短路、if 運算式的兩邊都算進去），
    # 作者 2026-12-18：步數接近就好。fast=False 是舊的寫法，只拿來做 bytecode 的計價檢查（check_bytecode）。

    def visit_While(self, n):   # 每次回頭判斷條件：條件花的步數記給 while 那一行（不多收步數）
        self.generic_visit(n)
        k = _ops(ast.Expr(n.test)) if self.fast else 0
        if k and self.lean:   # 條件每圈收一次：加進迴圈內容開頭那一次收的步數（每行步數記給 while 那一行）
            n.body[0].value.value += k; self.blocks[-1].append((n.lineno, k))
        elif k:   # fast：條件裡的運算每圈收一次（放在迴圈內容的最前面）
            x = ast.copy_location(ast.Expr(ast.Call(ast.Name('_tl', ast.Load()), [ast.Constant(n.lineno), ast.Constant(k)], [])), n); x._syn = True
            n.body.insert(0, x)
        if self.wrap: n.test = ast.copy_location(ast.BoolOp(ast.Or(), [ast.Call(ast.Name('_hd', ast.Load()), [ast.Constant(n.lineno)], []), n.test]), n.test)
        return n

    def visit_FunctionDef(self, n):
        self.generic_visit(n)
        if self.wrap:
            sv = lambda ctx: ast.Name('_sv', ctx)
            n.body = [ast.Assign([sv(ast.Store())], ast.Call(ast.Name('_ln', ast.Load()), [], [])),
                      ast.Try(n.body, [], [], [ast.Expr(ast.Call(ast.Name('_rs', ast.Load()), [sv(ast.Load())], []))])]
            for x in n.body: ast.copy_location(x, n)
        return n

    def generic_visit(self, n):
        super().generic_visit(n)
        for f in ('body', 'orelse'):
            b = getattr(n, f, None)
            if isinstance(b, list) and b and isinstance(b[0], ast.stmt):
                setattr(n, f, self._body_after(b))
        return n

    def _body_after(self, body):
        if self.lean:
            own = [(s.lineno, _ops(s) + 1) for s in body if not getattr(s, '_syn', False)]
            k = sum(c for _, c in own)
            L = body[0].lineno
            b = len(self.blocks); self.blocks.append(own)   # 每一段跑了幾次記在 _B[b]：每行步數 = 次數 × 那一行的運算數
            S = lambda c: ast.Subscript(ast.Name('_S', ast.Load()), ast.Constant(0), c)
            pay = ast.AugAssign(S(ast.Store()), ast.Add(), ast.Constant(k))
            cnt = ast.copy_location(ast.AugAssign(ast.Subscript(ast.Name(self.bname, ast.Load()), ast.Constant(b), ast.Store()), ast.Add(), ast.Constant(1)), body[0])
            chk = ast.If(_gen(ast.Compare(S(ast.Load()), [ast.Gt()], [ast.Name('_LIM', ast.Load())])),
                         [ast.Expr(ast.Call(ast.Name('_stop', ast.Load()), [ast.Constant(b)] + ([ast.Constant(True)] if self.bname != '_B' else []), []))], [])
            return [ast.copy_location(pay, body[0]), cnt, ast.copy_location(chk, body[0])] + body
        out = []
        for s in body:
            if getattr(s, '_syn', False): out.append(s); continue   # 自己展開出來的敘述：步數已經算在原本那一行
            k = _ops(s) if self.fast else 0
            args = [ast.Constant(s.lineno)] + ([ast.Constant(1 + k)] if k else [])
            out += [ast.copy_location(ast.Expr(ast.Call(ast.Name('_t', ast.Load()), args, [])), s), s]
        return out

    def _tmp(self):
        self.temps += 1; return f'_v{self.temps}'

    def _fast_bin(self, left, right, o, node):
        """先算再看結果：r 是 ±2^62 內的整數就直接用（不呼叫函式），不是（大整數、字串、list）才呼叫 _big 照大小補收、擋太大。
        乘法先確定兩邊都是整數（'A' * n、[0] * n 要先檢查大小才能做）。只看結果、不看運算元：拿很大的數一直做小結果的運算會少算，作者說接近就好。"""
        r = self._tmp()
        L = lambda x: ast.Name(x, ast.Load())
        isint = lambda x: _gen(ast.Compare(ast.Call(ast.Name('_type', ast.Load()), [x], []), [ast.Is()], [ast.Name('_int', ast.Load())]))
        if o in ('Mult', 'LShift'):   # 左移先確定移不到 64 位以上
            simple = lambda x: isinstance(x, (ast.Name, ast.Constant))
            pre = []
            if not simple(left): t = self._tmp(); pre.append(ast.NamedExpr(ast.Name(t, ast.Store()), left)); left = L(t)
            if not simple(right): t = self._tmp(); pre.append(ast.NamedExpr(ast.Name(t, ast.Store()), right)); right = L(t)
            calc = ast.NamedExpr(ast.Name(r, ast.Store()), _gen(ast.BinOp(left, getattr(ast, o)(), right)))
            ok = [ast.Tuple(pre, ast.Load())] if pre else []
            lim = [_gen(ast.Compare(right, [ast.Lt()], [ast.Constant(64)]))] if o == 'LShift' else []
            test = ast.BoolOp(ast.And(), ok + [isint(left), isint(right)] + lim + [isint(calc), _gen(ast.Compare(ast.Constant(-M62), [ast.Lt(), ast.Lt()], [L(r), ast.Constant(M62)]))])
            e = ast.IfExp(test, L(r), ast.Call(ast.Name('_opx', ast.Load()), [left, right, ast.Constant(o)], []))
        else:
            calc = ast.NamedExpr(ast.Name(r, ast.Store()), _gen(ast.BinOp(left, getattr(ast, o)(), right)))
            test = ast.BoolOp(ast.And(), [isint(calc), _gen(ast.Compare(ast.Constant(-M62), [ast.Lt(), ast.Lt()], [L(r), ast.Constant(M62)]))])
            e = ast.IfExp(test, L(r), ast.Call(ast.Name('_big', ast.Load()), [L(r)], []))
        e._op = True
        return ast.copy_location(e, node)

    def visit_BinOp(self, n):
        self.generic_visit(n)
        o = type(n.op).__name__
        if self.fast:
            if o in FAST: return self._fast_bin(n.left, n.right, o, n)
            e = ast.Call(ast.Name('_opx', ast.Load()), [n.left, n.right, ast.Constant(o)], []); e._op = True
            return ast.copy_location(e, n)
        return ast.copy_location(ast.Call(ast.Name('_op', ast.Load()), [n.left, n.right, ast.Constant(o)], []), n)

    def visit_AugAssign(self, n):
        self.generic_visit(n)
        t, op = n.target, ast.Constant(type(n.op).__name__)
        if self.fast:
            o = op.value
            mk = lambda l, r: self._fast_bin(l, r, o, n) if o in FAST else ast.Call(ast.Name('_opx', ast.Load()), [l, r, op], [])
            if isinstance(t, ast.Subscript):   # c[i] += v → _c = c；_i = i；_c[_i] = _c[_i] + v（容器和索引只算一次）
                c, i = self._tmp(), self._tmp()
                st = lambda x: ast.Name(x, ast.Store()); ld = lambda x: ast.Name(x, ast.Load())
                e = mk(ast.Subscript(ld(c), ld(i), ast.Load()), n.value); e._op = True
                out = [ast.Assign([st(c)], t.value), ast.Assign([st(i)], t.slice), ast.Assign([ast.Subscript(ld(c), ld(i), ast.Store())], e)]
                for x in out: ast.copy_location(x, n)
                for x in out[1:]: x._syn = True
                out[0]._ops = 1 + _ops(out[0]) + _ops(out[1]) + _ops(out[2]) - 1   # 這一組算一行：運算數加起來
                return out
            e = mk(ast.Name(t.id, ast.Load()), n.value); e._op = True
            return ast.copy_location(ast.Assign([t], e), n)
        if isinstance(t, ast.Subscript):   # x[f()] += 1：容器和索引只算一次
            return ast.copy_location(ast.Expr(ast.Call(ast.Name('_aug', ast.Load()), [t.value, t.slice, n.value, op], [])), n)
        return ast.copy_location(ast.Assign([t], ast.Call(ast.Name('_op', ast.Load()), [ast.Name(t.id, ast.Load()), n.value, op], [])), n)

    def visit_Compare(self, n):   # a < b → _cmp(a, b, 'Lt')；連著比 a < b < c → _cmp(a, (_c1 := b), 'Lt') and _cmp(_c1, c, 'Lt')，b 只算一次、照樣短路
        self.generic_visit(n)
        if self.fast and len(n.ops) == 1 and type(n.ops[0]).__name__ in ('Eq', 'NotEq', 'Lt', 'LtE', 'Gt', 'GtE'):   # 左邊是整數：直接比（不呼叫函式）
            a = self._tmp(); o = type(n.ops[0]).__name__; R = n.comparators[0]
            ty = lambda x, v: ast.Call(ast.Name('_type', ast.Load()), [ast.NamedExpr(ast.Name(x, ast.Store()), v)], [])
            if isinstance(R, (ast.Name, ast.Constant)):   # 右邊是名字或常數：兩個分支各放一份（最快）
                test = _gen(ast.Compare(ty(a, n.left), [ast.Is()], [ast.Name('_int', ast.Load())])); rt = rf = R
            else:   # 右邊是運算式：_type(_a := 左) is _type(_b := 右) is _int，照順序各算一次（抄兩份的話巢狀時程式會指數變大）
                b = self._tmp(); rt = rf = ast.Name(b, ast.Load())
                test = _gen(ast.Compare(ty(a, n.left), [ast.Is(), ast.Is()], [ty(b, R), ast.Name('_int', ast.Load())]))
            e = ast.IfExp(test, _gen(ast.Compare(ast.Name(a, ast.Load()), [n.ops[0]], [rt])),
                          ast.Call(ast.Name('_cmp', ast.Load()), [ast.Name(a, ast.Load()), rf, ast.Constant(o)], []))
            return ast.copy_location(e, n)
        cmp = lambda a, b, o: ast.Call(ast.Name('_cmp', ast.Load()), [a, b, ast.Constant(type(o).__name__)], [])
        left, parts = n.left, []
        for k, (o, c) in enumerate(zip(n.ops, n.comparators)):
            if k < len(n.ops) - 1:
                self.temps += 1; tmp = f'_c{self.temps}'
                parts.append(cmp(left, ast.NamedExpr(ast.Name(tmp, ast.Store()), c), o)); left = ast.Name(tmp, ast.Load())
            else: parts.append(cmp(left, c, o))
        return ast.copy_location(parts[0] if len(parts) == 1 else ast.BoolOp(ast.And(), parts), n)
    temps = 0

    def visit_UnaryOp(self, n):   # -x、~x：大整數照 bits 計價（-1 這種整數常數留給 Python 直接算好；-"a" 照樣交給 _un，出正常的 TypeError）
        self.generic_visit(n)
        if isinstance(n.op, ast.Not) or isinstance(n.operand, ast.Constant) and type(n.operand.value) is int: return n
        return ast.copy_location(ast.Call(ast.Name('_un', ast.Load()), [n.operand, ast.Constant(type(n.op).__name__)], []), n)


# 計步的保險：插樁之後，玩家的程式和函式庫編成的 bytecode 裡不能再有「大小不定、卻沒經過計價」的運算。
# 以後放寬語法（例如 comprehension、切片）時，要是新的寫法編出這些 opcode 卻沒有接上計價，判定會直接報錯，不會悄悄漏算。
UNCHARGED = {'BINARY_OP', 'COMPARE_OP', 'CONTAINS_OP', 'IS_OP', 'UNARY_NEGATIVE', 'UNARY_INVERT', 'BINARY_SLICE', 'STORE_SLICE',
             'BUILD_SLICE', 'LIST_EXTEND', 'BUILD_STRING', 'FORMAT_VALUE', 'CALL_INTRINSIC_1', 'DICT_MERGE', 'SET_UPDATE'}


FAST_OK = {'BINARY_OP', 'COMPARE_OP', 'IS_OP'}   # fast／lean：這幾種由 check_fast 在 AST 上確認過


def check_bytecode(code, ok=()):
    try: import dis
    except ImportError: return   # 桌面版的 MicroPython 沒有 dis：插樁後的樹由 desktop/runtime/lib/ast.py 寫回原始碼，只會有計價過的運算
    for ins in dis.get_instructions(code):
        if ins.opname in UNCHARGED and ins.opname not in ok and not (ins.opname == 'LIST_EXTEND' and ins.argval == 1   # [1, 2, 3] 由常數 tuple 展開，大小寫死在程式裡
                                            or ins.opname == 'BINARY_OP' and ins.argrepr == '[]'):   # 3.14 起 x[i] 也編成 BINARY_OP
            raise AssertionError(f'uncharged opcode {ins.opname} in {code.co_name} line {ins.positions.lineno}')
    for c in code.co_consts:
        if hasattr(c, 'co_code'): check_bytecode(c, ok)


import operator as O
BIG = 1 << 22   # 單一個值最多約 4M bits／4M 個元素，免得一行就把瀏覽器記憶體吃光
OPS = {'Add': O.add, 'Sub': O.sub, 'Mult': O.mul, 'FloorDiv': O.floordiv, 'Mod': O.mod, 'Pow': O.pow,
       'LShift': O.lshift, 'RShift': O.rshift, 'BitAnd': O.and_, 'BitOr': O.or_, 'BitXor': O.xor}


CMP = {'Eq': O.eq, 'NotEq': O.ne, 'Lt': O.lt, 'LtE': O.le, 'Gt': O.gt, 'GtE': O.ge, 'Is': O.is_, 'IsNot': O.is_not,
       'In': lambda a, b: a in b, 'NotIn': lambda a, b: a not in b}
UNOPS = {'USub': O.neg, 'UAdd': O.pos, 'Invert': O.invert}
FAST = ('Add', 'Sub', 'Mult', 'FloorDiv', 'Mod', 'LShift', 'RShift', 'BitAnd', 'BitOr', 'BitXor')   # 原地算的運算（Pow 一律走 _opx；乘法、左移先檢查兩邊）
M62 = 1 << 62
NEST = 1000   # list 最多包幾層（比較、轉字串時檢查；Pyodide 約 4000 層就會整個當掉）
SCAN = 16   # 要一個一個比較的（in、==、max、min）：每 16 個元素多 1 步


def size(v):
    """C 層做一次要處理多少：整數每 64 bits、字串或 list 每 64 個元素算 1 步。"""
    if type(v) is int: return v.bit_length() // 64
    if isinstance(v, (str, list, tuple)): return len(v) // 64
    return 0


def _nest_check(v):
    """最長的路包超過 NEST 層、或自己包含自己：丟 RecursionError。ht 記每個看完的 list 底下還有幾層，同一個 list 從不同深度碰到也算得對。"""
    ht = {}; onp = {id(v)}; stack = [[v, [y for y in v if type(y) is list or type(y) is tuple], 0, 0]]
    while stack:
        f = stack[-1]; kids = f[1]
        if f[2] < len(kids):
            y = kids[f[2]]; f[2] += 1; k = id(y)
            if k in ht:
                h = ht[k] + 1
                if len(stack) + h - 1 > NEST: raise RecursionError('maximum recursion depth exceeded')
                if h > f[3]: f[3] = h
            elif k in onp or len(stack) > NEST: raise RecursionError('maximum recursion depth exceeded')   # 自己包含自己，或太深
            else: onp.add(k); stack.append([y, [z for z in y if type(z) is list or type(z) is tuple], 0, 0])
        else:
            stack.pop(); onp.discard(id(f[0])); ht[id(f[0])] = f[3]
            if stack and f[3] + 1 > stack[-1][3]: stack[-1][3] = f[3] + 1


def scan(v):
    """一個一個比較時要看幾步：字串、list、range 每 SCAN 個元素 1 步，整數每 64 bits 1 步。
    list 裡的東西也要比：裡面的 list 一路算進去，裡面的字串照長度、大整數照 bits。"""
    t = type(v)
    if t is int: return v.bit_length() // 64
    if t is str or t is range: return len(v) // SCAN
    if t is not list and t is not tuple: return 0
    kinds = set(map(type, v))
    if kinds <= {int}:   # 最常見：整數的 list
        if max(map(int.bit_length, v), default=0) < 128: return len(v) // SCAN
        return len(v) // SCAN + sum(map(int.bit_length, v)) // 64
    if kinds <= {str}: return (len(v) + sum(map(len, v))) // SCAN
    n = w = 0; stack = [v]; deps = [0]; seen = set(); shared = False   # 混在一起或有巢狀：一個一個看（照樣是收了錢才做的量）
    while stack:
        x = stack.pop(); d = deps.pop()
        if id(x) in seen: shared = True; continue
        if d > NEST: raise RecursionError('maximum recursion depth exceeded')   # 包太多層：網頁版 Pyodide 比較、印出時 C 堆疊會爆掉（整個當掉）
        seen.add(id(x)); n += len(x)
        for y in x:
            ty = type(y)
            if ty is list or ty is tuple: stack.append(y); deps.append(d + 1)
            elif ty is str: n += len(y)
            elif ty is int: w += y.bit_length() // 64
    if shared: _nest_check(v)   # 有 list 出現兩次以上：上面看到的層數可能比實際少（淺的地方先看過），照最長的路再量一次
    return n // SCAN + w

try: from _cicmeter import scan, size   # 桌面版（MicroPython）：同樣的規則寫成 C（desktop/micropython/cicmeter），網頁版沒有這個模組
except ImportError: pass


class _TraceDone(Exception): pass   # 回放：記到要的那一段就停，不用跑完


def _short(v, deep=0):
    """回放畫面上的變數值：整數照寫，字串、list 太長就截斷（list 留頭尾，輸出通常要看尾巴）。"""
    t = type(v)
    if t is int: return str(v) if v.bit_length() <= 64 else f'{"-" if v < 0 else ""}…({v.bit_length()} bits)'   # 很大的整數不轉十進位（Python 有位數上限，也慢）
    if t is str: return repr(v) if len(v) <= 24 else repr(v[:10])[:-1] + '…' + repr(v[-10:])[1:] + f' ({len(v)})'
    if t is list or t is tuple:
        o, c = ('[', ']') if t is list else ('(', ')')
        if deep: return f'{o}…{c}({len(v)})' if v else o + c
        n = len(v)
        if n <= 8: return o + ', '.join(_short(x, 1) for x in v) + c
        return o + ', '.join(_short(x, 1) for x in v[:3]) + ', …, ' + ', '.join(_short(x, 1) for x in v[-4:]) + f'{c} ({n})'
    if t is range: return f'range({v.start}, {v.stop})' if v.step == 1 else f'range({v.start}, {v.stop}, {v.step})'
    return ''


def _shown(x):   # 錯誤訊息裡的值：list 用 _short（很長或包很多層時 repr 太長，也會撐爆 Pyodide 的 C 堆疊）
    return _short(x) if type(x) in (list, tuple) else repr(x)


def _has_word(w, s):   # w 在 s 裡是一個完整的名字（前後不是名字的字）；不用 re 的 \b：桌面版 MicroPython 的 re 沒有 \b
    i = s.find(w)
    while i >= 0:
        j = i + len(w)
        if (i == 0 or not _namechar(s[i - 1])) and (j >= len(s) or not _namechar(s[j])): return True
        i = s.find(w, i + 1)
    return False


def _namechar(c): return c == '_' or c.isalpha() or c.isdigit() or ord(c) > 127


def _vars(d):
    return {k: _short(v) for k, v in d.items() if k[0] != '_' and type(v) in (int, str, list, tuple, range)}


def _flen(x):   # 攤平後有幾個值（字串一個字算一個）
    t = type(x)
    if t is int: return 1
    if t is str: return len(x)
    if t is list or t is tuple:
        if all(type(y) is int for y in x): return len(x)
        return sum(map(_flen, x))
    return 0


def _flat_at(v, i, memo=None):
    """輸出（data 或 img）攤平後第 i 個；還沒有那麼長就回傳 None。字串裡一個字算一個，list 可以多層。
    memo：同一個 list 看過的長度、是不是全是整數（只多看新接上的那一段），全是整數就直接拿；cost 記下這次看了多少個。"""
    if memo is not None: memo['cost'] = 1
    if type(v) is str: return v[i] if i < len(v) else None
    if not isinstance(v, (list, tuple)): return None
    if memo is not None:
        n = len(v); was = memo.get('flat')
        if was and was[0] is v and was[1] <= n: flat = was[2] and all(type(x) is int for x in v[was[1]:])
        else: flat = all(type(x) is int for x in v)
        memo['flat'] = (v, n, flat)
        if flat: return v[i] if i < n else None
    k = 0; sub = memo.setdefault('sub', {}) if memo is not None else None
    for x in v:
        if sub is not None and type(x) is list:   # 一幀、一列：同一個 list、長度沒變、上次全是整數，就不用再數
            was = sub.get(id(x))
            if was and was[0] is x and was[1] == len(x) and was[2]: n = len(x); memo['cost'] += 1
            else:
                flat = all(type(y) is int for y in x); n = len(x) if flat else _flen(x)
                sub[id(x)] = (x, len(x), flat); memo['cost'] += n
        else:
            n = _flen(x)
            if memo is not None: memo['cost'] += n
        if k + n > i:
            if type(x) is int: return x
            if type(x) is str: return x[i - k]
            return _flat_at(x, i - k)
        k += n
    return None


def _safe_at(v, i, memo=None):   # 回放時看的中間結果不一定長得像輸出（可能自己包含自己）：看不了就當作還沒有
    try: return _flat_at(v, i, memo)
    except RecursionError: return None


def _tb_line(e):   # lean 模式沒有每行記行號：從 traceback 找玩家程式裡最後一個出事的地方
    if not hasattr(e, '__traceback__'):   # 桌面版的 MicroPython：例外沒有 __traceback__，從印出來的 traceback 找
        import io
        buf = io.StringIO(); sys.print_exception(e, buf); L = None
        for ln in buf.getvalue().split('\n'):
            if '"<program>", line ' in ln: L = int(ln.split('"<program>", line ')[1].split(',')[0])
        return L
    L, tb = None, e.__traceback__
    while tb is not None:
        if tb.tb_frame.f_code.co_filename == '<program>': L = tb.tb_lineno
        tb = tb.tb_next
    return L


def _exec(src, env, limit, start=0, libs=False, card=None, prof=None, watch=None):
    """prof：每一行花了幾步（list，以行號為索引，會累加）。
    watch：回放用。{'lo', 'hi'}：步數在這之間時記下每一步的行號和變數，超過 hi 就停；
    {'var', 'at', 'val'}：輸出攤平後第 at 個變成 val 時記下步數（每 16 步看一次），然後停。"""
    lean = watch is None   # 判定：不回放，用最快的計步（每行步數照每一段跑了幾次算回來）
    ins = _Instrument(wrap=True, lean=lean); tree = ast.fix_missing_locations(ins.visit(parse(src)))
    check_fast(tree)   # 計價檢查：AST 裡沒有漏掉的運算；bytecode 裡其他種大小不定的運算照舊檢查（放行原地算用到的那幾種）
    steps = [start]; line = [None]   # start：多筆時接著前面幾筆的步數算
    if prof is not None:
        need = src.count('\n') + 2
        if len(prof) < need: prof.extend([0] * (need - len(prof)))
    mark = [start]

    def _t(L, k=1):
        if prof is not None:   # 上一行到現在花的步數記給上一行（函式庫的步數記給呼叫它的那一行）
            prof[line[0] or 0] += steps[0] - mark[0]; mark[0] = steps[0]
        steps[0] += k; line[0] = L
        if steps[0] > limit:
            if watch is not None and 'lo' in watch:   # 回放：超過上限的那一行也要記，畫面停在它
                try: _watch(L)
                except _TraceDone: pass
            raise StepLimit(tr(f'超過步數上限 {limit:,}', f'Step limit {limit:,} exceeded'), L)
        if watch is not None: _watch(L)

    def _ln(): return line[0]

    def _hd(L):
        if prof is not None: prof[line[0] or 0] += steps[0] - mark[0]; mark[0] = steps[0]
        line[0] = L
        if watch is not None and 'lo' in watch and watch['lo'] <= steps[0] <= watch['hi']: _rec(L, steps[0], sys._getframe(1))   # 回放：回頭判斷條件也是一步（不收步數）
        return False

    def _rs(L):   # 函式 return 了：之後的步數記回呼叫它的那一行（出錯往外傳時不換，錯誤指著函式裡那一行）
        if sys.exc_info()[1] is not None: return
        if prof is not None: prof[line[0] or 0] += steps[0] - mark[0]; mark[0] = steps[0]
        line[0] = L
        if watch is not None and 'lo' in watch and L is not None and watch['lo'] <= steps[0] <= watch['hi']: _rec(L, steps[0], sys._getframe(1).f_back)   # 回放：回到呼叫的那一行（不收步數）

    def _watch(L):
        s = steps[0]; w = watch
        if 'at' in w:   # 記下那個位置最後一次「變成」錯的值是在哪一步（之後又改對、再改錯，算最後那次）
            if s < w.get('next', 0): return
            v = g.get(w['var'])
            hit = _safe_at(v, w['at'], w) in w['val']
            c = w.get('cost', 1)   # 整數的 list、字串：一下就查得到，每一步都看；多層的 list 要數，隔久一點再看（平均每步不到多看一個）
            w['next'] = s + (1 if c <= 1 else max(16, c)); w['exact'] = c <= 1
            if hit and not w.get('on'): w['found'] = s; w['back'] = True; w['gap'] = s - w.get('prev', 0)   # 上次看到這次之間寫的
            w['prev'] = s
            w['on'] = hit
            return
        if s < w['lo']: return
        if s > w['hi']: raise _TraceDone
        _rec(L, s, sys._getframe(2))

    def _rec(L, s, f):
        w = watch; name = f.f_code.co_name
        ev = [L, s, _vars(f.f_locals)]
        if name != '<module>': ev += [name, _vars(g)]
        w['events'].append(ev)
        d, x = 0, f
        while x is not None and x.f_code.co_name != '<module>': d += 1; x = x.f_back
        w['depth'].append(d)   # 第幾層函式（找寫出錯值的那一行時，跳過已經 return 的函式）
        if 'probe' in w: var, at, val = w['probe']; w['hits'].append(_safe_at(g.get(var), at, w) in val)   # 這一步開始前，那個位置是不是已經是錯的值

    def _op(a, b, o, base=1):
        if isinstance(a, int) and isinstance(b, int):
            if o == 'Pow' and (b > 4096 or a.bit_length() * b > BIG): raise GameError(tr('次方太大', 'Exponent too large'), line[0])
            if o == 'LShift' and b > 1 << 16: raise GameError(tr('左移太多', 'Shift too large'), line[0])
            r = OPS[o](a, b)   # 1 << n、a * b：結果比運算元大很多時照結果算
            if type(r) is int and r.bit_length() > BIG: raise GameError(tr('數字太大', 'Number too large'), line[0])
            _pay(max(a.bit_length(), b.bit_length(), r.bit_length() if type(r) is int else 0) // 64 + base)   # 2 ** -1 是小數
            return r
        elif o == 'Mult' and isinstance(a, (int, str, list)) and isinstance(b, (int, str, list)):   # 'A' * n、[0] * n
            n = len(a) * b if isinstance(b, int) and not isinstance(a, int) else len(b) * a if isinstance(a, int) and not isinstance(b, int) else 0
            if n > BIG: raise GameError(tr('重複太多次', 'Repeated too many times'), line[0])
            _pay(max(n, 0) // 64)
        elif o == 'Add' and isinstance(a, (str, list)) and type(a) is type(b):   # 接起來是複製：每 64 個元素多 1 步
            n = len(a) + len(b)
            if n > BIG: raise GameError(tr('接得太長', 'Too long'), line[0])
            _pay(n // 64)
        _pay(base)
        return OPS[o](a, b)

    lp = lean and prof is not None   # lean 又要每行步數：大小補收的錢照呼叫的地方記（不常發生，慢一點沒關係）

    def _here():
        f = sys._getframe(2)
        while f is not None and f.f_code.co_filename != '<program>': f = f.f_back
        return f.f_lineno if f is not None else 0

    paid = [0]

    def _pay(n):
        steps[0] += n
        if lp and n: prof[_here()] += n; paid[0] += n
        if lean and n and steps[0] > limit:   # lean 只在段頭比上限：大小補收的錢在這裡就要比，免得一段直線程式補收很多還算過關
            line[0] = _here()
            raise StepLimit(tr(f'超過步數上限 {limit:,}', f'Step limit {limit:,} exceeded'), line[0])

    def _stop(b, lib=False):   # lean：這一段一開始就整段收了，超過上限時照每一行的步數找出是哪一行越過的，步數也退回那一行
        own = (_LIBB if lib else ins.blocks)[b]
        at = steps[0] - sum(c for _, c in own); L = own[0][0] if own else None
        for L, c in own:
            at += c
            if at > limit: break
        steps[0] = at; line[0] = None if lib else L
        raise StepLimit(tr(f'超過步數上限 {limit:,}', f'Step limit {limit:,} exceeded'), line[0])

    def _big(r):   # fast：結果不是小整數（大整數、字串、list）：照大小補收，太大就擋
        if type(r) is int:
            n = r.bit_length()
            if n > BIG: raise GameError(tr('數字太大', 'Number too large'), line[0])
            _pay(n // 64)
        elif isinstance(r, (str, list)):
            if len(r) > BIG: raise GameError(tr('接得太長', 'Too long'), line[0])
            _pay(len(r) // 64)
        return r

    def _opx(a, b, o):   # fast 模式：基本的 1 步已經在那一行收過，這裡只補大小的錢
        return _op(a, b, o, 0)

    def _charge(n):   # 先收錢再做，免得一個很大的運算還沒停就先跑完
        if not n: return
        _pay(n)
        if steps[0] > limit: raise StepLimit(tr(f'超過步數上限 {limit:,}', f'Step limit {limit:,} exceeded'), line[0])

    def _cmp(a, b, o):
        if type(a) is int and type(b) is int:
            n = max(a.bit_length(), b.bit_length())
            if n >= 128: _charge(n // 64)
        elif o in ('In', 'NotIn'):
            if type(b) is not range: _charge(scan(b) + scan(a))   # 一個一個找（range 的 in 是直接算的）
        elif o in ('Is', 'IsNot') or type(a) is not type(b): pass   # 種類不同：直接有答案（或出錯），不用比
        elif o in ('Eq', 'NotEq') and isinstance(a, (str, list, tuple)) and len(a) != len(b): pass   # 長度不同的 ==：直接有答案
        else: _charge(min(scan(a), scan(b)))   # 一個一個比
        return CMP[o](a, b)

    def _un(x, o):
        if type(x) is int: _pay(x.bit_length() // 64)
        return UNOPS[o](x)

    def _many(f):   # max(L)、min(a, b, …)：每個參與比較的元素都要看一次
        def g(*a):
            _charge(scan(a[0]) if len(a) == 1 else sum(map(scan, a)))
            return f(*a)
        return g

    def _one(f):   # abs、int、str：照參數大小
        def g(*a):
            if a: _charge(size(a[0]))
            if a and f is str and type(a[0]) in (list, tuple): scan(a[0])   # 只檢查層數（包太多層會丟 RecursionError），不收錢
            return f(*a)
        return g

    def _aug(c, i, v, o):
        c[i] = _op(c[i], v, o)

    def _tl(L, cost=1):
        _pay(cost)
        if steps[0] > limit: raise StepLimit(tr(f'超過步數上限 {limit:,}', f'Step limit {limit:,} exceeded'), line[0])

    env = {k: _one(v) if v is str else v for k, v in env.items()}
    g = {'__builtins__': {}, 'range': range, 'len': len, 'abs': _one(abs), 'int': _one(int), 'min': _many(min), 'max': _many(max),
         **env, '_t': _t, '_tl': _tl, '_ln': _ln, '_rs': _rs, '_hd': _hd, '_op': _op, '_opx': _opx, '_big': _big, '_S': steps, '_LIM': limit, '_stop': _stop, '_B': [0] * len(ins.blocks), '_BL': [0] * _LIBBLOCKS, '_type': type, '_int': int, '_aug': _aug, '_cmp': _cmp, '_un': _un}
    if card:
        spec, gpu = card
        def infer(weights):
            nonlocal gpu
            if not (isinstance(weights, list) and 6 <= len(weights) <= 321 and len(weights) % 5 == 1
                    and all(type(v) is int and 0 <= v <= 255 for v in weights)):
                raise GameError(tr('infer 要一個 0–255 的 list：偏置後接 1–64 組五個權重',
                                   'infer expects a list of bytes: bias then 1–64 groups of five weights'))
            _tl(line[0], img_size(spec) * (len(weights) // 5 + 1))
            if gpu == 'request': raise _NeedGPU(weights)
            if gpu:
                pixels, gpu = gpu, None
                return list(base64.b64decode(pixels))
            return infer_cpu(weights, spec)
        g['infer'] = infer
    try:
        if libs: exec(_LIBLEAN if lean else _LIBCODE, g)   # 先放進函式庫；玩家自己 def 的同名函式會蓋掉它
        if libs and _FASTFFT[0]: _fast_fft(g, _tl)
        code = compile(tree, '<program>', 'exec'); check_bytecode(code, FAST_OK)
        exec(code, g)
        if watch is not None and 'at' in watch and not watch.get('on') and _safe_at(g.get(watch['var']), watch['at']) in watch['val']:
            watch['found'] = steps[0]; watch['back'] = False   # 最後一行才寫出來：沒有下一步可以看到，就是最後那一行
    except (GameError, _TraceDone) as e:
        if lean and isinstance(e, GameError) and e.line is None: e.line = _tb_line(e)
        if isinstance(e, GameError) and e.line is None: e.line = line[0]
        e.step = steps[0]
        raise
    except Exception as e:
        err = GameError(f'{type(e).__name__}: {e}', _tb_line(e) if lean else line[0]); err.step = steps[0]
        raise err
    finally:
        if prof is not None and lean:   # 每行步數：每一段跑的次數 × 那一行的運算數；大小補收的和函式庫的步數記在第 0 行
            got = 0
            for b, own in zip(g['_B'], ins.blocks):
                if b:
                    for L, c in own: prof[L] += b * c; got += b * c
            prof[0] += steps[0] - start - got - paid[0]   # 剩下的：函式庫裡的步數
        elif prof is not None: prof[line[0] or 0] += steps[0] - mark[0]
    return g, steps[0]


def _symbols(v, sym):
    """decoder 留下的 data → 符號編號的 list。data 可以是字串，或 list（元素是編號或字串）。"""
    if isinstance(v, str): v = [v]
    if not isinstance(v, list): raise GameError(tr('decoder 結束時 data 要是字串或 list', 'When the decoder ends, data must be a string or a list'))
    out = []
    for x in v:
        if isinstance(x, str):
            for c in x:
                if c not in sym: raise GameError(tr(f'符號表裡沒有 {c!r}', f'{c!r} is not in the symbol table'))
                out.append(sym.index(c))
        elif type(x) is int and 0 <= x < len(sym): out.append(x)
        else: raise GameError(tr(f'data 裡只能放 0–{len(sym) - 1} 的整數或字串，有一個是 {_shown(x)}', f'data may hold only integers 0–{len(sym) - 1} or strings, found {_shown(x)}'))
    return out


# pack：壓縮後的資料，兩種形式。
# 非負整數的 list：每個數字都用「最大那個數要幾個 bit」來存，0/1 的 list 就是每個 1 bit。
# 字串：照存成檔案的大小算，UTF-8 每 byte 8 bits。手寫的 pack 一律是字串；整數的 list 只能由 encoder 產生。
def pack_size(v):
    if isinstance(v, str): return 8 * len(v.encode())
    return len(v) * max(1, max(v, default=0).bit_length())
def pack_value(v):
    if isinstance(v, str): return v
    if isinstance(v, list) and all(type(x) is int and x >= 0 for x in v): return list(v)
    raise GameError(tr('pack 要是字串，或非負整數的 list', 'pack must be a string or a list of non-negative integers'))
def packs_size(parts):   # 多筆：每筆讀的是「共用 + 這一筆」接起來的 list，寬度照全部裡最大的數算
    if all(isinstance(x, list) for x in parts):
        return sum(map(len, parts)) * max(1, max((max(x, default=0) for x in parts), default=0).bit_length())
    return sum(map(pack_size, parts))
def join_pack(a, b):
    if not a: return b
    if not b: return a
    if type(a) is not type(b): raise GameError(tr('共用的 pack 和這一筆的 pack 要是同一種（都是 list 或都是字串）', 'The shared pack and this case\'s pack must be the same kind (both lists or both strings)'))
    return a + b


# 函式庫：一開始全部開放。每一支都是一份遊戲語言寫的標準實作，執行時照常計步（和自己寫一份一樣）。
# 價錢 = 這份實作在遊戲裡的大小，decoder 用到才收、同一支只收一次；gamma、rice、huffman 用 read 寫成，用到時 read 也收。
# 自己 def 了同名函式就用自己的、不收錢。
LIBSRC = {
'read': """p = [0]
def read(n):
    v = 0
    for i in range(n):
        v += v + pack[p[0]]
        p[0] += 1
    return v
""",
'gamma': """def gamma():
    z = 0
    while not read(1):
        z += 1
    return (1 << z) + read(z)
""",
'rice': """def rice(k):
    q = 0
    while read(1):
        q += 1 << k
    return q + read(k)
""",
'huffman': """def huffman(c, s):
    v = 0
    k = 0
    for L in range(1, 66):
        v += v + read(1)   # 和 gamma、rice 一樣走 read，自己 def 的 read 也接得上
        if v < c[L]:
            return s[k + v]
        v -= c[L]
        k += c[L]
""",
'copy': """def copy(data, back, n):
    for i in range(n):
        data.append(data[-back])
""",
# 第五章：sin(a) 一圈是 4096，回傳 -32768–32768（整數）；表在第一次呼叫時用遞迴式算好（只用整數，每台機器都一樣）
'sin': """SIN = []
def sin(a):
    if not SIN:
        c = 1099510334147
        s0 = 0
        s1 = 1686629052
        for k in range(4096):
            SIN.append(s0 + (1 << 24) >> 25)
            s2 = (2 * c * s1 >> 40) - s0
            s0 = s1
            s1 = s2
    return SIN[a % 4096]
""",
# fft(x)：x 的長度是 2 的次方（最多 4096），回傳 [re, im]，第 k 個是頻率 k × 8000 ÷ 長度 Hz；ifft(re, im) 反過來，回傳整數的取樣
'fft': """def fftcore(re, im, sg):
    n = len(re)
    j = 0
    for i in range(1, n):
        b = n >> 1
        while j & b:
            j ^= b
            b >>= 1
        j ^= b
        if i < j:
            t = re[i]
            re[i] = re[j]
            re[j] = t
            t = im[i]
            im[i] = im[j]
            im[j] = t
    m = 2
    while m <= n:
        h = m >> 1
        for k in range(h):
            wr = sin(k * 4096 // m + 1024)
            wi = sg * sin(k * 4096 // m)
            for s in range(k, n, m):
                t = s + h
                xr = re[t] * wr - im[t] * wi + 16384 >> 15
                xi = re[t] * wi + im[t] * wr + 16384 >> 15
                re[t] = re[s] - xr
                im[t] = im[s] - xi
                re[s] += xr
                im[s] += xi
        m <<= 1
def fft(x):
    re = []
    for v in x:
        re.append(v << 8)
    im = [0] * len(x)
    fftcore(re, im, -1)
    for i in range(len(x)):
        re[i] = re[i] + 128 >> 8
        im[i] = im[i] + 128 >> 8
    return [re, im]
""",
'ifft': """def ifft(re, im):
    a = []
    b = []
    for i in range(len(re)):
        a.append(re[i] << 8)
        b.append(im[i] << 8)
    fftcore(a, b, 1)
    n = len(a) << 8
    out = []
    for v in a:
        out.append((v + n // 2) // n)
    return out
""",
}
LIBDEPS = {'gamma': ('read',), 'rice': ('read',), 'huffman': ('read',), 'fft': ('sin',), 'ifft': ('fft', 'sin')}
def _deps(k): return [d for d in LIBSRC if d in LIBDEPS.get(k, ())]   # 照 LIBSRC 的順序
LIBCOST = {k: price(''.join(LIBSRC[d] for d in _deps(k)) + v, 1)[0] - (price(''.join(LIBSRC[d] for d in _deps(k)), 1)[0] if _deps(k) else 0) for k, v in LIBSRC.items()}


class _LibLines(ast.NodeTransformer):   # 函式庫裡的計步不改「目前在第幾行」，出錯時指向呼叫它的那一行
    def visit_Name(self, n):
        if n.id == '_t': n.id = '_tl'
        return n
_LIBSRC = ''.join(LIBSRC.values()).replace('p = [0]', '_p = [0]').replace('p[0]', '_p[0]')
_LIBGUARD = compile(ast.fix_missing_locations(_LibLines().visit(_Instrument(fast=False).visit(ast.parse(_LIBSRC)))), '<library>', 'exec')
check_bytecode(_LIBGUARD)
_LIBCODE = compile(ast.fix_missing_locations(_LibLines().visit(_Instrument().visit(ast.parse(_LIBSRC)))), '<library>', 'exec')
_lins = _Instrument(lean=True, bname='_BL')
_LIBLEAN = compile(ast.fix_missing_locations(_lins.visit(ast.parse(_LIBSRC))), '<library>', 'exec'); _LIBB = _lins.blocks; _LIBBLOCKS = len(_LIBB)


# 函式庫的 fftcore、fft、ifft 直接用 Python 算（瀏覽器裡快好幾倍）：結果和遊戲語言版一模一樣（同一張 sin 表、同樣的整數運算），
# 步數照收：每種長度第一次用時，用遊戲語言版實際跑一次量出來（只和長度有關）。參數不是一般的整數 list、
# 或玩家自己寫了 fftcore 時，照舊跑遊戲語言版。
_FASTFFT = [True]; _FFTCOST = {}
def _fft_cost(name, n):
    if (name, n) not in _FFTCOST:
        _FASTFFT[0] = False
        try:
            pre = f're = [0] * {n}\nim = [0] * {n}\nsin(0)\n'
            call = {'fftcore': 'fftcore(re, im, 1)', 'fft': 'fft(re)', 'ifft': 'ifft(re, im)'}[name]
            base = _exec(pre, {}, 1 << 40, libs=True)[1]
            _FFTCOST[name, n] = _exec(pre + call + '\n', {}, 1 << 40, libs=True)[1] - base - 1   # 減掉呼叫那一行自己的 1 步
            if 'sin' not in _FFTCOST: _FFTCOST['sin'] = _exec(pre + 'sin(0)\n', {}, 1 << 40, libs=True)[1] - base - 1   # 表已經算好時一次 sin 的錢
        finally: _FASTFFT[0] = True
    return _FFTCOST[name, n]
def _ints(a, n): return type(a) is list and len(a) == n and all(type(v) is int and -(1 << 40) < v < (1 << 40) for v in a)
def _fftc(S, re, im, sg):
    n = len(re); j = 0
    for i in range(1, n):
        b = n >> 1
        while j & b:
            j ^= b; b >>= 1
        j ^= b
        if i < j: re[i], re[j] = re[j], re[i]; im[i], im[j] = im[j], im[i]
    m = 2
    while m <= n:
        h = m >> 1
        for k in range(h):
            wr = S[(k * 4096 // m + 1024) % 4096]; wi = sg * S[(k * 4096 // m) % 4096]
            for s in range(k, n, m):
                t = s + h; rt = re[t]; it = im[t]
                xr = rt * wr - it * wi + 16384 >> 15; xi = rt * wi + it * wr + 16384 >> 15
                re[t] = re[s] - xr; im[t] = im[s] - xi; re[s] += xr; im[s] += xi
        m <<= 1
def _fast_fft(g, pay):
    slow = {k: g[k] for k in ('fftcore', 'fft', 'ifft')}; lib_sin = g['sin']
    def go(name, n):   # 收錢；第一次用 sin 時照遊戲語言版先算表
        c = _fft_cost(name, n)
        if not g['SIN']: g['sin'](0); c -= _FFTCOST['sin']   # 算表的錢照收，多叫的那一次退掉
        pay(None, c); return g['SIN']
    def ok(n): return n > 1 and n & (n - 1) == 0 and n <= 4096 and g.get('sin') is lib_sin   # 長度 1 不會叫 sin；玩家自己寫了 sin 也照舊跑遊戲語言版
    def fftcore(re, im, sg):
        n = len(re) if type(re) is list else 0
        if not (ok(n) and _ints(re, n) and _ints(im, n) and type(sg) is int and sg in (1, -1)): return slow['fftcore'](re, im, sg)
        _fftc(go('fftcore', n), re, im, sg)
    def fft(x):
        n = len(x) if type(x) is list else 0
        if g.get('fftcore') is not fftcore or not (ok(n) and _ints(x, n) and all(-(1 << 30) < v < (1 << 30) for v in x)): return slow['fft'](x)
        S = go('fft', n); re = [v << 8 for v in x]; im = [0] * n
        _fftc(S, re, im, -1)
        return [[v + 128 >> 8 for v in re], [v + 128 >> 8 for v in im]]
    def ifft(re, im):
        n = len(re) if type(re) is list else 0
        if g.get('fftcore') is not fftcore or not (ok(n) and _ints(re, n) and _ints(im, n) and all(-(1 << 30) < v < (1 << 30) for v in re + im)): return slow['ifft'](re, im)
        S = go('ifft', n); a = [v << 8 for v in re]; b = [v << 8 for v in im]
        _fftc(S, a, b, 1); d = n << 8
        return [(v + d // 2) // d for v in a]
    g['fftcore'] = fftcore; g['fft'] = fft; g['ifft'] = ifft


LIBALIAS = {'fftcore': 'fft'}
def lib_charge(src, level_id=None):
    tree = parse(src)
    mine = {n.name for n in ast.walk(tree) if isinstance(n, ast.FunctionDef)}
    names = {n.id for n in ast.walk(tree) if isinstance(n, ast.Name) and isinstance(n.ctx, ast.Load)} - mine
    names = {LIBALIAS.get(n, n) if n not in mine else n for n in names}   # 直接叫 fft 裡面的 fftcore 也算 fft
    used = names.intersection(LIBCOST)   # f = read 也算
    used |= {d for u in used for d in LIBDEPS.get(u, ()) if d not in mine}
    fees = {k: LIBCOST[k] for k in sorted(used)}
    if level_id == '4-9' and 'infer' in names: fees['infer'] = 4096
    return fees


# ---------- 第六章：節點的 relay(前文) ----------
# 太陽焦線上那個節點的模型：數「前面幾個字之後接什麼」（0 到 RELAY_ORD 個字的前文），越長的前文權重越大，合起來是下一個字的機率。
# 狀態是它聽過的東西（關卡的 relay 文字）加上這次送給它的前文（邊看邊學）。全部用整數，CPython 和瀏覽器裡的 Pyodide 算出來一樣。
# relay(data) 回傳每個符號的次數（list，長度 = 符號數，每個至少 1，合計 RELAY_M），給 decoder 做算術解碼。
RELAY_ORD, RELAY_M = 6, 1 << 16
_RELAY_BASE = {}   # 同一份聽過的文字只建一次表（worker 一直開著，重跑很快）

def _relay_learn(T, seq, a, b):
    for i in range(a, b):
        s = seq[i]
        for k in range(min(RELAY_ORD, i) + 1):
            key = tuple(seq[i - k:i]); d = T[k].get(key)
            if d is None: T[k][key] = d = {}
            d[s] = d.get(s, 0) + 1

def _relay_dist(tabs, seq, n):
    f = [1] * n
    for T, wb in tabs:   # 聽過的、這次學的各一組表；這次學的權重大一點（剛聽到的比較準）
        for k in range(min(RELAY_ORD, len(seq)) + 1):
            d = T[k].get(tuple(seq[len(seq) - k:]))
            if not d: continue
            tot = sum(d.values()); w = (wb << 2 * k) * tot // (tot + len(d)) * (4 if len(d) == 1 else 1)
            for s, c in d.items(): f[s] += w * c // tot
    tot = sum(f); free = RELAY_M - n
    out = [1 + v * free // tot for v in f]
    out[out.index(max(out))] += RELAY_M - sum(out)
    return out

class Relay:
    """一次執行用一個：記住送進來的前文（data 只會變長），算到哪學到哪；順便記下每個解出來的字花了幾 bits（給畫面上色）。"""
    def __init__(self, heard, sym):
        self.sym = sym; self.at = {c: i for i, c in enumerate(sym)}; n = len(sym)
        key = (heard, tuple(sym))
        if key not in _RELAY_BASE:
            T = [dict() for _ in range(RELAY_ORD + 1)]; seq = [self.at[c] for c in heard if c in self.at]
            _relay_learn(T, seq, 0, len(seq)); _RELAY_BASE.clear(); _RELAY_BASE[key] = T
        self.base = _RELAY_BASE[key]; self.reset()
    def reset(self):
        self.mine = [dict() for _ in range(RELAY_ORD + 1)]; self.seq = []; self.src = None; self.used = 0; self.last = None; self.cost = []
    def sync(self, data):
        if not isinstance(data, list): raise GameError(tr('relay 要一個 list（前文）', 'relay expects a list (the text so far)'))
        if data is not self.src or len(data) < self.used: self.reset(); self.src = data
        n0 = len(self.seq)
        for x in data[self.used:]:
            if isinstance(x, str):
                for c in x:
                    if c not in self.at: raise GameError(tr(f'符號表裡沒有 {c!r}', f'{c!r} is not in the symbol table'))
                    self.seq.append(self.at[c]); self.cost.append(None)
            elif type(x) is int and 0 <= x < len(self.sym):
                if self.last and self.last[0] == len(self.seq): self.cost.append(round(math.log2(RELAY_M / self.last[1][x]), 2))
                else: self.cost.append(None)
                self.seq.append(x)
            else: raise GameError(tr(f'data 裡只能放 0–{len(self.sym) - 1} 的整數或字串，有一個是 {_shown(x)}', f'data may hold only integers 0–{len(self.sym) - 1} or strings, found {_shown(x)}'))
        self.used = len(data); _relay_learn(self.mine, self.seq, n0, len(self.seq))
    def __call__(self, data):
        self.sync(data)
        f = _relay_dist([(self.base, 1 << 10), (self.mine, 1 << 11)], self.seq, len(self.sym)); self.last = (len(self.seq), f)
        return list(f)


def run_program(src, pack, sym, limit=STEP_LIMIT, start=0, image=False, card=None, relay=None, prof=None, watch=None):
    """decoder 拿到 pack，結束時留下 data（圖片題是 img，原樣回傳，由 judge 攤平檢查）。relay：第六章節點的 Relay（decoder 裡叫 relay）。"""
    pack = list(pack) if isinstance(pack, list) else pack
    g, steps = _exec(src, {'pack': pack, **({'relay': relay} if relay else {})}, limit, start, libs=True, card=card, prof=prof, watch=watch)
    if relay and isinstance(g.get('data'), list) and g['data'] is relay.src:
        try: relay.sync(g['data'])   # 最後一個字也記上花了幾 bits
        except GameError: pass
    try:
        if image:
            v = image if isinstance(image, str) else 'img'   # 圖片題叫 img；聲音題（第五章）叫 snd
            if v not in g: raise GameError(tr(f'decoder 結束時要有 {v}', f'The decoder must leave a variable named {v}'))
            return g[v], steps
        if 'data' not in g: raise GameError(tr('decoder 結束時要有 data', 'The decoder must leave a variable named data'))
        return _symbols(g['data'], sym), steps
    except GameError as e:
        e.step = steps   # 跑完才發現不對：回放最後那一段
        raise


def run_encoder(src, data, program, multi, var='data', limit=STEP_LIMIT * 4):
    """encoder 拿到 data（符號編號；多筆時是每一筆的 list），結束時留下 pack。圖片題這個變數叫 img（攤平的像素值）。
    多筆時 pack 是 len(data)+1 份：第一份共用，接著每筆一份（也可以只給每筆一份）。回傳最後多一個：encoder 跑了幾步。"""
    g, esteps = _exec(src, {var: [list(d) for d in data] if multi else list(data), 'str': str, 'program': program}, limit)
    prog = g.get('program')
    if not isinstance(prog, str): raise GameError(tr('encoder 結束時 program 要是字串', 'program must be a string when the encoder ends'))
    if 'pack' not in g: raise GameError(tr('encoder 結束時要有 pack', 'The encoder must leave a variable named pack'))
    b = g['pack']
    if not multi: return prog, pack_value(b), None, esteps
    if not isinstance(b, list) or len(b) not in (len(data), len(data) + 1) or not all(isinstance(x, (list, str)) for x in b):
        raise GameError(tr(f'多筆時 pack 要是 {len(data) + 1} 份：第一份共用，接著每筆一份',
                           f'With several cases, pack must be {len(data) + 1} parts: shared first, then one per case'))
    if len(b) == len(data): b = [[]] + b
    return prog, pack_value(b[0]), [pack_value(x) for x in b[1:]], esteps


# ---------- 圖片題 ----------
# 關卡的 image = {w, h, fmt}；目標像素放在 data（單筆）或 cases（多筆），每一份是 base64(zlib(bytes))，攤平、由上到下、由左到右。
# fmt：rgb332 一個像素 1 byte（R 3 bits、G 3 bits、B 2 bits）；gray 一個像素 1 byte；rgb24 一個像素 3 bytes，交錯排 R,G,B,R,G,B…
# decoder 留下 img（整數的 list，可以多層，判定時攤平）；encoder 拿到 img（目標的像素值）。
FORMATS = {'rgb332': 1, 'gray': 1, 'rgb24': 3}   # 每個像素幾個值
_E3 = [(v << 5) | (v << 2) | (v >> 1) for v in range(8)]   # 3 bits 位元複製成 8 bits：abc → abcabcab
EXPAND332 = [(_E3[v >> 5], _E3[(v >> 2) & 7], (v & 3) * 85) for v in range(256)]   # 2 bits：ab → abababab


def parse_tol(tol):
    """0 或沒給 = 無損；數字 = PSNR 下限（dB）；'maxerr:k' = 每個值最多差 k；'lsd:d' = 聲音題用頻率比，平均差不超過 d dB。
    回傳 ('lossless', 0)、('psnr', dB)、('maxerr', k)、('lsd', dB)。"""
    if tol in (None, 0, '0'): return ('lossless', 0)
    if isinstance(tol, str) and tol.startswith('lsd:'): return ('lsd', float(tol[4:]))
    if isinstance(tol, str) and tol.startswith('maxerr:'): return ('maxerr', int(tol[7:]))
    if isinstance(tol, str) and tol.startswith('psnr:'): tol = float(tol[5:])
    if isinstance(tol, (int, float)) and not isinstance(tol, bool) and tol > 0: return ('psnr', float(tol))
    raise ValueError(f'bad tol: {tol!r}')


def img_size(spec): return spec['w'] * spec['h'] * FORMATS[spec['fmt']] * spec.get('frames', 1)   # 影片題（第四章）：frames 幀，一幀接一幀
def frame_size(spec): return spec['w'] * spec['h'] * FORMATS[spec['fmt']]
def split_frames(c, spec):   # 影片題給 encoder 的 img 是每一幀一個 list：img[t]
    n = spec['w'] if spec.get('sound') else frame_size(spec); return [list(c[k:k + n]) for k in range(0, len(c), n)]
def pack_target(raw): return base64.b64encode(zlib.compress(bytes(raw), 9)).decode('ascii')
def load_target(s): return zlib.decompress(base64.b64decode(s))


# 4-9：座標 → 正弦隱藏層 → 灰階。GPU 共用這張表，全程整數。
SINE = [round(128 * math.sin(math.tau * i / 256)) for i in range(256)]
class _NeedGPU(GameError): pass

def infer_cpu(weights, spec):
    units = [weights[i:i + 5] for i in range(1, len(weights), 5)]
    out = []
    for t in range(spec['frames']):
        for y in range(spec['h']):
            for x in range(spec['w']):
                s = sum((a - 128) * SINE[(wx*x + wy*y + wt*t + b) % 256] for wx, wy, wt, b, a in units)
                out.append(min(255, max(0, weights[0] + ((s + 64) >> 7))))
    return out


def flatten(v, cap, name='img'):
    """多層的 list（或 tuple）攤平成整數的 list，最多 cap 個值（超過就不再收，由呼叫的人報長度不對）。"""
    if not isinstance(v, (list, tuple)): raise GameError(tr(f'{name} 要是整數的 list（可以多層）', f'{name} must be a list of integers (nesting is fine)'))
    out = []; stack = [iter(v)]; opened = 0
    while stack:
        for x in stack[-1]:
            if isinstance(x, (list, tuple)):
                opened += 1   # 自己包含自己的 list 會一直往下走，永遠碰不到整數：開了太多層 list 就停
                if opened > 4 * cap + 16: raise GameError(tr(f'{name} 裡的 list 太多層（或是自己包含自己）', f'{name} has too many nested lists (or contains itself)'))
                stack.append(iter(x)); break
            if type(x) is not int: raise GameError(tr(f'{name} 裡只能放整數，有一個是 {_shown(x)}', f'{name} may hold only integers, found {_shown(x)}'))
            out.append(x)
            if len(out) > cap: return out
        else: stack.pop()
    return out


def img_error(a, b, fmt):
    """兩份像素（bytes，一樣長）的差：回傳 (誤差平方和, 最大誤差, 值的個數)。rgb332 先把 R、G、B 各自放大到 0–255 再比。"""
    if fmt == 'rgb332':
        se = mx = 0
        for x, y in zip(a, b):
            if x != y:
                for p, q in zip(EXPAND332[x], EXPAND332[y]):
                    d = p - q; se += d * d
                    if d < 0: d = -d
                    if d > mx: mx = d
        return se, mx, 3 * len(a)
    se = mx = 0
    for x, y in zip(a, b):
        if x != y:
            d = x - y; se += d * d
            if d < 0: d = -d
            if d > mx: mx = d
    return se, mx, len(a)


def psnr_of(se, n):
    """None 代表無限大（完全一樣）。"""
    return None if se == 0 else 10 * math.log10(255 * 255 * n / se)


# ---------- 聲音題的頻率判定（log-spectral distance） ----------
# 每 512 個取樣（64 毫秒）切一段、每次往後 256 個，乘 Hann 窗，做傅立葉，比兩邊每個頻率的強度（dB）。
# 相位不比：耳朵聽不出來。太小聲的頻率（比目標最大聲的那一格小 40 dB 以下）一律當成一樣小聲，免得在聽不到的地方算出很大的差。
# 每一段取聽得到的頻率（兩邊有一邊在底線以上）的差的均方根，再對所有段取平均。多聲道時每個聲道各算，再平均。
LSD_N, LSD_HOP, LSD_FLOOR = 512, 256, 1e-4
_HANN = [0.5 - 0.5 * math.cos(2 * math.pi * i / LSD_N) for i in range(LSD_N)]
_REV = [int(format(i, '09b')[::-1], 2) for i in range(LSD_N)]
_TW = [complex(math.cos(-2 * math.pi * k / LSD_N), math.sin(-2 * math.pi * k / LSD_N)) for k in range(LSD_N // 2)]
def _fft_c(a):   # 浮點數的 FFT（判定用，不是函式庫的 fft）：長度 LSD_N，迴圈版，旋轉因子先算好
    a = [a[r] for r in _REV]; n = LSD_N; m = 2
    while m <= n:
        h = m >> 1; st = n // m; tw = _TW[::st]
        for s0 in range(0, n, m):
            for k in range(h):
                t = tw[k] * a[s0 + k + h]; u = a[s0 + k]
                a[s0 + k] = u + t; a[s0 + k + h] = u - t
        m <<= 1
    return a
def power_frames(x):
    out = []
    starts = list(range(0, max(1, len(x) - LSD_N + 1), LSD_HOP))
    if len(x) > LSD_N and starts[-1] != len(x) - LSD_N: starts.append(len(x) - LSD_N)   # 最後不滿一跳的那幾個取樣也要比到：多一段貼齊結尾
    for s0 in starts:
        raw = [x[s0 + i] if s0 + i < len(x) else 128 for i in range(LSD_N)]
        dc = sum(raw) / LSD_N   # 先扣掉這一段的平均（直流）再乘窗，不然整體偏一點會漏到旁邊的頻率
        F = _fft_c([complex((v - dc) * _HANN[i]) for i, v in enumerate(raw)])
        out.append([F[k].real ** 2 + F[k].imag ** 2 for k in range(1, LSD_N // 2 + 1)])   # 不看 0 Hz（直流，聽不到）
    return out
_PF = {}   # 目標的頻譜每一題只算一次（同一個 worker 裡重判時不用再算）
def _target_frames(x):
    k = (len(x), hash(bytes(x)))
    if k not in _PF:
        if len(_PF) > 8: _PF.clear()
        _PF[k] = power_frames(x)
    return _PF[k]
def lsd(target, out, spec):
    w, total = spec['w'], 0.0
    for c in range(spec['h']):
        A, B = _target_frames(target[c * w:(c + 1) * w]), power_frames(out[c * w:(c + 1) * w])
        fl = max(max(f) for f in A) * LSD_FLOOR + 1e-9
        d = 0.0
        for a, b in zip(A, B):   # 只平均聽得到的頻率（兩邊有一邊在底線以上），不然只有一條線的聲音會被一大片安靜的頻率稀釋
            e = [(10 * math.log10((p + fl) / (q + fl))) ** 2 for p, q in zip(a, b) if p > fl or q > fl]
            if e: d += math.sqrt(sum(e) / len(e))
        total += d / len(A)
    return total / spec['h']


def tol_ok(tol, se, mx, n, lsd_v=None):
    kind, v = parse_tol(tol)
    if kind == 'lsd': return lsd_v <= v + 1e-9
    if kind == 'lossless': return se == 0
    if kind == 'maxerr': return mx <= v
    return se == 0 or psnr_of(se, n) >= v - 1e-9


def tol_msg(tol, se, mx, n, lsd_v=None):
    kind, v = parse_tol(tol)
    if kind == 'lsd': return tr(f'頻率平均差 {math.ceil(lsd_v * 100) / 100:.2f} dB，要 ≤ {v:g}', f'Spectral distance {math.ceil(lsd_v * 100) / 100:.2f} dB, must be ≤ {v:g}')
    if kind == 'maxerr': return tr(f'最大誤差 {mx}，要 ≤ {v}', f'Max error {mx}, must be ≤ {v}')
    p = math.floor(psnr_of(se, n) * 100) / 100   # 捨去不進位：差一點點時才不會寫成「30.00，要 ≥ 30」
    return tr(f'PSNR {p:.2f} dB，要 ≥ {v:g}', f'PSNR {p:.2f} dB, must be ≥ {v:g}')


def _diff_img(out, data, spec):
    i = next((k for k, (a, b) in enumerate(zip(out, data)) if a != b), 0)
    if spec.get('sound'):   # 聲音題：第幾個取樣（從 0 數），多聲道時加上聲道
        c, t = divmod(i, spec['w'])
        if spec['h'] > 1: return i, tr(f'聲道 {c} 的第 {t} 個取樣開始不同', f'Channel {c} differs from sample {t}')
        return i, tr(f'第 {t} 個取樣開始不同', f'Differs from sample {t}')
    s = FORMATS[spec['fmt']]; px = i // s; n = spec['w'] * spec['h']; t, px = divmod(px, n)
    if spec.get('frames', 1) > 1:
        return i, tr(f'第 {t} 幀開始不同（x={px % spec["w"]}, y={px // spec["w"]}）', f'Differs from frame {t} (x={px % spec["w"]}, y={px // spec["w"]})')
    return i, tr(f'第 {i + 1} 個值開始不同（x={px % spec["w"]}, y={px // spec["w"]}）', f'Differs from value {i + 1} (x={px % spec["w"]}, y={px // spec["w"]})')


def _diff(out, data):
    i = next((k for k, (a, b) in enumerate(zip(out, data)) if a != b), min(len(out), len(data)))
    msg = (tr(f'第 {i + 1} 個字開始不同', f'Differs from character {i + 1}') if i < min(len(out), len(data))
           else tr(f'輸出 {len(out)} 個字，data 有 {len(data)} 個', f'Printed {len(out)} character{"" if len(out) == 1 else "s"}, data has {len(data)}'))
    return i, msg


def measure(program_src, pack_src, multi, nsym, level_id=None):
    """編輯中即時算大小，不執行：decoder 的 bits（含每一行）和手寫 pack 的 bits。decoder 寫到一半算不出來時 program 是 None。"""
    r = {'pack': sum(pack_size(x) for x in (pack_src.rstrip('\n').split('\n') if multi else [pack_src]))}
    try:
        r['program'], r['per'] = price(program_src, max(1, lg(nsym)))
        r['libs'] = lib_charge(program_src, level_id); r['program'] += sum(r['libs'].values())
    except Exception: r['program'] = None
    return json.dumps(r)


REPLAY = 300   # 回放留出事前的幾步（敘述）


def _replay(d, src, packs, cases, sym, spec, limit, card, relay=None):
    """回放：{'case': 第幾筆, 'start': 前面幾筆的步數, 再加 'step': 出事的步數（當掉、超過上限），
    或 'at', 'val': 輸出攤平後第 at 個錯成 val（先重跑一次找出是哪一步寫出來的）}。
    程式一樣、資料一樣，跑出來就一樣：再跑一次，只在出事前的那一段記下每一步的行號和變數。"""
    k = d['case']; r = {}
    def go(w):
        if relay: relay.reset()
        try: return run_program(src, packs[k], sym, limit, d.get('start', 0), image=('snd' if spec.get('sound') else 'img') if spec else False, card=card, relay=relay, watch=w)[1]
        except _TraceDone: return None
        except GameError as e: r.update(error=e.args[0], line=e.line); return e.step
        except RecursionError: r.update(error=tr('程式疊得太深了（運算式太長或遞迴太多層）', 'Too deeply nested (a very long expression or deep recursion)')); return None
    end = d.get('step')
    if end is None:
        w = {'var': ('snd' if spec.get('sound') else 'img') if spec else 'data', 'at': d['at'], 'val': (d['val'],) if spec else (d['val'], sym[d['val']])}   # data 裡可以放編號或字串
        last = go(w); end = w.get('found', last)
        r.pop('error', None); r.pop('line', None)
        r['back'] = w.get('back', False)   # back：寫出它的是看到它之前的那一步
        probe = (w['var'], w['at'], w['val']); gap = w.get('gap', 0)
    else: probe = None; gap = 0
    if end is None: return json.dumps(r)
    start = d.get('start', 0); span = 8 * REPLAY + gap
    while True:   # 一個敘述常常不只一步：多記一些，留最後 REPLAY 個；很貴的敘述（一行幾萬步）就往前多拿
        keep = min(50000, 2 * REPLAY + gap)   # 只留最後這麼多步的快照：往前多拿時記憶體不會跟著漲
        w = {'lo': end - span, 'hi': end, 'events': collections.deque(maxlen=keep), 'hits': collections.deque(maxlen=keep), 'depth': collections.deque(maxlen=keep)}
        if probe: w['probe'] = probe
        go(w)
        if len(w['events']) >= REPLAY or end - span <= start or span >= 1 << 24: break
        span *= 16
    ev, hits = list(w['events']), list(w['hits']); w['depth'] = list(w['depth'])
    cut = len(ev); mark = None
    if probe:   # 多層的輸出找的時候是隔幾步看一次：這一段每一步都看過，找出最後一次變成錯的值的前一步，就是寫出它的那一行
        t = next((j for j in range(len(hits) - 1, 0, -1) if hits[j] and not hits[j - 1]), None)
        if t is not None:
            # 寫出它的是 t-1 那一行，或是它 return 回去的呼叫者（data.append(f()) 在 f 的 return 之後才寫）：
            # 從 t-1 往外一層一層看，挑第一個看得到輸出變數名字的那一行；都沒有就是 t-1
            dep, lines, name = w['depth'], src.split('\n'), probe[0]
            cands, j = [t - 1], t - 1
            while dep[j] > dep[t]:
                want = dep[j] - 1
                while j > 0 and dep[j] > want: j -= 1
                if dep[j] != want: break
                cands.append(j)
            pick = next((c for c in cands if _has_word(name, lines[ev[c][0] - 1] if 0 < ev[c][0] <= len(lines) else '')), t - 1)
            mark = pick; cut = min(len(ev), t + 10)   # 留到它後面幾步就好
        elif ev and not r['back']: mark = len(ev) - 1
    lo = max(0, cut - REPLAY)
    r['events'] = ev[lo:cut]; r['end'] = end
    if mark is not None and mark >= lo: r['mark'] = mark - lo   # 回傳的 events 裡第幾個（同一步可能有兩個：函式 return 回到呼叫的那一行不收步數）
    return json.dumps(r, ensure_ascii=False)


def judge(level_json, encoder_src, program_src, pack_src='', lang='zh', given='', gpu=None, dbg=None):
    """畫面呼叫的唯一入口。回傳 JSON 字串。
    多筆（level 有 cases）：program 只算一次；每一筆各跑一次，讀「共用的 pack」接上「這一筆的 pack」。
    手寫的 pack 在多筆時一行一份：第一行共用，接著每筆一行。
    圖片題（level 有 image）：目標是 bytes，decoder 留下 img，照 tol 判定；outputs 是每一筆輸出的 base64（0–255，給畫面畫圖），
    psnr／maxerr 是每一筆的參考值（psnr 是 None 代表完全一樣）。encoder 的步數上限是 elimit（預設 20M，不低於 limit）。
    given：題目給好的 pack（JSON，非負整數的 list；多筆時是共用加每筆一份），沒有 encoder 時用它，不看 pack_src（快速體驗的第三章）。
    4-9 的 gpu='request' 會在首次 infer 時回傳權重和正弦表；瀏覽器以 gpu=像素的 base64 重跑。預設走 CPU。
    lines：decoder 每一行花的步數（各筆加總，以行號為索引）。
    dbg：回放（JSON）。程式一樣、資料一樣，跑出來就一樣，所以重跑一次只記出事前的那一段。
      {'case': k, 'start': 前面幾筆的步數, 'at': 輸出第幾個錯}：先找出那個值是哪一步寫出來的（回傳 found），
      {'case': k, 'start': …, 'lo': 步數, 'hi': 步數}：記下這一段每一步的行號和變數（回傳 events）。"""
    LANG[0] = lang
    L = json.loads(level_json); multi = 'cases' in L; spec = L.get('image')
    sound = bool(spec and spec.get('sound')); var = 'snd' if sound else 'img'   # 聲音題（第五章）：image 帶 sound，w = 取樣數、h = 聲道數，值 0–255（128 是靜音）
    limit = L.get('limit', STEP_LIMIT)   # 所有筆 decode 的合計上限
    elimit = max(L.get('elimit', STEP_LIMIT * 4), limit)   # encoder 的上限：跟著每一題走，不低於 decoder 的
    if spec:
        sym = None; w = 8   # 圖片題沒有符號表，字串裡一個字 8 bits
        cases = [load_target(x) for x in (L['cases'] if multi else [L['data']])]
        want = img_size(spec)
        for c in cases: assert len(c) == want, f'target has {len(c)} values, {spec} needs {want}'
    else:
        sym = L['sym']; w = max(1, lg(len(sym)))
        cases = [[sym.index(c) for c in d] for d in (L['cases'] if multi else [L['data']])]
    r = {'ok': False}
    try:
        stage = 'encoder'
        if encoder_src.strip():
            ein = [(split_frames(c, spec) if spec.get('frames', 1) > 1 or (sound and spec['h'] > 1) else list(c)) for c in cases] if spec else cases   # 多聲道：snd[c]
            prog, shared, per, r['esteps'] = run_encoder(encoder_src, ein if multi else ein[0], program_src, multi, var if spec else 'data', elimit)
            r['elimit'] = elimit
            if prog != program_src: r['generated'] = program_src = prog
        elif given:
            stage = 'pack'
            g = json.loads(given)
            if multi: shared, per = pack_value(g[0]), [pack_value(x) for x in g[1:]]
            else: shared, per = pack_value(g), None
        else:
            stage = 'pack'
            lines = pack_src.rstrip('\n').split('\n') if multi else [pack_src]
            if multi and len(lines) - 1 > len(cases): raise GameError(tr(f'只有 {len(cases)} 筆', f'There are only {len(cases)} cases'))
            shared, per = lines[0], ((lines[1:] + [''] * len(cases))[:len(cases)] if multi else None)
        stage = 'program'
        total, perline = price(program_src, w); r['libs'] = lib_charge(program_src, L.get('id')); total += sum(r['libs'].values())
        card = (spec, gpu) if 'infer' in r['libs'] and spec and spec['fmt'] == 'gray' and 'frames' in spec else None
        relay = Relay(L['relay'], sym) if L.get('relay') and sym else None   # 第六章：題目帶著節點聽過的文字
        packs = [join_pack(shared, b) for b in per] if multi else [shared]
        if dbg: return _replay(json.loads(dbg), program_src, packs, cases, sym, spec, limit, card, relay)
        r.update(program=total, pack=packs_size([shared] + (per or [])), per=perline, outputs=[], steps=0)
        prof = r['lines'] = []
        for k, (pack, data) in enumerate(zip(packs, cases)):
            steps = None
            try:
                if relay: relay.reset()
                out, steps = run_program(program_src, pack, sym, limit, r['steps'], image=var if spec else False, card=card, relay=relay, prof=prof)
                if relay and len(relay.cost) == len(out): r.setdefault('cost', []).append(relay.cost)
                if spec:   # 攤平、檢查、照 tol 判定
                    flat = flatten(out, len(data), var)
                    show = bytes(min(255, max(0, x)) for x in flat[:len(data)]); show += bytes(len(data) - len(show))   # 不夠長補 0（桌面版沒有 bytes.ljust）
                    r['outputs'].append(base64.b64encode(show).decode('ascii'))
                    if len(flat) != len(data):
                        fr = spec.get('frames', 1); fz, fe = (f'，{fr} 幀', f', {fr} frames') if fr > 1 else ('', '')
                        if sound: raise GameError(tr(f'snd 有 {"超過 " if len(flat) > len(data) else ""}{len(flat)} 個值，要 {len(data)} 個', f'snd has {"more than " if len(flat) > len(data) else ""}{len(flat)} values, needs {len(data)}'))
                        raise GameError(tr(f'img 有 {"超過 " if len(flat) > len(data) else ""}{len(flat)} 個值，要 {len(data)} 個（{spec["w"]}×{spec["h"]}，{spec["fmt"]}{fz}）',
                                           f'img has {"more than " if len(flat) > len(data) else ""}{len(flat)} values, needs {len(data)} ({spec["w"]}×{spec["h"]}, {spec["fmt"]}{fe})'))
                    bad = next((x for x in flat if not 0 <= x <= 255), None)
                    if bad is not None: raise GameError(tr(f'{var} 的值要在 0–255，有一個是 {bad}', f'{var} values must be 0–255, found {bad}'))
            except GameError as e:
                if getattr(e, 'step', None) is None: e.step = steps   # 跑完才發現不對（img 的長度、data 的符號）：回放最後一段
                r['case'] = k
                if isinstance(e, StepLimit): r['over'] = True
                raise
            r.setdefault('caseSteps', []).append(steps - r['steps']); r['steps'] = steps   # steps 已含前面幾筆
            if spec:
                se, mx, n = img_error(show, data, spec['fmt'])
                r.setdefault('psnr', []).append(psnr_of(se, n)); r.setdefault('maxerr', []).append(mx)
                lv = lsd(data, show, spec) if sound else None
                if sound: r.setdefault('lsd', []).append(lv)
                if not tol_ok(L.get('tol'), se, mx, n, lv):
                    r['case'] = k
                    r['diff'], r['error'] = _diff_img(show, data, spec)
                    if parse_tol(L.get('tol'))[0] != 'lossless':
                        r['error'] = tol_msg(L.get('tol'), se, mx, n, lv)
                        if spec['fmt'] == 'rgb332':   # 一個 byte 是三個顏色：照展開後的誤差比
                            err = lambda j: max(abs(a - b) for a, b in zip(EXPAND332[show[j]], EXPAND332[data[j]]))
                        else: err = lambda j: abs(show[j] - data[j])
                        r['worst'] = max(range(len(data)), key=err)   # 有損：回放看誤差最大的那個值，不是第一個有一點點不同的
                        fr = spec.get('frames', 1)
                        if fr > 1:   # 有損影片：畫面跳到誤差最大的那一幀，不是第一個有一點點不同的
                            m = len(data) // fr
                            r['diff'] = m * max(range(fr), key=lambda f: sum((a - b) ** 2 for a, b in zip(show[f * m:(f + 1) * m], data[f * m:(f + 1) * m])))
                    break
            else:
                r['outputs'].append(''.join(sym[i] for i in out))
                if out != data:
                    r['diff'], r['error'] = _diff(out, data); r['case'] = k; break
        else: r['ok'] = True
    except _NeedGPU as e:
        return json.dumps({'weights': e.args[0], 'sine': SINE})
    except GameError as e:
        r.update(error=e.args[0], line=e.line, stage=stage)
        if stage == 'program' and getattr(e, 'step', None) is not None: r['at'] = e.step   # 回放從這一步往前看
    except RecursionError:   # 運算式或遞迴太深
        r.update(error=tr('程式疊得太深了（運算式太長或遞迴太多層）', 'Too deeply nested (a very long expression or deep recursion)'), stage=stage)
    if multi and 'case' in r and 'error' in r: r['error'] = tr(f'第 {r["case"] + 1} 筆：', f'Case {r["case"] + 1}: ') + r['error']
    return json.dumps(r, ensure_ascii=False)
