// CIC (compression-is-comprehension) desktop runtime: the standard unix build plus what engine.py needs.
#define MICROPY_CONFIG_ROM_LEVEL (MICROPY_CONFIG_ROM_LEVEL_EXTRA_FEATURES)
#define MICROPY_PY_BUILTINS_NEXT2 (1)
#define MICROPY_PY_DEFLATE_COMPRESS (1)
#define MICROPY_CAN_OVERRIDE_BUILTINS (1)
// range(3) == range(0, 3) compares the numbers, like CPython (not identity)
#define MICROPY_PY_BUILTINS_RANGE_BINOP (1)
// float formatting uses the C library (correctly rounded), so MicroPython must not replace snprintf
#define MICROPY_USE_INTERNAL_PRINTF (0)
#include "../mpconfigvariant_common.h"
