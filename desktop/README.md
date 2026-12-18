# 桌面版（Steam）用的 Python：原生 MicroPython

網頁版照舊用 Pyodide（從 CDN 即時下載）。桌面版改用原生的 MicroPython（600 KB），和遊戲一起打包，不用連網。
engine.py、tools/levelgen.py 和產生器兩邊共用同一份；MicroPython 缺的東西在這裡補齊。

- `micropython/`：`sh desktop/micropython/build.sh` 編出來（只下載 miniz，約 20 秒，600 KB）。
  **MicroPython 原始碼直接放在 `micropython/mp/`**（官方 1.29.0，去掉用不到的移植和子模組，7 MB，MIT 授權照舊），
  main 一直帶著它，之後要編 Windows、macOS 版都從這裡編。改過的地方和檔案列在 `mp/CIC_CHANGES.md`：
  - 補上 `int.bit_length`、`math.hypot`（照抄 CPython 的演算法，結果逐位元一樣）。
  - **字典照插入順序**，`popitem()` 拿最後一個（和 CPython 3.7+ 一樣）。產生器 4-4 靠它。
  - **`sort`／`sorted` 穩定，key 每個元素只叫一次**。
  - **集合（set／frozenset）整個照 CPython 3.12 的 setobject.c 重寫**：同樣的雜湊（`hash()` 也是）、探測、擴充和刪除，
    走訪順序、`pop()`、`repr` 都和網頁版一樣。網頁版 Pyodide 是 32 位元的 CPython，雜湊用 2³¹−1，所以這裡也照 32 位元算
    （桌面原生 64 位元 CPython 反而和網頁版不同）。字串的雜湊在 CPython 每次開網頁都隨機，所以字串集合的順序本來就不固定。
  - **浮點數輸出、解析和 CPython 一樣**：`repr` 用最短且能還原的位數，`round(x, n)`、`%.6f`、`format` 的 e／f／g／%，
    `float("…")` 改用 C 函式庫的 strtod（正確捨入）。原本約 2% 的浮點數印出來和 CPython 不同，`round(x, 3)` 有 6% 不同。
  - **整數和浮點數之間精確**：大整數轉浮點數、整數相除 `a / b`、整數和浮點數比大小都正確捨入，太大時丟 OverflowError（和 CPython 一樣）。
  - **步進切片**：`s[::2]`、`s[::-1]` 等對 str、bytes、tuple、bytearray 都能用（原本丟 NotImplementedError）。
  - 速度：字典最多 2/3 滿；串列、bytearray、字串緩衝按比例長大；qstr（名字）查表改成雜湊索引（原本線性搜尋，`str(i)` 慢 5 倍）；
    gc 配置一塊的快速路徑；浮點數加減乘除比較的快速路徑；**長字串的 `s[i]`、`len(s)`、`find` 從 O(n) 變 O(1)**
    （UTF-8 字串每次索引都要從頭數；現在對最近用到的 8 個長字串記住每 64 個字的位置）。
  - **新版計步（lean，以區塊收費）需要的**：`sys._getframe`（f_lineno、f_code、f_back）、`sys._linemap`
    （插樁後寫回的原始碼行號會錯開，frame 和 traceback 換回原本的行號，和 CPython 直接編譯語法樹一樣）、`{**d}` 字典展開。
  - 速度（2026-12-18 深夜，配合新版計步）：全域名字查詢快取直接在直譯器迴圈裡檢查；`type(x)` 不走一般的呼叫；
    小整數和大整數比大小（engine 的 `-2**62 < x < 2**62` 檢查，2⁶² 剛好超出 MicroPython 的小整數）直接看大整數的位數和正負。
  - `cic` variant：開 `next(it, 預設)`、可改 builtins；關掉 `_thread`、ssl、btree、ffi、socket、檔案系統這些用不到的模組（不需要子模組，執行檔小一半）；-O2。
