# 第四章（影片）的作者解：每題三份（一星、二星、三星），用 engine.judge 實際判過，量出大小和步數。
#   python3 tools/ch4/run.py            量全部，寫 tools/stars/<題號>/{1,2,3}.json、tools/stars/ch4.json
#   python3 tools/ch4/run.py 4-1 4-2    只量這幾題（照樣寫檔）
#   python3 tools/ch4/run.py --check    只讀：用存下來的作者解重判，和 ch4.json 比對
# 作者解的 encoder 是 CPython（tools/ch4/sols/l4_*.py），產生 pack；decoder 是遊戲語言。
# 存檔時 pack 寫成 blob：每一份一行，0/1 的字串是一個 bit 一個值；"=img" 代表 pack 就是目標本身（直接存原圖）；
# 其他情況（整數 list）存成 JSON 的 list。
import sys, os, json, importlib, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE); sys.path.insert(1, ROOT); sys.path.append(os.path.join(ROOT, 'tools', 'ch3'))   # 第三章的 common.py、arith.py
import engine, gen, vbasic as basic
STARS = os.path.join(ROOT, 'tools', 'stars')


def level_json(L):
    J = {k: L[k] for k in ('id', 'image', 'tol', 'limit', 'elimit') if k in L}
    J.setdefault('limit', engine.STEP_LIMIT)
    if 'cases' in L: J['cases'] = [engine.pack_target(c) for c in L['cases']]
    else: J['data'] = engine.pack_target(L['data'])
    return J


def encoder_for(L, parts):   # parts：單筆時 [pack]；多筆時 [共用, 第1筆, …]
    if parts == '=img': return 'pack = img'
    if 'cases' in L: return 'pack = ' + repr(parts)
    return 'pack = ' + repr(parts[0])


def judge(L, J, dec, parts):
    return json.loads(engine.judge(json.dumps(J), encoder_for(L, parts), dec, '', 'en'))


def to_blob(parts):
    if parts == '=img': return '=img'
    return [''.join(map(str, p)) if all(v in (0, 1) for v in p) and p else p for p in parts]
def from_blob(b):
    if b == '=img': return b
    return [[int(c) for c in p] if isinstance(p, str) else p for p in b]


def main(args):
    check = '--check' in args; ids = [a for a in args if not a.startswith('-')]
    allstars = json.load(open(f'{STARS}/ch4.json')) if os.path.exists(f'{STARS}/ch4.json') else {'limit': {}}
    bad = 0
    for L in gen.build(ids or None):
        J = level_json(L); k = L['id']; got = []; steps = []
        if check:
            sol = [json.load(open(f'{STARS}/{k}/{n}.json')) for n in (1, 2, 3)]
            items = [(s['decoder'], from_blob(s['blob']), s.get('note', '')) for s in sol]
        else:
            m = importlib.import_module('sols.l' + k.replace('-', '_')); items = m.sols(L)
            if not L.get('challenge'): items[0] = basic.one_star(L)   # 主線的一星是基本演算法（vbasic.py），不是 sols 裡的原圖
        for n, (dec, parts, note) in enumerate(items, 1):
            t = time.time(); r = judge(L, J, dec, parts)
            if not r.get('ok'): print('  FAIL', k, n, r.get('error'), r.get('line')); bad += 1; got.append(None); steps.append(None); continue
            tot = r['program'] + r['pack']; got.append(tot); steps.append(r['steps'])
            print(f"  {k} {n}★ total {tot:7d} (program {r['program']} + pack {r['pack']})  steps {r['steps']:9,}  psnr {r.get('psnr')} maxerr {r.get('maxerr')}  {time.time() - t:.1f}s  {note}", flush=True)
            if not check:
                os.makedirs(f'{STARS}/{k}', exist_ok=True)
                json.dump({'decoder': dec, 'blob': to_blob(parts), 'total': tot, 'steps': r['steps'], 'note': note},
                          open(f'{STARS}/{k}/{n}.json', 'w'), ensure_ascii=False)
        okord = None not in got and got[0] > got[1] > got[2]
        if check:
            same = allstars.get(k) == got
            print(k, got, 'OK' if same and okord else f'MISMATCH ch4.json={allstars.get(k)}'); bad += not (same and okord)
        else:
            print(k, got, 'OK' if okord else 'ORDER?'); bad += not okord
            allstars[k] = got
            if None not in steps: allstars['limit'][k] = L.get('limit', engine.STEP_LIMIT)
    if not check:
        json.dump(allstars, open(f'{STARS}/ch4.json', 'w'), ensure_ascii=False, indent=0)
    print('all ok' if not bad else f'{bad} problem(s)'); return bad


if __name__ == '__main__': sys.exit(bool(main(sys.argv[1:])))
