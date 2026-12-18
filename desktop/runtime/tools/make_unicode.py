# 產生 desktop/runtime/lib/_unicode.bin：CPython 3.12（網頁版 Pyodide 0.27.2 的版本，Unicode 15.0）的字元名稱、別名和 NFKC 正規化資料。
# 玩家程式的 "\N{名稱}" 跳脫、非 ASCII 變數名的 NFKC 正規化要用（lib/_unicode.py）。
# 用法（專案根目錄）：python3.12 -I desktop/runtime/tools/make_unicode.py NameAliases.txt
#   NameAliases.txt：https://www.unicode.org/Public/15.0.0/ucd/NameAliases.txt
import sys, unicodedata as u, zlib

assert u.unidata_version == '15.0.0', u.unidata_version
names, unified = [], []
for cp in range(0x110000):
    n = u.name(chr(cp), None)
    if n is None: continue
    if n.startswith('CJK UNIFIED IDEOGRAPH-'):
        if unified and unified[-1][1] == cp - 1: unified[-1][1] = cp
        else: unified.append([cp, cp])
    elif not n.startswith('HANGUL SYLLABLE '): names.append(f'{n};{cp:X}')
for line in open(sys.argv[1], encoding='utf-8'):
    line = line.split('#')[0].strip()
    if not line: continue
    cp, alias, _ = line.split(';')
    assert u.lookup(alias) == chr(int(cp, 16))
    names.append(f'{alias};{cp}')
decomp, ccc, comp = [], [], []
for cp in range(0x110000):
    c = chr(cp)
    if 0xAC00 <= cp <= 0xD7A3: continue   # 諺文音節用公式算
    d = u.normalize('NFKD', c)
    if d != c: decomp.append(f'{cp:X}:' + ' '.join(f'{ord(x):X}' for x in d))
    if u.combining(c): ccc.append(f'{cp:X}:{u.combining(c)}')
    cd = u.decomposition(c)
    if cd and not cd.startswith('<'):
        parts = [int(x, 16) for x in cd.split()]
        if len(parts) == 2 and u.normalize('NFC', chr(parts[0]) + chr(parts[1])) == c:
            comp.append(f'{parts[0]:X} {parts[1]:X}:{cp:X}')
sections = ['\n'.join(names), ','.join(f'{a:X}-{b:X}' for a, b in unified), '\n'.join(decomp), '\n'.join(ccc), '\n'.join(comp)]
data = zlib.compress('\0'.join(sections).encode('ascii'), 9)
open('desktop/runtime/lib/_unicode.bin', 'wb').write(data)
print(len(names), 'names', len(decomp), 'decompositions', len(ccc), 'ccc', len(comp), 'compositions', len(data), 'bytes')
