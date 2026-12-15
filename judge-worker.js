// 判定用的 Web Worker：自己載一份 Pyodide 和 engine.py，畫面送來 judge 的參數，回傳 judge 的結果（JSON 字串）。
// 跑久了不會卡住畫面；要停止時畫面直接把這個 worker 收掉、重開一個。
importScripts('https://cdn.jsdelivr.net/pyodide/v0.27.2/full/pyodide.js');
const ready = (async () => {
  const py = await loadPyodide();
  py.runPython(await (await fetch('engine.py', { cache:'no-cache' })).text());
  postMessage({ ready:true });
  return py.globals.get('judge');
})();
ready.catch(e => postMessage({ fail:String(e?.message ?? e) }));
onmessage = async e => {
  const { id, args } = e.data;
  let judge;
  try { judge = await ready; } catch { return; }   // 載不起來已經回報 fail，畫面會改在自己那邊判定
  try { postMessage({ id, out:judge(...args) }); }
  catch (err) { postMessage({ id, err:String(err?.message ?? err) }); }
};
