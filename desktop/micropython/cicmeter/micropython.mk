CICMETER_MOD_DIR := $(USERMOD_DIR)
SRC_USERMOD += $(CICMETER_MOD_DIR)/cicmeter.c
SRC_USERMOD += $(CICMETER_MOD_DIR)/cicrandom.c
# zlib 壓縮用 miniz：build.sh 下載後傳 CIC_MINIZ=<資料夾>；沒給就不編 _ciczlib（lib/zlib.py 會退回不壓縮）
ifneq ($(CIC_MINIZ),)
SRC_USERMOD += $(CICMETER_MOD_DIR)/ciczlib.c
CFLAGS_USERMOD += -DCIC_MINIZ -I$(CIC_MINIZ)
endif
