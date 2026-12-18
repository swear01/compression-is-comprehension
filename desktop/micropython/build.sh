#!/bin/sh
# 編出桌面版用的 MicroPython（unix port，Linux／macOS）：官方 1.29.0 原始碼 + cic.patch（int.bit_length、math.hypot）+ variant/
# + cicmeter/（engine 計步的 C 版 _cicmeter、和 CPython 一樣的亂數 _cicrandom、miniz 做的 zlib _ciczlib）。
# 用法：sh desktop/micropython/build.sh   → desktop/micropython/build/micropython
set -e
HERE=$(cd "$(dirname "$0")" && pwd); V=1.29.0; W="$HERE/build"
mkdir -p "$W" && cd "$W"
[ -d micropython-$V ] || { curl -sL https://micropython.org/resources/source/micropython-$V.tar.xz | tar xJ; (cd micropython-$V && patch -p1 < "$HERE/cic.patch"); }
MZ=3.0.2; [ -f miniz-$MZ/miniz.c ] || { mkdir -p miniz-$MZ && curl -sL -o miniz.zip https://github.com/richgel999/miniz/releases/download/$MZ/miniz-$MZ.zip && (cd miniz-$MZ && unzip -q ../miniz.zip miniz.c miniz.h LICENSE) && rm miniz.zip; }
mkdir -p micropython-$V/ports/unix/variants/cic && cp "$HERE"/variant/* micropython-$V/ports/unix/variants/cic/
make -s -C micropython-$V/mpy-cross
make -s -C micropython-$V/ports/unix VARIANT=cic USER_C_MODULES="$HERE" CIC_MINIZ="$W/miniz-$MZ"
cp micropython-$V/ports/unix/build-cic/micropython "$W/micropython" && strip "$W/micropython"
ls -l "$W/micropython"
