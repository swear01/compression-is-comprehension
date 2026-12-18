/*
 * This file is part of the MicroPython project, http://micropython.org/
 *
 * The MIT License (MIT)
 *
 * Copyright (c) 2013-2017 Damien P. George
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */

// CIC: set and frozenset rewritten to follow CPython 3.12's Objects/setobject.c, so that iteration order
// (and so repr, list(s), pop(), for x in s) is the same as CPython's. The hashes are CPython's too
// (cic_py_hash below), computed as on a 32-bit build (Py_hash_t = int32), because the web version of the
// game runs CPython in WebAssembly (Pyodide, wasm32). str/bytes hashes are randomised per process in
// CPython, so for those any order is "right"; MicroPython's own string hash is used.

#include <stdbool.h>
#include <string.h>
#include <assert.h>
#include <math.h>

#include "py/runtime.h"
#include "py/builtin.h"
#include "py/objint.h"
#include "py/objtuple.h"
#include "py/objtype.h"
#include "py/mpz.h"

#if MICROPY_PY_BUILTINS_SET

#define SET_MINSIZE 8
#define LINEAR_PROBES 9
#define PERTURB_SHIFT 5
#define HASH_BITS 31
#define HASH_MODULUS ((uint32_t)0x7fffffff)
#define DUMMY MP_OBJ_SENTINEL

typedef struct _cic_setentry_t {
    mp_obj_t key;   // MP_OBJ_NULL: never used; DUMMY: deleted
    int32_t hash;   // 0 for unused, -1 for deleted
} cic_setentry_t;

typedef struct _mp_obj_set_t {
    mp_obj_base_t base;
    size_t fill;    // active + dummy
    size_t used;    // active
    size_t mask;    // table size - 1
    size_t finger;  // search finger for pop()
    cic_setentry_t *table;
} mp_obj_set_t;

typedef struct _mp_obj_set_it_t {
    mp_obj_base_t base;
    mp_fun_1_t iternext;
    mp_obj_set_t *set;
    size_t pos;
    size_t used;
} mp_obj_set_it_t;

/******************************************************************************/
/* CPython-compatible hashes (32-bit build)                                   */

static int32_t hash_uint_mod(uint64_t mag, bool neg) {
    uint32_t x = (uint32_t)(mag % HASH_MODULUS);
    int32_t h = neg ? -(int32_t)x : (int32_t)x;
    return h == -1 ? -2 : h;
}

static int32_t hash_int(mp_obj_t o) {
    if (mp_obj_is_small_int(o)) {
        mp_int_t v = MP_OBJ_SMALL_INT_VALUE(o);
        return v < 0 ? hash_uint_mod(-(uint64_t)v, true) : hash_uint_mod((uint64_t)v, false);
    }
    #if MICROPY_LONGINT_IMPL == MICROPY_LONGINT_IMPL_MPZ
    const mp_obj_int_t *z = MP_OBJ_TO_PTR(o);
    uint64_t x = 0;
    for (size_t i = z->mpz.len; i-- > 0;) {
        x = ((x << MPZ_DIG_SIZE) | z->mpz.dig[i]) % HASH_MODULUS;
    }
    return hash_uint_mod(x, z->mpz.neg);
    #else
    long long v = mp_obj_int_get_checked(o);
    return v < 0 ? hash_uint_mod(-(uint64_t)v, true) : hash_uint_mod((uint64_t)v, false);
    #endif
}

#if MICROPY_PY_BUILTINS_FLOAT
static int32_t hash_float(mp_obj_t o) {
    double v = mp_obj_float_get(o);
    if (!isfinite(v)) {
        if (isinf(v)) {
            return v > 0 ? 314159 : -314159;
        }
        return (int32_t)MP_OBJ_SMALL_INT_VALUE(mp_unary_op(MP_UNARY_OP_HASH, o)); // CPython: id-based
    }
    int e;
    double m = frexp(v, &e);
    int sign = 1;
    if (m < 0) {
        sign = -1;
        m = -m;
    }
    uint32_t x = 0, y;
    while (m) {
        x = ((x << 28) & HASH_MODULUS) | x >> (HASH_BITS - 28);
        m *= 268435456.0;
        e -= 28;
        y = (uint32_t)m;
        m -= y;
        x += y;
        if (x >= HASH_MODULUS) {
            x -= HASH_MODULUS;
        }
    }
    e = e >= 0 ? e % HASH_BITS : HASH_BITS - 1 - ((-1 - e) % HASH_BITS);
    x = ((x << e) & HASH_MODULUS) | x >> (HASH_BITS - e);
    x = x * (uint32_t)sign;
    if (x == (uint32_t)-1) {
        x = (uint32_t)-2;
    }
    return (int32_t)x;
}
#endif

#if MICROPY_PY_BUILTINS_FROZENSET
static int32_t frozenset_hash(mp_obj_set_t *so);
#endif

