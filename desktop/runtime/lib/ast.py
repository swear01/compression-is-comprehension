# 桌面版（原生 MicroPython）用的 ast：只認得遊戲用得到的 Python 語法，產生和 CPython 3.12 ast.parse 一樣的節點（類別名、欄位、行號）。
# 遊戲語言以外的寫法（comprehension、lambda、dict、切片……）也照樣剖析成 CPython 的節點，讓 engine.parse 照常回報「不能用：ListComp」。
# compile() 收到這裡的節點時先 unparse 成原始碼（desktop/runtime/boot.py 換掉 builtins.compile）。
# 這份檔案在 CPython 上也能跑：tools/desktop_ast_check.py 用它和真的 ast 逐個節點比對。


class AST:
    _fields = ()
    _attributes = ('lineno', 'col_offset', 'end_lineno', 'end_col_offset')
    _lists = ()

    def __init__(self, *args, **kw):
        for f in self._lists: setattr(self, f, [])
        for k, v in zip(self._fields, args): setattr(self, k, v)
        for k, v in kw.items(): setattr(self, k, v)


def _node(name, base, fields='', lists=''):
    cls = type(name, (base,), {'_fields': tuple(fields.split()), '_lists': tuple(lists.split())})
    globals()[name] = cls
    return cls


class mod(AST): pass
class stmt(AST): pass
class expr(AST): pass
class expr_context(AST): _attributes = ()
class boolop(AST): _attributes = ()
class operator(AST): _attributes = ()
class unaryop(AST): _attributes = ()
class cmpop(AST): _attributes = ()

_node('Module', mod, 'body type_ignores', 'body type_ignores')
_node('FunctionDef', stmt, 'name args body decorator_list returns type_comment type_params', 'body decorator_list type_params')
_node('ClassDef', stmt, 'name bases keywords body decorator_list type_params', 'bases keywords body decorator_list type_params')
_node('Return', stmt, 'value')
_node('Delete', stmt, 'targets', 'targets')
_node('Assign', stmt, 'targets value type_comment', 'targets')
_node('AugAssign', stmt, 'target op value')
_node('AnnAssign', stmt, 'target annotation value simple')
_node('For', stmt, 'target iter body orelse type_comment', 'body orelse')
_node('While', stmt, 'test body orelse', 'body orelse')
_node('If', stmt, 'test body orelse', 'body orelse')
_node('With', stmt, 'items body type_comment', 'items body')
_node('Raise', stmt, 'exc cause')
_node('Try', stmt, 'body handlers orelse finalbody', 'body handlers orelse finalbody')
_node('Assert', stmt, 'test msg')
_node('Import', stmt, 'names', 'names')
_node('ImportFrom', stmt, 'module names level', 'names')
_node('Global', stmt, 'names', 'names')
_node('Nonlocal', stmt, 'names', 'names')
_node('Expr', stmt, 'value')
_node('Pass', stmt)
_node('Break', stmt)
_node('Continue', stmt)

_node('BoolOp', expr, 'op values', 'values')
_node('NamedExpr', expr, 'target value')
_node('BinOp', expr, 'left op right')
_node('UnaryOp', expr, 'op operand')
_node('Lambda', expr, 'args body')
_node('IfExp', expr, 'test body orelse')
_node('Dict', expr, 'keys values', 'keys values')
_node('Set', expr, 'elts', 'elts')
_node('ListComp', expr, 'elt generators', 'generators')
_node('SetComp', expr, 'elt generators', 'generators')
_node('DictComp', expr, 'key value generators', 'generators')
_node('GeneratorExp', expr, 'elt generators', 'generators')
_node('Await', expr, 'value')
_node('Yield', expr, 'value')
_node('YieldFrom', expr, 'value')
_node('Compare', expr, 'left ops comparators', 'ops comparators')
_node('Call', expr, 'func args keywords', 'args keywords')
_node('FormattedValue', expr, 'value conversion format_spec')
_node('JoinedStr', expr, 'values', 'values')
_node('Constant', expr, 'value kind')
_node('Attribute', expr, 'value attr ctx')
_node('Subscript', expr, 'value slice ctx')
_node('Starred', expr, 'value ctx')
_node('Name', expr, 'id ctx')
_node('List', expr, 'elts ctx', 'elts')
_node('Tuple', expr, 'elts ctx', 'elts')
_node('Slice', expr, 'lower upper step')

for _n in 'Load Store Del'.split(): _node(_n, expr_context)
for _n in 'And Or'.split(): _node(_n, boolop)
for _n in 'Add Sub Mult MatMult Div Mod Pow LShift RShift BitOr BitXor BitAnd FloorDiv'.split(): _node(_n, operator)
for _n in 'Invert Not UAdd USub'.split(): _node(_n, unaryop)
for _n in 'Eq NotEq Lt LtE Gt GtE Is IsNot In NotIn'.split(): _node(_n, cmpop)

class comprehension(AST):
    _fields = ('target', 'iter', 'ifs', 'is_async'); _lists = ('ifs',); _attributes = ()
class excepthandler(AST): pass
_node('ExceptHandler', excepthandler, 'type name body', 'body')
class arguments(AST):
    _fields = ('posonlyargs', 'args', 'vararg', 'kwonlyargs', 'kw_defaults', 'kwarg', 'defaults')
    _lists = ('posonlyargs', 'args', 'kwonlyargs', 'kw_defaults', 'defaults'); _attributes = ()
class arg(AST):
    _fields = ('arg', 'annotation', 'type_comment')
class keyword(AST):
    _fields = ('arg', 'value')
class alias(AST):
    _fields = ('name', 'asname')
class withitem(AST):
    _fields = ('context_expr', 'optional_vars'); _attributes = ()


# ---------- 走訪 ----------
def iter_fields(node):
    for f in node._fields:
        try: yield f, getattr(node, f)
        except AttributeError: pass


def iter_child_nodes(node):
    for _, field in iter_fields(node):
        if isinstance(field, AST): yield field
        elif isinstance(field, list):
            for item in field:
                if isinstance(item, AST): yield item


def walk(node):
    todo = [node]; i = 0   # 和 CPython 一樣廣度優先
    while i < len(todo):
        node = todo[i]; i += 1
        todo.extend(iter_child_nodes(node))
        yield node


def copy_location(new_node, old_node):
    for a in ('lineno', 'col_offset', 'end_lineno', 'end_col_offset'):
        if a in new_node._attributes and a in old_node._attributes:
            v = getattr(old_node, a, None)
            if v is not None: setattr(new_node, a, v)
    return new_node


