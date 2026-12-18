/*
 * This file is part of the MicroPython project, http://micropython.org/
 *
 * The MIT License (MIT)
 *
 * Copyright (c) 2013, 2014 Damien P. George
 * Copyright (c) 2014-2016 Paul Sokolovsky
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

#include <string.h>
#include <assert.h>

#include "py/objstr.h"
#include "py/gc.h"
#include "py/unicode.h"
#include "py/objlist.h"
#include "py/runtime.h"

#if MICROPY_PY_BUILTINS_STR_UNICODE

static mp_obj_t mp_obj_new_str_iterator(mp_obj_t str, mp_obj_iter_buf_t *iter_buf);

/******************************************************************************/
/* str                                                                        */

static void uni_print_quoted(const mp_print_t *print, const byte *str_data, uint str_len) {
    // this escapes characters, but it will be very slow to print (calling print many times)
    bool has_single_quote = false;
    bool has_double_quote = false;
    for (const byte *s = str_data, *top = str_data + str_len; !has_double_quote && s < top; s++) {
        if (*s == '\'') {
            has_single_quote = true;
        } else if (*s == '"') {
            has_double_quote = true;
        }
    }
    unichar quote_char = '\'';
    if (has_single_quote && !has_double_quote) {
        quote_char = '"';
    }
    mp_printf(print, "%c", quote_char);
    const byte *s = str_data, *top = str_data + str_len;
    while (s < top) {
        const byte *seq_start = s;
        unichar ch;
        ch = utf8_get_char(s);
        s = utf8_next_char(s);
        size_t seq_len = s - seq_start;
        if (ch == quote_char) {
            mp_printf(print, "\\%c", quote_char);
        } else if (ch == '\\') {
            mp_print_str(print, "\\\\");
        } else if (32 <= ch && ch <= 126) {
            mp_printf(print, "%c", ch);
        } else if (ch == '\n') {
            mp_print_str(print, "\\n");
        } else if (ch == '\r') {
            mp_print_str(print, "\\r");
        } else if (ch == '\t') {
            mp_print_str(print, "\\t");
        } else if (ch <= 127) {
            mp_printf(print, "\\x%02x", ch);
        } else if (ch < 0xD800) {
            // Printable Unicode character (excluding surrogates) - output UTF-8 bytes directly
            print->print_strn(print->data, (const char *)seq_start, seq_len);
        } else if (ch >= 0xE000 && ch < 0x110000) {
            // Printable Unicode character (after surrogates) - output UTF-8 bytes directly
            print->print_strn(print->data, (const char *)seq_start, seq_len);
        } else if (ch < 0x10000) {
            // Surrogate (0xD800-0xDFFF) - output as \uXXXX escape.
            mp_printf(print, "\\u%04x", ch);
        } else {
            // Invalid (>=0x110000) - output as \UXXXXXXXX escape.
            mp_printf(print, "\\U%08x", ch);
        }
    }
    mp_printf(print, "%c", quote_char);
}

static void uni_print(const mp_print_t *print, mp_obj_t self_in, mp_print_kind_t kind) {
    GET_STR_DATA_LEN(self_in, str_data, str_len);
    #if MICROPY_PY_JSON
    if (kind == PRINT_JSON) {
        mp_str_print_json(print, str_data, str_len);
        return;
    }
    #endif
    if (kind == PRINT_STR) {
        print->print_strn(print->data, (const char *)str_data, str_len);
    } else {
        uni_print_quoted(print, str_data, str_len);
    }
}

static mp_obj_t uni_unary_op(mp_unary_op_t op, mp_obj_t self_in) {
    GET_STR_DATA_LEN(self_in, str_data, str_len);
    switch (op) {
        case MP_UNARY_OP_BOOL:
            return mp_obj_new_bool(str_len != 0);
        case MP_UNARY_OP_LEN:
            return MP_OBJ_NEW_SMALL_INT(cic_str_charlen(str_data, str_len));
        default:
            return MP_OBJ_NULL; // op not supported
    }
}