int32_t cic_py_hash(mp_obj_t o) {
    if (o == mp_const_false) {
        return 0;
    }
    if (o == mp_const_true) {
        return 1;
    }
    if (o == mp_const_none) {
        return (int32_t)0xFCA86420;
    }
    if (mp_obj_is_int(o)) {
        return hash_int(o);
    }
    #if MICROPY_PY_BUILTINS_FLOAT
    if (mp_obj_is_float(o)) {
        return hash_float(o);
    }
    #endif
    if (mp_obj_is_exact_type(o, &mp_type_tuple)) {
        size_t len;
        mp_obj_t *items;
        mp_obj_tuple_get(o, &len, &items);
        uint32_t acc = 374761393U;
        for (size_t i = 0; i < len; i++) {
            uint32_t lane = (uint32_t)cic_py_hash(items[i]);
            acc += lane * 2246822519U;
            acc = (acc << 13) | (acc >> 19);
            acc *= 2654435761U;
        }
        acc += (uint32_t)len ^ (374761393U ^ 3527539U);
        if (acc == (uint32_t)-1) {
            return 1546275796;
        }
        return (int32_t)acc;
    }
    #if MICROPY_PY_BUILTINS_FROZENSET
    if (mp_obj_is_exact_type(o, &mp_type_frozenset)) {
        return frozenset_hash(MP_OBJ_TO_PTR(o));
    }
    #endif
    if (mp_obj_is_type(o, &mp_type_set)) {
        mp_raise_TypeError(MP_ERROR_TEXT("unhashable type: 'set'"));
    }
    mp_obj_t h = mp_unary_op(MP_UNARY_OP_HASH, o);
    if (mp_obj_is_instance_type(mp_obj_get_type(o))) {
        // __hash__ result: kept as is when it fits Py_ssize_t (32-bit), else hashed as an int
        mp_int_t v = MP_OBJ_SMALL_INT_VALUE(h);
        if (v >= INT32_MIN && v <= INT32_MAX) {
            return v == -1 ? -2 : (int32_t)v;
        }
        return hash_int(h);
    }
    // str, bytes and the rest: MicroPython's own hash (CPython's is randomised or id-based)
    int32_t r = (int32_t)(uint32_t)MP_OBJ_SMALL_INT_VALUE(h);
    return r == -1 ? -2 : r;
}

/******************************************************************************/
/* the hash table (CPython's set_lookkey, set_add_entry, set_insert_clean,   */
/* set_table_resize, set_discard_entry)                                       */

static bool is_set_or_frozenset(mp_obj_t o) {
    return mp_obj_is_type(o, &mp_type_set)
           #if MICROPY_PY_BUILTINS_FROZENSET
           || mp_obj_is_type(o, &mp_type_frozenset)
           #endif
    ;
}

#define check_set(o) mp_check_self(mp_obj_is_type(o, &mp_type_set))
#define check_set_or_frozenset(o) mp_check_self(is_set_or_frozenset(o))

static void set_empty_to_minsize(mp_obj_set_t *so) {
    so->table = m_new0(cic_setentry_t, SET_MINSIZE);
    so->mask = SET_MINSIZE - 1;
    so->fill = 0;
    so->used = 0;
}

static mp_obj_set_t *set_new_empty(const mp_obj_type_t *type) {
    mp_obj_set_t *so = mp_obj_malloc(mp_obj_set_t, type);
    set_empty_to_minsize(so);
    so->finger = 0;
    return so;
}

static inline bool key_active(mp_obj_t k) {
    return k != MP_OBJ_NULL && k != DUMMY;
}

// Returns the entry holding key, or the empty entry where the search ended (key NULL).
static cic_setentry_t *set_lookkey(mp_obj_set_t *so, mp_obj_t key, int32_t hash) {
restart:;
    cic_setentry_t *table = so->table;
    size_t mask = so->mask;
    uint32_t perturb = (uint32_t)hash;
    size_t i = (uint32_t)hash & mask;
    for (;;) {
        cic_setentry_t *entry = &table[i];
        int probes = (i + LINEAR_PROBES <= mask) ? LINEAR_PROBES : 0;
        do {
            if (entry->hash == 0 && entry->key == MP_OBJ_NULL) {
                return entry;
            }
            if (entry->hash == hash) {
                mp_obj_t startkey = entry->key;
                if (startkey == key) {
                    return entry;
                }
                bool eq = mp_obj_equal(startkey, key);
                if (table != so->table || entry->key != startkey) {
                    goto restart;
                }
                if (eq) {
                    return entry;
                }
                mask = so->mask;
            }
            entry++;
        } while (probes--);
        perturb >>= PERTURB_SHIFT;
        i = (i * 5 + 1 + perturb) & mask;
    }
}

static void set_insert_clean(cic_setentry_t *table, size_t mask, mp_obj_t key, int32_t hash) {
    uint32_t perturb = (uint32_t)hash;
    size_t i = (uint32_t)hash & mask;
    cic_setentry_t *entry;
    for (;;) {
        entry = &table[i];
        if (entry->key == MP_OBJ_NULL) {
            goto found_null;
        }
        if (i + LINEAR_PROBES <= mask) {
            for (size_t j = 0; j < LINEAR_PROBES; j++) {
                entry++;
                if (entry->key == MP_OBJ_NULL) {
                    goto found_null;
                }
            }
        }
        perturb >>= PERTURB_SHIFT;
        i = (i * 5 + 1 + perturb) & mask;
    }
found_null:
    entry->key = key;
    entry->hash = hash;
}

static void set_table_resize(mp_obj_set_t *so, size_t minused) {
    size_t newsize = SET_MINSIZE;
    while (newsize <= minused) {
        newsize <<= 1;
    }
    cic_setentry_t *oldtable = so->table;
    size_t oldmask = so->mask;
    if (newsize == SET_MINSIZE && oldmask == SET_MINSIZE - 1 && so->fill == so->used) {
        return; // no dummies, so no point doing anything
    }
    cic_setentry_t *newtable = m_new0(cic_setentry_t, newsize);
    so->mask = newsize - 1;
    so->table = newtable;
    bool had_dummies = so->fill != so->used;
    so->fill = so->used;
    for (cic_setentry_t *entry = oldtable; entry <= oldtable + oldmask; entry++) {
        if (had_dummies ? key_active(entry->key) : entry->key != MP_OBJ_NULL) {
            set_insert_clean(newtable, so->mask, entry->key, entry->hash);
        }
    }
    m_del(cic_setentry_t, oldtable, oldmask + 1);
}