def fix_missing_locations(node):
    stack = [(node, 1, 0, 1, 0)]   # 不用遞迴（MicroPython 的深層遞迴很慢）
    while stack:
        n, lineno, col, end_lineno, end_col = stack.pop()
        if 'lineno' in n._attributes:
            if getattr(n, 'lineno', None) is None: n.lineno = lineno
            else: lineno = n.lineno
            if getattr(n, 'end_lineno', None) is None: n.end_lineno = end_lineno
            else: end_lineno = n.end_lineno
            if getattr(n, 'col_offset', None) is None: n.col_offset = col
            else: col = n.col_offset
            if getattr(n, 'end_col_offset', None) is None: n.end_col_offset = end_col
            else: end_col = n.end_col_offset
        for child in iter_child_nodes(n): stack.append((child, lineno, col, end_lineno, end_col))
    return node


class NodeVisitor:
    def visit(self, node):
        return getattr(self, 'visit_' + type(node).__name__, self.generic_visit)(node)

    def generic_visit(self, node):
        for _, value in iter_fields(node):
            if isinstance(value, list):
                for item in value:
                    if isinstance(item, AST): self.visit(item)
            elif isinstance(value, AST): self.visit(value)


class NodeTransformer(NodeVisitor):
    def generic_visit(self, node):
        for field, old in iter_fields(node):
            if isinstance(old, list):
                new = []
                for v in old:
                    if isinstance(v, AST):
                        v = self.visit(v)
                        if v is None: continue
                        if not isinstance(v, AST): new.extend(v); continue
                    new.append(v)
                old[:] = new
            elif isinstance(old, AST):
                n = self.visit(old)
                if n is None: delattr(node, field)
                else: setattr(node, field, n)
        return node


# ---------- 斷詞 ----------
KEYWORDS = {'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif',
            'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or',
            'pass', 'raise', 'return', 'try', 'while', 'with', 'yield'}
OPS3 = ('**=', '//=', '>>=', '<<=', '...')
OPS2 = ('**', '//', '>>', '<<', '<=', '>=', '==', '!=', '->', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '@=', ':=')
OPS1 = '+-*/%@&|^~<>()[]{},:.;=!'
_ESC = {'\n': '', '\\': '\\', "'": "'", '"': '"', 'a': '\a', 'b': '\b', 'f': '\f', 'n': '\n', 'r': '\r', 't': '\t', 'v': '\v'}


def _err(msg, line):
    e = SyntaxError(msg)
    try: e.msg = msg; e.lineno = line
    except Exception:   # 內建的例外不能加屬性時（MicroPython），改用子類別
        e = _SyntaxError(msg); e.msg = msg; e.lineno = line
    return e


class _SyntaxError(SyntaxError):
    pass


def _idstart(c): return c == '_' or c.isalpha() or ord(c) > 127
def _idchar(c): return c == '_' or c.isalpha() or c.isdigit() or ord(c) > 127


def _unescape(body, raw, isbytes, line):
    if raw or '\\' not in body: return body
    out = []; i = 0; n = len(body)
    while i < n:
        c = body[i]
        if c != '\\' or i + 1 >= n: out.append(c); i += 1; continue
        d = body[i + 1]
        if d in _ESC: out.append(_ESC[d]); i += 2
        elif d in '01234567':
            j = i + 1
            while j < n and j < i + 4 and body[j] in '01234567': j += 1
            out.append(chr(int(body[i + 1:j], 8))); i = j
        elif d == 'N' and not isbytes:   # \N{名稱}：照 CPython 的 unicode_escape 解碼（錯誤訊息的位置也一樣，非 ASCII 字先當成 10 個 bytes 的 \UXXXXXXXX）
            k = i + 2; msg = 'malformed \\N character escape'; end = n
            if k < n and body[k] == '{':
                st = k + 1; k = st
                while k < n and body[k] != '}': k += 1
                if k < n:
                    end = k
                    if k > st:
                        from _unicode import lookup
                        ch = lookup(body[st:k]); end = k + 1
                        if ch is not None: out.append(ch); i = k + 1; continue
                        msg = 'unknown Unicode character name'
            elif k < n: end = k
            pos = lambda m: sum(10 if ord(c) > 127 else 1 for c in body[:m])
            raise _err(f"(unicode error) 'unicodeescape' codec can't decode bytes in position {pos(i)}-{pos(end) - 1}: {msg}", line)
        elif d == 'x' or (not isbytes and d in 'uU'):
            k = {'x': 2, 'u': 4, 'U': 8}[d]; h = body[i + 2:i + 2 + k]
            if len(h) != k or any(ch not in '0123456789abcdefABCDEF' for ch in h):
                raise _err(f'(unicode error) truncated \\{d}' + 'X' * k + ' escape' if d != 'x' else '(unicode error) truncated \\xXX escape', line)
            out.append(chr(int(h, 16))); i += 2 + k
        else: out.append('\\' + d); i += 2
    return ''.join(out)


class _Toks(list):   # 斷詞是邊剖析邊做的（和 CPython 一樣，前面的語法錯誤先報）
    done = 0
    def flush(self):
        out = self[self.done:]
        self.done = len(self)
        return out


def _sub(S, i, j): return ''.join(S[i:j])


def _intlist(S, i, n):   # [1, 2, 3]（只有十進位非負整數）：整串直接讀成一個 INTLIST，很長的資料 list 剖析快很多
    vals = []
    while True:
        while i < n and S[i] == ' ': i += 1
        if i >= n: return None
        if S[i] == ']': return (vals, i + 1) if vals else None
        j = i
        while j < n and S[j] in '0123456789': j += 1
        if j == i or S[i] == '0' and j - i > 1 or j < n and S[j] not in ' ,]': return None
        vals.append(int(_sub(S, i, j))); i = j
        while i < n and S[i] == ' ': i += 1
        if i < n and S[i] == ',': i += 1
        elif i < n and S[i] == ']': return vals, i + 1
        else: return None


INTLIST_FAST = True


