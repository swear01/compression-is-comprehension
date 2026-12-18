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

#include <stdbool.h>
#include <stdlib.h>

#include "py/runtime.h"
#include "py/misc.h"
#include "py/parsenumbase.h"
#include "py/parsenum.h"
#include "py/smallint.h"

#if MICROPY_PY_BUILTINS_FLOAT
#include <math.h>
#endif

static MP_NORETURN void raise_exc(mp_obj_t exc, mp_lexer_t *lex) {
    // if lex!=NULL then the parser called us and we need to convert the
    // exception's type from ValueError to SyntaxError and add traceback info
    if (lex != NULL) {
        ((mp_obj_base_t *)MP_OBJ_TO_PTR(exc))->type = &mp_type_SyntaxError;
        mp_obj_exception_add_traceback(exc, lex->source_name, lex->tok_line, MP_QSTRnull);
    }
    nlr_raise(exc);
}

// CIC: int()/float() of a str take any Unicode decimal digit and whitespace, like CPython (which maps them to
// ASCII first, _PyUnicode_TransformDecimalAndSpaceToASCII). First code point of each run of ten digits
// (category Nd, Unicode 15.0 = CPython 3.12), generated with python3.12.
static const uint32_t cic_nd_zero[] = {
    0x30, 0x660, 0x6f0, 0x7c0, 0x966, 0x9e6, 0xa66, 0xae6, 0xb66, 0xbe6, 0xc66, 0xce6, 0xd66, 0xde6, 0xe50,
    0xed0, 0xf20, 0x1040, 0x1090, 0x17e0, 0x1810, 0x1946, 0x19d0, 0x1a80, 0x1a90, 0x1b50, 0x1bb0, 0x1c40,
    0x1c50, 0xa620, 0xa8d0, 0xa900, 0xa9d0, 0xa9f0, 0xaa50, 0xabf0, 0xff10, 0x104a0, 0x10d30, 0x11066,
    0x110f0, 0x11136, 0x111d0, 0x112f0, 0x11450, 0x114d0, 0x11650, 0x116c0, 0x11730, 0x118e0, 0x11950,
    0x11c50, 0x11d50, 0x11da0, 0x11f50, 0x16a60, 0x16ac0, 0x16b50, 0x1d7ce, 0x1d7d8, 0x1d7e2, 0x1d7ec,
    0x1d7f6, 0x1e140, 0x1e2f0, 0x1e4f0, 0x1e950, 0x1fbf0
};

static int cic_uni_digit(uint32_t c) {
    size_t lo = 0, hi = MP_ARRAY_SIZE(cic_nd_zero);
    while (hi - lo > 1) {
        size_t mid = (lo + hi) / 2;
        if (cic_nd_zero[mid] <= c) {
            lo = mid;
        } else {
            hi = mid;
        }
    }
    return c >= cic_nd_zero[lo] && c - cic_nd_zero[lo] < 10 ? (int)(c - cic_nd_zero[lo]) : -1;
}

// str.isspace() of CPython 3.12
static bool cic_uni_space(uint32_t c) {
    return (c >= 9 && c <= 13) || (c >= 0x1c && c <= 0x20) || c == 0x85 || c == 0xa0 || c == 0x1680
           || (c >= 0x2000 && c <= 0x200a) || c == 0x2028 || c == 0x2029 || c == 0x202f || c == 0x205f || c == 0x3000;
}

// the argument being parsed, when cic_num_ascii() rewrote it (error messages show the original)
static const char *cic_orig;
static size_t cic_orig_len;

// NULL if s is plain ASCII, else s with non-ASCII digits/whitespace mapped to ASCII
static vstr_t *cic_num_ascii(const char *s, size_t len, vstr_t *out) {
    size_t i;
    for (i = 0; i < len; i++) {
        byte b = s[i];
        if (b >= 0x80) {
            break;
        }
    }
    if (i == len) {
        return NULL;
    }
    vstr_init(out, len);
    const byte *p = (const byte *)s, *top = p + len;
    while (p < top) {
        uint32_t c = utf8_get_char(p);
        p = utf8_next_char(p);
        if (c < 0x80) { // ASCII stays (CPython's ASCII parser then takes only its own whitespace)
            vstr_add_byte(out, c);
        } else if (cic_uni_space(c)) {
            vstr_add_byte(out, ' ');
        } else {
            int d = cic_uni_digit(c);
            vstr_add_byte(out, d >= 0 ? '0' + d : '?');
        }
    }
    return out;
}

