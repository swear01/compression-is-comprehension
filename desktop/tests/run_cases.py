# 在桌面版的 MicroPython 上重跑 make_cases.py 存下的每一筆 judge，和 CPython 的結果比對。
# 用法：MICROPYPATH=desktop/runtime/lib:. micropython -X heapsize=1024M desktop/tests/run_cases.py cases.jsonl [題號 …]
import sys, json, time
sys.path.insert(0, 'desktop/runtime'); sys.path.insert(0, '.')
import boot, engine

KEYS = ('ok', 'program', 'pack', 'steps', 'caseSteps', 'libs', 'per', 'error', 'line', 'stage', 'case', 'over', 'diff', 'outputs', 'maxerr')
want = set(sys.argv[2:]); bad = 0; n = 0; tcp = tmp = 0.0
for line in open(sys.argv[1]):
    c = json.loads(line)
    if want and c['id'] not in want: continue
    n += 1; t = time.time()
    try: got = json.loads(engine.judge(*c['args']))
    except Exception as e:
        got = {'crash': type(e).__name__ + ': ' + str(e)}
        sys.print_exception(e)
    t = time.time() - t; w = json.loads(c['want']); tcp += c['secs']; tmp += t
    diffs = [k for k in KEYS if (k in w or k in got) and w.get(k) != got.get(k)]
    if 'psnr' in w and any((a is None) != (b is None) or a is not None and abs(a - b) > 1e-9 for a, b in zip(w['psnr'], got.get('psnr') or [])): diffs.append('psnr')
    if 'crash' in got: diffs.append('crash')
    bad += bool(diffs)
    print(c['id'], c['n'], 'OK' if not diffs else 'DIFF ' + ' '.join(f"{k}: {str(w.get(k))[:60]} / {str(got.get(k))[:60]}" for k in diffs), f"cpython {c['secs']:.2f}s micropython {t:.2f}s")
print(f'{n} cases, {bad} differ; total cpython {tcp:.1f}s micropython {tmp:.1f}s')
