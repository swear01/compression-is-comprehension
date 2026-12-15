# 開發用：對產生器的輸出直接跑萬用解檢查（不經 levels.js）。python3 tools/ch3/uni.py 3-1 …
import sys, os, time
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE); sys.path.insert(0, os.path.dirname(HERE))
import gen, img_check
for L in gen.build(sys.argv[1:] or None):
    t = time.time(); r = img_check.check(L, L.get('cases') or [L['data']])
    k = min(r, key=r.get); print(L['id'], 'min', k, r[k], r, f'{time.time() - t:.1f}s', flush=True)
