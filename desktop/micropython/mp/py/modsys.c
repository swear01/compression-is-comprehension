/*
 * This file is part of the MicroPython project, http://micropython.org/
 *
 * The MIT License (MIT)
 *
 * Copyright (c) 2013, 2014 Damien P. George
 * Copyright (c) 2014-2017 Paul Sokolovsky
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

#include "py/builtin.h"
#include "py/objlist.h"
#include "py/objmodule.h"
#include "py/objtuple.h"
#include "py/objstr.h"
#include "py/objint.h"
#include "py/objtype.h"
#include "py/stream.h"
#include "py/smallint.h"
#include "py/runtime.h"
#include "py/bc.h"
#include "py/objfun.h"
#include "py/persistentcode.h"
#include "extmod/modplatform.h"
#include "genhdr/mpversion.h"

#if MICROPY_PY_SYS_SETTRACE
#include "py/objmodule.h"
#include "py/profile.h"
#endif

#if MICROPY_PY_SYS

// defined per port; type of these is irrelevant, just need pointer
extern struct _mp_dummy_t mp_sys_stdin_obj;
extern struct _mp_dummy_t mp_sys_stdout_obj;
extern struct _mp_dummy_t mp_sys_stderr_obj;

#if MICROPY_PY_IO && MICROPY_PY_SYS_STDFILES
const mp_print_t mp_sys_stdout_print = {&mp_sys_stdout_obj, mp_stream_write_adaptor};
#endif

// version - Python language version that this implementation conforms to, as a string
static const MP_DEFINE_STR_OBJ(mp_sys_version_obj, "3.4.0; " MICROPY_BANNER_NAME_AND_VERSION);

// version_info - Python language version that this implementation conforms to, as a tuple of ints
// TODO: CPython is now at 5-element array (major, minor, micro, releaselevel, serial), but save 2 els so far...
static const mp_rom_obj_tuple_t mp_sys_version_info_obj = {{&mp_type_tuple}, 3, {MP_ROM_INT(3), MP_ROM_INT(4), MP_ROM_INT(0)}};

// sys.implementation object
// this holds the MicroPython version
static const mp_rom_obj_tuple_t mp_sys_implementation_version_info_obj = {
    {&mp_type_tuple},
    4,
    {
        MP_ROM_INT(MICROPY_VERSION_MAJOR),
        MP_ROM_INT(MICROPY_VERSION_MINOR),
        MP_ROM_INT(MICROPY_VERSION_MICRO),
        #if MICROPY_VERSION_PRERELEASE
        MP_ROM_QSTR(MP_QSTR_preview),
        #else
        MP_ROM_QSTR(MP_QSTR_),
        #endif
    }
};
static const MP_DEFINE_STR_OBJ(mp_sys_implementation_machine_obj, MICROPY_BANNER_MACHINE);
#define SYS_IMPLEMENTATION_ELEMS_BASE \
    MP_ROM_QSTR(MP_QSTR_micropython), \
    MP_ROM_PTR(&mp_sys_implementation_version_info_obj), \
    MP_ROM_PTR(&mp_sys_implementation_machine_obj)

#if MICROPY_PERSISTENT_CODE_LOAD
// Note: Adding architecture flags to _mpy will break if the flags information
//       takes up more bits than what is available in a small-int value.
#if MICROPY_EMIT_RV32
#include "py/asmrv32.h"
#define MPY_FILE_ARCH_FLAGS (MICROPY_RV32_EXTENSIONS << 16)
#else
#define MPY_FILE_ARCH_FLAGS (0)
#endif
#define SYS_IMPLEMENTATION_ELEMS__MPY \
    , MP_ROM_INT(MPY_FILE_HEADER_INT | MPY_FILE_ARCH_FLAGS)
#else
#define SYS_IMPLEMENTATION_ELEMS__MPY
#endif

#if MICROPY_PY_ATTRTUPLE

#if defined(MICROPY_BOARD_BUILD_NAME)
static const MP_DEFINE_STR_OBJ(mp_sys_implementation__build_obj, MICROPY_BOARD_BUILD_NAME);
#define MICROPY_BOARD_BUILD (1)
#define SYS_IMPLEMENTATION_ELEMS__BUILD \
    , MP_ROM_PTR(&mp_sys_implementation__build_obj)
#else
#define MICROPY_BOARD_BUILD (0)
#define SYS_IMPLEMENTATION_ELEMS__BUILD
#endif

#if MICROPY_PY_THREAD
#if MICROPY_PY_THREAD_GIL
#define SYS_IMPLEMENTATION_ELEMS__THREAD \
    , MP_ROM_QSTR(MP_QSTR_GIL)
#else
#define SYS_IMPLEMENTATION_ELEMS__THREAD \
    , MP_ROM_QSTR(MP_QSTR_unsafe)
#endif
#else
#define SYS_IMPLEMENTATION_ELEMS__THREAD
#endif

#if MICROPY_PREVIEW_VERSION_2
#define SYS_IMPLEMENTATION_ELEMS__V2 \
    , MP_ROM_TRUE
#else
#define SYS_IMPLEMENTATION_ELEMS__V2
#endif

static const qstr impl_fields[] = {
    MP_QSTR_name,
    MP_QSTR_version,
    MP_QSTR__machine,
    #if MICROPY_PERSISTENT_CODE_LOAD
    MP_QSTR__mpy,
    #endif
    #if defined(MICROPY_BOARD_BUILD_NAME)
    MP_QSTR__build,
    #endif
    #if MICROPY_PY_THREAD
    MP_QSTR__thread,
    #endif
    #if MICROPY_PREVIEW_VERSION_2
    MP_QSTR__v2,
    #endif
};
static MP_DEFINE_ATTRTUPLE(
    mp_sys_implementation_obj,
    impl_fields,
    3 + MICROPY_PERSISTENT_CODE_LOAD + MICROPY_BOARD_BUILD + MICROPY_PY_THREAD + MICROPY_PREVIEW_VERSION_2,
    SYS_IMPLEMENTATION_ELEMS_BASE
    SYS_IMPLEMENTATION_ELEMS__MPY
    SYS_IMPLEMENTATION_ELEMS__BUILD
    SYS_IMPLEMENTATION_ELEMS__THREAD
    SYS_IMPLEMENTATION_ELEMS__V2
    );
#else
static const mp_rom_obj_tuple_t mp_sys_implementation_obj = {
    {&mp_type_tuple},
    3 + MICROPY_PERSISTENT_CODE_LOAD,
    // Do not include SYS_IMPLEMENTATION_ELEMS__BUILD, SYS_IMPLEMENTATION_ELEMS__THREAD
    // or SYS_IMPLEMENTATION_ELEMS__V2 because SYS_IMPLEMENTATION_ELEMS__MPY may be empty if
    // MICROPY_PERSISTENT_CODE_LOAD is disabled, which means they'll share
    // the same index. Cannot query _build, _thread or _v2 if MICROPY_PY_ATTRTUPLE is
    // disabled.
    {
        SYS_IMPLEMENTATION_ELEMS_BASE
                                SYS_IMPLEMENTATION_ELEMS__MPY
    }
};
#endif

#undef I

#ifdef MICROPY_PY_SYS_PLATFORM
// platform - the platform that MicroPython is running on
static const MP_DEFINE_STR_OBJ(mp_sys_platform_obj, MICROPY_PY_SYS_PLATFORM);
#endif

#ifdef MICROPY_PY_SYS_EXECUTABLE
// executable - the path to the micropython binary
// This object is non-const and is populated at startup in main()
MP_DEFINE_STR_OBJ(mp_sys_executable_obj, "");
#endif

#if MICROPY_PY_SYS_INTERN
MP_DEFINE_CONST_FUN_OBJ_1(mp_sys_intern_obj, mp_obj_str_intern_checked);
#endif

// exit([retval]): raise SystemExit, with optional argument given to the exception
static mp_obj_t mp_sys_exit(size_t n_args, const mp_obj_t *args) {
    if (n_args == 0) {
        mp_raise_type(&mp_type_SystemExit);
    } else {
        mp_raise_type_arg(&mp_type_SystemExit, args[0]);
    }
}
MP_DEFINE_CONST_FUN_OBJ_VAR_BETWEEN(mp_sys_exit_obj, 0, 1, mp_sys_exit);

static mp_obj_t mp_sys_print_exception(size_t n_args, const mp_obj_t *args) {
    #if MICROPY_PY_IO && MICROPY_PY_SYS_STDFILES
    void *stream_obj = &mp_sys_stdout_obj;
    if (n_args > 1) {
        mp_get_stream_raise(args[1], MP_STREAM_OP_WRITE);
        stream_obj = MP_OBJ_TO_PTR(args[1]);
    }

    mp_print_t print = {stream_obj, mp_stream_write_adaptor};
    mp_obj_print_exception(&print, args[0]);
    #else
    (void)n_args;
    mp_obj_print_exception(&mp_plat_print, args[0]);
    #endif

    return mp_const_none;
}
MP_DEFINE_CONST_FUN_OBJ_VAR_BETWEEN(mp_sys_print_exception_obj, 1, 2, mp_sys_print_exception);

#if MICROPY_PY_SYS_EXC_INFO

// CIC: sys._getframe(depth=0): frame objects with f_lineno, f_code (co_name, co_filename) and f_back,
// enough for engine.py to find which line of the player's program is running, and f_locals for the replay debugger.
mp_code_state_t *cic_cur_state;

// CIC: sys._linemap(file, lines): the desktop compile() writes the instrumented AST back as source, where
// statements can land on other lines. lines[i] = the original line of written line i; frames and tracebacks
// of that file report the original line, like CPython does when compiling the AST directly.
// The map belongs to the code compiled next from that file (kept with its constants), so a program compiled
// while another one runs (engine measuring a library function) doesn't change the other's line numbers.
mp_obj_t cic_take_linemap(qstr file) {
    mp_obj_t m = MP_STATE_VM(cic_lmap);
    if (m == MP_OBJ_NULL || m == mp_const_none || file != MP_STATE_VM(cic_lmap_file)) {
        return MP_OBJ_NULL;
    }
    MP_STATE_VM(cic_lmap) = MP_OBJ_NULL;
    return m;
}

size_t cic_map_line(const mp_module_context_t *ctx, size_t line) {
    mp_obj_t m = ctx->constants.cic_lmap;
    if (m != MP_OBJ_NULL) {
        size_t n;
        mp_obj_t *items;
        mp_obj_tuple_get(m, &n, &items);
        if (line < n) {
            return MP_OBJ_SMALL_INT_VALUE(items[line]);
        }
    }
    return line;
}
static mp_obj_t mp_sys__linemap(mp_obj_t file, mp_obj_t lines) {
    MP_STATE_VM(cic_lmap_file) = mp_obj_str_get_qstr(file);
    MP_STATE_VM(cic_lmap) = lines == mp_const_none ? mp_const_none : mp_obj_new_tuple(0, NULL);
    if (lines != mp_const_none) {
        size_t n;
        mp_obj_t *items;
        mp_obj_get_array(lines, &n, &items);
        for (size_t i = 0; i < n; i++) {
            mp_obj_get_int(items[i]);
        }
        MP_STATE_VM(cic_lmap) = mp_obj_new_tuple(n, items);
    }
    return mp_const_none;
}
static MP_DEFINE_CONST_FUN_OBJ_2(mp_sys__linemap_obj, mp_sys__linemap);

// CIC: sys.setrecursionlimit / getrecursionlimit, counted in Python frames like CPython (default 1000)
size_t cic_recursion_limit = 1000;
static mp_obj_t mp_sys_setrecursionlimit(mp_obj_t lim) {
    mp_int_t n = mp_obj_get_int(lim);
    if (n < 1) {
        mp_raise_ValueError(MP_ERROR_TEXT("recursion limit must be greater or equal than 1"));
    }
    size_t d = cic_cur_state ? cic_cur_state->cic_depth : 0;
    if ((size_t)n <= d) {
        mp_raise_msg_varg(&mp_type_RecursionError,
            MP_ERROR_TEXT("cannot set the recursion limit to %d at the recursion depth %d: the limit is too low"), (int)n, (int)d);
    }
    cic_recursion_limit = n;
    return mp_const_none;
}
static MP_DEFINE_CONST_FUN_OBJ_1(mp_sys_setrecursionlimit_obj, mp_sys_setrecursionlimit);
static mp_obj_t mp_sys_getrecursionlimit(void) {
    return MP_OBJ_NEW_SMALL_INT(cic_recursion_limit);
}
static MP_DEFINE_CONST_FUN_OBJ_0(mp_sys_getrecursionlimit_obj, mp_sys_getrecursionlimit);

typedef struct { mp_obj_base_t base; qstr name; qstr file; } cic_code_obj_t;
typedef struct { mp_obj_base_t base; mp_code_state_t *cs; size_t lineno; qstr name; qstr file; } cic_frame_obj_t;

static void cic_code_attr(mp_obj_t self_in, qstr attr, mp_obj_t *dest) {
    cic_code_obj_t *self = MP_OBJ_TO_PTR(self_in);
    if (dest[0] != MP_OBJ_NULL) {
        return;
    }
    if (attr == MP_QSTR_co_name) {
        dest[0] = MP_OBJ_NEW_QSTR(self->name);
    } else if (attr == MP_QSTR_co_filename) {
        dest[0] = MP_OBJ_NEW_QSTR(self->file);
    }
}
static MP_DEFINE_CONST_OBJ_TYPE(cic_type_code, MP_QSTR_code, MP_TYPE_FLAG_NONE, attr, cic_code_attr);

static const mp_obj_type_t cic_type_frame;

static mp_obj_t cic_make_frame(mp_code_state_t *cs) {
    cic_frame_obj_t *f = mp_obj_malloc(cic_frame_obj_t, &cic_type_frame);
    f->cs = cs;
    const byte *ip = cs->fun_bc->bytecode;
    MP_BC_PRELUDE_SIG_DECODE(ip);
    MP_BC_PRELUDE_SIZE_DECODE(ip);
    const byte *line_info_top = ip + n_info;
    const byte *bytecode_start = ip + n_info + n_cell;
    size_t bc = cs->ip - bytecode_start;
    qstr block_name = mp_decode_uint_value(ip);
    for (size_t i = 0; i < 1 + n_pos_args + n_kwonly_args; ++i) {
        ip = mp_decode_uint_skip(ip);
    }
    #if MICROPY_EMIT_BYTECODE_USES_QSTR_TABLE
    f->name = cs->fun_bc->context->constants.qstr_table[block_name];
    f->file = cs->fun_bc->context->constants.qstr_table[0];
    #else
    f->name = block_name;
    f->file = cs->fun_bc->context->constants.source_file;
    #endif
    (void)n_state; (void)n_exc_stack; (void)scope_flags; (void)n_def_pos_args;
    f->lineno = cic_map_line(cs->fun_bc->context, mp_bytecode_get_source_line(ip, line_info_top, bc));
    return MP_OBJ_FROM_PTR(f);
}

// f_locals: the module frame gives its globals dict (as CPython does); a function frame gives a new dict of the
// local slots that have a value, named from the table the compiler keeps (cic_set_local_names), cells unwrapped.
// Only while the frame is still running (the replay debugger reads it right away); otherwise an empty dict.
static mp_obj_t cic_frame_locals(cic_frame_obj_t *self) {
    mp_code_state_t *cs = cic_cur_state;
    while (cs != NULL && cs != self->cs) {
        cs = cs->cic_prev;
    }
    if (cs == NULL) {
        return mp_obj_new_dict(0);
    }
    if (self->name == MP_QSTR__lt_module_gt_) {
        return MP_OBJ_FROM_PTR(cs->fun_bc->context->module.globals);
    }
    mp_obj_t d = mp_obj_new_dict(0);
    mp_obj_t m = MP_STATE_VM(cic_local_names);
    mp_map_elem_t *e = m == MP_OBJ_NULL ? NULL
        : mp_map_lookup(mp_obj_dict_get_map(m), MP_OBJ_NEW_SMALL_INT((uintptr_t)cs->fun_bc->bytecode >> 2), MP_MAP_LOOKUP);
    if (e == NULL) {
        return d;
    }
    size_t n;
    mp_obj_t *items;
    mp_obj_tuple_get(e->value, &n, &items);
    mp_obj_t *fastn = &cs->state[cs->n_state - 1];
    for (size_t k = 0; k < n && k < cs->n_state; k++) {
        if (!mp_obj_is_small_int(items[k])) {
            continue;
        }
        mp_int_t tag = MP_OBJ_SMALL_INT_VALUE(items[k]);
        mp_obj_t v = fastn[-(mp_int_t)k];
        if (v != MP_OBJ_NULL && (tag & 3)) {   // cell or free variable: the slot holds a cell
            v = mp_obj_cell_get(v);
        }
        if (v != MP_OBJ_NULL) {
            mp_obj_dict_store(d, MP_OBJ_NEW_QSTR((qstr)(tag >> 2)), v);
        }
    }
    return d;
}

static void cic_frame_attr(mp_obj_t self_in, qstr attr, mp_obj_t *dest) {
    cic_frame_obj_t *self = MP_OBJ_TO_PTR(self_in);
    if (dest[0] != MP_OBJ_NULL) {
        return;
    }
    if (attr == MP_QSTR_f_lineno) {
        dest[0] = MP_OBJ_NEW_SMALL_INT(self->lineno);
    } else if (attr == MP_QSTR_f_code) {
        cic_code_obj_t *c = mp_obj_malloc(cic_code_obj_t, &cic_type_code);
        c->name = self->name;
        c->file = self->file;
        dest[0] = MP_OBJ_FROM_PTR(c);
    } else if (attr == MP_QSTR_f_back) {
        dest[0] = mp_const_none;
        // only while this frame is still running
        for (mp_code_state_t *cs = cic_cur_state; cs != NULL; cs = cs->cic_prev) {
            if (cs == self->cs) {
                if (cs->cic_prev != NULL) {
                    dest[0] = cic_make_frame(cs->cic_prev);
                }
                break;
            }
        }
    } else if (attr == MP_QSTR_f_locals) {
        dest[0] = cic_frame_locals(self);
    }
}
static MP_DEFINE_CONST_OBJ_TYPE(cic_type_frame, MP_QSTR_frame, MP_TYPE_FLAG_NONE, attr, cic_frame_attr);

static mp_obj_t mp_sys__getframe(size_t n_args, const mp_obj_t *args) {
    mp_int_t depth = n_args ? mp_obj_get_int(args[0]) : 0;
    mp_code_state_t *cs = cic_cur_state;
    while (cs != NULL && depth > 0) {
        cs = cs->cic_prev;
        depth--;
    }
    if (cs == NULL) {
        mp_raise_ValueError(MP_ERROR_TEXT("call stack is not deep enough"));
    }
    return cic_make_frame(cs);
}
static MP_DEFINE_CONST_FUN_OBJ_VAR_BETWEEN(mp_sys__getframe_obj, 0, 1, mp_sys__getframe);

static mp_obj_t mp_sys_exc_info(void) {
    mp_obj_t cur_exc = MP_OBJ_FROM_PTR(MP_STATE_VM(cur_exception));
    mp_obj_tuple_t *t = MP_OBJ_TO_PTR(mp_obj_new_tuple(3, NULL));

    if (cur_exc == MP_OBJ_NULL) {
        t->items[0] = mp_const_none;
        t->items[1] = mp_const_none;
        t->items[2] = mp_const_none;
        return MP_OBJ_FROM_PTR(t);
    }

    t->items[0] = MP_OBJ_FROM_PTR(mp_obj_get_type(cur_exc));
    t->items[1] = cur_exc;
    t->items[2] = mp_const_none;
    return MP_OBJ_FROM_PTR(t);
}
MP_DEFINE_CONST_FUN_OBJ_0(mp_sys_exc_info_obj, mp_sys_exc_info);
#endif

#if MICROPY_PY_SYS_GETSIZEOF
static mp_obj_t mp_sys_getsizeof(mp_obj_t obj) {
    return mp_unary_op(MP_UNARY_OP_SIZEOF, obj);
}
static MP_DEFINE_CONST_FUN_OBJ_1(mp_sys_getsizeof_obj, mp_sys_getsizeof);
#endif

#if MICROPY_PY_SYS_ATEXIT
// atexit(callback): Callback is called when sys.exit is called.
static mp_obj_t mp_sys_atexit(mp_obj_t obj) {
    mp_obj_t old = MP_STATE_VM(sys_exitfunc);
    MP_STATE_VM(sys_exitfunc) = obj;
    return old;
}
static MP_DEFINE_CONST_FUN_OBJ_1(mp_sys_atexit_obj, mp_sys_atexit);
#endif

#if MICROPY_PY_SYS_SETTRACE
// settrace(tracefunc): Set the system's trace function.
static mp_obj_t mp_sys_settrace(mp_obj_t obj) {
    return mp_prof_settrace(obj);
}
MP_DEFINE_CONST_FUN_OBJ_1(mp_sys_settrace_obj, mp_sys_settrace);
#endif // MICROPY_PY_SYS_SETTRACE

#if MICROPY_PY_SYS_PATH && !MICROPY_PY_SYS_ATTR_DELEGATION
#error "MICROPY_PY_SYS_PATH requires MICROPY_PY_SYS_ATTR_DELEGATION"
#endif

#if MICROPY_PY_SYS_PS1_PS2 && !MICROPY_PY_SYS_ATTR_DELEGATION
#error "MICROPY_PY_SYS_PS1_PS2 requires MICROPY_PY_SYS_ATTR_DELEGATION"
#endif

#if MICROPY_PY_SYS_TRACEBACKLIMIT && !MICROPY_PY_SYS_ATTR_DELEGATION
#error "MICROPY_PY_SYS_TRACEBACKLIMIT requires MICROPY_PY_SYS_ATTR_DELEGATION"
#endif

#if MICROPY_PY_SYS_ATTR_DELEGATION && !MICROPY_MODULE_ATTR_DELEGATION
#error "MICROPY_PY_SYS_ATTR_DELEGATION requires MICROPY_MODULE_ATTR_DELEGATION"
#endif

#if MICROPY_PY_SYS_ATTR_DELEGATION
// Must be kept in sync with the enum at the top of mpstate.h.
static const uint16_t sys_mutable_keys[] = {
    #if MICROPY_PY_SYS_PATH
    // Code should access this (as an mp_obj_t) for use with e.g.
    // mp_obj_list_append by using the `mp_sys_path` macro defined in runtime.h.
    MP_QSTR_path,
    #endif
    #if MICROPY_PY_SYS_PS1_PS2
    MP_QSTR_ps1,
    MP_QSTR_ps2,
    #endif
    #if MICROPY_PY_SYS_TRACEBACKLIMIT
    MP_QSTR_tracebacklimit,
    #endif
    MP_QSTRnull,
};

void mp_module_sys_attr(mp_obj_t self_in, qstr attr, mp_obj_t *dest) {
    MP_STATIC_ASSERT(MP_ARRAY_SIZE(sys_mutable_keys) == MP_SYS_MUTABLE_NUM + 1);
    MP_STATIC_ASSERT(MP_ARRAY_SIZE(MP_STATE_VM(sys_mutable)) == MP_SYS_MUTABLE_NUM);
    mp_module_generic_attr(attr, dest, sys_mutable_keys, MP_STATE_VM(sys_mutable));
}
#endif

static const mp_rom_map_elem_t mp_module_sys_globals_table[] = {
    { MP_ROM_QSTR(MP_QSTR___name__), MP_ROM_QSTR(MP_QSTR_sys) },

    #if MICROPY_PY_SYS_ARGV
    { MP_ROM_QSTR(MP_QSTR_argv), MP_ROM_PTR(&MP_STATE_VM(mp_sys_argv_obj)) },
    #endif
    { MP_ROM_QSTR(MP_QSTR_version), MP_ROM_PTR(&mp_sys_version_obj) },
    { MP_ROM_QSTR(MP_QSTR_version_info), MP_ROM_PTR(&mp_sys_version_info_obj) },
    { MP_ROM_QSTR(MP_QSTR_implementation), MP_ROM_PTR(&mp_sys_implementation_obj) },
    #ifdef MICROPY_PY_SYS_PLATFORM
    { MP_ROM_QSTR(MP_QSTR_platform), MP_ROM_PTR(&mp_sys_platform_obj) },
    #endif
    #if MP_ENDIANNESS_LITTLE
    { MP_ROM_QSTR(MP_QSTR_byteorder), MP_ROM_QSTR(MP_QSTR_little) },
    #else
    { MP_ROM_QSTR(MP_QSTR_byteorder), MP_ROM_QSTR(MP_QSTR_big) },
    #endif

    #if MICROPY_PY_SYS_MAXSIZE
    #if MICROPY_LONGINT_IMPL == MICROPY_LONGINT_IMPL_NONE
    // Maximum mp_int_t value is not representable as small int, so we have
    // little choice but to use MP_SMALL_INT_MAX. Apps also should be careful
    // to not try to compare sys.maxsize to some literal number (as this
    // number might not fit in available int size), but instead count number
    // of "one" bits in sys.maxsize.
    { MP_ROM_QSTR(MP_QSTR_maxsize), MP_ROM_INT(MP_SMALL_INT_MAX) },
    #else
    { MP_ROM_QSTR(MP_QSTR_maxsize), MP_ROM_PTR(&mp_sys_maxsize_obj) },
    #endif
    #endif

    #if MICROPY_PY_SYS_INTERN
    { MP_ROM_QSTR(MP_QSTR_intern), MP_ROM_PTR(&mp_sys_intern_obj) },
    #endif

    #if MICROPY_PY_SYS_EXIT
    { MP_ROM_QSTR(MP_QSTR_exit), MP_ROM_PTR(&mp_sys_exit_obj) },
    #endif

    #if MICROPY_PY_SYS_SETTRACE
    { MP_ROM_QSTR(MP_QSTR_settrace), MP_ROM_PTR(&mp_sys_settrace_obj) },
    #endif

    #if MICROPY_PY_SYS_STDFILES
    { MP_ROM_QSTR(MP_QSTR_stdin), MP_ROM_PTR(&mp_sys_stdin_obj) },
    { MP_ROM_QSTR(MP_QSTR_stdout), MP_ROM_PTR(&mp_sys_stdout_obj) },
    { MP_ROM_QSTR(MP_QSTR_stderr), MP_ROM_PTR(&mp_sys_stderr_obj) },
    #endif

    #if MICROPY_PY_SYS_MODULES
    { MP_ROM_QSTR(MP_QSTR_modules), MP_ROM_PTR(&MP_STATE_VM(mp_loaded_modules_dict)) },
    #endif
    #if MICROPY_PY_SYS_EXC_INFO
    { MP_ROM_QSTR(MP_QSTR_exc_info), MP_ROM_PTR(&mp_sys_exc_info_obj) },
    { MP_ROM_QSTR(MP_QSTR__getframe), MP_ROM_PTR(&mp_sys__getframe_obj) },
    { MP_ROM_QSTR(MP_QSTR__linemap), MP_ROM_PTR(&mp_sys__linemap_obj) },
    { MP_ROM_QSTR(MP_QSTR_setrecursionlimit), MP_ROM_PTR(&mp_sys_setrecursionlimit_obj) },
    { MP_ROM_QSTR(MP_QSTR_getrecursionlimit), MP_ROM_PTR(&mp_sys_getrecursionlimit_obj) },
    #endif
    #if MICROPY_PY_SYS_GETSIZEOF
    { MP_ROM_QSTR(MP_QSTR_getsizeof), MP_ROM_PTR(&mp_sys_getsizeof_obj) },
    #endif

    #if MICROPY_PY_SYS_EXECUTABLE
    { MP_ROM_QSTR(MP_QSTR_executable), MP_ROM_PTR(&mp_sys_executable_obj) },
    #endif

    /*
     * Extensions to CPython
     */

    { MP_ROM_QSTR(MP_QSTR_print_exception), MP_ROM_PTR(&mp_sys_print_exception_obj) },
    #if MICROPY_PY_SYS_ATEXIT
    { MP_ROM_QSTR(MP_QSTR_atexit), MP_ROM_PTR(&mp_sys_atexit_obj) },
    #endif
};

