// 桌面版（MicroPython）的計步：engine.py 的 _exec 裡 _t、_tl、_op、_cmp、_un、_aug、_many、_one、_charge 的 C 版，
// 規則逐條照抄 engine.py（scan、size、BIG 的檢查都一樣），只是快很多。engine 找得到 _cicmeter 才會用（網頁版的 Pyodide 沒有）。
// 出錯（超過步數、數字太大……）時呼叫 engine 給的 err(種類, 行號)，由 Python 那邊丟出翻譯好的 GameError。
// desktop/tests/run_cases.py 拿 177 筆作者解比對 CPython 的步數，任何一條規則抄錯都會對不上。
#include <string.h>
#include "py/runtime.h"
#include "py/objint.h"
#include "py/objlist.h"
#include "py/objtuple.h"
#include "py/mpz.h"

#define SCAN 16
#define PKEY(o) MP_OBJ_NEW_SMALL_INT((uintptr_t)MP_OBJ_TO_PTR(o) >> 2)   // 用位址當 key（和 engine 用 id() 一樣）
#define NEST 1000   // engine.NEST：list 最多包幾層
#define BIG (1 << 22)

typedef struct {
    mp_obj_base_t base;
    mp_obj_list_t *steps;   // engine 的 steps = [n]
    mp_obj_list_t *line;    // engine 的 line = [L]
    mp_int_t limit;
    mp_obj_t err;
} meter_t;

enum { K_T, K_TL, K_OP, K_CMP, K_UN, K_AUG, K_CHARGE, K_MANY, K_ONE, K_MANYF, K_ONEF };

typedef struct {
    mp_obj_base_t base;
    meter_t *m;
    int kind;
    mp_obj_t f;   // _many(f)、_one(f) 包的函式
} fn_t;

static const mp_obj_type_t cic_type_fn;

// ---------- 小工具 ----------
static mp_int_t bitlen(mp_obj_t v) {   // int.bit_length()；bool 當 0／1（和 CPython 一樣）
    if (v == mp_const_true) return 1;
    if (v == mp_const_false) return 0;
    if (mp_obj_is_small_int(v)) {
        mp_int_t x = MP_OBJ_SMALL_INT_VALUE(v);
        mp_uint_t u = x < 0 ? -(mp_uint_t)x : (mp_uint_t)x;
        mp_int_t n = 0;
        while (u) { n++; u >>= 1; }
        return n;
    }
    const mp_obj_int_t *o = MP_OBJ_TO_PTR(v);
    const mpz_t *z = &o->mpz;
    if (z->len == 0) return 0;
    mpz_dig_t top = z->dig[z->len - 1];
    mp_int_t n = (mp_int_t)(z->len - 1) * MPZ_DIG_SIZE;
    while (top) { n++; top >>= 1; }
    return n;
}

static inline bool is_int_exact(mp_obj_t v) { return mp_obj_is_int(v); }   // type(v) is int（不含 bool）
static inline bool is_int_like(mp_obj_t v) { return mp_obj_is_int(v) || mp_obj_is_bool(v); }   // isinstance(v, int)
static inline bool is_list(mp_obj_t v) { return mp_obj_is_exact_type(v, &mp_type_list); }
static inline bool is_tuple(mp_obj_t v) { return mp_obj_is_exact_type(v, &mp_type_tuple); }
static inline bool is_str(mp_obj_t v) { return mp_obj_is_str(v); }
static inline bool is_range(mp_obj_t v) { return mp_obj_is_exact_type(v, &mp_type_range); }
static inline mp_int_t olen(mp_obj_t v) { return mp_obj_get_int(mp_obj_len(v)); }

static mp_int_t get_steps(meter_t *m) { return mp_obj_get_int(m->steps->items[0]); }
static void set_steps(meter_t *m, mp_int_t s) { m->steps->items[0] = mp_obj_new_int(s); }

static void fail(meter_t *m, qstr kind, mp_obj_t line) {   // err 會丟出例外，不會回來
    mp_obj_t a[2] = { MP_OBJ_NEW_QSTR(kind), line };
    mp_call_function_n_kw(m->err, 2, 0, a);
    mp_raise_msg(&mp_type_RuntimeError, MP_ERROR_TEXT("cicmeter: err returned"));
}

