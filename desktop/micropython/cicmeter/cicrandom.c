// 桌面版（MicroPython）的亂數核心：和 CPython 的 _random（Mersenne Twister）逐位元一樣，給 desktop/runtime/lib/random.py 用。
// random.py 原本用純 Python 寫 MT，在 MicroPython 上比 CPython 慢 25–40 倍（產生器大量呼叫 gauss），這裡改成 C。
// 演算法照抄 CPython Modules/_randommodule.c（init_genrand、init_by_array、genrand_uint32、random、getrandbits），
// gauss 照抄 Lib/random.py。desktop/tests/levelgen_check.py 的指紋比對會抓到任何不一樣。
#include <math.h>
#include "py/runtime.h"
#include "py/objint.h"

#define N 624
#define M 397
#define MATRIX_A 0x9908b0dfU
#define UPPER_MASK 0x80000000U
#define LOWER_MASK 0x7fffffffU

typedef struct {
    mp_obj_base_t base;
    uint32_t state[N];
    int index;
    bool has_next;
    double gauss_next;
} mt_t;

static void init_genrand(mt_t *self, uint32_t s) {
    uint32_t *mt = self->state;
    mt[0] = s;
    for (int i = 1; i < N; i++) mt[i] = (1812433253U * (mt[i - 1] ^ (mt[i - 1] >> 30)) + (uint32_t)i);
    self->index = N;
}

static void init_by_array(mt_t *self, const uint32_t *key, size_t len) {
    uint32_t *mt = self->state;
    init_genrand(self, 19650218U);
    size_t i = 1, j = 0, k = (N > len ? N : len);
    for (; k; k--) {
        mt[i] = (mt[i] ^ ((mt[i - 1] ^ (mt[i - 1] >> 30)) * 1664525U)) + key[j] + (uint32_t)j;
        i++; j++;
        if (i >= N) { mt[0] = mt[N - 1]; i = 1; }
        if (j >= len) j = 0;
    }
    for (k = N - 1; k; k--) {
        mt[i] = (mt[i] ^ ((mt[i - 1] ^ (mt[i - 1] >> 30)) * 1566083941U)) - (uint32_t)i;
        i++;
        if (i >= N) { mt[0] = mt[N - 1]; i = 1; }
    }
    mt[0] = 0x80000000U;
}

static uint32_t genrand(mt_t *self) {
    static const uint32_t mag01[2] = { 0x0U, MATRIX_A };
    uint32_t y, *mt = self->state;
    if (self->index >= N) {
        int kk;
        for (kk = 0; kk < N - M; kk++) {
            y = (mt[kk] & UPPER_MASK) | (mt[kk + 1] & LOWER_MASK);
            mt[kk] = mt[kk + M] ^ (y >> 1) ^ mag01[y & 0x1U];
        }
        for (; kk < N - 1; kk++) {
            y = (mt[kk] & UPPER_MASK) | (mt[kk + 1] & LOWER_MASK);
            mt[kk] = mt[kk + (M - N)] ^ (y >> 1) ^ mag01[y & 0x1U];
        }
        y = (mt[N - 1] & UPPER_MASK) | (mt[0] & LOWER_MASK);
        mt[N - 1] = mt[M - 1] ^ (y >> 1) ^ mag01[y & 0x1U];
        self->index = 0;
    }
    y = mt[self->index++];
    y ^= (y >> 11);
    y ^= (y << 7) & 0x9d2c5680U;
    y ^= (y << 15) & 0xefc60000U;
    y ^= (y >> 18);
    return y;
}

static double random_double(mt_t *self) {
    uint32_t a = genrand(self) >> 5, b = genrand(self) >> 6;
    return (a * 67108864.0 + b) * (1.0 / 9007199254740992.0);
}

static const mp_obj_type_t cic_type_mt;

// MT(key)：key 是 32 位元一段的 list（random.py 把種子的絕對值切好）
static mp_obj_t mt_make_new(const mp_obj_type_t *type, size_t n_args, size_t n_kw, const mp_obj_t *args) {
    mp_arg_check_num(n_args, n_kw, 1, 1, false);
    mt_t *self = mp_obj_malloc(mt_t, type);
    size_t len; mp_obj_t *items;
    mp_obj_get_array(args[0], &len, &items);
    uint32_t *key = m_new(uint32_t, len ? len : 1);
    for (size_t i = 0; i < len; i++) key[i] = (uint32_t)mp_obj_int_get_truncated(items[i]);
    if (!len) key[0] = 0;
    init_by_array(self, key, len ? len : 1);
    m_del(uint32_t, key, len ? len : 1);
    self->has_next = false;
    return MP_OBJ_FROM_PTR(self);
}

static mp_obj_t mt_random(mp_obj_t self_in) {
    return mp_obj_new_float(random_double(MP_OBJ_TO_PTR(self_in)));
}
static MP_DEFINE_CONST_FUN_OBJ_1(mt_random_obj, mt_random);

