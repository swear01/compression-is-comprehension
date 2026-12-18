# 桌面版（Steam）用的 Python：原生 MicroPython

網頁版照舊用 Pyodide（從 CDN 即時下載）。桌面版改用原生的 MicroPython（約 880 KB），和遊戲一起打包，不用連網。
engine.py、tools/levelgen.py 和產生器兩邊共用同一份；MicroPython 缺的東西在這裡補齊。

- `micropython/`：官方 MicroPython 1.29.0 + `cic.patch`（C 補上 `int.bit_length`、`math.hypot`，hypot 照抄 CPython 的演算法，結果逐位元一樣）
  + `variant/`（開 `next(it, 預設)`、zlib 壓縮、可改 builtins）。`sh desktop/micropython/build.sh` 編出來。
- `micropython/cicmeter/cicrandom.c`：和 CPython 一樣的 Mersenne Twister（random、getrandbits、gauss），`lib/random.py` 有它就用。
- `micropython/cicmeter/cicmeter.c` 另有 `zlib_stored`：不壓縮的 zlib 格式，`lib/zlib.py` 的 compress 用它。
- `micropython/cicmeter/`：engine 計步函式（_t、_op、_cmp、_many……）的 C 版。engine.py 找得到 `_cicmeter` 就用它（網頁版沒有，照舊用 Python 版）。
  規則逐條照抄 engine.py，改 engine 的計步規則時這裡要一起改，run_cases.py 會抓到對不上的地方。
- `runtime/main.py`：殼呼叫的入口。一行一個 JSON：`{"id", "fn", "args"}` → `{"id", "out"}`／`{"id", "err"}`，
  fn 是 judge、measure、make、make_text、easy_pack（和網頁版 worker 呼叫的一樣）。
- `runtime/boot.py`：先跑這支。`compile()` 收到 ast 節點時寫回原始碼再編；把玩家程式裡的 print、sorted 這些內建名字改名（網頁版的 exec 碰不到它們）。
- `runtime/lib/`：MicroPython 沒有或不夠的模組。`ast.py` 是遊戲語法的剖析器（節點、欄位、行號和 CPython 3.12 一樣），
  `random.py` 和 CPython 的 Mersenne Twister 逐位元一樣，另有 operator、base64、zlib、hashlib、json、collections、os.path、importlib.util。

## 檢查（都要在專案根目錄跑）

    node desktop/tests/corpus.mjs > corpus.json                                # levels.js、easy.js、作者解裡所有的程式
    python3 -I desktop/tests/ast_check.py corpus.json                         # 剖析器 vs CPython ast
    python3 -I desktop/tests/make_cases.py cases.jsonl                         # CPython 跑 59 題 × 3 份作者解
    MICROPYPATH=desktop/runtime/lib:. micropython -X heapsize=1024M desktop/tests/run_cases.py cases.jsonl
    node desktop/tests/levelgen_calls.mjs > calls.jsonl
    MICROPYPATH=desktop/runtime/lib:. micropython -X heapsize=1024M desktop/tests/levelgen_check.py calls.jsonl

2026-12-18 結果（Linux x64）：177 筆判題的大小、步數、輸出、誤差全部和 CPython 一樣；71 筆產生器指紋全部一樣。
速度：177 筆作者解 CPython 3.13 共 51 秒、MicroPython 51 秒（計步改成 C 之前是 267 秒）。

### 關卡產生器為什麼比較慢

全部產生一次：CPython 2.2 秒，MicroPython 原本 26 秒，現在 10.6 秒（最慢 3-18 的 2.4 秒）。原因和處理：

| 原因 | 處理 |
|---|---|
| MicroPython 的 zlib 壓縮很慢，而且幾乎壓不小（49 KB 要 1.2 秒） | pack 只在遊戲裡傳一下就解開，改存不壓縮的 zlib 格式（C 的 `zlib_stored`） |
| 字串是 UTF-8，`s[i:j]` 每次都要從頭數，長字串切片變成 O(n²) | `levelgen.pack_dec` 改成逐 byte 取 bits（結果一樣） |
| 亂數原本用純 Python 寫 | Mersenne Twister 和 gauss 改成 C |
| 剩下的：浮點數每算一次都要配置記憶體（CPython 有重複利用），3-14、3-16、3-18 的地形大量浮點運算 | 沒辦法從 MicroPython 本身改；桌面版第一次產生完就存檔（用指紋檢查），之後直接讀 |

玩家手寫的長 pack 字串（`pack[i]`）也會碰到 O(n) 的字串索引：幾千字沒感覺，幾十萬字會變慢。

## 接下來的路線（還沒做）

- **殼**：Tauri（sidecar）和 Neutralino（extension）都可以開 `micropython runtime/main.py` 當子程序，
  畫面把網頁版 judge-worker.js／gen-worker.js 的 postMessage 換成寫 stdin、讀 stdout。殼的部分各放在 `desktop/tauri/`、`desktop/neutralino/`。
- **平台**：Linux、macOS 用 `micropython/build.sh`（unix port）；Windows 用 MicroPython 的 windows port（MinGW），
  套同一份 `cic.patch` 和 `cicmeter/`。Steam Deck 跑 Linux 版。三個平台都要跑 `tests/run_cases.py`、`tests/levelgen_check.py`。
- **存檔**：localStorage 改成應用程式資料夾裡的 JSON 檔（Windows `%APPDATA%`、macOS `~/Library/Application Support`、
  Linux `~/.local/share`），Steam 的 Auto-Cloud 只要在後台設這個路徑。
- **產生器快取**：第一次算完的關卡資料存在同一個資料夾，用 levels.js 的 `gen.sha` 檢查，版本變了就重算。

engine.py 為了 MicroPython 改的地方（CPython 上行為不變）：不用 `{**d}`、`bytes.ljust`，`dict(per.items())`，沒有 dis 時跳過 bytecode 檢查，有 `_cicmeter` 時計步用 C 版。
