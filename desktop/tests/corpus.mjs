// 收集 levels.js、easy.js、tools/stars/ 裡所有看起來像程式的字串，給 ast_check.py 比對剖析器。用法：node desktop/tests/corpus.mjs > corpus.json
import fs from 'fs';
const R = process.argv[2] ?? '.';   // 專案根目錄
const LEVELS = new Function(fs.readFileSync(R+'/levels.js','utf8')+';return LEVELS')();
const EASY = new Function(fs.readFileSync(R+'/easy.js','utf8')+';return EASY')();
const out = new Set();
const walk = v => { if (typeof v === 'string') { if (v.includes('\n') && /[=:(]/.test(v) && v.length < 200000) out.add(v); } else if (v && typeof v === 'object') Object.values(v).forEach(walk); };
walk(LEVELS); walk(EASY);
for (const d of fs.readdirSync(R+'/tools/stars')) { const p = R+'/tools/stars/'+d; if (fs.statSync(p).isDirectory()) for (const f of fs.readdirSync(p)) if (f.endsWith('.json')) walk(JSON.parse(fs.readFileSync(p+'/'+f,'utf8'))); }
process.stdout.write(JSON.stringify([...out]));