- `micropython/cicmeter/ciczlib.c`：用 miniz（MIT）做 zlib 壓縮、解壓（`_ciczlib`），速度和壓縮率和 CPython 的 zlib 同級；+24 KB。
- `micropython/cicmeter/cicrandom.c`：和 CPython 一樣的 Mersenne Twister（random、getrandbits、gauss），`lib/random.py` 有它就用。
- `micropython/cicmeter/`：計步用到的 C 版。新版 engine.py 找得到 `_cicmeter` 就用它的 `scan`、`size`（網頁版沒有，照舊用 Python 版）；
  規則逐條照抄 engine.py，改 engine 的計步規則時這裡要一起改，run_cases.py 會抓到對不上的地方。
  `make`（舊版逐行計步的 _t、_op、_cmp……）是 PR 101 之前的規則，新版 engine 已經不用。
- `runtime/main.py`：殼呼叫的入口。一行一個 JSON：`{"id", "fn", "args"}` → `{"id", "out"}`／`{"id", "err"}`，
  fn 是 judge、measure、make、make_text、easy_pack（和網頁版 worker 呼叫的一樣）。
- `runtime/boot.py`：先跑這支。`compile()` 收到 ast 節點時寫回原始碼再編（每個敘述盡量留在原本那一行，錯開的行號交給 `sys._linemap` 換回）；把玩家程式裡的 print、sorted 這些內建名字改名（網頁版的 exec 碰不到它們）。
- `runtime/lib/`：MicroPython 沒有或不夠的模組。`ast.py` 是遊戲語法的剖析器（節點、欄位、行號和 CPython 3.12 一樣；
  整串非負整數的 list 一次讀完，2-6 那種 12 萬字的資料剖析快 4 倍），
  `_unicode.py`／`_unicode.bin`（250 KB，`tools/make_unicode.py` 用 CPython 3.12 產生）：`"\N{名稱}"` 跳脫和非 ASCII 變數名的 NFKC 正規化，用到才讀；
  `random.py` 和 CPython 的 Mersenne Twister 逐位元一樣，另有 operator、base64、zlib、hashlib、json、collections、os.path、importlib.util。

## 檢查（都要在專案根目錄跑）

    node desktop/tests/corpus.mjs > corpus.json                                # levels.js、easy.js、作者解裡所有的程式
    python3 -I desktop/tests/ast_check.py corpus.json                         # 剖析器 vs CPython ast
    python3 -I desktop/tests/make_cases.py cases.jsonl                         # CPython 跑每一題 × 3 份作者解（目前 201 筆）
    MICROPYPATH=desktop/runtime/lib:. micropython -X heapsize=1024M desktop/tests/run_cases.py cases.jsonl
    node desktop/tests/levelgen_calls.mjs > calls.jsonl
    MICROPYPATH=desktop/runtime/lib:. micropython -X heapsize=1024M desktop/tests/levelgen_check.py calls.jsonl
    python3 -I desktop/tests/ast_mp_check.py corpus.json > a.txt               # 剖析器自己在 MicroPython 上也要一樣
    MICROPYPATH=desktop/runtime/lib:desktop/runtime micropython -X heapsize=1024M desktop/tests/ast_mp_check.py corpus.json > b.txt
    python3 -I desktop/tests/replay_check.py cases.jsonl > a.txt               # 回放除錯：把作者解改錯一個數字再回放
    MICROPYPATH=desktop/runtime/lib:. micropython -X heapsize=1024M desktop/tests/replay_check.py cases.jsonl > b.txt

關卡改過以後 cases.jsonl、calls.jsonl 要重新產生（舊的會報假的不一樣）。

2026-12-18 午夜結果（上架前補齊，Linux x64）：201 筆判題全部一樣（CPython 38.5 秒、MicroPython 38.2 秒）；產生器全部一樣；
剖析器 499 段程式樹和錯誤訊息都和 CPython 一樣，在 MicroPython 上跑也一樣；回放除錯 149 次（改錯的作者解）結果逐字一樣；
38 種會出錯的玩家程式，錯誤訊息和網頁版 Pyodide 逐字一樣。

2026-12-18 深夜（PR 115 時）：201 筆判題的大小、步數、每行步數、錯誤行號、輸出、誤差全部和 CPython 一樣；
99 筆產生器和快速體驗 pack 的指紋全部一樣；
MicroPython 自己的測試 849 個過 843 個（沒過的見下面，另一個 select_poll_fd 是這台機器的環境問題，原版也不過）。
速度：201 筆作者解 CPython 3.13 約 41 秒、MicroPython 約 45 秒（合併新版計步時是 60 秒）。

