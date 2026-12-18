# 桌面版（Steam）用的 Python：原生 MicroPython

網頁版照舊用 Pyodide（從 CDN 即時下載）。桌面版改用原生的 MicroPython（約 880 KB），和遊戲一起打包，不用連網。
engine.py、tools/levelgen.py 和產生器兩邊共用同一份；MicroPython 缺的東西在這裡補齊。

- `micropython/`：官方 MicroPython 1.29.0 + `cic.patch`（C 補上 `int.bit_length`、`math.hypot`，hypot 照抄 CPython 的演算法，結果逐位元一樣）
  + `variant/`（開 `next(it, 預設)`、zlib 壓縮、可改 builtins）。`sh desktop/micropython/build.sh` 編出來。
- `runtime/boot.py`：先跑這支。`compile()` 收到 ast 節點時寫回原始碼再編；把玩家程式裡的 print、sorted 這些內建名字改名（網頁版的 exec 碰不到它們）。
- `runtime/lib/`：MicroPython 沒有或不夠的模組。`ast.py` 是遊戲語法的剖析器（節點、欄位、行號和 CPython 3.12 一樣），
  `random.py` 和 CPython 的 Mersenne Twister 逐位元一樣，另有 operator、base64、zlib、hashlib、json、collections、os.path、importlib.util。

## 檢查（都要在專案根目錄跑）

    python3 -I desktop/tests/ast_check.py corpus.json                         # 剖析器 vs CPython ast
    python3 -I desktop/tests/make_cases.py cases.json                          # CPython 跑 59 題 × 3 份作者解（轉成 JSON lines 給下一支）
    MICROPYPATH=desktop/runtime/lib:. micropython -X heapsize=1024M desktop/tests/run_cases.py cases.jsonl
    node desktop/tests/levelgen_calls.mjs > calls.jsonl
    MICROPYPATH=desktop/runtime/lib:. micropython -X heapsize=1024M desktop/tests/levelgen_check.py calls.jsonl

2026-12-18 結果：177 筆判題的大小、步數、輸出、誤差全部和 CPython 一樣；71 筆產生器指紋全部一樣。
速度還要改：作者解總共 CPython 51 秒、MicroPython 267 秒，慢在 engine 每個運算都要呼叫的計步函式。

engine.py 為了 MicroPython 改的地方（CPython 上行為不變）：不用 `{**d}`、`bytes.ljust`，`dict(per.items())`，沒有 dis 時跳過 bytecode 檢查。
