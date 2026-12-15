# 開發用：對產生器的輸出直接跑萬用解檢查（不經 levels.js）。python3 tools/ch4/uni.py 4-1 …
import sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(1, os.path.dirname(HERE))
import gen, vid_check
for L in gen.build(sys.argv[1:] or None):
    t = time.time(); r = vid_check.check(L, L['data'])
    k = min(r, key=r.get); print(L['id'], 'min', k, r[k], r, f'{time.time() - t:.1f}s', flush=True)