static mp_obj_t mt_getrandbits(mp_obj_t self_in, mp_obj_t k_in) {
    mt_t *self = MP_OBJ_TO_PTR(self_in);
    mp_int_t k = mp_obj_get_int(k_in);
    if (k < 0) mp_raise_ValueError(MP_ERROR_TEXT("number of bits must be non-negative"));
    if (k == 0) return MP_OBJ_NEW_SMALL_INT(0);
    if (k <= 32) return mp_obj_new_int_from_uint(genrand(self) >> (32 - k));
    size_t words = (k - 1) / 32 + 1;
    uint8_t *buf = m_new(uint8_t, words * 4);
    for (size_t i = 0; i < words; i++, k -= 32) {   // 小端：第一個字是最低位（和 CPython 一樣）
        uint32_t r = genrand(self);
        if (k < 32) r >>= (32 - k);
        buf[4 * i] = r; buf[4 * i + 1] = r >> 8; buf[4 * i + 2] = r >> 16; buf[4 * i + 3] = r >> 24;
    }
    mp_obj_t out = mp_obj_int_from_bytes_impl(false, words * 4, buf);
    m_del(uint8_t, buf, words * 4);
    return out;
}
static MP_DEFINE_CONST_FUN_OBJ_2(mt_getrandbits_obj, mt_getrandbits);

static mp_obj_t mt_randbelow(mp_obj_t self_in, mp_obj_t n_in) {   // _randbelow_with_getrandbits，n 是一般大小的正整數
    mt_t *self = MP_OBJ_TO_PTR(self_in);
    mp_int_t n = mp_obj_get_int(n_in);
    if (n <= 0 || n > 0xffffffffL) mp_raise_ValueError(MP_ERROR_TEXT("randbelow: n out of range"));
    int k = 0;
    for (mp_uint_t u = n; u; u >>= 1) k++;
    uint32_t r = genrand(self) >> (32 - k);
    while ((mp_int_t)r >= n) r = genrand(self) >> (32 - k);
    return mp_obj_new_int_from_uint(r);
}
static MP_DEFINE_CONST_FUN_OBJ_2(mt_randbelow_obj, mt_randbelow);

static mp_obj_t mt_gauss(size_t n_args, const mp_obj_t *args) {   // Lib/random.py 的 gauss(mu=0.0, sigma=1.0)
    mt_t *self = MP_OBJ_TO_PTR(args[0]);
    double mu = n_args > 1 ? mp_obj_get_float(args[1]) : 0.0, sigma = n_args > 2 ? mp_obj_get_float(args[2]) : 1.0;
    double z;
    if (self->has_next) { z = self->gauss_next; self->has_next = false; }
    else {
        double x2pi = random_double(self) * (2 * M_PI);   // TWOPI = 2.0 * _pi
        double g2rad = sqrt(-2.0 * log(1.0 - random_double(self)));
        z = cos(x2pi) * g2rad;
        self->gauss_next = sin(x2pi) * g2rad; self->has_next = true;
    }
    return mp_obj_new_float(mu + z * sigma);
}
static MP_DEFINE_CONST_FUN_OBJ_VAR_BETWEEN(mt_gauss_obj, 1, 3, mt_gauss);

static const mp_rom_map_elem_t mt_locals_table[] = {
    { MP_ROM_QSTR(MP_QSTR_random), MP_ROM_PTR(&mt_random_obj) },
    { MP_ROM_QSTR(MP_QSTR_getrandbits), MP_ROM_PTR(&mt_getrandbits_obj) },
    { MP_ROM_QSTR(MP_QSTR_randbelow), MP_ROM_PTR(&mt_randbelow_obj) },
    { MP_ROM_QSTR(MP_QSTR_gauss), MP_ROM_PTR(&mt_gauss_obj) },
};
static MP_DEFINE_CONST_DICT(mt_locals, mt_locals_table);
static MP_DEFINE_CONST_OBJ_TYPE(cic_type_mt, MP_QSTR_MT, MP_TYPE_FLAG_NONE, make_new, mt_make_new, locals_dict, &mt_locals);

static const mp_rom_map_elem_t cicrandom_globals_table[] = {
    { MP_ROM_QSTR(MP_QSTR___name__), MP_ROM_QSTR(MP_QSTR__cicrandom) },
    { MP_ROM_QSTR(MP_QSTR_MT), MP_ROM_PTR(&cic_type_mt) },
};
static MP_DEFINE_CONST_DICT(cicrandom_globals, cicrandom_globals_table);
const mp_obj_module_t cicrandom_user_cmodule = { .base = { &mp_type_module }, .globals = (mp_obj_dict_t *)&cicrandom_globals };
MP_REGISTER_MODULE(MP_QSTR__cicrandom, cicrandom_user_cmodule);
