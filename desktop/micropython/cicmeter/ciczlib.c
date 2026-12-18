// _ciczlib：用 miniz（MIT，build.sh 下載）做 zlib 的壓縮和解壓。
// MicroPython 內建的 deflate 壓縮是暴力搜尋 + 固定 Huffman 表（49 KB 要 1.2 秒，壓完 49.7 KB）；
// miniz 和 CPython 的 zlib 同一個等級的速度和壓縮率。壓出來的 bytes 不一定和 CPython 逐位元一樣，但任何 zlib 都解得開。
#ifdef CIC_MINIZ
#define MINIZ_NO_STDIO
#define MINIZ_NO_ARCHIVE_APIS
#define MINIZ_NO_TIME
#define MINIZ_NO_ZLIB_COMPATIBLE_NAMES
#pragma GCC diagnostic push
#pragma GCC diagnostic ignored "-Wunused-function"
#pragma GCC diagnostic ignored "-Wsign-compare"
#pragma GCC diagnostic ignored "-Wunused-parameter"
#pragma GCC diagnostic ignored "-Wdouble-promotion"
#pragma GCC diagnostic ignored "-Wpointer-arith"
#pragma GCC diagnostic ignored "-Wimplicit-fallthrough"
#include "miniz.c"
#pragma GCC diagnostic pop

#include "py/runtime.h"
#include "py/objstr.h"

static mp_obj_t cic_compress(size_t n_args, const mp_obj_t *args) {
    mp_buffer_info_t b;
    mp_get_buffer_raise(args[0], &b, MP_BUFFER_READ);
    mp_int_t level = n_args > 1 ? mp_obj_get_int(args[1]) : -1;
    if (level < 0) level = 6;  // 和 zlib 的 Z_DEFAULT_COMPRESSION 一樣
    if (level > 9) level = 9;
    mz_uint flags = tdefl_create_comp_flags_from_zip_params((int)level, 15, MZ_DEFAULT_STRATEGY);
    size_t outlen = 0;
    void *out = tdefl_compress_mem_to_heap(b.buf, b.len, &outlen, flags);
    if (!out) mp_raise_msg(&mp_type_RuntimeError, MP_ERROR_TEXT("zlib compress failed"));
    mp_obj_t r = mp_obj_new_bytes(out, outlen);
    mz_free(out);
    return r;
}
static MP_DEFINE_CONST_FUN_OBJ_VAR_BETWEEN(cic_compress_obj, 1, 2, cic_compress);

static mp_obj_t cic_decompress(mp_obj_t data_in) {
    mp_buffer_info_t b;
    mp_get_buffer_raise(data_in, &b, MP_BUFFER_READ);
    size_t outlen = 0;
    void *out = tinfl_decompress_mem_to_heap(b.buf, b.len, &outlen, TINFL_FLAG_PARSE_ZLIB_HEADER);
    if (!out) mp_raise_ValueError(MP_ERROR_TEXT("invalid zlib data"));
    mp_obj_t r = mp_obj_new_bytes(out, outlen);
    mz_free(out);
    return r;
}
static MP_DEFINE_CONST_FUN_OBJ_1(cic_decompress_obj, cic_decompress);

static const mp_rom_map_elem_t ciczlib_globals_table[] = {
    { MP_ROM_QSTR(MP_QSTR___name__), MP_ROM_QSTR(MP_QSTR__ciczlib) },
    { MP_ROM_QSTR(MP_QSTR_compress), MP_ROM_PTR(&cic_compress_obj) },
    { MP_ROM_QSTR(MP_QSTR_decompress), MP_ROM_PTR(&cic_decompress_obj) },
};
static MP_DEFINE_CONST_DICT(ciczlib_globals, ciczlib_globals_table);

const mp_obj_module_t ciczlib_user_cmodule = {
    .base = { &mp_type_module },
    .globals = (mp_obj_dict_t *)&ciczlib_globals,
};
MP_REGISTER_MODULE(MP_QSTR__ciczlib, ciczlib_user_cmodule);
#endif
