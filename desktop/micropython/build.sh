#!/bin/sh
# 編出桌面版用的 MicroPython（unix port，Linux／macOS）。
# mp/ 是我們自己的 MicroPython：官方 1.29.0（只留編譯要用的部分）+ 對齊 CPython 的修正 + cic variant（mp/ports/unix/variants/cic）。
# cicmeter/ 是另外加的 C 模組（engine 計步 _cicmeter、和 CPython 一樣的亂數 _cicrandom、miniz 做的 zlib _ciczlib）。
# 用法：sh desktop/micropython/build.sh   → desktop/micropython/build/micropython（只會下載 miniz 原始碼）
set -e
HERE=$(cd "$(dirname "$0")" && pwd); W="$HERE/build"
mkdir -p "$W" && cd "$W"
MZ=3.0.2; [ -f miniz-$MZ/miniz.c ] || { mkdir -p miniz-$MZ && curl -sL -o miniz.zip https://github.com/richgel999/miniz/releases/download/$MZ/miniz-$MZ.zip && (cd miniz-$MZ && unzip -q ../miniz.zip miniz.c miniz.h LICENSE) && rm miniz.zip; }
make -s -C "$HERE/mp/ports/unix" VARIANT=cic BUILD="$W/unix" USER_C_MODULES="$HERE" CIC_MINIZ="$W/miniz-$MZ"
cp "$W/unix/micropython" "$W/micropython" && strip "$W/micropython"
ls -l "$W/micropython"