static void charge(meter_t *m, mp_int_t n) {   // _charge：先收錢再做
    mp_int_t s = get_steps(m) + n;
    set_steps(m, s);
    if (s > m->limit) fail(m, MP_QSTR_limit, m->line->items[0]);
}

static mp_int_t seq_items(mp_obj_t v, mp_obj_t **items) {
    size_t n;
    if (is_list(v)) mp_obj_list_get(v, &n, items);
    else mp_obj_tuple_get(v, &n, items);
    return n;
}

// scan：一個一個比較時要看幾步（engine.scan）
static mp_int_t scan(mp_obj_t v) {
    if (is_int_exact(v)) return bitlen(v) / 64;
    if (is_str(v) || is_range(v)) return olen(v) / SCAN;
    if (!is_list(v) && !is_tuple(v)) return 0;
    mp_obj_t *it; mp_int_t n = seq_items(v, &it);
    bool all_int = true, all_str = true;
    for (mp_int_t i = 0; i < n; i++) {
        if (!is_int_exact(it[i])) all_int = false;
        if (!is_str(it[i])) all_str = false;
    }
    if (all_int) {   // 空的也算這裡（set() <= {int}）
        mp_int_t mx = 0, sum = 0;
        for (mp_int_t i = 0; i < n; i++) { mp_int_t b = bitlen(it[i]); if (b > mx) mx = b; sum += b; }
        if (mx < 128) return n / SCAN;
        return n / SCAN + sum / 64;
    }
    if (all_str) {
        mp_int_t s = n;
        for (mp_int_t i = 0; i < n; i++) s += olen(it[i]);
        return s / SCAN;
    }
    // 混在一起或有巢狀：每個 list 看一次，順便量最深包幾層（engine.scan：最長的路超過 NEST 層、或自己包含自己就丟 RecursionError）
    mp_int_t cnt = 0, w = 0;
    mp_obj_t ht = mp_obj_new_dict(0);    // 看完的 list → 底下還有幾層
    mp_obj_t onp = mp_obj_new_dict(0);   // 目前這條路上的 list
    mp_obj_t fx = mp_obj_new_list(0, NULL), fk = mp_obj_new_list(0, NULL), fi = mp_obj_new_list(0, NULL), fh = mp_obj_new_list(0, NULL);
    mp_obj_t x = v;
    for (;;) {
        if (x != MP_OBJ_NULL) {   // 進入 x：算元素、收集裡面的 list
            mp_obj_t *xi; mp_int_t xn = seq_items(x, &xi);
            mp_obj_t kids = mp_obj_new_list(0, NULL);
            cnt += xn;
            for (mp_int_t i = 0; i < xn; i++) {
                mp_obj_t y = xi[i];
                if (is_list(y) || is_tuple(y)) mp_obj_list_append(kids, y);
                else if (is_str(y)) cnt += olen(y);
                else if (is_int_exact(y)) w += bitlen(y) / 64;
            }
            mp_map_lookup(mp_obj_dict_get_map(onp), PKEY(x), MP_MAP_LOOKUP_ADD_IF_NOT_FOUND)->value = mp_const_true;
            mp_obj_list_append(fx, x); mp_obj_list_append(fk, kids);
            mp_obj_list_append(fi, MP_OBJ_NEW_SMALL_INT(0)); mp_obj_list_append(fh, MP_OBJ_NEW_SMALL_INT(0));
            x = MP_OBJ_NULL;
        }
        mp_obj_list_t *lx = MP_OBJ_TO_PTR(fx), *lk = MP_OBJ_TO_PTR(fk), *li = MP_OBJ_TO_PTR(fi), *lh = MP_OBJ_TO_PTR(fh);
        size_t depth = lx->len;
        if (depth == 0) break;
        size_t t = depth - 1;
        size_t kn; mp_obj_t *ki; mp_obj_list_get(lk->items[t], &kn, &ki);
        mp_int_t i = MP_OBJ_SMALL_INT_VALUE(li->items[t]);
        if ((size_t)i < kn) {
            mp_obj_t y = ki[i];
            li->items[t] = MP_OBJ_NEW_SMALL_INT(i + 1);
            mp_map_elem_t *e = mp_map_lookup(mp_obj_dict_get_map(ht), PKEY(y), MP_MAP_LOOKUP);
            if (e != NULL) {
                mp_int_t h = MP_OBJ_SMALL_INT_VALUE(e->value) + 1;
                if ((mp_int_t)depth + h - 1 > NEST) mp_raise_recursion_depth();
                if (h > MP_OBJ_SMALL_INT_VALUE(lh->items[t])) lh->items[t] = MP_OBJ_NEW_SMALL_INT(h);
            } else if (mp_map_lookup(mp_obj_dict_get_map(onp), PKEY(y), MP_MAP_LOOKUP) != NULL) {
                mp_raise_recursion_depth();   // 自己包含自己
            } else if (depth > NEST) {
                mp_raise_recursion_depth();
            } else {
                x = y;
            }
        } else {   // x 看完：記下底下有幾層，交給上一層
            mp_obj_t node = lx->items[t], hh = lh->items[t];
            lx->len--; lk->len--; li->len--; lh->len--;
            mp_map_lookup(mp_obj_dict_get_map(onp), PKEY(node), MP_MAP_LOOKUP_REMOVE_IF_FOUND);
            mp_map_lookup(mp_obj_dict_get_map(ht), PKEY(node), MP_MAP_LOOKUP_ADD_IF_NOT_FOUND)->value = hh;
            if (t > 0 && MP_OBJ_SMALL_INT_VALUE(hh) + 1 > MP_OBJ_SMALL_INT_VALUE(lh->items[t - 1])) {
                lh->items[t - 1] = MP_OBJ_NEW_SMALL_INT(MP_OBJ_SMALL_INT_VALUE(hh) + 1);
            }
        }
    }
    return cnt / SCAN + w;
}

