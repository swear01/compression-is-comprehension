# 桌面版（Steam）用的 Python：原生 MicroPython

網頁版照舊用 Pyodide（從 CDN 即時下載）。桌面版改用原生的 MicroPython（約 880 KB），和遊戲一起打包，不用連網。
engine.py、tools/levelgen.py 和產生器兩邊共用同一份；MicroPython 缺的東西在這裡補齊。

- `micropython/`：官方 MicroPython 1.29.0 + `cic.patch`（C 補上 `int.bit_length`、`math.hypot`，hypot 照抄 CPython 的演算法，結果逐位元一樣）
  + `variant/`（開 `next(it, 預設)`、zlib 壓縮、可改 builtins）。`sh desktop/micropython/build.sh` 編出來。
- `micropython/cicmeter/`：engine 計步函式（_t、_op、_cmp、_many……）的 C 版。engine.py 找得到 `_cicmeter` 就用它（網頁版沒有，照舊用 Python 版）。
  規則逐條照抄 engine.py，改 engine 的計步規則時這裡要一起改，run_cases.py 會抓到對不上的地方。
- `runtime/boot.py`：先跑這支。`compile()` 收到 ast 節點時寫回原始碼再編；把玩家程式裡的 print、sorted 這些內建名字改名（網頁版的 exec 碰不到它們）。
- `runtime/lib/`：MicroPython 沒有或不夠的模組。`ast.py` 是遊戲語法的剖析器（節點、欄位、行號和 CPython 3.12 一樣），
  `random.py` 和 CPython 的 Mersenne Twister 逐位元一樣，另有 operator、base64、zlib、hashlib、json、collections、os.path、importlib.util。

## 檢查（都要在專案根目錄跑）

    python3 -I desktop/tests/ast_check.py corpus.json                         # 剖析器 vs CPython ast
    python3 -I desktop/tests/make_cases.py cases.json                          # CPython 跑 59 題 × 3 份作者解（轉成 JSON lines 給下一支）
    MICROPYPATH=desktop/runtime/lib:. micropython -X heapsize=1024M desktop/tests/run_cases.py cases.jsonl
    node desktop/tests/levelgen_calls.mjs > calls.jsonl
    MICROPYPATH=desktop/runtime/lib:. micropython -X heapsize=1024M desktop/tests/levelgen_check.py calls.jsonl

2026-12-18 結果（Linux x64）：177 筆判題的大小、步數、輸出、誤差全部和 CPython 一樣；71 筆產生器指紋全部一樣。
速度：177 筆作者解 CPython 3.13 共 51 秒、MicroPython 51 秒（計步改成 C 之前是 267 秒）。
產生器比較慢：CPython 4 秒、MicroPython 29 秒（最慢 3-14 的 5.5 秒）；桌面版可以第一次算完存檔，之後直接讀。
上萬個元素的 list 常數（幾乎只有測試會這樣寫）剖析要幾秒。

engine.py 為了 MicroPython 改的地方（CPython 上行為不變）：不用 `{**d}`、`bytes.ljust`，`dict(per.items())`，沒有 dis 時跳過 bytecode 檢查，有 `_cicmeter` 時計步用 C 版。
