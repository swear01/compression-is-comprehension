# 桌面版的 Python 入口：殼（Tauri 的 sidecar 或 Neutralino 的 extension）開一個 MicroPython 跑這支，用 stdin／stdout 一行一個 JSON 溝通。
#   micropython -X heapsize=1024M desktop/runtime/main.py <遊戲根目錄>      （MICROPYPATH 要含 desktop/runtime/lib）
# 收：{"id": 1, "fn": "judge", "args": [...]}      fn 是 engine 的 judge、measure，或 levelgen 的 make、make_text、easy_pack
# 回：{"id": 1, "out": 函式回傳的字串}  或  {"id": 1, "err": "錯誤訊息"}
# 啟動好會先印一行 {"ready": true}。網頁版的 judge-worker.js／gen-worker.js 呼叫的就是這幾個函式，參數一樣。
import sys, json
ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
sys.path.insert(0, ROOT + '/desktop/runtime'); sys.path.insert(0, ROOT + '/tools'); sys.path.insert(0, ROOT)
import boot, engine, levelgen
# 網頁版的 judge 由 JS 直接呼叫，是第 1 層；這裡多了本模組這一層，所以上限加 1，玩家的遞迴層數才和網頁版一樣
sys.setrecursionlimit(1001)

FN = {'judge': engine.judge, 'measure': engine.measure,
      'make': levelgen.make, 'make_text': levelgen.make_text, 'easy_pack': levelgen.easy_pack}


def send(obj):
    sys.stdout.write(json.dumps(obj) + '\n')
    try: sys.stdout.flush()
    except AttributeError: pass


send({'ready': True})
while True:
    line = sys.stdin.readline()
    if not line: break
    if not line.strip(): continue
    rid = None
    try:
        req = json.loads(line); rid = req.get('id')
        send({'id': rid, 'out': FN[req['fn']](*req.get('args', []))})
    except Exception as e:
        send({'id': rid, 'err': type(e).__name__ + ': ' + str(e)})