static mp_int_t size(mp_obj_t v) {   // engine.size
    if (is_int_exact(v)) return bitlen(v) / 64;
    if (is_str(v) || is_list(v) || is_tuple(v)) return olen(v) / 64;
    return 0;
}

static mp_binary_op_t binop_of(mp_obj_t o) {
    switch (mp_obj_str_get_qstr(o)) {
        case MP_QSTR_Add: return MP_BINARY_OP_ADD;
        case MP_QSTR_Sub: return MP_BINARY_OP_SUBTRACT;
        case MP_QSTR_Mult: return MP_BINARY_OP_MULTIPLY;
        case MP_QSTR_FloorDiv: return MP_BINARY_OP_FLOOR_DIVIDE;
        case MP_QSTR_Mod: return MP_BINARY_OP_MODULO;
        case MP_QSTR_Pow: return MP_BINARY_OP_POWER;
        case MP_QSTR_LShift: return MP_BINARY_OP_LSHIFT;
        case MP_QSTR_RShift: return MP_BINARY_OP_RSHIFT;
        case MP_QSTR_BitAnd: return MP_BINARY_OP_AND;
        case MP_QSTR_BitOr: return MP_BINARY_OP_OR;
        case MP_QSTR_BitXor: return MP_BINARY_OP_XOR;
        default: mp_raise_ValueError(MP_ERROR_TEXT("cicmeter: bad op"));
    }
}