// parse s again after mapping it to ASCII, with cic_orig pointing at the original for the error message
static mp_obj_t cic_parse_ascii(vstr_t *t, const char *s, size_t len, int base, bool is_float) {
    cic_orig = s;
    cic_orig_len = len;
    nlr_buf_t nlr;
    if (nlr_push(&nlr) == 0) {
        mp_obj_t r = is_float ? mp_parse_num_float(t->buf, t->len, false, NULL) : mp_parse_num_integer(t->buf, t->len, base, NULL);
        nlr_pop();
        cic_orig = NULL;
        vstr_clear(t);
        return r;
    }
    cic_orig = NULL;
    vstr_clear(t);
    nlr_jump(nlr.ret_val);
}

#if MICROPY_LONGINT_IMPL != MICROPY_LONGINT_IMPL_LONGLONG
// For the common small integer parsing case, we parse directly to mp_int_t and
// check that the value doesn't overflow a smallint (in which case we fail over
// to bigint parsing if supported)
typedef mp_int_t parsed_int_t;

#define PARSED_INT_MUL_OVERFLOW mp_mul_mp_int_t_overflow
#define PARSED_INT_FITS MP_SMALL_INT_FITS
#else
// In the special case where bigint support is long long, we save code size by
// parsing directly to long long and then return either a bigint or smallint
// from the same result.
//
// To avoid pulling in (slow) signed 64-bit math routines we do the initial
// parsing to an unsigned long long and only convert to signed at the end.
typedef unsigned long long parsed_int_t;

#define PARSED_INT_MUL_OVERFLOW mp_mul_ull_overflow
#define PARSED_INT_FITS(I) ((I) <= (unsigned long long)LLONG_MAX + 1)
#endif