static void set_add_entry(mp_obj_set_t *so, mp_obj_t key, int32_t hash) {
restart:;
    cic_setentry_t *table = so->table;
    size_t mask = so->mask;
    size_t i = (uint32_t)hash & mask;
    cic_setentry_t *freeslot = NULL;
    uint32_t perturb = (uint32_t)hash;
    cic_setentry_t *entry;
    for (;;) {
        entry = &table[i];
        int probes = (i + LINEAR_PROBES <= mask) ? LINEAR_PROBES : 0;
        do {
            if (entry->hash == 0 && entry->key == MP_OBJ_NULL) {
                goto found_unused_or_dummy;
            }
            if (entry->hash == hash) {
                mp_obj_t startkey = entry->key;
                if (startkey == key) {
                    return;
                }
                bool eq = mp_obj_equal(startkey, key);
                if (eq) {
                    return;
                }
                if (table != so->table || entry->key != startkey) {
                    goto restart;
                }
                mask = so->mask;
            } else if (entry->hash == -1) {
                freeslot = entry;
            }
            entry++;
        } while (probes--);
        perturb >>= PERTURB_SHIFT;
        i = (i * 5 + 1 + perturb) & mask;
    }
found_unused_or_dummy:
    if (freeslot != NULL) {
        so->used++;
        freeslot->key = key;
        freeslot->hash = hash;
        return;
    }
    so->fill++;
    so->used++;
    entry->key = key;
    entry->hash = hash;
    if (so->fill * 5 < mask * 3) {
        return;
    }
    set_table_resize(so, so->used > 50000 ? so->used * 2 : so->used * 4);
}

static bool set_discard_entry(mp_obj_set_t *so, mp_obj_t key, int32_t hash) {
    cic_setentry_t *entry = set_lookkey(so, key, hash);
    if (entry->key == MP_OBJ_NULL) {
        return false;
    }
    entry->key = DUMMY;
    entry->hash = -1;
    so->used--;
    return true;
}

static inline bool set_contains_entry(mp_obj_set_t *so, mp_obj_t key, int32_t hash) {
    return set_lookkey(so, key, hash)->key != MP_OBJ_NULL;
}

static inline void set_add_key(mp_obj_set_t *so, mp_obj_t key) {
    set_add_entry(so, key, cic_py_hash(key));
}

static void set_clear_internal(mp_obj_set_t *so) {
    cic_setentry_t *old = so->table;
    size_t n = so->mask + 1;
    set_empty_to_minsize(so);
    m_del(cic_setentry_t, old, n);
}

// iterate: *pos starts at 0; returns NULL when done
static cic_setentry_t *set_next(mp_obj_set_t *so, size_t *pos) {
    size_t i = *pos;
    while (i <= so->mask && !key_active(so->table[i].key)) {
        i++;
    }
    *pos = i + 1;
    return i > so->mask ? NULL : &so->table[i];
}

static void set_merge(mp_obj_set_t *so, mp_obj_set_t *other) {
    if (other == so || other->used == 0) {
        return;
    }
    if ((so->fill + other->used) * 5 >= so->mask * 3) {
        set_table_resize(so, (so->used + other->used) * 2);
    }
    if (so->fill == 0 && so->mask == other->mask && other->fill == other->used) {
        for (size_t i = 0; i <= other->mask; i++) {
            if (other->table[i].key != MP_OBJ_NULL) {
                so->table[i] = other->table[i];
            }
        }
        so->fill = other->fill;
        so->used = other->used;
        return;
    }
    if (so->fill == 0) {
        so->fill = other->used;
        so->used = other->used;
        for (size_t i = 0; i <= other->mask; i++) {
            cic_setentry_t *e = &other->table[i];
            if (key_active(e->key)) {
                set_insert_clean(so->table, so->mask, e->key, e->hash);
            }
        }
        return;
    }
    size_t n = other->mask + 1;
    cic_setentry_t *t = other->table;
    for (size_t i = 0; i < n; i++) {
        if (key_active(t[i].key)) {
            set_add_entry(so, t[i].key, t[i].hash);
        }
    }
}

static void set_update_internal(mp_obj_set_t *so, mp_obj_t other) {
    if (is_set_or_frozenset(other)) {
        set_merge(so, MP_OBJ_TO_PTR(other));
        return;
    }
    if (mp_obj_is_exact_type(other, &mp_type_dict)) {
        mp_map_t *map = mp_obj_dict_get_map(other);
        size_t dictsize = map->used;
        if ((so->fill + dictsize) * 5 >= so->mask * 3) {
            set_table_resize(so, (so->used + dictsize) * 2);
        }
        for (size_t i = 0; i < map->alloc; i++) {
            if (mp_map_slot_is_filled(map, i)) {
                set_add_key(so, map->table[i].key);
            }
        }
        return;
    }
    mp_obj_t iter = mp_getiter(other, NULL);
    mp_obj_t item;
    while ((item = mp_iternext(iter)) != MP_OBJ_STOP_ITERATION) {
        set_add_key(so, item);
    }
}

static mp_obj_set_t *make_new_set(const mp_obj_type_t *type, mp_obj_t iterable) {
    mp_obj_set_t *so = set_new_empty(type);
    if (iterable != MP_OBJ_NULL) {
        set_update_internal(so, iterable);
    }
    return so;
}

// the type of a new set made from so (CPython's make_new_set_basetype)
static const mp_obj_type_t *basetype(mp_obj_t so) {
    return mp_obj_is_type(so, &mp_type_set) ? &mp_type_set : mp_obj_get_type(so);
}

static void set_swap_bodies(mp_obj_set_t *a, mp_obj_set_t *b) {
    mp_obj_set_t t = *a;
    a->fill = b->fill;
    a->used = b->used;
    a->mask = b->mask;
    a->table = b->table;
    b->fill = t.fill;
    b->used = t.used;
    b->mask = t.mask;
    b->table = t.table;
}

#if MICROPY_PY_BUILTINS_FROZENSET
static uint32_t shuffle_bits(uint32_t h) {
    return ((h ^ 89869747U) ^ (h << 16)) * 3644798167U;
}