// CIC: per-string char index so that s[i], len(s) and find() on long str are not O(n).
// A small cache keyed by the data pointer; the data and the marks are held as GC roots.
#define CIC_SI_N (8)
#define CIC_SI_MIN (128)
#define CIC_SI_SHIFT (6)
MP_REGISTER_ROOT_POINTER(const byte *cic_si_data[8]);
MP_REGISTER_ROOT_POINTER(uint32_t *cic_si_marks[8]);
static size_t cic_si_blen[CIC_SI_N];
static size_t cic_si_clen[CIC_SI_N];
static unsigned cic_si_next;

// returns slot, or -1 when the string is short or cannot be cached
static int cic_si_get(const byte *data, size_t blen) {
    if (blen < CIC_SI_MIN || blen > 0xffffffffu) {
        return -1;
    }
    for (int k = 0; k < CIC_SI_N; k++) {
        if (MP_STATE_VM(cic_si_data)[k] == data && cic_si_blen[k] == blen) {
            return k;
        }
    }
    if (!cic_gc_ptr_stable(data)) {
        return -1;
    }
    size_t clen = utf8_charlen(data, blen);
    uint32_t *marks = NULL;
    if (clen != blen) {
        size_t nm = (clen >> CIC_SI_SHIFT) + 1;
        marks = m_new(uint32_t, nm);
        size_t c = 0;
        for (size_t b = 0; b < blen; b++) {
            if (!UTF8_IS_CONT(data[b])) {
                if ((c & ((1 << CIC_SI_SHIFT) - 1)) == 0) {
                    marks[c >> CIC_SI_SHIFT] = (uint32_t)b;
                }
                c++;
            }
        }
    }
    int k = cic_si_next++ % CIC_SI_N;
    MP_STATE_VM(cic_si_data)[k] = data;
    MP_STATE_VM(cic_si_marks)[k] = marks;
    cic_si_blen[k] = blen;
    cic_si_clen[k] = clen;
    return k;
}

size_t cic_str_charlen(const byte *data, size_t blen) {
    int k = cic_si_get(data, blen);
    return k < 0 ? utf8_charlen(data, blen) : cic_si_clen[k];
}

mp_uint_t cic_str_ptr_to_index(const byte *data, size_t blen, const byte *p) {
    int k = cic_si_get(data, blen);
    if (k < 0) {
        return utf8_ptr_to_index(data, p);
    }
    uint32_t *marks = MP_STATE_VM(cic_si_marks)[k];
    if (marks == NULL) {
        return p - data;
    }
    size_t off = p - data;
    size_t lo = 0, hi = (cic_si_clen[k] - 1) >> CIC_SI_SHIFT;
    while (lo < hi) {
        size_t mid = (lo + hi + 1) / 2;
        if (marks[mid] <= off) {
            lo = mid;
        } else {
            hi = mid - 1;
        }
    }
    return (lo << CIC_SI_SHIFT) + utf8_ptr_to_index(data + marks[lo], p);
}