較早（舊版逐行計步）：177 筆判題全部和 CPython 一樣；71 筆產生器指紋全部一樣；
另外用亂數比對過：集合 400 組操作（和網頁版 Pyodide 逐行一樣）、10 萬個浮點數的 repr／round／format、2 萬組整數浮點數運算、
2.6 萬種切片、長中文字串的索引和 find，全部和 CPython 一樣。
MicroPython 自己的測試（basics、float、misc、unicode、micropython）750 個過 745 個，沒過的 5 個都是故意和官方不同：
help(int) 多了 bit_length、`'%.2f' % 8.8888e32` 照 CPython 印完整數字、步進切片不再丟錯、集合走訪會配置記憶體（鎖住 heap 時，只有微控制器的中斷會用到）。
速度：177 筆作者解 CPython 3.13 共 51 秒、MicroPython 18 秒（計步改成 C 之前是 267 秒）。
新版計步把大部分計步做在玩家程式裡（區塊開頭一次加），CPython 快了很多，C 版能幫的就只剩 scan、size。

| 小測試（秒） | CPython 3.13 | 我們的 MicroPython |
|---|---|---|
| 整數迴圈 | 0.14 | 0.10 |
| 浮點數迴圈 | 0.03 | 0.04 |
| 遞迴 fib | 0.02 | 0.025 |
| `str(i)` | 0.014 | 0.024（原本 0.13） |
| 長字串逐字 `s[i]` | 0.010 | 0.015（原本 36.6） |
| 關卡產生全部 | 1.9 | 3.2 |

2026-12-18 晚上用 callgrind 逐函式量，修掉的瓶頸（3-18 關卡產生的指令數 83 億 → 57 億，CPython 44 億）：

| 原因 | 處理 |
|---|---|
| 每個浮點數結果都要走一般的記憶體配置（約 105 道指令） | 一塊的快速路徑（約 50 道） |
| `min`、`int` 這些內建名字每次要查三張表 | 名字查詢快取 |
| `a + b` 每次都要呼叫很大的 mp_binary_op（光進出就 24 道指令） | 整數、浮點數的運算和串列索引直接在直譯器迴圈裡做（PocketPy 也是這樣） |
| 多塊物件（串列、長 tuple）每次都從 heap 開頭找空位，heap 大又零碎時佔了 2-6 判題 67% 的時間 | 分大小記住搜尋起點 + heap 摘要表；3-17 判題 6.7 秒 → 0.5 秒 |
| 每個新字串算兩次雜湊 | 一次 |

試過但沒用的：重複使用浮點數暫存值（`a*b + c` 的 `a*b`），配置少了 22%，但多出的檢查讓總指令變多，撤回。
剩下的差距主要是浮點數要配置記憶體。PocketPy 快在數字不用配置（每個值 16 bytes，直接放整數或浮點數），但也因此沒有大整數；
MicroPython 要做到同樣得改整個物件表示法，目前不划算。

### 有沒有更好的小 Python

試過 PocketPy 2.2（C11，約 1 MB）：速度和 CPython 差不多，但**沒有大整數**（`2000! % p` 算出 0），遊戲的計步和玩家程式都會用到，不能用。
其他找到的（Edge Python、pydantic Monty 等）缺的功能更多。MicroPython 有大整數、能嵌入、授權寬鬆，補齊後最合適；自己重寫一個 Python 是最後手段，目前不需要。

### 關卡產生器為什麼比較慢

全部產生一次：CPython 1.9 秒，MicroPython 原本 26 秒，現在 3.9 秒（最慢 3-18 的 0.74 秒）。用 callgrind 逐函式量出來的原因和處理：

