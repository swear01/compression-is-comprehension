#!/bin/sh
# 編出桌面版用的 MicroPython（unix port，Linux／macOS）。
# 原始碼是我們自己的 MicroPython 分支：本 repo 的 micropython-cic 分支（官方 1.29.0 + 對齊 CPython 的修正 + cic variant），
# 再加上 cicmeter/（engine 計步的 C 版 _cicmeter、和 CPython 一樣的亂數 _cicrandom、miniz 做的 zlib _ciczlib）。
# 用法：sh desktop/micropython/build.sh   → desktop/micropython/build/micropython
# 改了 micropython-cic 分支之後，把下面的 MP 換成新的 commit。
set -e
HERE=$(cd "$(dirname "$0")" && pwd); W="$HERE/build"
MP=f63e4990444a6b7b19e2cccb972dbd2f92d782aa
mkdir -p "$W" && cd "$W"
[ -d mp-$MP ] || { mkdir -p mp-$MP && curl -sL https://codeload.github.com/swear01/compression-is-comprehension/tar.gz/$MP | tar xz --strip-components=1 -C mp-$MP; }
MZ=3.0.2; [ -f miniz-$MZ/miniz.c ] || { mkdir -p miniz-$MZ && curl -sL -o miniz.zip https://github.com/richgel999/miniz/releases/download/$MZ/miniz-$MZ.zip && (cd miniz-$MZ && unzip -q ../miniz.zip miniz.c miniz.h LICENSE) && rm miniz.zip; }
make -s -C mp-$MP/ports/unix VARIANT=cic USER_C_MODULES="$HERE" CIC_MINIZ="$W/miniz-$MZ"
cp mp-$MP/ports/unix/build-cic/micropython "$W/micropython" && strip "$W/micropython"
ls -l "$W/micropython"