// Convert an index into a pointer to its lead byte. Out of bounds indexing will raise IndexError or
// be capped to the first/last character of the string, depending on is_slice.
const byte *str_index_to_ptr(const mp_obj_type_t *type, const byte *self_data, size_t self_len,
    mp_obj_t index, bool is_slice) {
    // All str functions also handle bytes objects, and they call str_index_to_ptr(),
    // so it must handle bytes.
    if (type == &mp_type_bytes
        #if MICROPY_PY_BUILTINS_BYTEARRAY
        || type == &mp_type_bytearray
        #endif
        ) {
        // Taken from objstr.c:str_index_to_ptr()
        size_t index_val = mp_get_index(type, self_len, index, is_slice);
        return self_data + index_val;
    }

    mp_int_t i;
    // Copied from mp_get_index; I don't want bounds checking, just give me
    // the integer as-is. (I can't bounds-check without scanning the whole
    // string; an out-of-bounds index will be caught in the loops below.)
    if (mp_obj_is_small_int(index)) {
        i = MP_OBJ_SMALL_INT_VALUE(index);
    } else if (!mp_obj_get_int_maybe(index, &i)) {
        mp_raise_msg_varg(&mp_type_TypeError, MP_ERROR_TEXT("string indices must be integers, not %s"), mp_obj_get_type_str(index));
    }
    const byte *s, *top = self_data + self_len;
    int k = cic_si_get(self_data, self_len);
    if (k >= 0) {
        mp_int_t clen = cic_si_clen[k];
        if (i < 0) {
            i += clen;
            if (i < 0) {
                if (is_slice) {
                    return self_data;
                }
                mp_raise_msg(&mp_type_IndexError, MP_ERROR_TEXT("string index out of range"));
            }
        }
        if (i >= clen) {
            if (is_slice) {
                return top;
            }
            mp_raise_msg(&mp_type_IndexError, MP_ERROR_TEXT("string index out of range"));
        }
        uint32_t *marks = MP_STATE_VM(cic_si_marks)[k];
        if (marks == NULL) {
            return self_data + i;
        }
        s = self_data + marks[i >> CIC_SI_SHIFT];
        for (mp_int_t r = i & ((1 << CIC_SI_SHIFT) - 1); r; r--) {
            ++s;
            while (UTF8_IS_CONT(*s)) {
                ++s;
            }
        }
        return s;
    }
    if (i < 0) {
        // Negative indexing is performed by counting from the end of the string.
        for (s = top - 1; i; --s) {
            if (s < self_data) {
                if (is_slice) {
                    return self_data;
                }
                mp_raise_msg(&mp_type_IndexError, MP_ERROR_TEXT("string index out of range"));
            }
            if (!UTF8_IS_CONT(*s)) {
                ++i;
            }
        }
        ++s;
    } else {
        // Positive indexing, correspondingly, counts from the start of the string.
        // It's assumed that negative indexing will generally be used with small
        // absolute values (eg str[-1], not str[-1000000]), which means it'll be
        // more efficient this way.
        s = self_data;
        while (1) {
            // First check out-of-bounds
            if (s >= top) {
                if (is_slice) {
                    return top;
                }
                mp_raise_msg(&mp_type_IndexError, MP_ERROR_TEXT("string index out of range"));
            }
            // Then check completion
            if (i-- == 0) {
                break;
            }
            // Then skip UTF-8 char
            ++s;
            while (UTF8_IS_CONT(*s)) {
                ++s;
            }
        }
    }
    return s;
}