mp_obj_t mp_parse_num_integer(const char *restrict str_, size_t len, int base, mp_lexer_t *lex) {
    const byte *restrict str = (const byte *)str_;
    const byte *restrict top = str + len;
    bool neg = false;
    mp_obj_t ret_val;

    // check radix base
    if ((base != 0 && base < 2) || base > 36) {
        // this won't be reached if lex!=NULL
        mp_raise_ValueError(MP_ERROR_TEXT("int() base must be >= 2 and <= 36, or 0"));
    }
    if (lex == NULL && cic_orig == NULL) {
        vstr_t t;
        if (cic_num_ascii(str_, len, &t)) {
            return cic_parse_ascii(&t, str_, len, base, false);
        }
    }

    // skip leading space
    for (; str < top && unichar_isspace(*str); str++) {
    }

    // parse optional sign
    if (str < top) {
        if (*str == '+') {
            str++;
        } else if (*str == '-') {
            str++;
            neg = true;
        }
    }

    // parse optional base prefix
    int cic_base_arg = base;
    size_t cic_prefix = mp_parse_num_base((const char *)str, top - str, &base);
    str += cic_prefix;

    // CIC: CPython 3.12 refuses to parse more than 4300 digits in a base that isn't a power of two
    if (lex == NULL && (base & (base - 1)) != 0 && (size_t)(top - str) > 4300) {
        size_t digits = 0;
        for (const byte *p = str; p < top; p++) {
            int d = *p >= '0' && *p <= '9' ? *p - '0' : ((*p | 0x20) >= 'a' && (*p | 0x20) <= 'z' ? (*p | 0x20) - 'a' + 10 : 99);
            if (d < base) {
                digits++;
            } else if (*p != '_') {
                break;
            }
        }
        if (digits > 4300) {
            mp_raise_msg_varg(&mp_type_ValueError, MP_ERROR_TEXT("Exceeds the limit (4300 digits) for integer string conversion: value has %u digits; use sys.set_int_max_str_digits() to increase the limit"), (unsigned)digits);
        }
    }

    // string should be an integer number
    parsed_int_t parsed_val = 0;
    const byte *restrict str_val_start = str;

    // CIC: like CPython, an underscore must sit between two digits (or right after a base prefix)
    if (lex == NULL) {
        bool prev_digit = cic_prefix > 0;
        const byte *p = str;
        for (; p < top; p++) {
            int d = *p >= '0' && *p <= '9' ? *p - '0' : ((*p | 0x20) >= 'a' && (*p | 0x20) <= 'z' ? (*p | 0x20) - 'a' + 10 : 99);
            if (*p == '_') {
                if (!prev_digit) {
                    goto value_error;
                }
                prev_digit = false;
            } else if (d < base) {
                prev_digit = true;
            } else {
                break;
            }
        }
        if (p > str && p[-1] == '_') {
            goto value_error;
        }
    }
    for (; str < top; str++) {
        // get next digit as a value
        mp_uint_t dig = *str;
        if ('0' <= dig && dig <= '9') {
            dig -= '0';
        } else if (dig == '_') {
            continue;
        } else {
            dig |= 0x20; // make digit lower-case
            if ('a' <= dig && dig <= 'z') {
                dig -= 'a' - 10;
            } else {
                // unknown character
                break;
            }
        }
        if (dig >= (mp_uint_t)base) {
            break;
        }

        // add next digit and check for overflow
        if (PARSED_INT_MUL_OVERFLOW(parsed_val, base, &parsed_val)) {
            goto overflow;
        }
        parsed_val += dig;
        if (!PARSED_INT_FITS(parsed_val)) {
            goto overflow;
        }
    }

    #if MICROPY_LONGINT_IMPL != MICROPY_LONGINT_IMPL_LONGLONG
    // The PARSED_INT_FITS check above ensures parsed_val fits in small int representation
    ret_val = MP_OBJ_NEW_SMALL_INT(neg ? (-parsed_val) : parsed_val);
have_ret_val:
    #else
    // The PARSED_INT_FITS check above ensures parsed_val won't overflow signed long long
    long long signed_val = -parsed_val;
    if (!neg) {
        if (signed_val == LLONG_MIN) {
            goto overflow;
        }
        signed_val = -signed_val;
    }
    ret_val = mp_obj_new_int_from_ll(signed_val); // Could be large or small int
    #endif

    // check we parsed something
    if (str == str_val_start) {
        goto value_error;
    }

    // skip trailing space
    for (; str < top && unichar_isspace(*str); str++) {
    }

    // check we reached the end of the string
    if (str != top) {
        goto value_error;
    }

    // return the object
    return ret_val;

overflow:
    #if MICROPY_LONGINT_IMPL != MICROPY_LONGINT_IMPL_LONGLONG
    // reparse using long int
    {
        const char *s2 = (const char *)str_val_start;
        ret_val = mp_obj_new_int_from_str_len(&s2, top - str_val_start, neg, base);
        str = (const byte *)s2;
        goto have_ret_val;
    }
    #else
    mp_raise_msg(&mp_type_OverflowError, MP_ERROR_TEXT("result overflows long long storage"));
    #endif

value_error:
    {
        #if MICROPY_ERROR_REPORTING <= MICROPY_ERROR_REPORTING_TERSE
        mp_obj_t exc = mp_obj_new_exception_msg(&mp_type_ValueError,
            MP_ERROR_TEXT("invalid syntax for integer"));
        raise_exc(exc, lex);
        #elif MICROPY_ERROR_REPORTING == MICROPY_ERROR_REPORTING_NORMAL
        mp_obj_t exc = mp_obj_new_exception_msg_varg(&mp_type_ValueError,
            MP_ERROR_TEXT("invalid syntax for integer with base %d"), base == 1 ? 0 : base);
        raise_exc(exc, lex);
        #else
        // CIC: CPython's "invalid literal for int() with base 10: %.200R" (repr of the whole argument)
        vstr_t vstr;
        mp_print_t print;
        vstr_init_print(&vstr, 50, &print);
        mp_printf(&print, "invalid literal for int() with base %d: ", cic_base_arg);
        size_t head = vstr.len;
        mp_obj_print_helper(&print, cic_orig ? mp_obj_new_str(cic_orig, cic_orig_len) : mp_obj_new_str(str_, len), PRINT_REPR);
        if (utf8_charlen((const byte *)vstr.buf + head, vstr.len - head) > 200) {
            const byte *p = (const byte *)vstr.buf + head;
            for (size_t k = 0; k < 200; k++) {
                p = utf8_next_char(p);
            }
            vstr.len = (const char *)p - vstr.buf;
        }
        mp_obj_t exc = mp_obj_new_exception_arg1(&mp_type_ValueError,
            mp_obj_new_str_from_utf8_vstr(&vstr));
        raise_exc(exc, lex);
        #endif
    }
}

#if MICROPY_PY_BUILTINS_FLOAT

