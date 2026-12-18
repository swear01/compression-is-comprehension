# 圖片題的判定與 PSNR 單元測試。用法：python3 -I -m unittest discover -s tests -v   （在專案根目錄）
import json, math, os, sys, unittest
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import engine
from engine import judge, pack_target, parse_tol, flatten, img_error, psnr_of, tol_ok, EXPAND332, GameError


def level(w, h, fmt, target, tol=0, **kw):
    spec = {'w': w, 'h': h, 'fmt': fmt}
    L = {'image': spec, 'tol': tol, **kw}
    if target and isinstance(target[0], (list, tuple)): L['cases'] = [pack_target(t) for t in target]
    else: L['data'] = pack_target(target)
    return json.dumps(L)


def run(L, dec, enc='', pack=''):
    return json.loads(judge(L, enc, dec, pack, 'en'))


class Pure(unittest.TestCase):
    def test_parse_tol(self):
        self.assertEqual(parse_tol(0), ('lossless', 0)); self.assertEqual(parse_tol(None), ('lossless', 0))
        self.assertEqual(parse_tol(36), ('psnr', 36.0)); self.assertEqual(parse_tol('maxerr:2'), ('maxerr', 2))
        self.assertEqual(parse_tol('psnr:30.5'), ('psnr', 30.5))
        for bad in (-1, 'x', True, 'maxerr:'):
            with self.assertRaises((ValueError, TypeError)): parse_tol(bad)

    def test_expand332(self):   # 3 bits abc → abcabcab，2 bits ab → abababab
        self.assertEqual(EXPAND332[0b101_000_00][0], 0b10110110)
        self.assertEqual(EXPAND332[0b111_111_11], (255, 255, 255)); self.assertEqual(EXPAND332[0], (0, 0, 0))
        self.assertEqual(EXPAND332[0b001_000_00][0], 36); self.assertEqual(EXPAND332[0b000_101_00][1], 0b10110110)
        self.assertEqual([EXPAND332[b][2] for b in range(4)], [0, 85, 170, 255])

    def test_flatten(self):
        self.assertEqual(flatten([1, [2, [3, 4]], (5, 6), [[7]]], 99), [1, 2, 3, 4, 5, 6, 7])
        self.assertEqual(flatten([[[1, 2, 3], [4, 5, 6]]], 99), [1, 2, 3, 4, 5, 6])   # [y][x][rgb] 4D 的通道軸照順序交錯
        self.assertEqual(len(flatten([0] * 100, 10)), 11)   # 超過 cap 就停，讓呼叫的人報長度不對
        for bad in (5, [1, 'a'], [1.5], [True]):
            with self.assertRaises(GameError): flatten(bad, 99)
        loop = []; loop.append(loop)   # 自己包含自己：要報錯，不能卡住
        with self.assertRaises(GameError): flatten(loop, 99)
        with self.assertRaises(GameError): flatten([loop, 1], 99)

    def test_psnr_gray(self):
        a = bytes([100] * 16); b = bytes([101] * 16)   # MSE = 1
        se, mx, n = img_error(a, b, 'gray'); self.assertEqual((se, mx, n), (16, 1, 16))
        self.assertAlmostEqual(psnr_of(se, n), 10 * math.log10(255 ** 2), places=9)
        self.assertIsNone(psnr_of(*img_error(a, a, 'gray')[::2]))

    def test_psnr_rgb24_is_per_value(self):   # 24-bit：每個值各算一次，不是每個像素
        a = bytes(12); b = bytes([0, 0, 10] * 4)   # 4 個像素，每個像素只有 B 差 10
        se, mx, n = img_error(a, b, 'rgb24'); self.assertEqual((se, mx, n), (400, 10, 12))
        self.assertAlmostEqual(psnr_of(se, n), 10 * math.log10(255 ** 2 * 12 / 400))

    def test_psnr_rgb332_expands_channels(self):
        # 只差 B 的最低位：打包後差 1，展開後差 85（0 → 85）；n = 3 個通道 × 像素數
        se, mx, n = img_error(bytes([0]), bytes([1]), 'rgb332'); self.assertEqual((se, mx, n), (85 * 85, 85, 3))
        # 只差 R 的最低位：打包後差 32，展開後 0 → 36
        se, mx, n = img_error(bytes([0]), bytes([0b001_000_00]), 'rgb332'); self.assertEqual((se, mx, n), (36 * 36, 36, 3))
        # 白 vs 黑：三個通道各差 255
        se, mx, n = img_error(bytes([255]), bytes([0]), 'rgb332'); self.assertEqual((se, mx, n), (3 * 255 * 255, 255, 3))
        self.assertAlmostEqual(psnr_of(se, n), 0.0, places=9)

    def test_tol_boundary(self):   # 64 個值，30 dB 的 MSE = 65.025，誤差平方和上限 4161.6
        diffs = lambda ds: (bytes(64), bytes(list(ds) + [0] * (64 - len(ds))))
        for ds, ok in (([64, 8], True), ([64, 8, 1, 1], False)):   # 4160 過、4162 不過
            a, b = diffs(ds); se, mx, n = img_error(a, b, 'gray')
            self.assertEqual(tol_ok(30, se, mx, n), ok, (ds, se, psnr_of(se, n)))
        self.assertTrue(tol_ok('maxerr:3', 9, 3, 64)); self.assertFalse(tol_ok('maxerr:3', 16, 4, 64))
        self.assertFalse(tol_ok(0, 1, 1, 64)); self.assertTrue(tol_ok(0, 0, 0, 64)); self.assertTrue(tol_ok(40, 0, 0, 64))   # 一樣就是無限大