static int32_t frozenset_hash(mp_obj_set_t *so) {
    uint32_t hash = 0;
    for (size_t i = 0; i <= so->mask; i++) {
        hash ^= shuffle_bits((uint32_t)so->table[i].hash);
    }
    if ((so->mask + 1 - so->fill) & 1) {
        hash ^= shuffle_bits(0);
    }
    if ((so->fill - so->used) & 1) {
        hash ^= shuffle_bits((uint32_t)-1);
    }
    hash ^= ((uint32_t)so->used + 1) * 1927868237U;
    hash ^= (hash >> 11) ^ (hash >> 25);
    hash = hash * 69069U + 907133923U;
    if (hash == (uint32_t)-1) {
        hash = 590923713U;
    }
    return (int32_t)hash;
}
#endif

/******************************************************************************/
/* printing, construction, iteration                                          */

static void set_print(const mp_print_t *print, mp_obj_t self_in, mp_print_kind_t kind) {
    (void)kind;
    mp_obj_set_t *self = MP_OBJ_TO_PTR(self_in);
    #if MICROPY_PY_BUILTINS_FROZENSET
    bool is_frozen = mp_obj_is_type(self_in, &mp_type_frozenset);
    #endif
    if (self->used == 0) {
        #if MICROPY_PY_BUILTINS_FROZENSET
        if (is_frozen) {
            mp_print_str(print, "frozen");
        }
        #endif
        mp_print_str(print, "set()");
        return;
    }
    #if MICROPY_PY_BUILTINS_FROZENSET
    if (is_frozen) {
        mp_print_str(print, "frozenset(");
    }
    #endif
    mp_print_str(print, "{");
    bool first = true;
    size_t pos = 0;
    cic_setentry_t *e;
    while ((e = set_next(self, &pos)) != NULL) {
        if (!first) {
            mp_print_str(print, ", ");
        }
        first = false;
        mp_obj_print_helper(print, e->key, PRINT_REPR);
    }
    mp_print_str(print, "}");
    #if MICROPY_PY_BUILTINS_FROZENSET
    if (is_frozen) {
        mp_print_str(print, ")");
    }
    #endif
}

static mp_obj_t set_make_new(const mp_obj_type_t *type, size_t n_args, size_t n_kw, const mp_obj_t *args) {
    mp_arg_check_num(n_args, n_kw, 0, 1, false);
    #if MICROPY_PY_BUILTINS_FROZENSET
    if (n_args == 1 && type == &mp_type_frozenset && mp_obj_is_exact_type(args[0], &mp_type_frozenset)) {
        return args[0]; // frozenset(f) is idempotent
    }
    #endif
    return MP_OBJ_FROM_PTR(make_new_set(type, n_args ? args[0] : MP_OBJ_NULL));
}

static mp_obj_t set_it_iternext(mp_obj_t self_in) {
    mp_obj_set_it_t *self = MP_OBJ_TO_PTR(self_in);
    mp_obj_set_t *so = self->set;
    if (so == NULL) {
        return MP_OBJ_STOP_ITERATION;
    }
    if (self->used != so->used) {
        self->used = (size_t)-1;
        mp_raise_msg(&mp_type_RuntimeError, MP_ERROR_TEXT("Set changed size during iteration"));
    }
    cic_setentry_t *e = set_next(so, &self->pos);
    if (e == NULL) {
        self->set = NULL;
        return MP_OBJ_STOP_ITERATION;
    }
    return e->key;
}

static mp_obj_t set_getiter(mp_obj_t set_in, mp_obj_iter_buf_t *iter_buf) {
    (void)iter_buf; // needs one word more than an iter_buf holds
    mp_obj_set_it_t *o = mp_obj_malloc(mp_obj_set_it_t, &mp_type_polymorph_iter);
    o->iternext = set_it_iternext;
    o->set = MP_OBJ_TO_PTR(set_in);
    o->pos = 0;
    o->used = o->set->used;
    return MP_OBJ_FROM_PTR(o);
}

/******************************************************************************/
/* set methods                                                                */

static mp_obj_t set_add(mp_obj_t self_in, mp_obj_t item) {
    check_set(self_in);
    set_add_key(MP_OBJ_TO_PTR(self_in), item);
    return mp_const_none;
}
static MP_DEFINE_CONST_FUN_OBJ_2(set_add_obj, set_add);

static mp_obj_t set_clear(mp_obj_t self_in) {
    check_set(self_in);
    set_clear_internal(MP_OBJ_TO_PTR(self_in));
    return mp_const_none;
}
static MP_DEFINE_CONST_FUN_OBJ_1(set_clear_obj, set_clear);

// a new set even for a frozenset (CPython's set_copy, used by the operators)
static mp_obj_t set_copy_new(mp_obj_t self_in) {
    return MP_OBJ_FROM_PTR(make_new_set(basetype(self_in), self_in));
}

static mp_obj_t set_copy(mp_obj_t self_in) {
    check_set_or_frozenset(self_in);
    #if MICROPY_PY_BUILTINS_FROZENSET
    if (mp_obj_is_exact_type(self_in, &mp_type_frozenset)) {
        return self_in;
    }
    #endif
    return set_copy_new(self_in);
}
static MP_DEFINE_CONST_FUN_OBJ_1(set_copy_obj, set_copy);

// a set as the key of contains/remove/discard is looked up as a frozenset
static mp_obj_t key_for_lookup(mp_obj_t key, int32_t *hash) {
    #if MICROPY_PY_BUILTINS_FROZENSET
    if (mp_obj_is_type(key, &mp_type_set)) {
        key = MP_OBJ_FROM_PTR(make_new_set(&mp_type_frozenset, key));
    }
    #endif
    *hash = cic_py_hash(key);
    return key;
}

static mp_obj_t set_discard(mp_obj_t self_in, mp_obj_t item) {
    check_set(self_in);
    int32_t h;
    item = key_for_lookup(item, &h);
    set_discard_entry(MP_OBJ_TO_PTR(self_in), item, h);
    return mp_const_none;
}
static MP_DEFINE_CONST_FUN_OBJ_2(set_discard_obj, set_discard);

