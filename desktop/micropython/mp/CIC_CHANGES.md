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

改過的檔案：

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
