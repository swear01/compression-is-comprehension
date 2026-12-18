# 在桌面版的 MicroPython 上跑 levelgen（第三、四章的產生器、第一二章的作者解、劇情題自己的 decoder、快速體驗第三章的 pack），
# 和 levels.js／easy.js 記下的指紋比對（和 tools/levelgen_pyodide.mjs 一樣）。
# 用法：node desktop/tests/levelgen_calls.mjs > calls.jsonl
#      MICROPYPATH=desktop/runtime/lib:. micropython -X heapsize=1024M desktop/tests/levelgen_check.py calls.jsonl
import sys, json, time
sys.path.insert(0, 'desktop/runtime'); sys.path.insert(0, 'tools'); sys.path.insert(0, '.')
import boot, levelgen

bad = 0; PACKED = {}; T = time.time()
for line in open(sys.argv[1]):
    c = json.loads(line); t = time.time()
    try:
        if c['fn'] == 'easy_pack':
            out = json.loads(levelgen.easy_pack(c['enc'], json.dumps(PACKED[c['from']] if c['from'] in PACKED else c['fallback']), c['multi'], c.get('spec', ''))); got = out['sha']
        else:
            out = json.loads(getattr(levelgen, c['fn'])(*c['args'])); got = out['sha']
            if 'packed' in out: PACKED[c['id']] = out['packed']
    except Exception as e:
        sys.print_exception(e); got = 'crash ' + repr(e)
    ok = got == c['sha']; bad += not ok
    print(c['id'], c['fn'], 'OK' if ok else f'MISMATCH {got} != {c["sha"]}', f'{time.time() - t:.2f}s')
print('all ok' if not bad else f'{bad} mismatch(es)', f'{time.time() - T:.1f}s')
