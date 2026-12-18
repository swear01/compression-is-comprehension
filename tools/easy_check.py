# 核對 easy.js：每一題把作者的寫法（holes[k].answer）放進洞裡用 engine 判定，要過關（快速體驗沒有星數）。
# 第三章的題目：pack 由 encView 跑圖片產生（levelgen.easy_pack，和瀏覽器同一個函式），指紋要和 packSha 一樣，再交給 judge。
# 題目有 refs（別的寫法，每一個是各洞的字串）時也一起判定，要能過關。
# 也用遊戲的 engine（計步）跑 encView，產生的 pack 要和不計步跑出來的一樣。
# 用法：python3 -I tools/easy_check.py [只看的題號，例如 1-4 …]
# （要有 node，用來讀 easy.js 和它的 easyFill，填法只有 easy.js 一份）。
import sys, os, re, json, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import levelgen   # 第三、四章的圖片影片由產生器即時算
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT); from engine import judge, run_encoder, load_target, split_frames, GameError

js = open(os.path.join(ROOT, 'levels.js'), encoding='utf-8').read()
js = re.sub(r"^  '(\d)':", r'  "\1":', js[js.index('{'):js.rindex('}') + 1], flags=re.M).replace('],\n}', ']\n}')
LV = {L['id']: L for ch in levelgen.levels_json(js).values() for L in ch}

node = subprocess.run(['node', '-e', '''
const fs = require('fs'); eval(fs.readFileSync(process.argv[1], 'utf8') + ';globalThis.EASY = EASY; globalThis.easyFill = easyFill');
console.log(JSON.stringify(EASY.map(L => {
  const answer = L.holes.map(h => h.answer);
  return { id:L.id, from:L.from, limit:L.limit, enc:L.enc, view:L.encView ?? '', packSha:L.packSha ?? null, dec:easyFill(L, answer, 'dec'),
    refs:(L.refs ?? []).map(r => easyFill(L, r, 'dec')) };
})));
''', os.path.join(ROOT, 'easy.js')], capture_output=True, text=True)
if node.returncode: sys.exit(node.stderr)   # easy.js 寫壞時看得到 node 的錯誤
only = sys.argv[1:]
levels = [L for L in json.loads(node.stdout) if not only or L['from'] in only]
missing = set(only) - {L['from'] for L in levels}
if missing or not levels: sys.exit(f'no such level: {sorted(missing) or only}')

bad = 0
for L in levels:
    src = LV[L['from']]; L['given'] = ''
    if L['packSha']:   # 第三章：題目給的 pack 由 encView 產生
        multi = 'cases' in src; out = json.loads(levelgen.easy_pack(L['view'], json.dumps(src['cases'] if multi else [src['data']]), multi, json.dumps(src.get('image', {}))))
        if out['sha'] != L['packSha']: print(L['id'], 'packSha MISMATCH', out['sha'], L['packSha']); bad += 1; continue
        L['given'] = out['given']; L['givenRaw'] = json.loads(out['given'])
    level = json.dumps({'sym': src.get('sym'), 'limit': L['limit'], **{k: src[k] for k in ('cases', 'data', 'image', 'tol', 'elimit') if k in src}})
    r = json.loads(judge(level, L['enc'], L['dec'], '', 'en', L['given']))
    if not r.get('ok'):
        print(L['id'], 'answer FAILS:', r.get('line'), r.get('error', '')[:100]); bad += 1; continue
    ok = True
    for i, dec in enumerate(L['refs']):
        rr = json.loads(judge(level, L['enc'], dec, '', 'en', L['given']))
        print(L['id'], f'ref {i + 1}', 'ok' if rr.get('ok') else 'FAILS: ' + rr.get('error', '')[:80])
        ok = ok and rr.get('ok')
    if L['view']:   # 第三章：用 engine（計步）跑 encView，要和不計步產生的 pack 一樣
        multi = 'cases' in src; spec = src['image']
        snd = bool(spec.get('sound'))   # 聲音題：變數叫 snd，多聲道分成每個聲道
        ein = [(split_frames(c, spec) if spec.get('frames', 1) > 1 or snd and spec['h'] > 1 else list(c)) for c in (load_target(x) for x in (src['cases'] if multi else [src['data']]))]
        try:
            _, shared, per, _ = run_encoder(L['view'], ein if multi else ein[0], '', multi, 'snd' if snd else 'img', 10 ** 10)
            same = ([shared] + per if multi else shared) == L['givenRaw']
        except GameError as e:
            same = False; print(L['id'], 'encView FAILS:', e.args[0][:80])
        print(L['id'], 'encView', 'same pack' if same else 'DIFFERENT pack')
        ok = ok and same
    print(L['id'], 'answer ok', r['program'] + r['pack'], 'bits', r['steps'], 'steps', 'OK' if ok else 'MISMATCH')
    bad += not ok
sys.exit(bad)
