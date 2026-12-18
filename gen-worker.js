// 即時產生題目資料用的 Web Worker：自己載一份 Pyodide，跑 tools/levelgen.py（第三、四章的產生器、第一二章的作者解、劇情題自己的 decoder）。
// 大的題目要算一兩秒，放在這裡畫面不會凍住。載不起來時畫面改用自己那份 Pyodide 算（index.html 的 genPacked）。
importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js');
const GEN_FILES = ['engine.py', 'tools/levelgen.py', 'tools/ch3/gen.py', 'tools/ch3/font.py', 'tools/ch4/gen.py', 'tools/ch5/gen.py'];
const ready = (async () => {
  const py = await loadPyodide();
  for (const f of GEN_FILES) {
    const r = await fetch(f, { cache:'no-cache' }); if (!r.ok) throw new Error(`${f}: ${r.status}`);
    py.FS.mkdirTree('/game/' + f.slice(0, f.lastIndexOf('/') + 1)); py.FS.writeFile('/game/' + f, await r.text());
  }
  py.runPython("import sys\nsys.path[:0] = ['/game', '/game/tools']\nimport levelgen");
  return py.globals.get('levelgen');
})();
ready.catch(e => postMessage({ fail:String(e?.message ?? e) }));
onmessage = async e => {
  const { key, fn, args } = e.data;   // fn：levelgen 的 make 或 make_text
  let lg;
  try { lg = await ready; } catch { return; }   // 已經回報 fail，畫面會自己算
  try { postMessage({ key, out:lg[fn](...args) }); }
  catch (err) { postMessage({ key, err:String(err?.message ?? err) }); }
};