def tokenize(src):
    """回傳 [(種類, 值, 行號)]：NAME NUMBER STRING OP NEWLINE INDENT DEDENT ENDMARKER。字串的值是 (prefix, 內容)。"""
    src = src.replace('\r\n', '\n').replace('\r', '\n')   # 和 CPython 一樣：原始碼的 CRLF、CR 都當成 LF（字串裡也是）
    S = list(src)   # MicroPython 的 str 用索引是 O(n)（UTF-8），先拆成一個字一個元素
    toks = _Toks(); indents = [0]; depth = 0; brackets = []; line = 1; i = 0; n = len(src); bol = True
    while i < n:
        if len(toks) > toks.done: yield from toks.flush()
        if bol:   # 行首：算縮排
            col = 0; j = i
            while j < n and S[j] in ' \t\f':
                col = (col // 8 + 1) * 8 if S[j] == '\t' else col + 1; j += 1
            if j >= n: i = j; break
            if S[j] in '#\r\n':   # 空白行或只有註解
                while j < n and S[j] != '\n': j += 1
                i = j + 1; line += 1; continue
            if col > indents[-1]:
                if toks and toks[-1][0] != 'NEWLINE' or not toks: raise _err('unexpected indent', line)
                indents.append(col); toks.append(('INDENT', '', line))
            while col < indents[-1]:
                indents.pop(); toks.append(('DEDENT', '', line))
                if col > indents[-1]: raise _err('unindent does not match any outer indentation level', line)
            i = j; bol = False
        c = S[i]
        if c == '\n':
            if depth == 0 and toks and toks[-1][0] not in ('NEWLINE', 'INDENT', 'DEDENT'): toks.append(('NEWLINE', '', line))
            line += 1; i += 1; bol = depth == 0; continue
        if c in ' \t\f\r': i += 1; continue
        if c == '#':
            while i < n and S[i] != '\n': i += 1
            continue
        if c == '\\':
            if i + 1 < n and S[i + 1] == '\n': i += 2; line += 1; continue
            if i + 2 < n and S[i + 1] == '\r' and S[i + 2] == '\n': i += 3; line += 1; continue
            raise _err('unexpected character after line continuation character', line)
        # 字串（含前綴）
        j = i
        while j < n and j - i < 2 and S[j] in 'rRbBuUfF': j += 1
        if j < n and S[j] in '\'"' and (j == i or _sub(S, i, j).lower() in ('r', 'b', 'u', 'f', 'rb', 'br', 'fr', 'rf')):
            prefix = _sub(S, i, j).lower(); q = S[j]; start = line
            triple = _sub(S, j, j + 3) == q * 3
            k = j + (3 if triple else 1); body_start = k
            while True:
                if k >= n:
                    if triple: raise _err(f'unterminated triple-quoted string literal (detected at line {line})', start)
                    raise _err(f'unterminated string literal (detected at line {start})', start)
                ch = S[k]
                if ch == '\\':
                    if k + 1 < n and S[k + 1] == '\n': line += 1
                    k += 2; continue
                if ch == '\n':
                    if not triple: raise _err(f'unterminated string literal (detected at line {start})', start)
                    line += 1
                if triple and _sub(S, k, k + 3) == q * 3: body = _sub(S, body_start, k); k += 3; break
                if not triple and ch == q: body = _sub(S, body_start, k); k += 1; break
                k += 1
            toks.append(('STRING', (prefix, body), start)); i = k; continue
        if _idstart(c):
            j = i + 1
            while j < n and _idchar(S[j]): j += 1
            name = _sub(S, i, j)
            if any(ord(ch) > 127 for ch in name):   # 和 CPython 一樣：非 ASCII 的名字做 NFKC 正規化（ｘ 和 x 是同一個名字）
                from _unicode import nfkc
                name = nfkc(name)
            toks.append(('NAME', name, line)); i = j; continue
        if c.isdigit() or c == '.' and i + 1 < n and S[i + 1].isdigit():
            j = i
            if c == '0' and i + 1 < n and S[i + 1] in 'xXoObB':
                j = i + 2
                while j < n and _idchar(S[j]): j += 1   # MicroPython 的 str 沒有 isalnum
            else:
                while j < n and (S[j].isdigit() or S[j] == '_'): j += 1
                if j < n and S[j] == '.':
                    j += 1
                    while j < n and (S[j].isdigit() or S[j] == '_'): j += 1
                if j < n and S[j] in 'eE' and (j + 1 < n and (S[j + 1].isdigit() or S[j + 1] in '+-' and j + 2 < n and S[j + 2].isdigit())):
                    j += 2
                    while j < n and (S[j].isdigit() or S[j] == '_'): j += 1
                if j < n and S[j] in 'jJ': j += 1
            t = _sub(S, i, j)
            if t[0] == '0' and t[-1] != '_' and '__' not in t and t.strip('0_') and all(ch in '0123456789_' for ch in t):   # 和 CPython 一樣：012 先報前導零
                raise _err('leading zeros in decimal integer literals are not permitted; use an 0o prefix for octal integers', line)
            if j < n and _idchar(S[j]) and not any(_sub(S, j, j + len(w)) == w for w in ('and', 'else', 'for', 'if', 'in', 'is', 'not', 'or')):
                raise _err('invalid decimal literal', line)
            if '__' in _sub(S, i, j) or S[j - 1] == '_' or '_.' in _sub(S, i, j) or '._' in _sub(S, i, j): raise _err('invalid decimal literal', line)
            _number(_sub(S, i, j), line)
            toks.append(('NUMBER', _sub(S, i, j), line)); i = j; continue
        if c == '[' and INTLIST_FAST and toks and toks[-1][0] == 'OP' and toks[-1][1] not in ')]}':   # 前面是運算子：這個 [ 一定是 list，不是取索引
            r = _intlist(S, i + 1, n)
            if r: toks.append(('INTLIST', r[0], line)); i = r[1]; continue
        if _sub(S, i, i + 3) in OPS3: op = _sub(S, i, i + 3)
        elif _sub(S, i, i + 2) in OPS2: op = _sub(S, i, i + 2)
        elif c in OPS1: op = c
        elif ord(c) < 128: raise _err('invalid syntax', line)
        else: raise _err(f"invalid character '{c}' (U+{ord(c):04X})", line)
        if op in '([{': depth += 1; brackets.append((op, line))
        elif op in ')]}':
            if not brackets: raise _err(f"unmatched '{op}'", line)
            o, _ = brackets.pop(); depth -= 1
            if {'(': ')', '[': ']', '{': '}'}[o] != op: raise _err(f"closing parenthesis '{op}' does not match opening parenthesis '{o}'", line)
        toks.append(('OP', op, line)); i += len(op)
    if brackets:
        o, l = brackets[-1]; raise _err(f"'{o}' was never closed", l)
    if toks and toks[-1][0] not in ('NEWLINE', 'DEDENT'): toks.append(('NEWLINE', '', line))
    end = toks[-1][2] if toks else 1   # 檔尾的 DEDENT／ENDMARKER 算在最後一行（和 CPython 報錯的行號一樣）
    while len(indents) > 1: indents.pop(); toks.append(('DEDENT', '', end))
    toks.append(('ENDMARKER', '', end))
    yield from toks.flush()


# ---------- 剖析 ----------
BINOPS = {'|': BitOr, '^': BitXor, '&': BitAnd, '<<': LShift, '>>': RShift, '+': Add, '-': Sub, '*': Mult, '/': Div,
          '//': FloorDiv, '%': Mod, '@': MatMult, '**': Pow}
AUGOPS = {k + '=': v for k, v in BINOPS.items()}
CMPOPS = {'==': Eq, '!=': NotEq, '<': Lt, '<=': LtE, '>': Gt, '>=': GtE, 'in': In, 'is': Is}
COMPOUND = {'if', 'while', 'for', 'def', 'class', 'try', 'with', 'async'}


def _loc(node, line):
    node.lineno = line; node.end_lineno = line; node.col_offset = 0; node.end_col_offset = 0
    return node


class _Parser:
    def __init__(self, src):
        self.t = []; self.gen = tokenize(src); self.i = 0; self.tokerr = False

    def _need(self, k):
        while len(self.t) <= k:
            try: self.t.append(next(self.gen))
            except StopIteration: self.t.append(self.t[-1])
            except SyntaxError: self.tokerr = True; raise
    def peek(self, k=0): self._need(self.i + k); return self.t[self.i + k]
    def at(self, kind, val=None):
        t = self.peek()
        return t[0] == kind and (val is None or t[1] == val)
    def op(self, v): return self.at('OP', v)
    def kw(self, v): return self.at('NAME', v)
    def next(self): t = self.peek(); self.i += 1; return t
    def line(self): return self.peek()[2]

    def fail(self, msg='invalid syntax', line=None):
        raise _err(msg, self.line() if line is None else line)

    def starts_expr(self):
        t = self.peek()
        if t[0] in ('NAME', 'NUMBER', 'STRING'): return t[0] != 'NAME' or t[1] not in KEYWORDS or t[1] in ('True', 'False', 'None', 'not', 'lambda', 'await')
        return t[0] == 'OP' and t[1] in ('(', '[', '{', '-', '+', '~', '...')

    def close(self, c, elts):   # 括號裡兩個運算式中間少了逗號
        if not self.op(c) and elts and self.starts_expr() and not self.kw('not'):
            self.fail('invalid syntax. Perhaps you forgot a comma?', elts[-1].lineno)
        self.expect('OP', c)

    def expect(self, kind, val=None, msg='invalid syntax'):
        if not self.at(kind, val): self.fail(msg)
        return self.next()

    # --- 敘述 ---
    def module(self):
        body = []
        while not self.at('ENDMARKER'):
            if self.at('INDENT'): self.fail('unexpected indent')
            if self.at('NEWLINE'): self.next(); continue
            body += self.statement()
        return Module(body, [])

    def statement(self):
        if self.op('@') or self.at('NAME') and self.peek()[1] in COMPOUND: return [self.compound()]
        return self.simple_stmts()

    def block(self, what, line):
        if self.op('=') and what in ("'if' statement", "'elif' statement", "'while' statement"):
            self.fail("invalid syntax. Maybe you meant '==' or ':=' instead of '='?")
        self.expect('OP', ':', "expected ':'")
        if self.at('NEWLINE'):
            self.next()
            if not self.at('INDENT'): self.fail(f'expected an indented block after {what} on line {line}')
            self.next(); body = []
            while not self.at('DEDENT') and not self.at('ENDMARKER'):
                if self.at('NEWLINE'): self.next(); continue
                body += self.statement()
            self.next()
            return body
        return self.simple_stmts()

    def compound(self):
        decos = []
        while self.op('@'):
            self.next(); decos.append(self.namedexpr()); self.expect('NEWLINE')
        t = self.peek(); L = t[2]; k = t[1]
        if decos and k not in ('def', 'class', 'async'): self.fail()
        if k == 'if' or k == 'elif':
            self.next(); test = self.namedexpr(); body = self.block(f"'{k}' statement", L); orelse = []
            if self.kw('elif'): orelse = [self.compound()]
            elif self.kw('else'): EL = self.line(); self.next(); orelse = self.block("'else' statement", EL)
            return _loc(If(test, body, orelse), L)
        if k == 'while':
            self.next(); test = self.namedexpr(); body = self.block("'while' statement", L); orelse = []
            if self.kw('else'): EL = self.line(); self.next(); orelse = self.block("'else' statement", EL)
            return _loc(While(test, body, orelse), L)
        if k == 'for':
            self.next(); target = self.targets_until_in(); self.expect('NAME', 'in')
            it = self.star_expressions(); body = self.block("'for' statement", L); orelse = []
            if self.kw('else'): EL = self.line(); self.next(); orelse = self.block("'else' statement", EL)
            return _loc(For(target, it, body, orelse, None), L)
        if k == 'def':
            self.next(); name = self.expect('NAME')[1]
            if name in KEYWORDS: self.fail()
            self.expect('OP', '('); args = self.params(')'); self.expect('OP', ')', "expected ')'")
            returns = None
            if self.op('->'): self.next(); returns = self.expression()
            body = self.block(f"function definition", L)
            return _loc(FunctionDef(name, args, body, decos, returns, None, []), L)
        if k == 'class':
            self.next(); name = self.expect('NAME')[1]; bases = []; kws = []
            if self.op('('):
                self.next(); bases, kws = self.call_args(); self.expect('OP', ')')
            body = self.block('class definition', L)
            return _loc(ClassDef(name, bases, kws, body, decos, []), L)
        if k == 'try':
            self.next(); body = self.block("'try' statement", L); handlers = []; orelse = []; final = []
            while self.kw('except'):
                HL = self.line(); self.next(); typ = None; nm = None
                if not self.op(':'):
                    typ = self.expression()
                    if self.kw('as'): self.next(); nm = self.expect('NAME')[1]
                handlers.append(_loc(ExceptHandler(typ, nm, self.block("'except' statement", HL)), HL))
            if self.kw('else'): EL = self.line(); self.next(); orelse = self.block("'else' statement", EL)
            if self.kw('finally'): FL = self.line(); self.next(); final = self.block("'finally' statement", FL)
            if not handlers and not final: self.fail("expected 'except' or 'finally' block")
            return _loc(Try(body, handlers, orelse, final), L)
        if k == 'with':
            self.next(); items = []
            while True:
                e = self.expression(); v = None
                if self.kw('as'): self.next(); v = self.store(self.primary_expr())
                items.append(withitem(e, v))
                if not self.op(','): break
                self.next()
            return _loc(With(items, self.block("'with' statement", L), None), L)
        self.fail()

    def params(self, close):
        a = arguments(); a.vararg = None; a.kwarg = None; seen_default = False
        while not self.op(close):
            L = self.line()
            if self.op('*') or self.op('**'):
                star = self.next()[1]
                if self.at('NAME'):
                    p = _loc(arg(self.next()[1], None, None), L)
                    if star == '*': a.vararg = p
                    else: a.kwarg = p
            elif self.op('/'): self.next(); a.posonlyargs, a.args = a.args, []
            else:
                nm = self.expect('NAME')[1]
                ann = None
                if close == ')' and self.op(':'): self.next(); ann = self.expression()
                p = _loc(arg(nm, ann, None), L)
                if self.op('='):
                    self.next(); d = self.expression(); seen_default = True
                    if a.vararg is not None: a.kwonlyargs.append(p); a.kw_defaults.append(d)
                    else: a.args.append(p); a.defaults.append(d)
                else:
                    if a.vararg is not None: a.kwonlyargs.append(p); a.kw_defaults.append(None)
                    else:
                        if seen_default: self.fail('parameter without a default follows parameter with a default')
                        a.args.append(p)
            if not self.op(','): break
            self.next()
        return a

    def simple_stmts(self):
        out = [self.simple()]
        while self.op(';'):
            self.next()
            if self.at('NEWLINE'): break
            out.append(self.simple())
        if not self.at('NEWLINE'): self.fail()
        self.next()
        return out

    def simple(self):
        L = self.line(); t = self.peek()
        if t[0] == 'NAME':
            k = t[1]
            if k == 'pass': self.next(); return _loc(Pass(), L)
            if k == 'break': self.next(); return _loc(Break(), L)
            if k == 'continue': self.next(); return _loc(Continue(), L)
            if k == 'return':
                self.next(); v = None if self.at('NEWLINE') or self.op(';') else self.star_expressions()
                return _loc(Return(v), L)
            if k in ('global', 'nonlocal'):
                self.next(); names = [self.expect('NAME')[1]]
                while self.op(','): self.next(); names.append(self.expect('NAME')[1])
                return _loc((Global if k == 'global' else Nonlocal)(names), L)
            if k == 'del':
                self.next(); ts = [self.store(self.bitor(), Del)]
                while self.op(','): self.next(); ts.append(self.store(self.bitor(), Del))
                return _loc(Delete(ts), L)
            if k == 'assert':
                self.next(); test = self.expression(); msg = None
                if self.op(','): self.next(); msg = self.expression()
                return _loc(Assert(test, msg), L)
            if k == 'raise':
                self.next(); exc = cause = None
                if not self.at('NEWLINE'):
                    exc = self.expression()
                    if self.kw('from'): self.next(); cause = self.expression()
                return _loc(Raise(exc, cause), L)
            if k == 'import':
                self.next(); names = [self.dotted_alias()]
                while self.op(','): self.next(); names.append(self.dotted_alias())
                return _loc(Import(names), L)
            if k == 'from':
                self.next(); level = 0
                while self.op('.') or self.op('...'): level += len(self.next()[1])
                m = None
                if not self.kw('import'): m = self.dotted_name()
                self.expect('NAME', 'import'); names = []
                if self.op('*'): names = [_loc(alias('*', None), self.line())]; self.next()
                else:
                    par = self.op('(')
                    if par: self.next()
                    names.append(self.dotted_alias())
                    while self.op(','):
                        self.next()
                        if par and self.op(')'): break
                        names.append(self.dotted_alias())
                    if par: self.expect('OP', ')')
                return _loc(ImportFrom(m, names, level), L)
        if t[0] == 'NAME' and t[1] in ('elif', 'else', 'except', 'finally'): self.fail()
        first = self.star_expressions()
        if self.op('='):
            targets = [first]
            while self.op('='):
                self.next()
                targets.append(self.yield_or_star())
            value = targets.pop()
            return _loc(Assign([self.store(x) for x in targets], value, None), L)
        if self.at('OP') and self.peek()[1] in AUGOPS:
            op = AUGOPS[self.next()[1]]
            if not isinstance(first, (Name, Subscript, Attribute)):
                self.fail(f"'{_desc(first)}' is an illegal expression for augmented assignment", L)
            return _loc(AugAssign(self.store(first), op(), self.yield_or_star()), L)
        if self.op(':'):
            self.next(); ann = self.expression(); v = None
            if self.op('='): self.next(); v = self.star_expressions()
            return _loc(AnnAssign(self.store(first), ann, v, int(isinstance(first, Name))), L)
        return _loc(Expr(first), L)

    def yield_or_star(self):
        if self.kw('yield'): return self.atom()
        return self.star_expressions()

    def dotted_name(self):
        s = self.expect('NAME')[1]
        while self.op('.'): self.next(); s += '.' + self.expect('NAME')[1]
        return s

    def dotted_alias(self):
        L = self.line(); s = self.dotted_name(); a = None
        if self.kw('as'): self.next(); a = self.expect('NAME')[1]
        return _loc(alias(s, a), L)

    def store(self, n, ctx=Store):
        if isinstance(n, (Name, Subscript, Attribute)): n.ctx = ctx(); return n
        if isinstance(n, (Tuple, List)):
            n.ctx = ctx()
            for e in n.elts: self.store(e, ctx)
            return n
        if isinstance(n, Starred): n.ctx = ctx(); self.store(n.value, ctx); return n
        what = _desc(n)
        if isinstance(n, (Compare, Call, BinOp, BoolOp, Constant)):
            hint = " here. Maybe you meant '==' instead of '='?" if ctx is Store else ''
            self.fail(f'cannot {"assign to" if ctx is Store else "delete"} {what}{hint}', n.lineno)
        self.fail(f'cannot {"assign to" if ctx is Store else "delete"} {what}', getattr(n, 'lineno', None))

    def targets_until_in(self):   # for 的目標：a、a, b、x[i]
        L = self.line(); elts = [self.star_or(self.bitor)]; comma = False
        while self.op(','):
            self.next(); comma = True
            if self.kw('in'): break
            elts.append(self.star_or(self.bitor))
        n = _loc(Tuple(elts, Load()), L) if comma else elts[0]
        return self.store(n)

    def star_or(self, f):
        if self.op('*'):
            L = self.line(); self.next(); return _loc(Starred(f(), Load()), L)
        return f()

    # --- 運算式 ---
    def star_expressions(self):
        L = self.line(); first = self.star_or(self.expression)
        if not self.op(','): return first
        elts = [first]
        while self.op(','):
            self.next()
            if self.at('NEWLINE') or self.op('=') or self.op(')') or self.op(':') or self.op(';') or self.at('OP') and self.peek()[1] in AUGOPS: break
            elts.append(self.star_or(self.expression))
        t = _loc(Tuple(elts, Load()), L)
        t.lineno = first.lineno
        return t

    def namedexpr(self):
        if self.at('NAME') and self.peek(1)[0] == 'OP' and self.peek(1)[1] == ':=':
            L = self.line(); nm = _loc(Name(self.next()[1], Store()), L); self.next()
            return _loc(NamedExpr(nm, self.expression()), L)
        return self.expression()

    def expression(self):
        if self.kw('lambda'):
            L = self.line(); self.next(); a = self.params(':'); self.expect('OP', ':')
            return _loc(Lambda(a, self.expression()), L)
        body = self.disjunction()
        if self.kw('if'):
            self.next(); test = self.disjunction()
            if not self.kw('else'): self.fail("expected 'else' after 'if' expression")
            self.next(); orelse = self.expression()
            return _loc(IfExp(test, body, orelse), body.lineno)
        return body

    def disjunction(self):
        first = self.conjunction()
        if not self.kw('or'): return first
        vals = [first]
        while self.kw('or'): self.next(); vals.append(self.conjunction())
        return _loc(BoolOp(Or(), vals), first.lineno)

    def conjunction(self):
        first = self.inversion()
        if not self.kw('and'): return first
        vals = [first]
        while self.kw('and'): self.next(); vals.append(self.inversion())
        return _loc(BoolOp(And(), vals), first.lineno)

    def inversion(self):
        if self.kw('not'):
            L = self.line(); self.next(); return _loc(UnaryOp(Not(), self.inversion()), L)
        return self.comparison()

    def comparison(self):
        left = self.bitor(); ops = []; comps = []
        while True:
            t = self.peek()
            if t[0] == 'OP' and t[1] in CMPOPS: self.next(); ops.append(CMPOPS[t[1]]())
            elif t[0] == 'NAME' and t[1] == 'in': self.next(); ops.append(In())
            elif t[0] == 'NAME' and t[1] == 'not' and self.peek(1)[:2] == ('NAME', 'in'): self.next(); self.next(); ops.append(NotIn())
            elif t[0] == 'NAME' and t[1] == 'is':
                self.next()
                if self.kw('not'): self.next(); ops.append(IsNot())
                else: ops.append(Is())
            else: break
            comps.append(self.bitor())
        if not ops: return left
        return _loc(Compare(left, ops, comps), left.lineno)

    def _binary(self, sub, ops):
        left = sub()
        while self.at('OP') and self.peek()[1] in ops:
            op = BINOPS[self.next()[1]]
            right = sub()
            left = _loc(BinOp(left, op(), right), left.lineno)
        return left

    def bitor(self): return self._binary(self.bitxor, ('|',))
    def bitxor(self): return self._binary(self.bitand, ('^',))
    def bitand(self): return self._binary(self.shift, ('&',))
    def shift(self): return self._binary(self.arith, ('<<', '>>'))
    def arith(self): return self._binary(self.term, ('+', '-'))
    def term(self): return self._binary(self.factor, ('*', '/', '//', '%', '@'))

    def factor(self):
        if self.at('OP') and self.peek()[1] in ('+', '-', '~'):
            L = self.line(); o = {'+': UAdd, '-': USub, '~': Invert}[self.next()[1]]
            return _loc(UnaryOp(o(), self.factor()), L)
        return self.power()

    def power(self):
        if self.kw('await'):
            L = self.line(); self.next(); base = _loc(Await(self.primary_expr()), L)
        else: base = self.primary_expr()
        if self.op('**'):
            self.next(); return _loc(BinOp(base, Pow(), self.factor()), base.lineno)
        return base

    def primary_expr(self):
        n = self.atom()
        while True:
            if self.op('.'):
                self.next(); n = _loc(Attribute(n, self.expect('NAME')[1], Load()), n.lineno)
            elif self.op('('):
                self.next(); args, kws = self.call_args(); self.close(')', args + kws)
                n = _loc(Call(n, args, kws), n.lineno)
            elif self.op('['):
                self.next(); s = self.slices(); self.expect('OP', ']')
                n = _loc(Subscript(n, s, Load()), n.lineno)
            else: return n

    def slices(self):
        L = self.line(); first = self.slice_item()
        if not self.op(','): return first
        elts = [first]
        while self.op(','):
            self.next()
            if self.op(']'): break
            elts.append(self.slice_item())
        return _loc(Tuple(elts, Load()), L)

    def slice_item(self):
        L = self.line(); lower = upper = step = None
        if not self.op(':'):
            lower = self.star_or(self.namedexpr)
            if not self.op(':'): return lower
        self.next()
        if not (self.op(']') or self.op(',') or self.op(':')): upper = self.expression()
        if self.op(':'):
            self.next()
            if not (self.op(']') or self.op(',')): step = self.expression()
        return _loc(Slice(lower, upper, step), L)

    def call_args(self):
        args = []; kws = []
        while not self.op(')'):
            L = self.line()
            if self.op('*'): self.next(); args.append(_loc(Starred(self.expression(), Load()), L))
            elif self.op('**'): self.next(); kws.append(_loc(keyword(None, self.expression()), L))
            elif self.at('NAME') and self.peek(1)[:2] == ('OP', '='):
                nm = self.next()[1]; self.next(); kws.append(_loc(keyword(nm, self.expression()), L))
            else:
                e = self.namedexpr()
                if self.kw('for') or self.kw('async'):
                    e = _loc(GeneratorExp(e, self.comp_for()), L)
                args.append(e)
            if not self.op(','): break
            self.next()
        return args, kws

    def comp_for(self):
        gens = []
        while self.kw('for') or self.kw('async'):
            asy = 0
            if self.kw('async'): self.next(); asy = 1
            self.next(); target = self.targets_until_in(); self.expect('NAME', 'in')
            it = self.disjunction(); ifs = []
            while self.kw('if'): self.next(); ifs.append(self.disjunction())
            gens.append(comprehension(target, it, ifs, asy))
        return gens

    def atom(self):
        t = self.peek(); L = t[2]
        if t[0] == 'NAME':
            if t[1] in ('True', 'False', 'None'):
                self.next(); return _loc(Constant({'True': True, 'False': False, 'None': None}[t[1]], None), L)
            if t[1] == 'yield':
                self.next()
                if self.kw('from'): self.next(); return _loc(YieldFrom(self.expression()), L)
                v = None if self.op(')') or self.at('NEWLINE') else self.star_expressions()
                return _loc(Yield(v), L)
            if t[1] in KEYWORDS: self.fail()
            self.next(); return _loc(Name(t[1], Load()), L)
        if t[0] == 'NUMBER':
            self.next(); return _loc(Constant(_number(t[1], L), None), L)
        if t[0] == 'INTLIST':
            self.next(); return _loc(List([_loc(Constant(v, None), L) for v in t[1]], Load()), L)
        if t[0] == 'STRING':
            parts = []
            while self.at('STRING'): parts.append(self.next()[1])
            kinds = {'b' in p for p, _ in parts}
            if len(kinds) > 1: self.fail('cannot mix bytes and nonbytes literals', L)
            if any('f' in p for p, _ in parts): return _loc(JoinedStr([]), L)
            s = ''.join(_unescape(b, 'r' in p, 'b' in p, L) for p, b in parts)
            if True in kinds: s = bytes([ord(c) for c in s]) if all(ord(c) < 256 for c in s) else self.fail('bytes can only contain ASCII literal characters', L)
            return _loc(Constant(s, 'u' if parts[0][0] == 'u' else None), L)
        if t[0] == 'OP':
            v = t[1]
            if v == '...': self.next(); return _loc(Constant(Ellipsis, None), L)
            if v == '(':
                self.next()
                if self.op(')'): self.next(); return _loc(Tuple([], Load()), L)
                if self.kw('yield'): e = self.atom(); self.expect('OP', ')'); return e
                first = self.star_or(self.namedexpr)
                if self.kw('for') or self.kw('async'):
                    g = _loc(GeneratorExp(first, self.comp_for()), L); self.expect('OP', ')'); return g
                if self.op(')'):
                    if isinstance(first, Starred): self.fail('cannot use starred expression here', first.lineno)
                    self.next(); return first
                elts = [first]
                while self.op(','):
                    self.next()
                    if self.op(')'): break
                    elts.append(self.star_or(self.namedexpr))
                self.close(')', elts)
                return _loc(Tuple(elts, Load()), L)
            if v == '[':
                self.next(); elts = []
                if not self.op(']'):
                    first = self.star_or(self.namedexpr)
                    if self.kw('for') or self.kw('async'):
                        c = _loc(ListComp(first, self.comp_for()), L); self.expect('OP', ']'); return c
                    elts.append(first)
                    while self.op(','):
                        self.next()
                        if self.op(']'): break
                        t = self.peek(); u = self.peek(1)
                        if t[0] == 'NUMBER' and u[0] == 'OP' and (u[1] == ',' or u[1] == ']'):   # 很長的數字 list：直接收常數，不用走完整個運算式
                            self.i += 1; elts.append(_loc(Constant(_number(t[1], t[2]), None), t[2])); continue
                        elts.append(self.star_or(self.namedexpr))
                self.close(']', elts)
                return _loc(List(elts, Load()), L)
            if v == '{':
                self.next()
                if self.op('}'): self.next(); return _loc(Dict([], []), L)
                if self.op('**'):
                    self.next(); keys = [None]; vals = [self.bitor()]
                else:
                    first = self.star_or(self.namedexpr)
                    if not self.op(':'):   # set
                        if self.kw('for') or self.kw('async'):
                            c = _loc(SetComp(first, self.comp_for()), L); self.expect('OP', '}'); return c
                        elts = [first]
                        while self.op(','):
                            self.next()
                            if self.op('}'): break
                            elts.append(self.star_or(self.namedexpr))
                        self.expect('OP', '}'); return _loc(Set(elts), L)
                    self.next(); val = self.expression()
                    if self.kw('for') or self.kw('async'):
                        c = _loc(DictComp(first, val, self.comp_for()), L); self.expect('OP', '}'); return c
                    keys = [first]; vals = [val]
                while self.op(','):
                    self.next()
                    if self.op('}'): break
                    if self.op('**'): self.next(); keys.append(None); vals.append(self.bitor()); continue
                    keys.append(self.expression()); self.expect('OP', ':'); vals.append(self.expression())
                self.expect('OP', '}'); return _loc(Dict(keys, vals), L)
        if t[0] == 'INDENT': self.fail('unexpected indent')
        if t[0] in ('NEWLINE', 'ENDMARKER', 'DEDENT'): self.fail('invalid syntax')
        self.fail()


def _number(s, line):
    t = s.replace('_', '')
    try:
        if t[-1] in 'jJ': return complex(0, float(t[:-1]))
        lo = t.lower()
        if lo.startswith('0x'): return int(t[2:], 16)
        if lo.startswith('0o'): return int(t[2:], 8)
        if lo.startswith('0b'): return int(t[2:], 2)
        if '.' in t or 'e' in lo: return float(t)
        if len(t) > 1 and t[0] == '0' and t.strip('0'):
            raise _err('leading zeros in decimal integer literals are not permitted; use an 0o prefix for octal integers', line)
        return int(t)
    except ValueError:
        raise _err('invalid decimal literal', line)


def _desc(n):
    return {'Call': 'function call', 'Constant': 'literal', 'BinOp': 'expression', 'BoolOp': 'expression', 'Compare': 'comparison',
            'UnaryOp': 'expression', 'IfExp': 'conditional expression', 'Lambda': 'lambda', 'Dict': 'dict literal', 'Set': 'set display',
            'ListComp': 'list comprehension', 'GeneratorExp': 'generator expression', 'NamedExpr': 'named expression',
            'JoinedStr': 'f-string expression', 'Yield': 'yield expression', 'Await': 'await expression'}.get(type(n).__name__, 'expression')


def parse(source, filename='<unknown>', mode='exec'):
    if mode != 'exec': raise ValueError('only exec mode')
    p = _Parser(source)
    try: return p.module()
    except SyntaxError as e:
        if p.tokerr or e.msg != 'invalid syntax': raise
        err = e
    try:   # 和 CPython 一樣：剖析失敗時把後面斷詞完，斷詞的錯誤（沒關的字串、括號……）優先回報
        for _ in p.gen: pass
    except SyntaxError as e2:
        # 沒關的括號：CPython 只在錯誤出在括號後面的行時才這樣報（def f(: 同一行還是 invalid syntax）
        if 'unindent' not in e2.msg and not ('was never closed' in e2.msg and e2.lineno >= err.lineno): err = e2
    raise err


# ---------- 寫回原始碼（給 compile 用；每個運算式都加括號，語意不會走樣） ----------
_OPSYM = {'Add': '+', 'Sub': '-', 'Mult': '*', 'Div': '/', 'FloorDiv': '//', 'Mod': '%', 'Pow': '**', 'LShift': '<<', 'RShift': '>>',
          'BitOr': '|', 'BitXor': '^', 'BitAnd': '&', 'MatMult': '@', 'Eq': '==', 'NotEq': '!=', 'Lt': '<', 'LtE': '<=', 'Gt': '>',
          'GtE': '>=', 'Is': 'is', 'IsNot': 'is not', 'In': 'in', 'NotIn': 'not in', 'USub': '-', 'UAdd': '+', 'Invert': '~',
          'Not': 'not ', 'And': ' and ', 'Or': ' or '}


class _W:   # 寫回原始碼；插樁後敘述可能換到別行，lmap[寫出的行] = 原本的行，交給 sys._linemap 換回原本的行號
    def __init__(self): self.parts = []; self.line = 1; self.cur = 1; self.depth = 0; self.lmap = [0, 1]

    def w(self, t): self.parts.append(t)

    def nl(self, L):   # 換到新的一行，這一行算原本的第 L 行
        self.parts.append('\n'); self.line += 1; self.cur = L; self.lmap.append(L)

    def at(self, n):   # 括號裡可以換行：節點原本在後面的行，就換行
        L = getattr(n, 'lineno', None)
        if self.depth and L and L > self.cur: self.nl(L)

    def open(self, t): self.w(t); self.depth += 1

    def close(self, t): self.w(t); self.depth -= 1


def _x(n, W):
    W.at(n)
    k = type(n).__name__
    if k == 'Name': W.w(n.id); return
    if k == 'Constant': W.w(repr(n.value)); return
    if k == 'BinOp':
        W.open('('); _x(n.left, W); W.w(f' {_OPSYM[type(n.op).__name__]} '); _x(n.right, W); W.close(')'); return
    if k == 'UnaryOp': W.open('(' + _OPSYM[type(n.op).__name__]); _x(n.operand, W); W.close(')'); return
    if k == 'BoolOp':
        W.open('(')
        for i, v in enumerate(n.values):
            if i: W.w(_OPSYM[type(n.op).__name__])
            _x(v, W)
        W.close(')'); return
    if k == 'Compare':
        W.open('('); _x(n.left, W)
        for o, c in zip(n.ops, n.comparators): W.w(f' {_OPSYM[type(o).__name__]} '); _x(c, W)
        W.close(')'); return
    if k == 'IfExp':
        W.open('('); _x(n.body, W); W.w(' if '); _x(n.test, W); W.w(' else '); _x(n.orelse, W); W.close(')'); return
    if k == 'NamedExpr': W.open(f'({n.target.id} := '); _x(n.value, W); W.close(')'); return
    if k == 'Call':
        if n.keywords: raise ValueError('unparse: keywords')
        _x(n.func, W); W.open('(')
        for i, a in enumerate(n.args):
            if i: W.w(', ')
            _x(a, W)
        W.close(')'); return
    if k == 'Attribute': _x(n.value, W); W.w('.' + n.attr); return
    if k == 'Subscript': _x(n.value, W); W.open('['); _x(n.slice, W); W.close(']'); return
    if k == 'List':   # MicroPython 的 BUILD_LIST 最多 65535 個：很長的 list 拆成幾段接起來（依序求值，結果一樣）
        e = n.elts
        if len(e) > 4096: W.open('(')
        for c in range(0, max(len(e), 1), 4096):
            if c: W.w(' + ')
            W.open('[')
            for i, v in enumerate(e[c:c + 4096]):
                if i: W.w(', ')
                _x(v, W)
            W.close(']')
        if len(e) > 4096: W.close(')')
        return
    if k == 'Tuple':
        W.open('(')
        for v in n.elts: _x(v, W); W.w(', ')
        W.close(')'); return
    raise ValueError(f'unparse: {k}')


def _target(n, W, top=True):
    if isinstance(n, Tuple) and not n.elts: W.w('[]'); return   # () = …：MicroPython 不收 () 當對象，[] 意思一樣
    if isinstance(n, Tuple):
        if not top: W.w('(')   # a, (b, c) = …：裡面的 tuple 要留括號，不然會攤平
        for i, e in enumerate(n.elts):
            if i: W.w(', ')
            _target(e, W, False)
        if len(n.elts) == 1: W.w(',')
        if not top: W.w(')')
        return
    _x(n, W)


_SIMPLE = ('Expr', 'Assign', 'AugAssign', 'Return', 'Break', 'Continue', 'Pass')


def _simple(s, W):
    k = type(s).__name__
    if k == 'Expr': _x(s.value, W)
    elif k == 'Assign':
        for t in s.targets: _target(t, W); W.w(' = ')
        _x(s.value, W)
    elif k == 'AugAssign': _target(s.target, W); W.w(f' {_OPSYM[type(s.op).__name__]}= '); _x(s.value, W)
    elif k == 'Return':
        W.w('return')
        if s.value is not None: W.w(' '); _x(s.value, W)
    else: W.w(k.lower())


def _suite(body, ind, W, head):   # 冒號之後：整段都是簡單敘述又都在標頭那一行，就寫在同一行（a; b），不然換行縮排
    if body and all(type(s).__name__ in _SIMPLE and (getattr(s, 'lineno', None) or head) <= head for s in body):
        W.w(' ')
        for i, s in enumerate(body):
            if i: W.w('; ')
            _simple(s, W)
        return False
    _stmts(body, ind, W)
    return True


def _stmts(body, ind, W, first=False):
    p = ' ' * ind; prev_simple = False
    for s in body:
        k = type(s).__name__; L = getattr(s, 'lineno', None) or W.cur
        if first: W.cur = W.lmap[1] = L
        elif L <= W.cur and prev_simple and k in _SIMPLE: W.w('; ')   # 和前一個敘述同一行
        else: W.nl(max(L, W.cur)); W.w(p)
        first = False
        if k in _SIMPLE: _simple(s, W); prev_simple = True; continue
        prev_simple = False; head = W.cur
        if k == 'For':
            W.w('for '); _target(s.target, W); W.w(' in '); _x(s.iter, W); W.w(':'); _suite(s.body, ind + 1, W, head)
        elif k in ('While', 'If'):
            W.w(k.lower() + ' '); _x(s.test, W); W.w(':'); _suite(s.body, ind + 1, W, head)
        elif k == 'FunctionDef':
            a = s.args
            if s.decorator_list or a.defaults or a.vararg or a.kwarg or a.kwonlyargs: raise ValueError('unparse: def')
            # def f(a, /)：MicroPython 不認得 /；遊戲的呼叫不能用關鍵字參數，所以寫成一般參數意思一樣
            W.w(f'def {s.name}(' + ', '.join([x.arg for x in a.posonlyargs] + [x.arg for x in a.args]) + '):'); _suite(s.body, ind + 1, W, head); continue
        elif k == 'Try':   # 回放時 engine 把函式內容包進 try/finally（離開函式時記下變數）
            W.w('try:'); _suite(s.body, ind + 1, W, head)
            for h in s.handlers:
                W.nl(W.cur); W.w(p + 'except')
                if h.type is not None: W.w(' '); _x(h.type, W)
                if h.name: W.w(' as ' + h.name)
                W.w(':'); _suite(h.body, ind + 1, W, W.cur)
            if s.orelse: W.nl(W.cur); W.w(p + 'else:'); _suite(s.orelse, ind + 1, W, W.cur)
            if s.finalbody: W.nl(W.cur); W.w(p + 'finally:'); _suite(s.finalbody, ind + 1, W, W.cur)
            continue
        else: raise ValueError(f'unparse: {k}')
        if s.orelse:
            W.nl(W.cur); W.w(p + 'else:'); _suite(s.orelse, ind + 1, W, W.cur)
    if not body:
        if not first: W.nl(W.cur)
        W.w(p + 'pass')


def unparse(node, lines=None):   # lines: 傳入 list 時，填入每一行寫出的程式對應原本的第幾行（index 0 不用）
    W = _W()
    _stmts(node.body if isinstance(node, Module) else [node], 0, W, first=True)
    if lines is not None: lines.extend(W.lmap)
    return ''.join(W.parts) + '\n'


def dump(node):   # 除錯用（不保證和 CPython 的格式一樣）
    if isinstance(node, AST):
        return type(node).__name__ + '(' + ', '.join(f'{f}={dump(v)}' for f, v in iter_fields(node)) + ')'
    if isinstance(node, list): return '[' + ', '.join(dump(x) for x in node) + ']'
    return repr(node)