static mp_obj_t set_remove(mp_obj_t self_in, mp_obj_t item) {
    check_set(self_in);
    int32_t h;
    mp_obj_t key = key_for_lookup(item, &h);
    if (!set_discard_entry(MP_OBJ_TO_PTR(self_in), key, h)) {
        mp_raise_type_arg(&mp_type_KeyError, item);
    }
    return mp_const_none;
}
static MP_DEFINE_CONST_FUN_OBJ_2(set_remove_obj, set_remove);

static mp_obj_t set_pop(mp_obj_t self_in) {
    check_set(self_in);
    mp_obj_set_t *so = MP_OBJ_TO_PTR(self_in);
    if (so->used == 0) {
        mp_raise_msg(&mp_type_KeyError, MP_ERROR_TEXT("pop from an empty set"));
    }
    cic_setentry_t *entry = so->table + (so->finger & so->mask);
    cic_setentry_t *limit = so->table + so->mask;
    while (!key_active(entry->key)) {
        entry++;
        if (entry > limit) {
            entry = so->table;
        }
    }
    mp_obj_t key = entry->key;
    entry->key = DUMMY;
    entry->hash = -1;
    so->used--;
    so->finger = entry - so->table + 1;
    return key;
}
static MP_DEFINE_CONST_FUN_OBJ_1(set_pop_obj, set_pop);

static mp_obj_t set_update(size_t n_args, const mp_obj_t *args) {
    check_set(args[0]);
    for (size_t i = 1; i < n_args; i++) {
        set_update_internal(MP_OBJ_TO_PTR(args[0]), args[i]);
    }
    return mp_const_none;
}
static MP_DEFINE_CONST_FUN_OBJ_VAR(set_update_obj, 1, set_update);

static mp_obj_t set_union(size_t n_args, const mp_obj_t *args) {
    check_set_or_frozenset(args[0]);
    mp_obj_set_t *result = MP_OBJ_TO_PTR(set_copy_new(args[0]));
    for (size_t i = 1; i < n_args; i++) {
        if (args[i] != args[0]) {
            set_update_internal(result, args[i]);
        }
    }
    return MP_OBJ_FROM_PTR(result);
}
static MP_DEFINE_CONST_FUN_OBJ_VAR(set_union_obj, 1, set_union);

static mp_obj_t set_intersection(mp_obj_t so_in, mp_obj_t other) {
    if (so_in == other) {
        return set_copy_new(so_in);
    }
    mp_obj_set_t *so = MP_OBJ_TO_PTR(so_in);
    mp_obj_set_t *result = set_new_empty(basetype(so_in));
    if (is_set_or_frozenset(other)) {
        mp_obj_set_t *o = MP_OBJ_TO_PTR(other);
        if (o->used > so->used) {
            mp_obj_set_t *t = so;
            so = o;
            o = t;
        }
        size_t pos = 0;
        cic_setentry_t *e;
        while ((e = set_next(o, &pos)) != NULL) {
            mp_obj_t key = e->key;
            int32_t hash = e->hash;
            if (set_contains_entry(so, key, hash)) {
                set_add_entry(result, key, hash);
            }
        }
        return MP_OBJ_FROM_PTR(result);
    }
    mp_obj_t iter = mp_getiter(other, NULL);
    mp_obj_t key;
    while ((key = mp_iternext(iter)) != MP_OBJ_STOP_ITERATION) {
        int32_t hash = cic_py_hash(key);
        if (set_contains_entry(so, key, hash)) {
            set_add_entry(result, key, hash);
            if (result->used >= so->used) {
                break;
            }
        }
    }
    return MP_OBJ_FROM_PTR(result);
}

static mp_obj_t set_intersection_multi(size_t n_args, const mp_obj_t *args) {
    check_set_or_frozenset(args[0]);
    if (n_args == 1) {
        return set_copy_new(args[0]);
    }
    mp_obj_t result = args[0];
    for (size_t i = 1; i < n_args; i++) {
        result = set_intersection(result, args[i]);
    }
    return result;
}
static MP_DEFINE_CONST_FUN_OBJ_VAR(set_intersect_obj, 1, set_intersection_multi);

static mp_obj_t set_intersection_update_multi(size_t n_args, const mp_obj_t *args) {
    check_set(args[0]);
    mp_obj_t tmp = set_intersection_multi(n_args, args);
    set_swap_bodies(MP_OBJ_TO_PTR(args[0]), MP_OBJ_TO_PTR(tmp));
    return mp_const_none;
}
static MP_DEFINE_CONST_FUN_OBJ_VAR(set_intersect_update_obj, 1, set_intersection_update_multi);

static mp_obj_t set_isdisjoint(mp_obj_t so_in, mp_obj_t other) {
    check_set_or_frozenset(so_in);
    mp_obj_set_t *so = MP_OBJ_TO_PTR(so_in);
    if (so_in == other) {
        return mp_obj_new_bool(so->used == 0);
    }
    if (is_set_or_frozenset(other)) {
        mp_obj_set_t *o = MP_OBJ_TO_PTR(other);
        if (o->used > so->used) {
            mp_obj_set_t *t = so;
            so = o;
            o = t;
        }
        size_t pos = 0;
        cic_setentry_t *e;
        while ((e = set_next(o, &pos)) != NULL) {
            if (set_contains_entry(so, e->key, e->hash)) {
                return mp_const_false;
            }
        }
        return mp_const_true;
    }
    mp_obj_t iter = mp_getiter(other, NULL);
    mp_obj_t key;
    while ((key = mp_iternext(iter)) != MP_OBJ_STOP_ITERATION) {
        if (set_contains_entry(so, key, cic_py_hash(key))) {
            return mp_const_false;
        }
    }
    return mp_const_true;
}
static MP_DEFINE_CONST_FUN_OBJ_2(set_isdisjoint_obj, set_isdisjoint);