class Judge(unittest.TestCase):
    T = [i * 7 % 256 for i in range(16)]

    def test_lossless_flat_and_2d(self):
        L = level(4, 4, 'gray', self.T)
        r = run(L, 'img = ' + repr(self.T)); self.assertTrue(r['ok'], r); self.assertEqual(r['psnr'], [None]); self.assertEqual(r['maxerr'], [0])
        rows = [self.T[i:i + 4] for i in range(0, 16, 4)]
        r = run(L, 'img = ' + repr(rows)); self.assertTrue(r['ok'], r)   # 2D 自動攤平

    def test_lossless_one_off_fails_with_position(self):
        bad = list(self.T); bad[6] += 1
        r = run(level(4, 4, 'gray', self.T), 'img = ' + repr(bad))
        self.assertFalse(r['ok']); self.assertEqual(r['diff'], 6); self.assertIn('x=2, y=1', r['error'])
        self.assertEqual(r['maxerr'], [1]); self.assertAlmostEqual(r['psnr'][0], 10 * math.log10(255 ** 2 * 16))   # 唯讀參考值照樣給

    def test_rgb24_interleaved_and_4d(self):
        px = [10, 20, 30, 40, 50, 60]   # 2×1 個像素
        L = level(2, 1, 'rgb24', px)
        self.assertTrue(run(L, 'img = [[[10, 20, 30], [40, 50, 60]]]')['ok'])   # [y][x][rgb]
        self.assertFalse(run(L, 'img = [[[10, 40], [20, 50], [30, 60]]]')['ok'])   # 通道在前（planar）排法不對

    def test_length_and_range_errors(self):
        L = level(4, 4, 'gray', self.T)
        r = run(L, 'img = [0] * 15'); self.assertFalse(r['ok']); self.assertIn('15', r['error']); self.assertEqual(len(r['outputs']), 1)
        r = run(L, 'img = [0] * 100'); self.assertFalse(r['ok']); self.assertIn('more than', r['error'])
        r = run(L, 'img = [0] * 15 + [256]'); self.assertFalse(r['ok']); self.assertIn('256', r['error'])
        r = run(L, 'x = 1'); self.assertFalse(r['ok']); self.assertIn('img', r['error'])
        r = run(L, 'img = [0] * 15 + [-1]'); self.assertFalse(r['ok'])

    def test_psnr_tol(self):
        t = [100] * 64; L = level(8, 8, 'gray', t, tol=30)
        r = run(L, 'img = [100] * 64'); self.assertTrue(r['ok'])
        a = [100 + d for d in [64, 8] + [0] * 62]; r = run(L, 'img = ' + repr(a)); self.assertTrue(r['ok'], r)
        a = [100 + d for d in [64, 8, 1, 1] + [0] * 60]; r = run(L, 'img = ' + repr(a))
        self.assertFalse(r['ok']); self.assertIn('PSNR 29.99', r['error']); self.assertIn('30', r['error'])

    def test_maxerr_tol(self):
        t = [100] * 16; L = level(4, 4, 'gray', t, tol='maxerr:2')
        self.assertTrue(run(L, 'img = [102, 98] * 8')['ok'])
        r = run(L, 'img = [103] + [100] * 15'); self.assertFalse(r['ok']); self.assertIn('3', r['error'])

    def test_rgb332_psnr_uses_expanded_channels(self):
        # 32 個像素全黑，decoder 輸出的每個像素 B 差 1 單位（展開後 85）：MSE = 85²/3 = 2408 → 14.3 dB
        L = level(8, 4, 'rgb332', [0] * 32, tol=15)
        r = run(L, 'img = [1] * 32'); self.assertFalse(r['ok']); self.assertAlmostEqual(r['psnr'][0], 10 * math.log10(255 ** 2 * 3 / 85 ** 2), places=6)
        self.assertTrue(run(level(8, 4, 'rgb332', [0] * 32, tol=14), 'img = [1] * 32')['ok'])
        # 只差 R 的最低位（展開後 36）：MSE = 36²/3 = 432 → 21.8 dB，直接比打包後整數差 32 的話會是另一個數字
        r = run(level(8, 4, 'rgb332', [0] * 32, tol=21), 'img = [32] * 32'); self.assertTrue(r['ok'], r)
        self.assertAlmostEqual(r['psnr'][0], 10 * math.log10(255 ** 2 * 3 / 36 ** 2), places=6)

    def test_multi_cases(self):
        a, b = [1, 2, 3, 4], [9, 9, 9, 9]
        L = level(2, 2, 'gray', [a, b])
        r = run(L, 'img = [pack[0]] * 4', pack='x'); self.assertFalse(r['ok'])
        enc = 'pack = [[], [1, 2, 3, 4], [9]]'; dec = 'img = [] \nif len(pack) == 4:\n    img = pack\nelse:\n    img = [pack[0]] * 4'
        r = run(L, dec, enc=enc); self.assertTrue(r['ok'], r); self.assertEqual(len(r['outputs']), 2); self.assertEqual(len(r['psnr']), 2)
        r = run(L, dec, enc='pack = [[], [1, 2, 3, 4], [8]]'); self.assertFalse(r['ok']); self.assertEqual(r['case'], 1); self.assertTrue(r['error'].startswith('Case 2'))

    def test_multi_lossy_each_case_must_pass(self):
        L = level(2, 2, 'gray', [[100] * 4, [100] * 4], tol='maxerr:1')
        r = run(L, 'img = pack', enc='pack = [[], [101, 100, 100, 100], [102, 100, 100, 100]]')
        self.assertFalse(r['ok']); self.assertEqual(r['case'], 1)

    def test_encoder_gets_img_and_limit(self):
        L = level(4, 4, 'gray', self.T)
        enc = 'pack = []\nfor v in img:\n    for k in range(8):\n        pack.append((v >> (7 - k)) & 1)'
        dec = 'img = []\nfor i in range(16):\n    img.append(read(8))'
        r = run(L, dec, enc=enc); self.assertTrue(r['ok'], r); self.assertEqual(r['pack'], 128); self.assertGreater(r['esteps'], 0)
        self.assertEqual(r['elimit'], 20_000_000)

    def test_encoder_limit_follows_level(self):
        L = json.loads(level(4, 4, 'gray', self.T)); loop = 'x = 0\nfor i in range(30000):\n    x += 1\npack = [0]\nimg = 0'
        L['limit'] = 1000; L['elimit'] = 50_000   # 太小：encoder 跑不完
        r = run(json.dumps(L), 'img = [0] * 16', enc=loop); self.assertEqual(r['stage'], 'encoder'); self.assertIn('50,000', r['error'])
        L['elimit'] = 1_000_000; r = run(json.dumps(L), 'img = [0] * 16', enc=loop); self.assertNotEqual(r.get('stage'), 'encoder'); self.assertEqual(r['esteps'], 60004)
        L['elimit'] = 10; L['limit'] = 1_000_000   # encoder 的上限不能低於 decoder 的
        r = run(json.dumps(L), 'img = [0] * 16', enc=loop); self.assertNotEqual(r.get('stage'), 'encoder'); self.assertEqual(r['elimit'], 1_000_000)

    def test_decoder_step_limit(self):
        L = level(2, 2, 'gray', [0] * 4, limit=100)
        r = run(L, 'img = []\nfor i in range(1000):\n    img.append(0)'); self.assertFalse(r['ok']); self.assertIn('100', r['error'])

    def test_string_chars_cost_8_bits(self):
        r = run(level(2, 2, 'gray', [0] * 4), "s = 'ab'\nimg = [0] * 4")
        r2 = run(level(2, 2, 'gray', [0] * 4), "s = ''\nimg = [0] * 4")
        self.assertEqual(r['program'] - r2['program'], 2 * 8 + 2)   # 兩個字各 8 bits，加上字串長度碼多 2 bits

    def test_target_roundtrip_compressed(self):
        raw = bytes((i * i) % 251 for i in range(3000))
        self.assertEqual(engine.load_target(pack_target(raw)), raw)

    def test_text_levels_unchanged(self):
        L = json.dumps({'sym': list('AB'), 'data': 'ABAB', 'limit': 1000})
        r = run(L, "data = 'ABAB'"); self.assertTrue(r['ok']); self.assertNotIn('psnr', r)
        r = run(L, "data = 'ABBB'"); self.assertFalse(r['ok']); self.assertEqual(r['diff'], 2)


