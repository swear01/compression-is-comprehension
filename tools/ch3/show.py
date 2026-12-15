# 把產生的圖存成 PNG 看（放大），只給開發用：python3 tools/ch3/show.py 3-1 … → /tmp/ch3/*.png
import sys, os
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.dirname(HERE)))
import gen, engine
os.makedirs('/tmp/ch3', exist_ok=True)
for L in gen.build(sys.argv[1:] or None):
    sp = L['image']; w, h = sp['w'], sp['h']
    for k, px in enumerate(L.get('cases') or [L['data']]):
        im = Image.new('RGB', (w, h))
        if sp['fmt'] == 'gray': im.putdata([(v, v, v) for v in px])
        elif sp['fmt'] == 'rgb24': im.putdata([tuple(px[3 * i:3 * i + 3]) for i in range(w * h)])
        else: im.putdata([engine.EXPAND332[v] for v in px])
        s = max(1, 384 // w); im.resize((w * s, h * s), Image.NEAREST).save(f'/tmp/ch3/{L["id"]}_{k}.png')
print('ok')