enum {
    REAL_IMAG_STATE_START = 0,
    REAL_IMAG_STATE_HAVE_REAL = 1,
    REAL_IMAG_STATE_HAVE_IMAG = 2,
};

typedef enum {
    PARSE_DEC_IN_INTG,
    PARSE_DEC_IN_FRAC,
    PARSE_DEC_IN_EXP,
} parse_dec_in_t;

// MANTISSA_MAX is used to retain precision while not overflowing mantissa
#define MANTISSA_MAX (sizeof(mp_large_float_uint_t) == 8 ? 0x1999999999999998ULL : 0x19999998U)

// MAX_EXACT_POWER_OF_5 is the largest value of x so that 5^x can be stored exactly in a float
#if MICROPY_FLOAT_IMPL == MICROPY_FLOAT_IMPL_FLOAT
#define MAX_EXACT_POWER_OF_5 (10)
#elif MICROPY_FLOAT_IMPL == MICROPY_FLOAT_IMPL_DOUBLE
#define MAX_EXACT_POWER_OF_5 (22)
#endif

// Helper to compute `num * (10.0 ** dec_exp)`
mp_large_float_t mp_decimal_exp(mp_large_float_t num, int dec_exp) {
    if (dec_exp == 0 || num == (mp_large_float_t)(0.0)) {
        return num;
    }

    #if MICROPY_FLOAT_FORMAT_IMPL == MICROPY_FLOAT_FORMAT_IMPL_EXACT

    // If the assert below fails, it means you have chosen MICROPY_FLOAT_FORMAT_IMPL_EXACT
    // manually on a platform where `larger floats` are not supported, which would
    // result in inexact conversions. To fix this issue, change your `mpconfigport.h`
    // and select MICROPY_FLOAT_FORMAT_IMPL_APPROX instead
    assert(sizeof(mp_large_float_t) > sizeof(mp_float_t));

    // Perform power using simple multiplications, to avoid
    // dependency to higher-precision pow() function
    int neg_exp = (dec_exp < 0);
    if (neg_exp) {
        dec_exp = -dec_exp;
    }
    mp_large_float_t res = num;
    mp_large_float_t expo = (mp_large_float_t)10.0;
    while (dec_exp) {
        if (dec_exp & 1) {
            if (neg_exp) {
                res /= expo;
            } else {
                res *= expo;
            }
        }
        dec_exp >>= 1;
        if (dec_exp) {
            expo *= expo;
        }
    }
    return res;

    #else
    // MICROPY_FLOAT_FORMAT_IMPL != MICROPY_FLOAT_FORMAT_IMPL_EXACT

    mp_float_union_t res = {num};
    // Multiply first by (2.0 ** dec_exp) via the exponent
    // - this will ensure that the result of `pow()` is always in mp_float_t range
    //   when the result is expected to be in mp_float_t range (e.g. during format)
    // - we don't need to care about p.exp overflow, as (5.0 ** dec_exp) will anyway
    //   force the final result toward the proper edge if needed (0.0 or inf)
    res.p.exp += dec_exp;
    // Use positive exponents when they are more precise then negative
    if (dec_exp < 0 && dec_exp >= -MAX_EXACT_POWER_OF_5) {
        res.f /= MICROPY_FLOAT_C_FUN(pow)(5, -dec_exp);
    } else {
        res.f *= MICROPY_FLOAT_C_FUN(pow)(5, dec_exp);
    }
    return (mp_large_float_t)res.f;

    #endif
}


// Break out inner digit accumulation routine to ease trailing zero deferral.
static mp_large_float_uint_t accept_digit(mp_large_float_uint_t p_mantissa, unsigned int dig, int *p_exp_extra, int in) {
    // Core routine to ingest an additional digit.
    if (p_mantissa < MANTISSA_MAX) {
        // dec_val won't overflow so keep accumulating
        if (in == PARSE_DEC_IN_FRAC) {
            --(*p_exp_extra);
        }
        return 10u * p_mantissa + dig;
    } else {
        // dec_val might overflow and we anyway can't represent more digits
        // of precision, so ignore the digit and just adjust the exponent
        if (in == PARSE_DEC_IN_INTG) {
            ++(*p_exp_extra);
        }
        return p_mantissa;
    }
}