class Video(unittest.TestCase):   # 第四章：image 多了 frames，目標是所有幀攤平接起來
    def lv(self, frames, tol=0, **kw):
        return json.dumps({'image': {'w': 2, 'h': 2, 'fmt': 'gray', 'frames': len(frames)}, 'tol': tol, 'data': pack_target([v for f in frames for v in f]), **kw})

    def test_frames_as_list_of_frames(self):
        L = self.lv([[1, 2, 3, 4], [1, 2, 3, 5]])
        r = run(L, 'a = [1, 2, 3, 4]\nb = a + []\nb[3] = 5\nimg = [a, b]'); self.assertTrue(r['ok'], r)
        r = run(L, 'img = [1, 2, 3, 4, 1, 2, 3, 5]'); self.assertTrue(r['ok'], r)   # 攤平的也可以

    def test_wrong_frame_reports_frame(self):
        r = run(self.lv([[0] * 4, [0] * 4, [0] * 4]), 'img = [[0] * 4, [0] * 4, [0, 0, 7, 0]]')
        self.assertFalse(r['ok']); self.assertEqual(r['diff'], 10); self.assertIn('frame 2', r['error']); self.assertIn('x=0, y=1', r['error'])

    def test_length_counts_frames(self):
        r = run(self.lv([[0] * 4, [0] * 4]), 'img = [0] * 4'); self.assertFalse(r['ok']); self.assertIn('needs 8', r['error']); self.assertIn('2 frames', r['error'])

    def test_encoder_gets_frames(self):
        r = run(self.lv([[1, 2, 3, 4], [5, 6, 7, 8]]), 'img = pack', 'pack = img[1] + img[0]\nprogram = program\npack = img[0] + img[1]')
        self.assertTrue(r['ok'], r)

    def test_psnr_over_all_frames(self):
        r = run(self.lv([[100] * 4, [100] * 4], tol=30), 'img = [[100] * 4, [100, 100, 100, 110]]')
        self.assertTrue(r['ok']); self.assertAlmostEqual(r['psnr'][0], 10 * math.log10(255 ** 2 * 8 / 100))

    def test_infer_cpu(self):   # 兩個單元，輸出權重 +127、−80。第二幀反相第一個單元，超出灰階範圍的值截到兩端
        L = self.lv([[48, 255, 138, 255], [48, 81, 0, 118]], id='4-9')
        r = run(L, 'img = infer(pack)', 'pack = [128, 64, 32, 128, 0, 255, 128, 0, 0, 64, 48]')
        self.assertTrue(r['ok'], r); self.assertEqual(r['maxerr'], [0])

    def test_infer_price(self):   # 別名也算，整個 decoder 只收一次，編輯中和執行時同價
        L = self.lv([[80] * 4] * 2, id='4-9')
        dec = 'f = infer\nimg = f(pack)'
        r = run(L, dec, 'pack = [80, 0, 0, 0, 0, 128]')
        self.assertTrue(r['ok'], r); self.assertEqual(r['pack'], 6 * 8)
        for result in (r, json.loads(engine.measure(dec, '', False, 256, '4-9'))):
            self.assertEqual(result['libs'], {'infer': 4096})
            self.assertEqual(result['program'], engine.price(dec, 8)[0] + 4096)
        self.assertEqual(json.loads(engine.measure(dec + '\nimg = infer(pack)', '', False, 256, '4-9'))['libs'], {'infer': 4096})
        self.assertEqual(run(L, 'img = [80] * 8')['libs'], {})
        self.assertEqual(run(L, 'def infer(): return [80] * 8\nimg = infer()')['libs'], {})

    def test_infer_steps(self):
        # 函式庫初始化、賦值以外，另算 8 個像素 ×（1 個單元 + 輸出）。
        steps = run(self.lv([[80] * 4] * 2), 'img = pack', 'pack = [80] * 8')['steps'] + 8 * 2
        for limit, ok in [(steps, True), (steps - 1, False)]:
            L = self.lv([[80] * 4] * 2, id='4-9', limit=limit)
            r = run(L, 'img = infer(pack)', 'pack = [80, 0, 0, 0, 0, 128]')
            self.assertEqual(r['ok'], ok)
            if ok: self.assertEqual(r['steps'], limit)
            else: self.assertIn('Step limit', r['error'])

    def test_infer_only_in_challenge_decoder(self):
        frames = [[0] * 4] * 2
        r = run(self.lv(frames, id='4-8'), 'img = infer([0] * 6)')
        self.assertFalse(r['ok']); self.assertIn('infer', r['error'])
        r = run(self.lv(frames, id='4-9'), 'img = pack', 'pack = infer([0] * 6)')
        self.assertEqual(r['stage'], 'encoder'); self.assertIn('infer', r['error'])

    def test_infer_weights(self):
        L = self.lv([[0] * 4] * 2, id='4-9')
        self.assertTrue(run(L, 'img = infer([0] * 321)')['ok'])   # 最多 64 個單元
        for bad in ('[0]', '[0] * 7', '[0] * 326', '[0] * 5 + [-1]', '[0] * 5 + [256]', "'000000'"):
            r = run(L, f'img = infer({bad})')
            self.assertFalse(r['ok'], bad); self.assertEqual(r['line'], 1)


