# 核對 easy.js：每一題把作者的寫法（holes[k].answer）放進洞裡用 engine 判定，再核對 stars：
# 3★ 是作者寫法的總大小；1★ 是再加上洞裡程式的 bits（可以寫到兩倍長），2★ 是加三分之一。
# 題目有 refs（別的寫法，每一個是各洞的字串）時也一起判定，要能過關。
# 用法：python3 -I tools/easy_check.py [只看的題號，例如 1-4 …]
# （要有 node，用來讀 easy.js 和它的 easyFill，填法只有 easy.js 一份）。
import sys, os, re, json, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, ROOT); from engine import judge

js = open(os.path.join(ROOT, 'levels.js'), encoding='utf-8').read()
js = re.sub(r"^  '(\d)':", r'  "\1":', js[js.index('{'):js.rindex('}') + 1], flags=re.M).replace('],\n}', ']\n}')
LV = {L['id']: L for ch in json.loads(js).values() for L in ch}

node = subprocess.run(['node', '-e', '''
const fs = require('fs'); eval(fs.readFileSync(process.argv[1], 'utf8') + ';globalThis.EASY = EASY; globalThis.easyFill = easyFill');
// 洞在填好的程式裡佔哪幾行：在每個洞前後放記號行，數記號的位置
const holeLines = (L, fill) => {
  const marked = easyFill(L, fill.map(f => '#<\\n' + f.replace(/\\s+$/, '') + '\\n#>'), 'dec').split('\\n'), out = [];
  let n = 0, inside = false;
  for (const l of marked) { const t = l.trim(); if (t === '#<') inside = true; else if (t === '#>') inside = false; else { n++; if (inside) out.push(n); } }
  return out;
};
console.log(JSON.stringify(EASY.map(L => {
  const answer = L.holes.map(h => h.answer);
  return { id:L.id, from:L.from, limit:L.limit, stars:L.stars, enc:L.enc, dec:easyFill(L, answer, 'dec'), lines:holeLines(L, answer),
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
    src = LV[L['from']]; level = json.dumps({'sym': src['sym'], 'limit': L['limit'], **{k: src[k] for k in ('cases', 'data') if k in src}})
    r = json.loads(judge(level, L['enc'], L['dec'], '', 'en'))
    if not r.get('ok'):
        print(L['id'], 'answer FAILS:', r.get('line'), r.get('error', '')[:100]); bad += 1; continue
    total = r['program'] + r['pack']
    hole = sum(v for k, v in r['per'].items() if int(k) in L['lines'])
    want = [total + hole, total + round(hole / 3), total]
    ok = L['stars'] == want
    for i, dec in enumerate(L['refs']):
        rr = json.loads(judge(level, L['enc'], dec, '', 'en'))
        print(L['id'], f'ref {i + 1}', rr['program'] + rr['pack'] if rr.get('ok') else 'FAILS: ' + rr.get('error', '')[:80])
        ok = ok and rr.get('ok')
    print(L['id'], 'stars', L['stars'], 'want', want, f'(hole {hole} bits)', 'OK' if ok else 'MISMATCH')
    bad += not ok
sys.exit(bad)