static MP_DEFINE_CONST_DICT(mp_module_sys_globals, mp_module_sys_globals_table);

const mp_obj_module_t mp_module_sys = {
    .base = { &mp_type_module },
    .globals = (mp_obj_dict_t *)&mp_module_sys_globals,
};

// Unlike the other CPython-compatible modules, sys is not extensible from the
// filesystem. We rely on it to work so that things like sys.path are always
// available.
MP_REGISTER_MODULE(MP_QSTR_sys, mp_module_sys);

#if MICROPY_PY_SYS_ARGV
// Code should access this (as an mp_obj_t) for use with e.g.
// mp_obj_list_append by using the `mp_sys_argv` macro defined in runtime.h.
MP_REGISTER_ROOT_POINTER(mp_obj_list_t mp_sys_argv_obj);
#endif

#if MICROPY_PY_SYS_EXC_INFO
// current exception being handled, for sys.exc_info()
MP_REGISTER_ROOT_POINTER(mp_obj_base_t * cur_exception);
MP_REGISTER_ROOT_POINTER(mp_obj_t cic_lmap);
MP_REGISTER_ROOT_POINTER(qstr cic_lmap_file);
#endif

#if MICROPY_PY_SYS_ATEXIT
// exposed through sys.atexit function
MP_REGISTER_ROOT_POINTER(mp_obj_t sys_exitfunc);
#endif

#if MICROPY_PY_SYS_ATTR_DELEGATION
// Contains mutable sys attributes.
MP_REGISTER_ROOT_POINTER(mp_obj_t sys_mutable[MP_SYS_MUTABLE_NUM]);
MP_REGISTER_MODULE_DELEGATION(mp_module_sys, mp_module_sys_attr);
#endif

#endif // MICROPY_PY_SYS