| 原因 | 處理 |
|---|---|
| `img += [r, g, b]` 每次串列只多 4 格，3-18 有一半時間在搬 196K 格的大串列 | 分支：按比例長大 |
| 模組的雜湊表塞滿才擴充，`min`、`int`、`round` 這些內建名字每次都要掃整張全域表 | 分支：最多 2/3 滿 |
| MicroPython 的 zlib 壓縮是暴力搜尋（49 KB 要 1.2 秒，幾乎沒壓小） | 換成 miniz（49 KB 約 3 ms） |
| json.dumps 組長字串每次只多 16 bytes | 分支：按比例長大 |
| 字串是 UTF-8，`s[i:j]` 每次都要從頭數，長字串切片變成 O(n²) | `levelgen.pack_dec` 改成逐 byte 取 bits（結果一樣） |
| 亂數原本用純 Python 寫 | Mersenne Twister 和 gauss 改成 C |
| `_thread` 開著，每次配置記憶體都上鎖 | 關掉，浮點數迴圈快約 25% |

浮點數本身：MicroPython 每個浮點數都配置一塊記憶體，但量起來配置只佔浮點數迴圈的 3 成，換成不用配置的 nan-boxing 只快 1 成又會當掉，
所以不是主因。剩下的差距是直譯器本身（CPython 3.12 之後有專門化的指令），產生器的計算 MicroPython 仍約是 CPython 的 2 倍。
桌面版之後第一次產生完就存檔（用指紋檢查），之後直接讀。

## 和網頁版對齊的細節（2026-12-18 上架前補齊）

玩家碰得到的地方都和網頁版（Pyodide，CPython 3.12）一樣，之前列的差異都修了：

- 錯誤訊息：除以零、型別不合、索引超出、解包數量、參數個數、沒有值的區域變數、`int()`／`float()` 轉不過、超過 4300 位數的整數轉字串……字句和 CPython 一樣。
  浮點數次方溢位照 Pyodide 印 `(68, 'Result not representable')`（原生 CPython 是 34）。
- 遞迴：上限 1000、超過是 RecursionError，`sys.setrecursionlimit` 可用。主程式跑在 64 MB 堆疊的執行緒上（unix 的 main.c），
  很深的巢狀 list 比較、印出也不會撐爆 C 堆疊。Windows 版的主執行緒只有 1 MB，所以一定要保留這個執行緒（MinGW 的 winpthreads）。
- `int()`、`float()` 認得 Unicode 的十進位數字和空白；repr 會跳脫不可見字元；`range` 可以超過 64 位元。
- 回放除錯要的 `frame.f_locals` 有了（函式的區域變數從編譯器留下的名字表讀）；剖析器能寫回 try/finally，不再用 re 的 `\b`、`str.isalnum`（MicroPython 沒有）。
- 還不一樣但玩家碰不到的：list.remove／dict／set／str 方法的錯誤字句、`format()`、類別的 qualname（玩家只能用 `.append`，沒有 class）。

## 接下來的路線（還沒做）

- **殼**：Tauri（sidecar）和 Neutralino（extension）都可以開 `micropython runtime/main.py` 當子程序，
  畫面把網頁版 judge-worker.js／gen-worker.js 的 postMessage 換成寫 stdin、讀 stdout。殼的部分各放在 `desktop/tauri/`、`desktop/neutralino/`。
- **平台**：Linux、macOS 用 `micropython/build.sh`（unix port）；Windows 用 MicroPython 的 windows port（MinGW），
  用同一份 `micropython/mp/` 和 `cicmeter/`。Steam Deck 跑 Linux 版。三個平台都要跑 `tests/run_cases.py`、`tests/levelgen_check.py`。
- **存檔**：localStorage 改成應用程式資料夾裡的 JSON 檔（Windows `%APPDATA%`、macOS `~/Library/Application Support`、
  Linux `~/.local/share`），Steam 的 Auto-Cloud 只要在後台設這個路徑。
- **產生器快取**：第一次算完的關卡資料存在同一個資料夾，用 levels.js 的 `gen.sha` 檢查，版本變了就重算。

engine.py 為了 MicroPython 改的地方（CPython 上行為不變）：不用 `bytes.ljust`，`dict(per.items())`，沒有 dis 時跳過 bytecode 檢查，
例外沒有 `__traceback__` 時從印出來的 traceback 找行號，有 `_cicmeter` 時 scan、size 用 C 版。
回放除錯（`_rec`）要讀 frame 的 `f_locals`，桌面版的 `_getframe` 還不提供（回傳空字典），之後做殼時再補。