static void set_difference_update_internal(mp_obj_set_t *so, mp_obj_t other) {
    if (MP_OBJ_FROM_PTR(so) == other) {
        set_clear_internal(so);
        return;
    }
    if (is_set_or_frozenset(other)) {
        mp_obj_set_t *o = MP_OBJ_TO_PTR(other);
        if ((o->used >> 3) > so->used) {
            o = MP_OBJ_TO_PTR(set_intersection(MP_OBJ_FROM_PTR(so), other));
        }
        size_t pos = 0;
        cic_setentry_t *e;
        while ((e = set_next(o, &pos)) != NULL) {
            set_discard_entry(so, e->key, e->hash);
        }
    } else {
        mp_obj_t iter = mp_getiter(other, NULL);
        mp_obj_t key;
        while ((key = mp_iternext(iter)) != MP_OBJ_STOP_ITERATION) {
            int32_t h;
            key = key_for_lookup(key, &h);
            set_discard_entry(so, key, h);
        }
    }
    if (so->fill - so->used <= so->mask / 4) {
        return;
    }
    set_table_resize(so, so->used > 50000 ? so->used * 2 : so->used * 4);
}

static mp_obj_t set_difference(mp_obj_t so_in, mp_obj_t other) {
    mp_obj_set_t *so = MP_OBJ_TO_PTR(so_in);
    size_t other_size;
    if (is_set_or_frozenset(other)) {
        other_size = ((mp_obj_set_t *)MP_OBJ_TO_PTR(other))->used;
    } else if (mp_obj_is_exact_type(other, &mp_type_dict)) {
        other_size = mp_obj_dict_get_map(other)->used;
    } else {
        mp_obj_set_t *r = MP_OBJ_TO_PTR(set_copy_new(so_in));
        set_difference_update_internal(r, other);
        return MP_OBJ_FROM_PTR(r);
    }
    if ((so->used >> 2) > other_size) {
        mp_obj_set_t *r = MP_OBJ_TO_PTR(set_copy_new(so_in));
        set_difference_update_internal(r, other);
        return MP_OBJ_FROM_PTR(r);
    }
    mp_obj_set_t *result = set_new_empty(basetype(so_in));
    size_t pos = 0;
    cic_setentry_t *e;
    if (mp_obj_is_exact_type(other, &mp_type_dict)) {
        mp_map_t *map = mp_obj_dict_get_map(other);
        while ((e = set_next(so, &pos)) != NULL) {
            mp_obj_t key = e->key;
            int32_t hash = e->hash;
            if (mp_map_lookup(map, key, MP_MAP_LOOKUP) == NULL) {
                set_add_entry(result, key, hash);
            }
        }
        return MP_OBJ_FROM_PTR(result);
    }
    mp_obj_set_t *o = MP_OBJ_TO_PTR(other);
    while ((e = set_next(so, &pos)) != NULL) {
        mp_obj_t key = e->key;
        int32_t hash = e->hash;
        if (!set_contains_entry(o, key, hash)) {
            set_add_entry(result, key, hash);
        }
    }
    return MP_OBJ_FROM_PTR(result);
}

static mp_obj_t set_diff(size_t n_args, const mp_obj_t *args) {
    check_set_or_frozenset(args[0]);
    if (n_args == 1) {
        return set_copy_new(args[0]);
    }
    mp_obj_t result = set_difference(args[0], args[1]);
    for (size_t i = 2; i < n_args; i++) {
        set_difference_update_internal(MP_OBJ_TO_PTR(result), args[i]);
    }
    return result;
}
static MP_DEFINE_CONST_FUN_OBJ_VAR(set_diff_obj, 1, set_diff);

static mp_obj_t set_diff_update(size_t n_args, const mp_obj_t *args) {
    check_set(args[0]);
    for (size_t i = 1; i < n_args; i++) {
        set_difference_update_internal(MP_OBJ_TO_PTR(args[0]), args[i]);
    }
    return mp_const_none;
}
static MP_DEFINE_CONST_FUN_OBJ_VAR(set_diff_update_obj, 1, set_diff_update);

static void set_symmetric_difference_update_internal(mp_obj_set_t *so, mp_obj_t other) {
    if (MP_OBJ_FROM_PTR(so) == other) {
        set_clear_internal(so);
        return;
    }
    if (mp_obj_is_exact_type(other, &mp_type_dict)) {
        mp_map_t *map = mp_obj_dict_get_map(other);
        for (size_t i = 0; i < map->alloc; i++) {
            if (mp_map_slot_is_filled(map, i)) {
                mp_obj_t key = map->table[i].key;
                int32_t hash = cic_py_hash(key);
                if (!set_discard_entry(so, key, hash)) {
                    set_add_entry(so, key, hash);
                }
            }
        }
        return;
    }
    mp_obj_set_t *otherset = is_set_or_frozenset(other) ? MP_OBJ_TO_PTR(other) : make_new_set(basetype(MP_OBJ_FROM_PTR(so)), other);
    size_t pos = 0;
    cic_setentry_t *e;
    while ((e = set_next(otherset, &pos)) != NULL) {
        mp_obj_t key = e->key;
        int32_t hash = e->hash;
        if (!set_discard_entry(so, key, hash)) {
            set_add_entry(so, key, hash);
        }
    }
}

static mp_obj_t set_symmetric_difference_update(mp_obj_t self_in, mp_obj_t other_in) {
    check_set(self_in);
    set_symmetric_difference_update_internal(MP_OBJ_TO_PTR(self_in), other_in);
    return mp_const_none;
}
static MP_DEFINE_CONST_FUN_OBJ_2(set_symmetric_difference_update_obj, set_symmetric_difference_update);

