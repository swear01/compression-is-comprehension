/*
 * This file is part of the MicroPython project, http://micropython.org/
 *
 * The MIT License (MIT)
 *
 * Copyright (c) 2013, 2014 Damien P. George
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

#include <stdlib.h>

#include "py/runtime.h"
#include <string.h>
#include "py/objint.h"
#include "py/objtuple.h"

/******************************************************************************/
/* range iterator                                                             */

typedef struct _mp_obj_range_it_t {
    mp_obj_base_t base;
    mp_int_t cur;
    mp_int_t stop;
    mp_int_t step;
} mp_obj_range_it_t;

static mp_obj_t range_it_iternext(mp_obj_t o_in) {
    mp_obj_range_it_t *o = MP_OBJ_TO_PTR(o_in);
    if ((o->step > 0 && o->cur < o->stop) || (o->step < 0 && o->cur > o->stop)) {
        mp_int_t cur = o->cur;
        o->cur += o->step;
        return mp_obj_new_int(cur);
    } else {
        return MP_OBJ_STOP_ITERATION;
    }
}

static MP_DEFINE_CONST_OBJ_TYPE(
    mp_type_range_it,
    MP_QSTR_iterator,
    MP_TYPE_FLAG_ITER_IS_ITERNEXT,
    iter, range_it_iternext
    );

static mp_obj_t mp_obj_new_range_iterator(mp_int_t cur, mp_int_t stop, mp_int_t step, mp_obj_iter_buf_t *iter_buf) {
    assert(sizeof(mp_obj_range_it_t) <= sizeof(mp_obj_iter_buf_t));
    mp_obj_range_it_t *o = (mp_obj_range_it_t *)iter_buf;
    o->base.type = &mp_type_range_it;
    o->cur = cur;
    o->stop = stop;
    o->step = step;
    return MP_OBJ_FROM_PTR(o);
}

/******************************************************************************/
/* range                                                                      */

typedef struct _mp_obj_range_t {
    mp_obj_base_t base;
    mp_int_t start;
    mp_int_t stop;
    mp_int_t step;
} mp_obj_range_t;

// CIC: a range whose ends don't fit machine ints (CPython takes any int) has step 0 (never a real step) and keeps
// a tuple (start, stop, step, len) of int objects in `start` (the GC scans the object's words, so it stays alive)
#define CIC_BIG(r) MP_OBJ_FROM_PTR((void *)(r)->start)

// CIC: big ranges. Machine-int ranges keep the fast code below; a range with any end at or past 2**61
// (so stop - start + step can't overflow) keeps its numbers as int objects.
#define CIC_OP(op, a, b) mp_binary_op(MP_BINARY_OP_##op, (a), (b))
#define CIC_TRUE(o) ((o) == mp_const_true)

static void cic_range_objs(const mp_obj_range_t *r, mp_obj_t *v) {
    if (r->step == 0) {
        size_t n;
        mp_obj_t *items;
        mp_obj_tuple_get(CIC_BIG(r), &n, &items);
        memcpy(v, items, 4 * sizeof(mp_obj_t));
    } else {
        mp_int_t len = (r->stop - r->start + r->step + (r->step > 0 ? -1 : 1)) / r->step;
        v[0] = mp_obj_new_int(r->start);
        v[1] = mp_obj_new_int(r->stop);
        v[2] = mp_obj_new_int(r->step);
        v[3] = mp_obj_new_int(len < 0 ? 0 : len);
    }
}