// Helper to parse an unsigned decimal number into a mp_float_t
const char *mp_parse_float_internal(const char *str, size_t len, mp_float_t *res) {
    const char *top = str + len;

    parse_dec_in_t in = PARSE_DEC_IN_INTG;
    bool exp_neg = false;
    mp_large_float_uint_t mantissa = 0;
    int exp_val = 0;
    int exp_extra = 0;
    int trailing_zeros_intg = 0, trailing_zeros_frac = 0;
    while (str < top) {
        unsigned int dig = *str++;
        if ('0' <= dig && dig <= '9') {
            dig -= '0';
            if (in == PARSE_DEC_IN_EXP) {
                // don't overflow exp_val when adding next digit, instead just truncate
                // it and the resulting float will still be correct, either inf or 0.0
                // (use INT_MAX/2 to allow adding exp_extra at the end without overflow)
                if (exp_val < (INT_MAX / 2 - 9) / 10) {
                    exp_val = 10 * exp_val + dig;
                }
            } else {
                if (dig == 0 || mantissa >= MANTISSA_MAX) {
                    // Defer treatment of zeros in fractional part.  If nothing comes afterwards, ignore them.
                    // Also, once we reach MANTISSA_MAX, treat every additional digit as a trailing zero.
                    if (in == PARSE_DEC_IN_INTG) {
                        ++trailing_zeros_intg;
                    } else {
                        ++trailing_zeros_frac;
                    }
                } else {
                    // Time to un-defer any trailing zeros.  Intg zeros first.
                    while (trailing_zeros_intg) {
                        mantissa = accept_digit(mantissa, 0, &exp_extra, PARSE_DEC_IN_INTG);
                        --trailing_zeros_intg;
                    }
                    while (trailing_zeros_frac) {
                        mantissa = accept_digit(mantissa, 0, &exp_extra, PARSE_DEC_IN_FRAC);
                        --trailing_zeros_frac;
                    }
                    mantissa = accept_digit(mantissa, dig, &exp_extra, in);
                }
            }
        } else if (in == PARSE_DEC_IN_INTG && dig == '.') {
            in = PARSE_DEC_IN_FRAC;
        } else if (in != PARSE_DEC_IN_EXP && ((dig | 0x20) == 'e')) {
            in = PARSE_DEC_IN_EXP;
            if (str < top) {
                if (str[0] == '+') {
                    str++;
                } else if (str[0] == '-') {
                    str++;
                    exp_neg = true;
                }
            }
            if (str == top) {
                return NULL;
            }
        } else if (dig == '_') {
            continue;
        } else {
            // unknown character
            str--;
            break;
        }
    }

    // work out the exponent
    if (exp_neg) {
        exp_val = -exp_val;
    }
    exp_val += exp_extra + trailing_zeros_intg;

    // At this point, we just need to multiply the mantissa by its base 10 exponent.
    *res = (mp_float_t)mp_decimal_exp(mantissa, exp_val);

    return str;
}
#endif // MICROPY_PY_BUILTINS_FLOAT