static mp_obj_t set_symmetric_difference(mp_obj_t self_in, mp_obj_t other_in) {
    check_set_or_frozenset(self_in);
    mp_obj_set_t *otherset = make_new_set(basetype(self_in), other_in);
    set_symmetric_difference_update_internal(otherset, self_in);
    return MP_OBJ_FROM_PTR(otherset);
}
static MP_DEFINE_CONST_FUN_OBJ_2(set_symmetric_difference_obj, set_symmetric_difference);

static bool set_issubset_internal(mp_obj_t so_in, mp_obj_t other) {
    mp_obj_set_t *so = MP_OBJ_TO_PTR(so_in);
    if (!is_set_or_frozenset(other)) {
        mp_obj_set_t *tmp = MP_OBJ_TO_PTR(set_intersection(so_in, other));
        return tmp->used == so->used;
    }
    mp_obj_set_t *o = MP_OBJ_TO_PTR(other);
    if (so->used > o->used) {
        return false;
    }
    size_t pos = 0;
    cic_setentry_t *e;
    while ((e = set_next(so, &pos)) != NULL) {
        if (!set_contains_entry(o, e->key, e->hash)) {
            return false;
        }
    }
    return true;
}

static bool set_issuperset_internal(mp_obj_t so_in, mp_obj_t other) {
    if (is_set_or_frozenset(other)) {
        return set_issubset_internal(other, so_in);
    }
    mp_obj_set_t *so = MP_OBJ_TO_PTR(so_in);
    mp_obj_t iter = mp_getiter(other, NULL);
    mp_obj_t key;
    while ((key = mp_iternext(iter)) != MP_OBJ_STOP_ITERATION) {
        if (!set_contains_entry(so, key, cic_py_hash(key))) {
            return false;
        }
    }
    return true;
}

static mp_obj_t set_issubset(mp_obj_t self_in, mp_obj_t other_in) {
    check_set_or_frozenset(self_in);
    return mp_obj_new_bool(set_issubset_internal(self_in, other_in));
}
static MP_DEFINE_CONST_FUN_OBJ_2(set_issubset_obj, set_issubset);

static mp_obj_t set_issuperset(mp_obj_t self_in, mp_obj_t other_in) {
    check_set_or_frozenset(self_in);
    return mp_obj_new_bool(set_issuperset_internal(self_in, other_in));
}
static MP_DEFINE_CONST_FUN_OBJ_2(set_issuperset_obj, set_issuperset);

static mp_obj_t set_unary_op(mp_unary_op_t op, mp_obj_t self_in) {
    mp_obj_set_t *self = MP_OBJ_TO_PTR(self_in);
    switch (op) {
        case MP_UNARY_OP_BOOL:
            return mp_obj_new_bool(self->used != 0);
        case MP_UNARY_OP_LEN:
            return MP_OBJ_NEW_SMALL_INT(self->used);
        #if MICROPY_PY_BUILTINS_FROZENSET
        case MP_UNARY_OP_HASH:
            if (mp_obj_is_type(self_in, &mp_type_frozenset)) {
                return MP_OBJ_NEW_SMALL_INT(frozenset_hash(self));
            }
            MP_FALLTHROUGH
        #endif
        default:
            return MP_OBJ_NULL; // op not supported
    }
}

static mp_obj_t set_binary_op(mp_binary_op_t op, mp_obj_t lhs, mp_obj_t rhs) {
    if (op == MP_BINARY_OP_CONTAINS) {
        int32_t h;
        rhs = key_for_lookup(rhs, &h);
        return mp_obj_new_bool(set_contains_entry(MP_OBJ_TO_PTR(lhs), rhs, h));
    }
    if (!is_set_or_frozenset(rhs)) {
        return MP_OBJ_NULL;
    }
    bool mutable_lhs = mp_obj_is_type(lhs, &mp_type_set);
    mp_obj_set_t *l = MP_OBJ_TO_PTR(lhs), *r = MP_OBJ_TO_PTR(rhs);
    switch (op) {
        case MP_BINARY_OP_OR: {
            mp_obj_set_t *result = MP_OBJ_TO_PTR(set_copy_new(lhs));
            if (lhs != rhs) {
                set_update_internal(result, rhs);
            }
            return MP_OBJ_FROM_PTR(result);
        }
        case MP_BINARY_OP_AND:
            return set_intersection(lhs, rhs);
        case MP_BINARY_OP_SUBTRACT:
            return set_difference(lhs, rhs);
        case MP_BINARY_OP_XOR:
            return set_symmetric_difference(lhs, rhs);
        case MP_BINARY_OP_INPLACE_OR:
            if (!mutable_lhs) {
                return set_binary_op(MP_BINARY_OP_OR, lhs, rhs);
            }
            set_update_internal(l, rhs);
            return lhs;
        case MP_BINARY_OP_INPLACE_AND: {
            if (!mutable_lhs) {
                return set_intersection(lhs, rhs);
            }
            mp_obj_t tmp = set_intersection(lhs, rhs);
            set_swap_bodies(l, MP_OBJ_TO_PTR(tmp));
            return lhs;
        }
        case MP_BINARY_OP_INPLACE_SUBTRACT:
            if (!mutable_lhs) {
                return set_difference(lhs, rhs);
            }
            set_difference_update_internal(l, rhs);
            return lhs;
        case MP_BINARY_OP_INPLACE_XOR:
            if (!mutable_lhs) {
                return set_symmetric_difference(lhs, rhs);
            }
            set_symmetric_difference_update_internal(l, rhs);
            return lhs;
        case MP_BINARY_OP_EQUAL:
            if (l->used != r->used) {
                return mp_const_false;
            }
            return mp_obj_new_bool(set_issubset_internal(lhs, rhs));
        case MP_BINARY_OP_LESS_EQUAL:
            return mp_obj_new_bool(set_issubset_internal(lhs, rhs));
        case MP_BINARY_OP_MORE_EQUAL:
            return mp_obj_new_bool(set_issuperset_internal(lhs, rhs));
        case MP_BINARY_OP_LESS:
            if (l->used >= r->used) {
                return mp_const_false;
            }
            return mp_obj_new_bool(set_issubset_internal(lhs, rhs));
        case MP_BINARY_OP_MORE:
            if (l->used <= r->used) {
                return mp_const_false;
            }
            return mp_obj_new_bool(set_issuperset_internal(lhs, rhs));
        default:
            return MP_OBJ_NULL; // op not supported
    }
}