static mp_obj_t cic_big_range(mp_obj_t start, mp_obj_t stop, mp_obj_t step) {
    mp_obj_t zero = MP_OBJ_NEW_SMALL_INT(0);
    bool pos = CIC_TRUE(CIC_OP(MORE, step, zero));
    mp_obj_t len = CIC_OP(FLOOR_DIVIDE, CIC_OP(ADD, CIC_OP(SUBTRACT, stop, start), CIC_OP(SUBTRACT, step, MP_OBJ_NEW_SMALL_INT(pos ? 1 : -1))), step);
    if (CIC_TRUE(CIC_OP(LESS, len, zero))) {
        len = zero;
    }
    mp_obj_range_t *o = mp_obj_malloc(mp_obj_range_t, &mp_type_range);
    mp_obj_t t[4] = {start, stop, step, len};
    o->start = (mp_int_t)MP_OBJ_TO_PTR(mp_obj_new_tuple(4, t));
    o->stop = 0;
    o->step = 0;
    return MP_OBJ_FROM_PTR(o);
}

typedef struct _cic_range_bigit_t {
    mp_obj_base_t base;
    mp_obj_t cur, stop, step;
    bool pos;
} cic_range_bigit_t;

static mp_obj_t cic_range_bigit_next(mp_obj_t o_in) {
    cic_range_bigit_t *o = MP_OBJ_TO_PTR(o_in);
    if (CIC_TRUE(CIC_OP(LESS, o->pos ? o->cur : o->stop, o->pos ? o->stop : o->cur))) {
        mp_obj_t cur = o->cur;
        o->cur = CIC_OP(ADD, cur, o->step);
        return cur;
    }
    return MP_OBJ_STOP_ITERATION;
}

static MP_DEFINE_CONST_OBJ_TYPE(
    cic_type_range_bigit,
    MP_QSTR_iterator,
    MP_TYPE_FLAG_ITER_IS_ITERNEXT,
    iter, cic_range_bigit_next
    );

static void range_print(const mp_print_t *print, mp_obj_t self_in, mp_print_kind_t kind) {
    (void)kind;
    mp_obj_range_t *self = MP_OBJ_TO_PTR(self_in);
    mp_printf(print, "range(" INT_FMT ", " INT_FMT "", self->start, self->stop);
    if (self->step == 1) {
        mp_print_str(print, ")");
    } else {
        mp_printf(print, ", " INT_FMT ")", self->step);
    }
}

static void cic_range_print(const mp_print_t *print, mp_obj_t self_in, mp_print_kind_t kind) {
    mp_obj_range_t *self = MP_OBJ_TO_PTR(self_in);
    if (self->step != 0) {
        range_print(print, self_in, kind);
        return;
    }
    mp_obj_t v[4];
    cic_range_objs(self, v);
    mp_print_str(print, "range(");
    mp_obj_print_helper(print, v[0], PRINT_REPR);
    mp_print_str(print, ", ");
    mp_obj_print_helper(print, v[1], PRINT_REPR);
    if (v[2] != MP_OBJ_NEW_SMALL_INT(1)) {
        mp_print_str(print, ", ");
        mp_obj_print_helper(print, v[2], PRINT_REPR);
    }
    mp_print_str(print, ")");
}

static bool cic_range_small(mp_obj_t a) {
    if (mp_obj_is_bool(a)) {
        return true;
    }
    if (!mp_obj_is_small_int(a)) {
        return false;
    }
    mp_int_t v = MP_OBJ_SMALL_INT_VALUE(a);
    return v > -((mp_int_t)1 << 61) && v < ((mp_int_t)1 << 61);
}