static mp_obj_t str_subscr(mp_obj_t self_in, mp_obj_t index, mp_obj_t value) {
    const mp_obj_type_t *type = mp_obj_get_type(self_in);
    assert(type == &mp_type_str);
    GET_STR_DATA_LEN(self_in, self_data, self_len);
    if (value == MP_OBJ_SENTINEL) {
        // load
        #if MICROPY_PY_BUILTINS_SLICE
        if (mp_obj_is_type(index, &mp_type_slice)) {
            mp_obj_t ostart, ostop, ostep;
            mp_obj_slice_t *slice = MP_OBJ_TO_PTR(index);
            ostart = slice->start;
            ostop = slice->stop;
            ostep = slice->step;

            if (ostep != mp_const_none && ostep != MP_OBJ_NEW_SMALL_INT(1)) {
                // CIC: general step, on code points
                size_t clen = utf8_charlen(self_data, self_len);
                size_t *off = NULL;
                if (clen != self_len) {
                    off = m_new(size_t, clen + 1);
                    size_t k = 0;
                    for (size_t b = 0; b < self_len; b++) {
                        if (!UTF8_IS_CONT(self_data[b])) {
                            off[k++] = b;
                        }
                    }
                    off[clen] = self_len;
                }
                mp_bound_slice_t sl;
                mp_seq_get_fast_slice_indexes(clen, index, &sl);
                size_t n = cic_slice_count(&sl);
                vstr_t vstr;
                vstr_init(&vstr, off ? n * 4 + 1 : n + 1);
                for (size_t i = 0; i < n; i++) {
                    size_t c = sl.start + (mp_int_t)i * sl.step;
                    if (off) {
                        vstr_add_strn(&vstr, (const char *)self_data + off[c], off[c + 1] - off[c]);
                    } else {
                        vstr_add_byte(&vstr, self_data[c]);
                    }
                }
                if (off) {
                    m_del(size_t, off, clen + 1);
                }
                return mp_obj_new_str_from_utf8_vstr(&vstr);
            }

            const byte *pstart, *pstop;
            if (ostart != mp_const_none) {
                pstart = str_index_to_ptr(type, self_data, self_len, ostart, true);
            } else {
                pstart = self_data;
            }
            if (ostop != mp_const_none) {
                // pstop will point just after the stop character. This depends on
                // the \0 at the end of the string.
                pstop = str_index_to_ptr(type, self_data, self_len, ostop, true);
            } else {
                pstop = self_data + self_len;
            }
            if (pstop < pstart) {
                return MP_OBJ_NEW_QSTR(MP_QSTR_);
            }
            return mp_obj_new_str_of_type(type, (const byte *)pstart, pstop - pstart);
        }
        #endif
        const byte *s = str_index_to_ptr(type, self_data, self_len, index, false);
        int len = 1;
        if (UTF8_IS_NONASCII(*s)) {
            // Count the number of 1 bits (after the first)
            for (char mask = 0x40; *s & mask; mask >>= 1) {
                ++len;
            }
        }
        return mp_obj_new_str_via_qstr((const char *)s, len); // This will create a one-character string
    } else {
        return MP_OBJ_NULL; // op not supported
    }
}

MP_DEFINE_CONST_OBJ_TYPE(
    mp_type_str,
    MP_QSTR_str,
    MP_TYPE_FLAG_ITER_IS_GETITER,
    make_new, mp_obj_str_make_new,
    print, uni_print,
    unary_op, uni_unary_op,
    binary_op, mp_obj_str_binary_op,
    subscr, str_subscr,
    iter, mp_obj_new_str_iterator,
    buffer, mp_obj_str_get_buffer,
    locals_dict, &mp_obj_str_locals_dict
    );

/******************************************************************************/
/* str iterator                                                               */

typedef struct _mp_obj_str_it_t {
    mp_obj_base_t base;
    mp_fun_1_t iternext;
    mp_obj_t str;
    size_t cur;
} mp_obj_str_it_t;

static mp_obj_t str_it_iternext(mp_obj_t self_in) {
    mp_obj_str_it_t *self = MP_OBJ_TO_PTR(self_in);
    GET_STR_DATA_LEN(self->str, str, len);
    if (self->cur < len) {
        const byte *cur = str + self->cur;
        const byte *end = utf8_next_char(str + self->cur);
        mp_obj_t o_out = mp_obj_new_str_via_qstr((const char *)cur, end - cur);
        self->cur += end - cur;
        return o_out;
    } else {
        return MP_OBJ_STOP_ITERATION;
    }
}

static mp_obj_t mp_obj_new_str_iterator(mp_obj_t str, mp_obj_iter_buf_t *iter_buf) {
    assert(sizeof(mp_obj_str_it_t) <= sizeof(mp_obj_iter_buf_t));
    mp_obj_str_it_t *o = (mp_obj_str_it_t *)iter_buf;
    o->base.type = &mp_type_polymorph_iter;
    o->iternext = str_it_iternext;
    o->str = str;
    o->cur = 0;
    return MP_OBJ_FROM_PTR(o);
}

#endif // MICROPY_PY_BUILTINS_STR_UNICODE
