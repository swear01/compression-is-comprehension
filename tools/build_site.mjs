// 上線用：把 repo 複製到 _site，遊戲會載的檔案去掉註解和空白（壓縮 JS、CSS，Python 去註解和空行）。
// 原始檔不動，repo 裡照樣是好讀的版本。GitHub Actions（.github/workflows/pages.yml）每次 main 更新時跑。
// 本機：npm i --no-save terser@5 html-minifier-terser@7 && node tools/build_site.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { minify as terser } from 'terser';
import { minify as html } from 'html-minifier-terser';

const OUT = '_site';
const SKIP = new Set(['.git', '.github', OUT, 'node_modules', '__pycache__', '.impeccable', 'desktop']);   // desktop/ 是桌面版（MicroPython 原始碼），網頁用不到
fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync('.', OUT, { recursive: true, filter: p => !p.split(/[\\/]/).some(s => SKIP.has(s)) });

const JS = ['levels.js', 'guide.js', 'easy.js', 'audio.js', 'gen-worker.js', 'judge-worker.js', 'infer.js'];
const PY = ['engine.py', 'tools/levelgen.py', 'tools/ch3/gen.py', 'tools/ch3/font.py', 'tools/ch4/gen.py', 'tools/ch5/gen.py'];   // 和 gen-worker.js 的 GEN_FILES 一樣
const TERSER = { compress: true, mangle: true, toplevel: false, format: { ascii_only: false, comments: false } };
const size = f => fs.statSync(`${OUT}/${f}`).size;
let before = 0, after = 0;
const log = (f, a) => { const b = size(f); before += a; after += b; console.log(`${f}: ${a} -> ${b}`); };

for (const f of JS) {
  const p = `${OUT}/${f}`, a = size(f), r = await terser(fs.readFileSync(p, 'utf8'), TERSER);
  fs.writeFileSync(p, r.code); log(f, a);
}
{
  const p = `${OUT}/index.html`, a = size('index.html');
  fs.writeFileSync(p, await html(fs.readFileSync(p, 'utf8'), { removeComments: true, minifyCSS: true, minifyJS: TERSER }));
  log('index.html', a);
}
const pa = PY.map(size);
execFileSync('python3', ['tools/strip_py.py', ...PY.map(f => `${OUT}/${f}`)], { stdio: 'inherit' });
PY.forEach((f, i) => { before += pa[i]; after += size(f); });
console.log(`game files: ${before} -> ${after} bytes`);