// _op(a, b, o)
static mp_obj_t do_op(meter_t *m, mp_obj_t a, mp_obj_t b, mp_obj_t o) {
    qstr q = mp_obj_str_get_qstr(o);
    mp_binary_op_t op = binop_of(o);
    if (is_int_like(a) && is_int_like(b)) {
        mp_int_t la = bitlen(a), lb = bitlen(b);
        if (q == MP_QSTR_Pow) {   // b > 4096 or a.bit_length() * b > BIG
            if (mp_obj_is_true(mp_binary_op(MP_BINARY_OP_MORE, b, MP_OBJ_NEW_SMALL_INT(4096)))
                || mp_obj_is_true(mp_binary_op(MP_BINARY_OP_MORE, mp_binary_op(MP_BINARY_OP_MULTIPLY, MP_OBJ_NEW_SMALL_INT(la), b), MP_OBJ_NEW_SMALL_INT(BIG))))
                fail(m, MP_QSTR_pow, m->line->items[0]);
        }
        if (q == MP_QSTR_LShift && mp_obj_is_true(mp_binary_op(MP_BINARY_OP_MORE, b, MP_OBJ_NEW_SMALL_INT(1 << 16))))
            fail(m, MP_QSTR_shift, m->line->items[0]);
        mp_obj_t r = mp_binary_op(op, a, b);
        mp_int_t lr = 0;
        if (is_int_exact(r)) {
            lr = bitlen(r);
            if (lr > BIG) fail(m, MP_QSTR_big, m->line->items[0]);
        }
        mp_int_t mx = la > lb ? la : lb; if (lr > mx) mx = lr;
        set_steps(m, get_steps(m) + mx / 64 + 1);
        return r;
    }
    bool ai = is_int_like(a), bi = is_int_like(b);
    if (q == MP_QSTR_Mult && (ai || is_str(a) || is_list(a)) && (bi || is_str(b) || is_list(b))) {   // 'A' * n、[0] * n
        mp_obj_t nobj = MP_OBJ_NEW_SMALL_INT(0);   // n 用 Python 的整數算（次數可以是大整數）
        if (bi && !ai) nobj = mp_binary_op(MP_BINARY_OP_MULTIPLY, mp_obj_len(a), b);
        else if (ai && !bi) nobj = mp_binary_op(MP_BINARY_OP_MULTIPLY, mp_obj_len(b), a);
        if (mp_obj_is_true(mp_binary_op(MP_BINARY_OP_MORE, nobj, MP_OBJ_NEW_SMALL_INT(BIG)))) fail(m, MP_QSTR_repeat, m->line->items[0]);
        mp_int_t n = mp_obj_get_int(nobj);
        set_steps(m, get_steps(m) + (n > 0 ? n : 0) / 64);
    } else if (q == MP_QSTR_Add && (is_str(a) || is_list(a)) && mp_obj_get_type(a) == mp_obj_get_type(b)) {
        mp_int_t n = olen(a) + olen(b);
        if (n > BIG) fail(m, MP_QSTR_long, m->line->items[0]);
        set_steps(m, get_steps(m) + n / 64);
    }
    set_steps(m, get_steps(m) + 1);
    return mp_binary_op(op, a, b);
}

// _cmp(a, b, o)
static mp_obj_t do_cmp(meter_t *m, mp_obj_t a, mp_obj_t b, mp_obj_t o) {
    qstr q = mp_obj_str_get_qstr(o);
    if (is_int_exact(a) && is_int_exact(b)) {
        mp_int_t la = bitlen(a), lb = bitlen(b), n = la > lb ? la : lb;
        if (n >= 128) charge(m, n / 64);
    } else if (q == MP_QSTR_In || q == MP_QSTR_NotIn) {
        if (!is_range(b)) charge(m, scan(b) + scan(a));
    } else if (q == MP_QSTR_Is || q == MP_QSTR_IsNot || mp_obj_get_type(a) != mp_obj_get_type(b)) {
    } else if ((q == MP_QSTR_Eq || q == MP_QSTR_NotEq) && (is_str(a) || is_list(a) || is_tuple(a)) && olen(a) != olen(b)) {
    } else {
        mp_int_t sa = scan(a), sb = scan(b);
        charge(m, sa < sb ? sa : sb);
    }
    switch (q) {
        case MP_QSTR_Eq: return mp_binary_op(MP_BINARY_OP_EQUAL, a, b);
        case MP_QSTR_NotEq: return mp_binary_op(MP_BINARY_OP_NOT_EQUAL, a, b);
        case MP_QSTR_Lt: return mp_binary_op(MP_BINARY_OP_LESS, a, b);
        case MP_QSTR_LtE: return mp_binary_op(MP_BINARY_OP_LESS_EQUAL, a, b);
        case MP_QSTR_Gt: return mp_binary_op(MP_BINARY_OP_MORE, a, b);
        case MP_QSTR_GtE: return mp_binary_op(MP_BINARY_OP_MORE_EQUAL, a, b);
        case MP_QSTR_Is: return mp_obj_new_bool(a == b);
        case MP_QSTR_IsNot: return mp_obj_new_bool(a != b);
        case MP_QSTR_In: return mp_binary_op(MP_BINARY_OP_IN, a, b);
        case MP_QSTR_NotIn: return mp_obj_new_bool(!mp_obj_is_true(mp_binary_op(MP_BINARY_OP_IN, a, b)));
        default: mp_raise_ValueError(MP_ERROR_TEXT("cicmeter: bad cmp"));
    }
}