static mp_obj_t range_make_new(const mp_obj_type_t *type, size_t n_args, size_t n_kw, const mp_obj_t *args) {
    mp_arg_check_num(n_args, n_kw, 1, 3, false);

    bool big = false;
    for (size_t i = 0; i < n_args; i++) {
        if (!cic_range_small(args[i])) {
            if (!mp_obj_is_int(args[i])) {
                mp_raise_TypeError_int_conversion(args[i]); // "'float' object cannot be interpreted as an integer"
            }
            big = true;
        }
    }
    if (big) {
        mp_obj_t v[3] = {MP_OBJ_NEW_SMALL_INT(0), MP_OBJ_NULL, MP_OBJ_NEW_SMALL_INT(1)};
        for (size_t i = 0; i < n_args; i++) {
            mp_obj_t a = mp_obj_is_bool(args[i]) ? MP_OBJ_NEW_SMALL_INT(args[i] == mp_const_true) : args[i];
            v[n_args == 1 ? 1 : i] = a;
        }
        if (v[2] == MP_OBJ_NEW_SMALL_INT(0)) {
            mp_raise_ValueError(MP_ERROR_TEXT("range() arg 3 must not be zero"));
        }
        return cic_big_range(v[0], v[1], v[2]);
    }

    mp_obj_range_t *o = mp_obj_malloc(mp_obj_range_t, type);
    o->start = 0;
    o->step = 1;

    if (n_args == 1) {
        o->stop = mp_obj_get_int(args[0]);
    } else {
        o->start = mp_obj_get_int(args[0]);
        o->stop = mp_obj_get_int(args[1]);
        if (n_args == 3) {
            o->step = mp_obj_get_int(args[2]);
            if (o->step == 0) {
                mp_raise_ValueError(MP_ERROR_TEXT("range() arg 3 must not be zero"));
            }
        }
    }

    return MP_OBJ_FROM_PTR(o);
}

static mp_int_t range_len(mp_obj_range_t *self) {
    // When computing length, need to take into account step!=1 and step<0.
    mp_int_t len = self->stop - self->start + self->step;
    if (self->step > 0) {
        len -= 1;
    } else {
        len += 1;
    }
    len = len / self->step;
    if (len < 0) {
        len = 0;
    }
    return len;
}

static mp_obj_t range_unary_op(mp_unary_op_t op, mp_obj_t self_in) {
    mp_obj_range_t *self = MP_OBJ_TO_PTR(self_in);
    if (self->step == 0) {
        mp_obj_t v[4];
        cic_range_objs(self, v);
        switch (op) {
            case MP_UNARY_OP_BOOL:
                return mp_obj_new_bool(v[3] != MP_OBJ_NEW_SMALL_INT(0));
            case MP_UNARY_OP_LEN: {
                mp_int_t n;
                if (!mp_obj_is_small_int(v[3]) && !mpz_as_int_checked(&((mp_obj_int_t *)MP_OBJ_TO_PTR(v[3]))->mpz, &n)) {
                    mp_raise_msg(&mp_type_OverflowError, MP_ERROR_TEXT("Python int too large to convert to C ssize_t"));
                }
                return v[3];
            }
            default:
                return MP_OBJ_NULL;
        }
    }
    mp_int_t len = range_len(self);
    switch (op) {
        case MP_UNARY_OP_BOOL:
            return mp_obj_new_bool(len > 0);
        case MP_UNARY_OP_LEN:
            return mp_obj_new_int(len);
        default:
            return MP_OBJ_NULL;      // op not supported
    }
}

