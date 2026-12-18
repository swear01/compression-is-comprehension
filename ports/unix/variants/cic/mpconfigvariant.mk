# CIC 桌面版：unix port 的 standard 再加上 engine.py 要的東西。

FROZEN_MANIFEST ?= $(VARIANT_DIR)/manifest.py
# 遊戲只用一條執行緒；開著 _thread 時每次配置記憶體都要上鎖（浮點數運算約慢 25%）
MICROPY_PY_THREAD = 0
# 官方預設 -Os（為了小）；-O2 大 90 KB、快約 10%
COPT = -O2 -DNDEBUG -fdata-sections -ffunction-sections
