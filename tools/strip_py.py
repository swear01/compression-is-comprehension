# 上線用：去掉 Python 檔的註解和空行（docstring、字串裡的內容都不動），並確認語法樹完全一樣。
# 用法：python3 tools/strip_py.py 檔案...（直接改寫檔案，只在 build_site 產生的副本上用）
import ast, io, sys, tokenize

def strip(src):
    toks = list(tokenize.generate_tokens(io.StringIO(src).readline))
    keep = set()   # 多行字串佔到的行：裡面的空行、行尾空白都不能動
    for t in toks:
        if t.type == tokenize.STRING and t.start[0] != t.end[0]: keep.update(range(t.start[0] + 1, t.end[0] + 1))
        if t.type == getattr(tokenize, 'FSTRING_MIDDLE', -1) and t.start[0] != t.end[0]: keep.update(range(t.start[0] + 1, t.end[0] + 1))
    lines = src.split('\n')
    for t in toks:   # 註解換成空白（同一行後面不會再有程式）
        if t.type == tokenize.COMMENT:
            r, c = t.start; lines[r - 1] = lines[r - 1][:c]
    out = []
    for i, l in enumerate(lines, 1):
        if i in keep: out.append(l); continue
        l = l.rstrip()
        if l: out.append(l)
    return '\n'.join(out) + '\n'

for f in sys.argv[1:]:
    with open(f, encoding='utf-8') as fh: src = fh.read()
    new = strip(src)
    if ast.dump(ast.parse(src)) != ast.dump(ast.parse(new)): raise SystemExit(f'{f}: stripped code differs from the original')
    with open(f, 'w', encoding='utf-8') as fh: fh.write(new)
    print(f'{f}: {len(src.encode())} -> {len(new.encode())}')