if __name__ == '__main__': unittest.main()


class Sound(unittest.TestCase):   # 第五章：image 帶 sound，decoder 留 snd；多聲道時 encoder 拿到 snd[c]
    def L(self, data, ch=1, tol=0):
        return json.dumps({'image': {'w': len(data) // ch, 'h': ch, 'fmt': 'gray', 'sound': True}, 'tol': tol, 'data': pack_target(data)})

    def test_snd(self):
        L = self.L([128, 130, 126, 128])
        self.assertTrue(run(L, 'snd = [128, 130, 126, 128]', 'pack = []')['ok'])
        r = run(L, 'img = [128, 130, 126, 128]', 'pack = []'); self.assertFalse(r['ok']); self.assertIn('snd', r['error'])
        r = run(L, 'snd = [128, 130, 127, 128]', 'pack = []'); self.assertFalse(r['ok']); self.assertIn('sample 2', r['error'])

    def test_channels(self):
        L = self.L([1, 2, 3, 4, 5, 6], ch=2)
        r = run(L, 'snd = pack', 'pack = [len(snd), len(snd[0])] + snd[0] + snd[1]')
        self.assertFalse(r['ok']); self.assertIn('snd', r['error'])   # 多了兩個值
        self.assertTrue(run(L, 'snd = pack', 'pack = snd[0] + snd[1]')['ok'])
        r = run(L, 'snd = [1, 2, 3, 4, 5, 7]', 'pack = []'); self.assertIn('Channel 1', r['error'])
