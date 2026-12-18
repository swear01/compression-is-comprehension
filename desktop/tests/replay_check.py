# 回放除錯（judge 的 dbg）在桌面版和 CPython 上要一樣：把作者解改錯一個數字，跑 judge，照網頁版 startReplay 的做法要回放，印出結果。
# 用法：兩邊各跑一次，比較輸出（應該完全一樣）
#   python3 desktop/tests/replay_check.py cases.jsonl > a.txt
#   MICROPYPATH=desktop/runtime/lib:. micropython -X heapsize=1024M desktop/tests/replay_check.py cases.jsonl > b.txt
import sys, json
sys.path.insert(0, 'desktop/runtime'); sys.path.insert(0, '.')
if sys.implementation.name == 'micropython': import boot
import engine, binascii

def mutations(src):   # 把前幾個數字各加 1（跳過註解和字串很粗略：只看沒有引號、沒有 # 的行）
    lines = src.split('\n'); out = []
    for i, ln in enumerate(lines):
        if '#' in ln or "'" in ln or '"' in ln: continue
        a = 0
        while a < len(ln):   # 找下一串數字（不用 re 的 match.start：MicroPython 沒有）
            if not ln[a].isdigit() or ln[a] == '0' or a > 0 and (ln[a - 1].isalpha() or ln[a - 1].isdigit() or ln[a - 1] in '_.'): a += 1; continue
            b = a
            while b < len(ln) and ln[b].isdigit(): b += 1
            if b - a > 6 or b < len(ln) and (ln[b].isalpha() or ln[b] in '_.'): a = b; continue
            new = ln[:a] + str(int(ln[a:b]) + 1) + ln[b:]
            out.append('\n'.join(lines[:i] + [new] + lines[i + 1:]))
            a = b
            if len(out) >= 12: return out
    return out


def request(L, r):   # 和 index.html 的 startReplay 一樣
    k = r.get('case') or 0; start = sum((r.get('caseSteps') or [])[:k])
    if r.get('at') is not None: return {'case': k, 'start': start, 'step': r['at']}
    out = (r.get('outputs') or [None] * (k + 1))[k]; at = r.get('worst', r.get('diff')); val = None
    if out is not None and L.get('image'):
        b = binascii.a2b_base64(out)
        if at < len(b): val = b[at]
    elif out is not None:
        cs = list(out)
        if r['diff'] < len(cs) and cs[r['diff']] in L['sym']: val = L['sym'].index(cs[r['diff']])
    if val is not None: return {'case': k, 'start': start, 'at': at, 'val': val}
    return {'case': k, 'start': start, 'step': start + ((r.get('caseSteps') or [0] * (k + 1))[k]), 'ended': True}


maxs = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
for line in open(sys.argv[1]):
    c = json.loads(line)
    if c['secs'] > maxs: continue
    args = list(c['args']); L = json.loads(args[0])
    if L.get('draw'): continue
    for src in mutations(args[2]):
        a = args[:]; a[2] = src
        try: r = json.loads(engine.judge(*a))
        except Exception as e: continue
        if r.get('ok') or r.get('stage', 'decoder') != 'decoder' and r.get('diff') is None: continue
        if r.get('at') is None and r.get('diff') is None: continue
        d = request(L, r)
        b = a[:6] + [''] * (6 - len(a)) + [None, json.dumps(d)]   # gpu 不用（4-9 回放走 CPU）
        try: out = engine.judge(*b)
        except Exception as e: out = 'CRASH ' + type(e).__name__ + ': ' + str(e)
        print(c['id'], c['n'], json.dumps(d), out[:4000])
        break