/******************************************************************************/
/* set constructors & public C API                                            */

static const mp_rom_map_elem_t set_locals_dict_table[] = {
    { MP_ROM_QSTR(MP_QSTR_add), MP_ROM_PTR(&set_add_obj) },
    { MP_ROM_QSTR(MP_QSTR_clear), MP_ROM_PTR(&set_clear_obj) },
    { MP_ROM_QSTR(MP_QSTR_copy), MP_ROM_PTR(&set_copy_obj) },
    { MP_ROM_QSTR(MP_QSTR_discard), MP_ROM_PTR(&set_discard_obj) },
    { MP_ROM_QSTR(MP_QSTR_difference), MP_ROM_PTR(&set_diff_obj) },
    { MP_ROM_QSTR(MP_QSTR_difference_update), MP_ROM_PTR(&set_diff_update_obj) },
    { MP_ROM_QSTR(MP_QSTR_intersection), MP_ROM_PTR(&set_intersect_obj) },
    { MP_ROM_QSTR(MP_QSTR_intersection_update), MP_ROM_PTR(&set_intersect_update_obj) },
    { MP_ROM_QSTR(MP_QSTR_isdisjoint), MP_ROM_PTR(&set_isdisjoint_obj) },
    { MP_ROM_QSTR(MP_QSTR_issubset), MP_ROM_PTR(&set_issubset_obj) },
    { MP_ROM_QSTR(MP_QSTR_issuperset), MP_ROM_PTR(&set_issuperset_obj) },
    { MP_ROM_QSTR(MP_QSTR_pop), MP_ROM_PTR(&set_pop_obj) },
    { MP_ROM_QSTR(MP_QSTR_remove), MP_ROM_PTR(&set_remove_obj) },
    { MP_ROM_QSTR(MP_QSTR_symmetric_difference), MP_ROM_PTR(&set_symmetric_difference_obj) },
    { MP_ROM_QSTR(MP_QSTR_symmetric_difference_update), MP_ROM_PTR(&set_symmetric_difference_update_obj) },
    { MP_ROM_QSTR(MP_QSTR_union), MP_ROM_PTR(&set_union_obj) },
    { MP_ROM_QSTR(MP_QSTR_update), MP_ROM_PTR(&set_update_obj) },
    { MP_ROM_QSTR(MP_QSTR___contains__), MP_ROM_PTR(&mp_op_contains_obj) },
};
static MP_DEFINE_CONST_DICT(set_locals_dict, set_locals_dict_table);

MP_DEFINE_CONST_OBJ_TYPE(
    mp_type_set,
    MP_QSTR_set,
    MP_TYPE_FLAG_ITER_IS_GETITER,
    make_new, set_make_new,
    print, set_print,
    unary_op, set_unary_op,
    binary_op, set_binary_op,
    iter, set_getiter,
    locals_dict, &set_locals_dict
    );

#if MICROPY_PY_BUILTINS_FROZENSET
static const mp_rom_map_elem_t frozenset_locals_dict_table[] = {
    { MP_ROM_QSTR(MP_QSTR_copy), MP_ROM_PTR(&set_copy_obj) },
    { MP_ROM_QSTR(MP_QSTR_difference), MP_ROM_PTR(&set_diff_obj) },
    { MP_ROM_QSTR(MP_QSTR_intersection), MP_ROM_PTR(&set_intersect_obj) },
    { MP_ROM_QSTR(MP_QSTR_isdisjoint), MP_ROM_PTR(&set_isdisjoint_obj) },
    { MP_ROM_QSTR(MP_QSTR_issubset), MP_ROM_PTR(&set_issubset_obj) },
    { MP_ROM_QSTR(MP_QSTR_issuperset), MP_ROM_PTR(&set_issuperset_obj) },
    { MP_ROM_QSTR(MP_QSTR_symmetric_difference), MP_ROM_PTR(&set_symmetric_difference_obj) },
    { MP_ROM_QSTR(MP_QSTR_union), MP_ROM_PTR(&set_union_obj) },
    { MP_ROM_QSTR(MP_QSTR___contains__), MP_ROM_PTR(&mp_op_contains_obj) },
};
static MP_DEFINE_CONST_DICT(frozenset_locals_dict, frozenset_locals_dict_table);

MP_DEFINE_CONST_OBJ_TYPE(
    mp_type_frozenset,
    MP_QSTR_frozenset,
    MP_TYPE_FLAG_EQ_CHECKS_OTHER_TYPE | MP_TYPE_FLAG_ITER_IS_GETITER,
    make_new, set_make_new,
    print, set_print,
    unary_op, set_unary_op,
    binary_op, set_binary_op,
    iter, set_getiter,
    locals_dict, &frozenset_locals_dict
    );
#endif

mp_obj_t mp_obj_new_set(size_t n_args, mp_obj_t *items) {
    mp_obj_set_t *o = set_new_empty(&mp_type_set);
    for (size_t i = 0; i < n_args; i++) {
        set_add_key(o, items[i]);
    }
    return MP_OBJ_FROM_PTR(o);
}

void mp_obj_set_store(mp_obj_t self_in, mp_obj_t item) {
    mp_check_self(mp_obj_is_type(self_in, &mp_type_set));
    set_add_key(MP_OBJ_TO_PTR(self_in), item);
}

#endif // MICROPY_PY_BUILTINS_SET