static mp_obj_t range_binary_op(mp_binary_op_t op, mp_obj_t lhs_in, mp_obj_t rhs_in) {
    if (op == MP_BINARY_OP_CONTAINS && (mp_obj_is_int(rhs_in) || mp_obj_is_bool(rhs_in)) && ((mp_obj_range_t *)MP_OBJ_TO_PTR(lhs_in))->step == 0) {
        mp_obj_t v[4];
        cic_range_objs(MP_OBJ_TO_PTR(lhs_in), v);
        mp_obj_t x = mp_obj_is_bool(rhs_in) ? MP_OBJ_NEW_SMALL_INT(rhs_in == mp_const_true) : rhs_in;
        bool pos = CIC_TRUE(CIC_OP(MORE, v[2], MP_OBJ_NEW_SMALL_INT(0)));
        bool in = pos ? CIC_TRUE(CIC_OP(LESS_EQUAL, v[0], x)) && CIC_TRUE(CIC_OP(LESS, x, v[1]))
                      : CIC_TRUE(CIC_OP(LESS, v[1], x)) && CIC_TRUE(CIC_OP(LESS_EQUAL, x, v[0]));
        return mp_obj_new_bool(in && CIC_OP(MODULO, CIC_OP(SUBTRACT, x, v[0]), v[2]) == MP_OBJ_NEW_SMALL_INT(0));
    }
    if (op == MP_BINARY_OP_CONTAINS && (mp_obj_is_int(rhs_in) || mp_obj_is_bool(rhs_in))) {
        // CIC: `x in range(...)` for an int is arithmetic, like CPython (no walk over the range)
        mp_obj_range_t *r = MP_OBJ_TO_PTR(lhs_in);
        mp_int_t x;
        if (mp_obj_is_bool(rhs_in)) {
            x = rhs_in == mp_const_true;
        } else if (mp_obj_is_small_int(rhs_in)) {
            x = MP_OBJ_SMALL_INT_VALUE(rhs_in);
        } else if (!mpz_as_int_checked(&((mp_obj_int_t *)MP_OBJ_TO_PTR(rhs_in))->mpz, &x)) {
            return mp_const_false;   // a big int: the range's ends are machine ints
        }
        bool in = r->step > 0 ? (r->start <= x && x < r->stop) : (r->stop < x && x <= r->start);
        if (in) {
            mp_uint_t d = r->step > 0 ? (mp_uint_t)x - (mp_uint_t)r->start : (mp_uint_t)r->start - (mp_uint_t)x;
            mp_uint_t st = r->step > 0 ? (mp_uint_t)r->step : -(mp_uint_t)r->step;
            in = d % st == 0;
        }
        return mp_obj_new_bool(in);
    }
    #if MICROPY_PY_BUILTINS_RANGE_BINOP
    if (!mp_obj_is_type(rhs_in, &mp_type_range) || op != MP_BINARY_OP_EQUAL) {
        return MP_OBJ_NULL; // op not supported
    }
    mp_obj_range_t *lhs = MP_OBJ_TO_PTR(lhs_in);
    mp_obj_range_t *rhs = MP_OBJ_TO_PTR(rhs_in);
    if (lhs->step == 0 || rhs->step == 0) {
        mp_obj_t a[4], b[4];
        cic_range_objs(lhs, a);
        cic_range_objs(rhs, b);
        return mp_obj_new_bool(mp_obj_equal(a[3], b[3])
            && (a[3] == MP_OBJ_NEW_SMALL_INT(0)
                || (mp_obj_equal(a[0], b[0]) && (a[3] == MP_OBJ_NEW_SMALL_INT(1) || mp_obj_equal(a[2], b[2])))));
    }
    mp_int_t lhs_len = range_len(lhs);
    mp_int_t rhs_len = range_len(rhs);
    return mp_obj_new_bool(
        lhs_len == rhs_len
        && (lhs_len == 0
            || (lhs->start == rhs->start
                && (lhs_len == 1 || lhs->step == rhs->step)))
        );
    #else
    return MP_OBJ_NULL; // op not supported
    #endif
}