static mp_obj_t fn_call(mp_obj_t self_in, size_t n_args, size_t n_kw, const mp_obj_t *args) {
    fn_t *self = MP_OBJ_TO_PTR(self_in);
    meter_t *m = self->m;
    if (n_kw) mp_raise_TypeError(MP_ERROR_TEXT("keyword arguments"));
    switch (self->kind) {
        case K_T: {   // _t(L)
            mp_arg_check_num(n_args, 0, 1, 1, false);
            mp_int_t s = get_steps(m) + 1;
            set_steps(m, s); m->line->items[0] = args[0];
            if (s > m->limit) fail(m, MP_QSTR_limit, args[0]);
            return mp_const_none;
        }
        case K_TL: {   // _tl(L, cost=1)
            mp_arg_check_num(n_args, 0, 1, 2, false);
            charge(m, n_args > 1 ? mp_obj_get_int(args[1]) : 1);
            return mp_const_none;
        }
        case K_CHARGE:
            mp_arg_check_num(n_args, 0, 1, 1, false);
            charge(m, mp_obj_get_int(args[0]));
            return mp_const_none;
        case K_OP:
            mp_arg_check_num(n_args, 0, 3, 3, false);
            return do_op(m, args[0], args[1], args[2]);
        case K_CMP:
            mp_arg_check_num(n_args, 0, 3, 3, false);
            return do_cmp(m, args[0], args[1], args[2]);
        case K_UN: {   // _un(x, o)
            mp_arg_check_num(n_args, 0, 2, 2, false);
            if (is_int_exact(args[0])) set_steps(m, get_steps(m) + bitlen(args[0]) / 64);
            qstr q = mp_obj_str_get_qstr(args[1]);
            return mp_unary_op(q == MP_QSTR_USub ? MP_UNARY_OP_NEGATIVE : q == MP_QSTR_UAdd ? MP_UNARY_OP_POSITIVE : MP_UNARY_OP_INVERT, args[0]);
        }
        case K_AUG: {   // _aug(c, i, v, o)：c[i] = _op(c[i], v, o)
            mp_arg_check_num(n_args, 0, 4, 4, false);
            mp_obj_t cur = mp_obj_subscr(args[0], args[1], MP_OBJ_SENTINEL);
            mp_obj_subscr(args[0], args[1], do_op(m, cur, args[2], args[3]));
            return mp_const_none;
        }
        case K_MANY: case K_ONE: {   // _many(f)／_one(f) → 包好的函式
            mp_arg_check_num(n_args, 0, 1, 1, false);
            fn_t *g = mp_obj_malloc(fn_t, &cic_type_fn);
            g->m = m; g->kind = self->kind == K_MANY ? K_MANYF : K_ONEF; g->f = args[0];
            return MP_OBJ_FROM_PTR(g);
        }
        case K_MANYF: {   // max(L)、min(a, b, …)
            mp_int_t c = 0;
            if (n_args == 1) c = scan(args[0]);
            else for (size_t i = 0; i < n_args; i++) c += scan(args[i]);
            charge(m, c);
            return mp_call_function_n_kw(self->f, n_args, 0, args);
        }
        case K_ONEF:   // abs、int、str
            if (n_args) charge(m, size(args[0]));
            return mp_call_function_n_kw(self->f, n_args, 0, args);
    }
    return mp_const_none;
}

static MP_DEFINE_CONST_OBJ_TYPE(cic_type_fn, MP_QSTR_meterfn, MP_TYPE_FLAG_NONE, call, fn_call);
static MP_DEFINE_CONST_OBJ_TYPE(cic_type_meter, MP_QSTR_meter, MP_TYPE_FLAG_NONE);

