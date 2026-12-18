# 用 CPython 跑每一題的三份作者解（tools/stars/<題號>/{1,2,3}.json），把 judge 的輸入和輸出存成一份 JSON，
# 給 run_cases.py 在桌面版的 MicroPython 上重跑比對。
# 用法：python3 -I desktop/tests/make_cases.py cases.jsonl [題號 …]   （一行一筆）
import sys, os, re, json, time
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'tools')); sys.path.insert(0, ROOT)
import levelgen, engine

js = open(os.path.join(ROOT, 'levels.js'), encoding='utf-8').read()
js = re.sub(r"^  '(\d)':", r'  "\1":', js[js.index('{'):js.rindex('}') + 1], flags=re.M).replace('],\n}', ']\n}')
LV = {L['id']: L for ch in levelgen.levels_json(js).values() for L in ch}


def args_for(L, sol):
    if 'image' in L:   # 第三、四章：blob 是每一份 pack（0/1 字串或整數 list），"=img" 是直接存原圖（tools/ch3/run.py）
        b = sol['blob']
        if b == '=img': enc = 'pack = img'
        else:
            parts = [[int(c) for c in p] if isinstance(p, str) else p for p in b]
            return '', sol['decoder'], '', json.dumps(parts if 'cases' in L else parts[0])   # 題目給好的 pack（given），不用很長的 encoder
        return enc, sol['decoder'], '', ''
    if sol.get('encoder', '').strip(): return sol['encoder'], sol['decoder'], '', ''
    text = sol.get('blob', ''); lines = text.split('\n') if 'cases' in L else [text]   # 和 tools/verify.py 的 solve 一樣
    bits = sol.get('bits'); bits = all(set(''.join(x.split())) <= {'0', '1'} for x in lines) if bits is None else bits
    if bits:
        v = [[int(c) for c in ''.join(x.split())] for x in lines] if 'cases' in L else [int(c) for c in ''.join(lines[0].split())]
        return '', sol['decoder'], '', json.dumps(v)
    return '', sol['decoder'], text, ''


out = []; want = set(sys.argv[2:])
for k in sorted(LV, key=lambda s: tuple(int(x) for x in s.split('-'))):
    if want and k not in want: continue
    d = os.path.join(ROOT, 'tools', 'stars', k)
    if not os.path.isdir(d): continue
    L = dict(LV[k])
    for n in (1, 2, 3):
        p = os.path.join(d, f'{n}.json')
        if not os.path.exists(p): continue
        enc, dec, pack, given = args_for(L, json.load(open(p, encoding='utf-8')))
        a = [json.dumps(L, ensure_ascii=False), enc, dec, pack, 'en', given]
        t = time.time(); r = engine.judge(*a); t = time.time() - t
        j = json.loads(r)
        print(k, n, 'ok' if j.get('ok') else 'FAIL ' + str(j.get('error')), j.get('steps'), f'{t:.2f}s', flush=True)
        out.append({'id': k, 'n': n, 'args': a, 'want': r, 'secs': round(t, 3)})
with open(sys.argv[1], 'w', encoding='utf-8') as f:
    for c in out: f.write(json.dumps(c, ensure_ascii=False) + '\n')
print(len(out), 'cases')
