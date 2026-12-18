// 把 tools/levelgen_pyodide.mjs 會做的每一個 levelgen 呼叫（和 levels.js／easy.js 記下的指紋）寫成 JSON lines，
// 給 levelgen_check.py 在桌面版的 MicroPython 上重跑。用法（專案根目錄）：node desktop/tests/levelgen_calls.mjs > calls.jsonl
import fs from 'fs';
const LEVELS = new Function(fs.readFileSync('levels.js', 'utf8') + ';return LEVELS')();
const EASY = new Function(fs.readFileSync('easy.js', 'utf8') + ';return EASY')();
const blobText = (b64, n) => { const s = [...atob(b64)].map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join('').slice(0, n); return s.match(/.{1,64}/g).join('\n'); };
const all = Object.values(LEVELS).flat();
const HEARD = all.find(L => L.heard)?.heard ?? '';   // 第六章節點聽過的（和 tools/levelgen_pyodide.mjs 一樣）
for (const L of all) {
  if (!L.gen) continue;
  const blob = L.blob64 ? blobText(L.blob64, L.blobN) : L.blob;
  const call = L.image ? { fn:'make', args:[L.id, L.gen.dec ? L.dec : null, L.gen.dec ? blob : null] }
    : { fn:'make_text', args:[JSON.stringify(L.src ?? { dec:L.dec, blob, ...(L.relay ? { relay:HEARD + (L.taught ?? '') } : {}) }), JSON.stringify(L.sym)] };
  console.log(JSON.stringify({ id:L.id, ...call, sha:L.gen.sha }));
}
for (const E of EASY) {   // packed 由 MicroPython 這邊自己產生（PACKED）；spec：影片、聲音題要照 image 分幀（和 index.html 的 easyGiven 一樣）
  if (!E.packSha) continue;
  const S = all.find(x => x.id === E.from), multi = S.gen ? !!S.gen.multi : !!S.cases;
  console.log(JSON.stringify({ id:E.id, fn:'easy_pack', from:S.id, enc:E.encView, fallback:multi ? S.cases : [S.data], multi, spec:JSON.stringify(S.image ?? {}), sha:E.packSha }));
}