#if MICROPY_PY_BUILTINS_COMPLEX
mp_obj_t mp_parse_num_decimal(const char *str, size_t len, bool allow_imag, bool force_complex, mp_lexer_t *lex)
#else
mp_obj_t mp_parse_num_float(const char *str, size_t len, bool allow_imag, mp_lexer_t *lex)
#endif
{
    #if MICROPY_PY_BUILTINS_FLOAT

    if (lex == NULL && cic_orig == NULL && !allow_imag) {
        vstr_t t;
        if (cic_num_ascii(str, len, &t)) {
            return cic_parse_ascii(&t, str, len, 0, true);
        }
    }
    const char *cic_str0 = str; // the argument as given (str moves while parsing), for the error message

    const char *top = str + len;
    mp_float_t dec_val = 0;

    #if MICROPY_PY_BUILTINS_COMPLEX
    unsigned int real_imag_state = REAL_IMAG_STATE_START;
    mp_float_t dec_real = 0;
parse_start:;
    #endif
    bool dec_neg = false;

    // skip leading space
    for (; str < top && unichar_isspace(*str); str++) {
    }

    // parse optional sign
    if (str < top) {
        if (*str == '+') {
            str++;
        } else if (*str == '-') {
            str++;
            dec_neg = true;
        }
    }

    const char *str_val_start = str;

    // determine what the string is
    if (str + 2 < top && (str[0] | 0x20) == 'i' && (str[1] | 0x20) == 'n' && (str[2] | 0x20) == 'f') {
        // 'inf' or 'infinity' (case insensitive)
        str += 3;
        dec_val = (mp_float_t)INFINITY;
        if (str + 4 < top && (str[0] | 0x20) == 'i' && (str[1] | 0x20) == 'n' && (str[2] | 0x20) == 'i' && (str[3] | 0x20) == 't' && (str[4] | 0x20) == 'y') {
            // infinity
            str += 5;
        }
    } else if (str + 2 < top && (str[0] | 0x20) == 'n' && (str[1] | 0x20) == 'a' && (str[2] | 0x20) == 'n') {
        // 'nan' (case insensitive)
        str += 3;
        dec_val = MICROPY_FLOAT_C_FUN(nan)("");
    } else {
        // string should be a decimal number
        const char *num_start = str;
        str = mp_parse_float_internal(str, top - str, &dec_val);
        if (!str) {
            goto value_error;
        }
        #if MICROPY_FLOAT_IMPL == MICROPY_FLOAT_IMPL_DOUBLE
        // CIC: correctly rounded result (as CPython): reparse the digits with the C library's strtod
        {
            char tmp[64];
            char *big = NULL, *b = tmp;
            size_t n = str - num_start;
            if (n >= sizeof(tmp)) {
                b = big = m_new(char, n + 1);
            }
            size_t k = 0;
            for (const char *q = num_start; q < str; q++) {
                if (*q != '_') {
                    b[k++] = *q;
                }
            }
            b[k] = '\0';
            dec_val = strtod(b, NULL);
            if (big) {
                m_del(char, big, n + 1);
            }
        }
        #endif
    }

    if (allow_imag && str < top && (*str | 0x20) == 'j') {
        #if MICROPY_PY_BUILTINS_COMPLEX
        if (str == str_val_start) {
            // Convert "j" to "1j".
            dec_val = 1;
        }
        ++str;
        real_imag_state |= REAL_IMAG_STATE_HAVE_IMAG;
        #else
        raise_exc(mp_obj_new_exception_msg(&mp_type_ValueError, MP_ERROR_TEXT("complex values not supported")), lex);
        #endif
    }

    // negate value if needed
    if (dec_neg) {
        dec_val = -dec_val;
    }

    // check we parsed something
    if (str == str_val_start) {
        goto value_error;
    }

    // skip trailing space
    for (; str < top && unichar_isspace(*str); str++) {
    }

    // check we reached the end of the string
    if (str != top) {
        #if MICROPY_PY_BUILTINS_COMPLEX
        if (force_complex && real_imag_state == REAL_IMAG_STATE_START) {
            // If we've only seen a real so far, keep parsing for the imaginary part.
            dec_real = dec_val;
            dec_val = 0;
            real_imag_state |= REAL_IMAG_STATE_HAVE_REAL;
            goto parse_start;
        }
        #endif
        goto value_error;
    }

    #if MICROPY_PY_BUILTINS_COMPLEX
    if (real_imag_state == REAL_IMAG_STATE_HAVE_REAL) {
        // We're on the second part, but didn't get the expected imaginary number.
        goto value_error;
    }
    #endif

    // return the object

    #if MICROPY_PY_BUILTINS_COMPLEX
    if (real_imag_state != REAL_IMAG_STATE_START) {
        return mp_obj_new_complex(dec_real, dec_val);
    } else if (force_complex) {
        return mp_obj_new_complex(dec_val, 0);
    }
    #endif

    return mp_obj_new_float(dec_val);

value_error:
    if (lex == NULL) {
        // CIC: CPython's wording, with the repr of the whole argument
        vstr_t vstr;
        mp_print_t print;
        vstr_init_print(&vstr, 50, &print);
        mp_print_str(&print, "could not convert string to float: ");
        mp_obj_print_helper(&print, cic_orig ? mp_obj_new_str(cic_orig, cic_orig_len) : mp_obj_new_str(cic_str0, len), PRINT_REPR);
        nlr_raise(mp_obj_new_exception_arg1(&mp_type_ValueError, mp_obj_new_str_from_utf8_vstr(&vstr)));
    }
    raise_exc(mp_obj_new_exception_msg(&mp_type_ValueError, MP_ERROR_TEXT("invalid syntax for number")), lex);

    #else
    raise_exc(mp_obj_new_exception_msg(&mp_type_ValueError, MP_ERROR_TEXT("decimal numbers not supported")), lex);
    #endif
}
