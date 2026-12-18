# CIC 桌面版：unix port 的 standard 再加上 engine.py 要的東西。

# 不凍結任何模組（asyncio、mip、ssl 都用不到，也不用 micropython-lib 子模組）
FROZEN_MANIFEST =
# 遊戲只用一條執行緒；開著 _thread 時每次配置記憶體都要上鎖（浮點數運算約慢 25%）
MICROPY_PY_THREAD = 0
# 官方預設 -Os（為了小）；-O2 大 90 KB、快約 10%
COPT = -O2 -DNDEBUG -fdata-sections -ffunction-sections
# 主程式跑在 64 MB 堆疊的執行緒上（遞迴 1000 層、很深的巢狀串列都放得下，Windows 主執行緒只有 1 MB）
CFLAGS_EXTRA += -DCIC_BIG_STACK=67108864
LDFLAGS_EXTRA += -lpthread
# 遊戲用不到的模組關掉：不需要子模組（mbedtls、berkeley-db、libffi），執行檔也更小
MICROPY_PY_SSL = 0
MICROPY_PY_BTREE = 0
MICROPY_PY_FFI = 0
MICROPY_PY_SOCKET = 0
MICROPY_PY_TERMIOS = 0
MICROPY_USE_READLINE = 0
MICROPY_VFS_FAT = 0
MICROPY_VFS_LFS1 = 0
MICROPY_VFS_LFS2 = 0