// make(steps, line, limit, err) → (_t, _tl, _op, _cmp, _un, _aug, _many, _one, _charge)
static mp_obj_t cic_make(size_t n_args, const mp_obj_t *args) {
    meter_t *m = mp_obj_malloc(meter_t, &cic_type_meter);
    m->steps = MP_OBJ_TO_PTR(args[0]); m->line = MP_OBJ_TO_PTR(args[1]);
    m->limit = mp_obj_get_int(args[2]); m->err = args[3];
    static const int kinds[] = { K_T, K_TL, K_OP, K_CMP, K_UN, K_AUG, K_MANY, K_ONE, K_CHARGE };
    mp_obj_t out[9];
    for (int i = 0; i < 9; i++) {
        fn_t *f = mp_obj_malloc(fn_t, &cic_type_fn);
        f->m = m; f->kind = kinds[i]; f->f = mp_const_none;
        out[i] = MP_OBJ_FROM_PTR(f);
    }
    return mp_obj_new_tuple(9, out);
}
static MP_DEFINE_CONST_FUN_OBJ_VAR_BETWEEN(cic_make_obj, 4, 4, cic_make);

static mp_obj_t cic_scan(mp_obj_t v) { return mp_obj_new_int(scan(v)); }
static MP_DEFINE_CONST_FUN_OBJ_1(cic_scan_obj, cic_scan);
static mp_obj_t cic_size(mp_obj_t v) { return mp_obj_new_int(size(v)); }
static MP_DEFINE_CONST_FUN_OBJ_1(cic_size_obj, cic_size);


// zlib_stored(data)：不壓縮的 zlib 格式（stored blocks + Adler-32）。MicroPython 的 deflate 壓縮很慢（49 KB 要 1.2 秒）而且幾乎沒壓小，
// 產生器的 pack 只是在遊戲裡傳來傳去、馬上解開，不需要壓縮；任何 zlib 都解得開。
static mp_obj_t cic_zlib_stored(mp_obj_t data_in) {
    mp_buffer_info_t b;
    mp_get_buffer_raise(data_in, &b, MP_BUFFER_READ);
    const uint8_t *p = b.buf; size_t n = b.len;
    size_t blocks = n ? (n + 65534) / 65535 : 1, outlen = 2 + blocks * 5 + n + 4;
    vstr_t v; vstr_init_len(&v, outlen);
    uint8_t *o = (uint8_t *)v.buf;
    *o++ = 0x78; *o++ = 0x01;
    size_t i = 0;
    do {
        size_t len = n - i > 65535 ? 65535 : n - i;
        *o++ = (i + len >= n) ? 1 : 0;
        *o++ = len & 0xff; *o++ = len >> 8; *o++ = ~len & 0xff; *o++ = (~len >> 8) & 0xff;
        memcpy(o, p + i, len); o += len; i += len;
    } while (i < n);
    uint32_t a = 1, c = 0;
    for (size_t k = 0; k < n; k++) { a = (a + p[k]) % 65521; c = (c + a) % 65521; }
    uint32_t ad = (c << 16) | a;
    *o++ = ad >> 24; *o++ = ad >> 16; *o++ = ad >> 8; *o++ = ad;
    return mp_obj_new_bytes_from_vstr(&v);
}
static MP_DEFINE_CONST_FUN_OBJ_1(cic_zlib_stored_obj, cic_zlib_stored);

static const mp_rom_map_elem_t cic_globals_table[] = {
    { MP_ROM_QSTR(MP_QSTR___name__), MP_ROM_QSTR(MP_QSTR__cicmeter) },
    { MP_ROM_QSTR(MP_QSTR_make), MP_ROM_PTR(&cic_make_obj) },
    { MP_ROM_QSTR(MP_QSTR_scan), MP_ROM_PTR(&cic_scan_obj) },
    { MP_ROM_QSTR(MP_QSTR_size), MP_ROM_PTR(&cic_size_obj) },
    { MP_ROM_QSTR(MP_QSTR_zlib_stored), MP_ROM_PTR(&cic_zlib_stored_obj) },
};
static MP_DEFINE_CONST_DICT(cic_globals, cic_globals_table);

const mp_obj_module_t cic_user_cmodule = {
    .base = { &mp_type_module },
    .globals = (mp_obj_dict_t *)&cic_globals,
};
MP_REGISTER_MODULE(MP_QSTR__cicmeter, cic_user_cmodule);
