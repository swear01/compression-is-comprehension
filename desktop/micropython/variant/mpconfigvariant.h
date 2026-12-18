// CIC (compression-is-comprehension) desktop runtime: the standard unix build plus what engine.py needs.
#define MICROPY_CONFIG_ROM_LEVEL (MICROPY_CONFIG_ROM_LEVEL_EXTRA_FEATURES)
#define MICROPY_PY_BUILTINS_NEXT2 (1)
#define MICROPY_PY_DEFLATE_COMPRESS (1)
#define MICROPY_CAN_OVERRIDE_BUILTINS (1)
#include "../mpconfigvariant_common.h"
