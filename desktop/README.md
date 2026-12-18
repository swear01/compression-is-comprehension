# 桌面版（Steam）用的 Python：原生 MicroPython

網頁版照舊用 Pyodide（從 CDN 即時下載）。桌面版改用原生的 MicroPython（約 1 MB），和遊戲一起打包，不用連網。
engine.py、tools/levelgen.py 和產生器兩邊共用同一份；MicroPython 缺的東西在這裡補齊。

- `micropython/`：官方 MicroPython 1.29.0 + `cic.patch` + `variant/`。`sh desktop/micropython/build.sh` 編出來（會下載 MicroPython 和 miniz 原始碼）。
  `cic.patch` 改的地方：
  - 補上 `int.bit_length`、`math.hypot`（照抄 CPython 的演算法，結果逐位元一樣）。
  - **字典照插入順序**（和 CPython 3.7+ 一樣；原本照雜湊位置）。產生器 4-4 用 `for c, G in lat.items()` 抽亂數，順序不同就整關不一樣；玩家程式也常走訪字典。`popitem()` 也改成拿最後一個。
  - **`sort`／`sorted` 是穩定的，key 每個元素只叫一次**（和 CPython 一樣；原本是不穩定的 quicksort，每次比較都叫 key）。同分的項目順序會影響玩家的輸出。
  - 字典的雜湊表最多 2/3 滿（原本塞滿才擴充，每次找不到的名字（例如 `min`、`max` 先找模組全域）都要掃過整張表）。
  - `lst += [...]`、`bytearray +=`／`append`、組長字串（json.dumps）改成按比例長大（原本一次只多 4～16 格，長的時候變 O(n²)）。
  - `variant/`：開 `next(it, 預設)`、可改 builtins；關掉 `_thread`（遊戲用不到，開著每次配置記憶體都要上鎖）；用 -O2 編（官方 -Os）。
- `micropython/cicmeter/ciczlib.c`：用 miniz（MIT）做 zlib 壓縮、解壓（`_ciczlib`），速度和壓縮率和 CPython 的 zlib 同級；+24 KB。
- `micropython/cicmeter/cicrandom.c`：和 CPython 一樣的 Mersenne Twister（random、getrandbits、gauss），`lib/random.py` 有它就用。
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

2026-12-18 結果（Linux x64）：177 筆判題的大小、步數、輸出、誤差全部和 CPython 一樣；71 筆產生器指紋全部一樣；
MicroPython 自己的測試（basics、float、misc）622/623 過（沒過的是 help(int) 多列了 bit_length）。
速度：177 筆作者解 CPython 3.13 共 51 秒、MicroPython 33 秒（計步改成 C 之前是 267 秒）。

### 關卡產生器為什麼比較慢

全部產生一次：CPython 2.2 秒，MicroPython 原本 26 秒，現在 4.4 秒（最慢 3-18 的 0.9 秒）。用 callgrind 逐函式量出來的原因和處理：

| 原因 | 處理 |
|---|---|
| `img += [r, g, b]` 每次串列只多 4 格，3-18 有一半時間在搬 196K 格的大串列 | patch：按比例長大 |
| 模組的雜湊表塞滿才擴充，`min`、`int`、`round` 這些內建名字每次都要掃整張全域表 | patch：最多 2/3 滿 |
| MicroPython 的 zlib 壓縮是暴力搜尋（49 KB 要 1.2 秒，幾乎沒壓小） | 換成 miniz（49 KB 約 3 ms） |
| json.dumps 組長字串每次只多 16 bytes | patch：按比例長大 |
| 字串是 UTF-8，`s[i:j]` 每次都要從頭數，長字串切片變成 O(n²) | `levelgen.pack_dec` 改成逐 byte 取 bits（結果一樣） |
| 亂數原本用純 Python 寫 | Mersenne Twister 和 gauss 改成 C |
| `_thread` 開著，每次配置記憶體都上鎖 | 關掉，浮點數迴圈快約 25% |

浮點數本身：MicroPython 每個浮點數都配置一塊記憶體，但量起來配置只佔浮點數迴圈的 3 成，換成不用配置的 nan-boxing 只快 1 成又會當掉，
所以不是主因。剩下的差距是直譯器本身（CPython 3.12 之後有專門化的指令），產生器的計算 MicroPython 仍約是 CPython 的 2 倍。
桌面版之後第一次產生完就存檔（用指紋檢查），之後直接讀。

玩家手寫的長 pack 字串（`pack[i]`）也會碰到 O(n) 的字串索引：幾千字沒感覺，幾十萬字會變慢。

## 接下來的路線（還沒做）

- **殼**：Tauri（sidecar）和 Neutralino（extension）都可以開 `micropython runtime/main.py` 當子程序，
  畫面把網頁版 judge-worker.js／gen-worker.js 的 postMessage 換成寫 stdin、讀 stdout。殼的部分各放在 `desktop/tauri/`、`desktop/neutralino/`。
- **平台**：Linux、macOS 用 `micropython/build.sh`（unix port）；Windows 用 MicroPython 的 windows port（MinGW），
  套同一份 `cic.patch` 和 `cicmeter/`。Steam Deck 跑 Linux 版。三個平台都要跑 `tests/run_cases.py`、`tests/levelgen_check.py`。
- **存檔**：localStorage 改成應用程式資料夾裡的 JSON 檔（Windows `%APPDATA%`、macOS `~/Library/Application Support`、
  Linux `~/.local/share`），Steam 的 Auto-Cloud 只要在後台設這個路徑。
- **產生器快取**：第一次算完的關卡資料存在同一個資料夾，用 levels.js 的 `gen.sha` 檢查，版本變了就重算。

還和 CPython 不一樣、沒修的：集合（set）的走訪順序（CPython 的雜湊和探測方式不同），玩家程式走訪整數集合時輸出順序可能不同。

engine.py 為了 MicroPython 改的地方（CPython 上行為不變）：不用 `{**d}`、`bytes.ljust`，`dict(per.items())`，沒有 dis 時跳過 bytecode 檢查，有 `_cicmeter` 時計步用 C 版。
