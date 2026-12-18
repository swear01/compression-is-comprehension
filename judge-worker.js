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
  const { id, args, dbg } = e.data;
  let judge;
  try { judge = await ready; } catch { return; }   // 載不起來已經回報 fail，畫面會改在自己那邊判定
  try {
    // 4-9：第一次 infer 先回權重，WebGPU 算完帶像素重跑；沒有 GPU 或失敗就傳 null 走 CPU
    if (dbg) return postMessage({ id, out:judge(...args, null, dbg) });   // 回放：只重跑出事前那一段，4-9 走 CPU
    const level = JSON.parse(args[0]);
    if (level.id !== '4-9' || !self.navigator?.gpu) return postMessage({ id, out:judge(...args) });
    const first = judge(...args, 'request'), req = JSON.parse(first);
    if (!req.weights) return postMessage({ id, out:first });
    let pixels = null;
    try { if (!self.inferGPU) importScripts('infer.js'); pixels = await self.inferGPU(req, level.image) ?? null; } catch {}
    postMessage({ id, out:judge(...args, pixels) });
  }
  catch (err) { postMessage({ id, err:String(err?.message ?? err) }); }
};
