// 在 Pyodide（瀏覽器用的同一個版本）裡跑 levelgen.make／make_text，逐題和 levels.js 記下的指紋（gen.sha）比對。
// 用法（在專案根目錄）：npm install pyodide@0.27.2（裝在哪裡都可以，NODE_PATH 指過去），node tools/levelgen_pyodide.mjs
// tests/test_levelgen.py 會呼叫這支；找不到 pyodide 時那個測試略過。
import { createRequire } from 'module';
import fs from 'fs';
const require = createRequire(import.meta.url);
const { loadPyodide } = require('pyodide');
const LEVELS = new Function(fs.readFileSync('levels.js', 'utf8') + ';return LEVELS')();
const blobText = (b64, n) => { const s = [...atob(b64)].map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join('').slice(0, n); return s.match(/.{1,64}/g).join('\n'); };   // 和 index.html 一樣
const py = await loadPyodide();
for (const f of ['engine.py', 'tools/levelgen.py', 'tools/ch3/gen.py', 'tools/ch3/font.py', 'tools/ch4/gen.py']) {   // 和 gen-worker.js 一樣
  py.FS.mkdirTree('/game/' + f.slice(0, f.lastIndexOf('/') + 1)); py.FS.writeFile('/game/' + f, fs.readFileSync(f, 'utf8'));
}
py.runPython("import sys\nsys.path[:0] = ['/game', '/game/tools']\nimport levelgen");
const lg = py.globals.get('levelgen');
let bad = 0;
for (const L of Object.values(LEVELS).flat()) {
  if (!L.gen) continue;
  const blob = L.blob64 ? blobText(L.blob64, L.blobN) : L.blob;
  const out = JSON.parse(L.image ? lg.make(L.id, L.gen.dec ? L.dec : null, L.gen.dec ? blob : null)   // 和 index.html 的 genPacked 一樣
    : lg.make_text(JSON.stringify(L.src ?? { dec:L.dec, blob }), JSON.stringify(L.sym)));
  const ok = JSON.stringify(out.sha) === JSON.stringify(L.gen.sha); bad += !ok;
  console.log(L.id, ok ? 'OK' : `MISMATCH ${out.sha} ≠ ${L.gen.sha}`);
}
console.log(bad ? `${bad} mismatch(es)` : 'all ok'); process.exit(bad ? 1 : 0);