static mp_obj_t range_subscr(mp_obj_t self_in, mp_obj_t index, mp_obj_t value) {
    if (value == MP_OBJ_SENTINEL) {
        // load
        mp_obj_range_t *self = MP_OBJ_TO_PTR(self_in);
        if (self->step == 0 || (mp_obj_is_int(index) && !mp_obj_is_small_int(index))) {
            // a big range, or a big index (CPython: IndexError, not OverflowError)
            mp_obj_t v[4];
            cic_range_objs(self, v);
            #if MICROPY_PY_BUILTINS_SLICE
            if (mp_obj_is_type(index, &mp_type_slice)) {
                mp_raise_NotImplementedError(MP_ERROR_TEXT("slicing a range past 64 bits"));
            }
            #endif
            if (!mp_obj_is_int(index) && !mp_obj_is_bool(index)) {
                mp_raise_msg_varg(&mp_type_TypeError, MP_ERROR_TEXT("range indices must be integers or slices, not %s"), mp_obj_get_type_str(index));
            }
            mp_obj_t i = mp_obj_is_bool(index) ? MP_OBJ_NEW_SMALL_INT(index == mp_const_true) : index;
            if (CIC_TRUE(CIC_OP(LESS, i, MP_OBJ_NEW_SMALL_INT(0)))) {
                i = CIC_OP(ADD, i, v[3]);
            }
            if (CIC_TRUE(CIC_OP(LESS, i, MP_OBJ_NEW_SMALL_INT(0))) || !CIC_TRUE(CIC_OP(LESS, i, v[3]))) {
                mp_raise_msg(&mp_type_IndexError, MP_ERROR_TEXT("range object index out of range"));
            }
            return CIC_OP(ADD, v[0], CIC_OP(MULTIPLY, i, v[2]));
        }
        mp_int_t len = range_len(self);
        #if MICROPY_PY_BUILTINS_SLICE
        if (mp_obj_is_type(index, &mp_type_slice)) {
            mp_bound_slice_t slice;
            mp_obj_slice_indices(index, len, &slice);
            mp_obj_range_t *o = mp_obj_malloc(mp_obj_range_t, &mp_type_range);
            o->start = self->start + slice.start * self->step;
            o->stop = self->start + slice.stop * self->step;
            o->step = slice.step * self->step;
            return MP_OBJ_FROM_PTR(o);
        }
        #endif
        size_t index_val = mp_get_index(self->base.type, len, index, false);
        return mp_obj_new_int(self->start + index_val * self->step);
    } else {
        return MP_OBJ_NULL; // op not supported
    }
}

static mp_obj_t range_getiter(mp_obj_t o_in, mp_obj_iter_buf_t *iter_buf) {
    mp_obj_range_t *o = MP_OBJ_TO_PTR(o_in);
    if (o->step == 0) {
        mp_obj_t v[4];
        cic_range_objs(o, v);
        cic_range_bigit_t *it = mp_obj_malloc(cic_range_bigit_t, &cic_type_range_bigit);
        it->cur = v[0];
        it->stop = v[1];
        it->step = v[2];
        it->pos = CIC_TRUE(CIC_OP(MORE, v[2], MP_OBJ_NEW_SMALL_INT(0)));
        return MP_OBJ_FROM_PTR(it);
    }
    return mp_obj_new_range_iterator(o->start, o->stop, o->step, iter_buf);
}


#if MICROPY_PY_BUILTINS_RANGE_ATTRS
static void range_attr(mp_obj_t o_in, qstr attr, mp_obj_t *dest) {
    if (dest[0] != MP_OBJ_NULL) {
        // not load attribute
        return;
    }
    mp_obj_range_t *o = MP_OBJ_TO_PTR(o_in);
    if (o->step == 0) {
        mp_obj_t v[4];
        cic_range_objs(o, v);
        if (attr == MP_QSTR_start) {
            dest[0] = v[0];
        } else if (attr == MP_QSTR_stop) {
            dest[0] = v[1];
        } else if (attr == MP_QSTR_step) {
            dest[0] = v[2];
        }
        return;
    }
    if (attr == MP_QSTR_start) {
        dest[0] = mp_obj_new_int(o->start);
    } else if (attr == MP_QSTR_stop) {
        dest[0] = mp_obj_new_int(o->stop);
    } else if (attr == MP_QSTR_step) {
        dest[0] = mp_obj_new_int(o->step);
    }
}
#endif

#define RANGE_TYPE_BINOP binary_op, range_binary_op,

#if MICROPY_PY_BUILTINS_RANGE_ATTRS
#define RANGE_TYPE_ATTR attr, range_attr,
#else
#define RANGE_TYPE_ATTR
#endif

MP_DEFINE_CONST_OBJ_TYPE(
    mp_type_range,
    MP_QSTR_range,
    MP_TYPE_FLAG_NONE,
    make_new, range_make_new,
    RANGE_TYPE_BINOP
    RANGE_TYPE_ATTR
    print, cic_range_print,
    unary_op, range_unary_op,
    subscr, range_subscr,
    iter, range_getiter
    );
