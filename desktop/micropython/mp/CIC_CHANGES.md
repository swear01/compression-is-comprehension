# 和官方 MicroPython 1.29.0 不同的地方

起點：官方 v1.29.0（commit 0fd6c573e），只留 unix／windows port 編譯要用的檔案。之後每個修正：

- py: add int.bit_length and math.hypot (CPython's vector_norm algorithm, bit-identical results)
- py: grow list extend, bytearray append/extend and vstr geometrically
- py/objlist: stable merge sort that calls key() once per item, like CPython
- py/map: dicts keep insertion order like CPython 3.7+; popitem pops the last item
- py/objset: follow CPython 3.12 setobject.c; hash() as CPython on 32-bit
- ports/unix: add cic variant (no _thread, -O2, next(it, default), overridable builtins)
- py: float repr, str.format, % and round() exactly as CPython; correctly rounded float parsing
- py: exact int/float comparisons, correctly rounded int->float and int/int
- py/gc: 1-block allocation fast path; helper telling heap-head pointers apart
- py/runtime: float fast path in mp_binary_op for float/float and float/small-int
- py/qstr: hash index over all qstrs (lookup was a linear scan of dynamic pools)
- py: extended slices (step != 1) for str, bytes, tuple, bytearray; cached char index makes str s[i], len, find O(1) on long strings
- ports/unix/cic: freeze nothing and drop ssl/btree/ffi/socket/vfs so the branch builds without submodules (600 KB stripped)

之後直接改 repo 裡的 mp/（2026-12-18 起）：

- 直譯器迴圈裡的快速路徑（參考 PocketPy）：小整數和小整數、浮點數和浮點數（或可精確換算的小整數）的加減乘除、比較、位元運算、`//`、`%` 不再呼叫 mp_binary_op；串列／tuple 用小整數索引直接取值、存值（vm.c）
- 浮點數物件配置走一塊的快速路徑（gc.c cic_gc_alloc1）
- 全域／內建名字查詢快取（runtime.c mp_load_global，256 格；只在當作 globals 用的字典增刪名字、重排、gc 時失效）
- 名字雜湊直接查表（qstr.c）；新字串只算一次雜湊，太長的字串不查 qstr
- 多塊配置：每種大小記住「之前沒有夠長的空位」的位置；heap 摘要表（每 256 塊一個 byte）讓搜尋跳過整段已滿的區域（gc.c）
- 和 CPython 一樣：2 的次方附近的浮點數 repr 取最短（例如 2**-24）；bool & | ^ bool 是 bool；移位次數超大時 `>>` 給 0／-1、負的給 ValueError
- 新版計步（engine.py lean 模式）要的：`sys._getframe`（modsys.c；bc.h 的 code_state 串成鏈，objfun.c／objgenerator.c 進出時接上）、`sys._linemap`（frame 和 traceback 的行號換回原本的行，objexcept.c）、`{**d}`（grammar.h、compile.c，用 dict.update 展開）
- 全域名字快取改成在直譯器迴圈裡直接檢查（runtime.h cic_load_global_cached），LOAD_NAME 在模組層也用；`type(x)` 直接回傳型別；小整數和大整數比較不走 mpz 比較（vm.c）
- 和 CPython 一樣：`x in range(...)` 對整數直接算（objrange.c）；`for x in range(...)` 的編譯最佳化只留給 viper（它只看名字，玩家自己定義的 range 會被跳過，compile.c）；tuple／list 重複次數太大時丟 MemoryError（objtuple.c、objlist.c）
- 和 CPython 一樣：globals 裡有 `__builtins__` 字典時，內建名字只從它找（engine 給 `{}`，玩家碰不到 print、str……；runtime.c）；NameError 訊息 `name 'x' is not defined`
- 因此和官方測試不同：opt_level_lineno、heapalloc_exc_compressed_emg_exc（NameError 的字）；heapalloc、heapalloc_yield_from（鎖住 heap 時 range 迴圈要配置記憶體，只有微控制器的中斷會用到）
- 上架前和 CPython 對齊（2026-12-18 午夜）：
  - 錯誤訊息照 CPython 的字句（runtime.c cic_raise_binop_type／cic_raise_zero_division、obj.c cic_get_index、bc.c 參數個數、objlist.c、objint.c、objfloat.c、parsenum.c）
  - RecursionError、UnboundLocalError（objexcept.c）；遞迴深度照 CPython 數（bc.h cic_frame_enter，上限 1000，`sys.setrecursionlimit`）；
    沒有值的區域變數報出名字：編譯時把每個 slot 的名字存在一張表（emitbc.c → objfun.c cic_set_local_names，函式物件不變大）
  - unix main.c：CIC_BIG_STACK 時在 64 MB 堆疊的執行緒上跑（C 層的深遞迴不會撐爆）
  - `int()`／`float()` 認得 Unicode 數字和空白、底線規則和 4300 位數上限（parsenum.c、mpz.c、objint_mpz.c）；repr 跳脫不可見字元（objstrunicode.c，表由 python3.12 產生）
  - range 超過 64 位元：step 為 0 代表「大 range」，start 指向 (start, stop, step, len) tuple（objrange.c，range 物件大小不變）；range 用值比較相等
  - `sys._linemap` 跟著每次編譯的 module context 走（compile.c、modsys.c），巢狀編譯不會蓋掉；exec 程式碼物件時用新的 context（builtinevex.c，前一次 exec 的函式不會共用到後一次的 globals）
  - frame 的 `f_locals`（modsys.c）：模組層是 globals，函式是 slot 名字表對到的值（cell 解開）
  - 效能教訓：range、函式物件多一個欄位就會從 2 塊變 3 塊 gc 配置，判題慢 5 倍，所以新資訊都放在旁邊的表
  - 因此和官方測試不同的：extreme_exc（RecursionError）、stress/recursive_data、recursive_iternext（堆疊夠深，不會丟錯，heap 先用完）

分支時期改過的檔案（之後的見 git log desktop/micropython/mp）：

     ports/unix/variants/cic/mpconfigvariant.h  |    8 +
     ports/unix/variants/cic/mpconfigvariant.mk |   18 +
     py/formatfloat.c                           |   95 +++
     py/gc.c                                    |   28 +
     py/gc.h                                    |    1 +
     py/map.c                                   |  174 +++--
     py/modbuiltins.c                           |   21 +
     py/modmath.c                               |   43 ++
     py/mpprint.c                               |   10 +-
     py/mpz.c                                   |   46 +-
     py/obj.h                                   |    2 +
     py/objarray.c                              |   25 +-
     py/objdict.c                               |   13 +-
     py/objfloat.c                              |    5 +
     py/objint.c                                |   27 +
     py/objint.h                                |    5 +
     py/objint_mpz.c                            |  118 ++-
     py/objlist.c                               |  101 ++-
     py/objset.c                                | 1147 +++++++++++++++++++++-------
     py/objstr.c                                |   16 +-
     py/objstr.h                                |    2 +
     py/objstrunicode.c                         |  141 +++-
     py/objtuple.c                              |    7 +-
     py/parsenum.c                              |   23 +
     py/qstr.c                                  |   74 ++
     py/runtime.c                               |   57 ++
     py/sequence.c                              |    8 +
     py/vstr.c                                  |    6 +-
     28 files changed, 1787 insertions(+), 434 deletions(-)
