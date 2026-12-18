# 計步的單元測試：C 層一次做很多事的運算（max、min、in、==、list 相加、大整數）要照大小收步數，
# 插樁後的 bytecode 不能留下沒計價的運算。用法：python3 -I -m unittest discover -s tests -v   （在專案根目錄）
import os, sys, unittest
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import engine
from engine import GameError

N = 1_000_000


def steps(src, limit=10 ** 9):
    return engine._exec(src, {}, limit)[1]


def setup(n=N): return f'x = [0] * {n}\ny = [0] * {n}\n'


class BigWork(unittest.TestCase):
    """一百萬個元素的 list：每一種會走過整份的運算，至少要 N / SCAN 步（舊版只算 1 步）。"""
    def check(self, line):
        base = steps(setup() + 'z = 0')
        self.assertGreaterEqual(steps(setup() + line) - base, N // engine.SCAN, line)

    def test_max(self): self.check('z = max(x)')
    def test_min(self): self.check('z = min(x)')
    def test_in(self): self.check('z = 5 in x')
    def test_not_in(self): self.check('z = 5 not in x')
    def test_eq(self): self.check('z = x == y')
    def test_lt(self): self.check('z = x < y')
    def test_chain(self): self.check('z = 0 < 1 < len(x) and y != x')
    def test_max_range(self): self.check(f'z = max(range({N}))')

    def test_nested_eq(self):   # list 裡的 list：== 會一路比進去
        base = steps(setup() + 'a = [x, y]\nb = [y, x]')
        self.assertGreaterEqual(steps(setup() + 'a = [x, y]\nb = [y, x]\nz = a == b') - base, 2 * N // engine.SCAN)

    def test_concat(self):   # 接起來是複製：每 64 個元素 1 步
        self.assertGreaterEqual(steps(setup() + 'z = x + y') - steps(setup() + 'z = 0'), 2 * N // 64)

    def test_doubling(self):   # 一路翻倍長到一百萬：總共複製了約 2N 個元素
        self.assertGreaterEqual(steps('x = [1]\nfor i in range(20):\n    x = x + x'), 2 * N // 64)

    def test_big_shift(self):   # 1 << n 的結果有 n bits
        self.assertGreaterEqual(steps('z = 1 << 65536'), 65536 // 64)

    def test_big_neg(self):
        self.assertGreaterEqual(steps('x = 1 << 65536\nz = -x\nw = ~x') - steps('x = 1 << 65536'), 2 * 65536 // 64)

    def test_charged_before_running(self):   # 一次很大的運算在跑之前就先擋下
        with self.assertRaises(GameError):
            engine._exec(f'z = max(range({10 ** 12}))', {}, 1000)


class SmallWork(unittest.TestCase):
    """一般大小的運算照舊：每行 1 步、每個算術運算 1 步，比較不另外收。"""
    def test_plain(self):
        self.assertEqual(steps('a = 1\nb = a + 2\nc = a < b < 3\nd = 2 in [1, 2, 3]\ne = max(a, b)'), 6)

    def test_semantics(self):
        g = engine._exec('a = 2\nb = [1, 2, 3]\nc = 0 < a <= 3 < 9\nd = 1 < a < 2\ne = -a + ~a\nf = a in b and b == [1, 2, 3] and a is not b', {}, 1000)[0]
        self.assertEqual((g['c'], g['d'], g['e'], g['f']), (True, False, -5, True))

    def test_chain_evaluates_middle_once(self):
        g = engine._exec('n = [0]\ndef f():\n    n[0] += 1\n    return 5\nz = 1 < f() < 9', {}, 1000)[0]
        self.assertEqual(g['n'], [1])


class Review(unittest.TestCase):
    def test_negative_power(self):   # 2 ** -1 是小數，照樣能算
        self.assertEqual(engine._exec('x = 2 ** -1\ny = int(x)', {}, 100)[0]['y'], 0)

    def test_eq_different_length_is_cheap(self):   # 長度不同的 == 不用走過整份，也不收
        import time
        t = time.time(); n = steps(setup(100000) + 'for i in range(500):\n    z = x == []')
        self.assertLess(time.time() - t, 0.5); self.assertLess(n - steps(setup(100000)), 1100)


    def test_big_inside_list(self):   # list 裡的大字串、大整數也要算
        mk = 'a = [1 << 60000, 1]\nb = [(1 << 60000) + 0, 1]\ns = ["A" * 100000]\nt = ["A" * 100000 + ""]\n'
        self.assertGreaterEqual(steps(mk + 'z = a == b') - steps(mk), 60000 // 64)
        self.assertGreaterEqual(steps(mk + 'z = s == t') - steps(mk), 100000 // engine.SCAN)
        self.assertGreaterEqual(steps(mk + 'z = [s, 1 << 60000] == [t, 1 << 60000]') - steps(mk), 100000 // engine.SCAN + 60000 // 64)

    def test_result_too_big(self):
        with self.assertRaises(GameError): engine._exec('x = 1 << 65536\nfor i in range(10):\n    x = x * x', {}, 10 ** 9)


class Bytecode(unittest.TestCase):
    def test_no_uncharged_opcode(self):   # 插樁之後不能再有直接的 BINARY_OP、COMPARE_OP、CONTAINS_OP……
        src = 'a = 1\nb = [1, 2]\nc = -a < a + 1 <= 9 and 2 in b and a is not b\ndef f(x):\n    x += 1\n    b[0] -= x\n    return ~x if x != 3 else -1\n'
        tree = engine.ast.fix_missing_locations(engine._Instrument(fast=False).visit(engine.parse(src)))   # 計價檢查看的是舊的寫法
        engine.check_bytecode(compile(tree, '<program>', 'exec'))
        engine.check_bytecode(engine._LIBGUARD)

    def test_fast_mode_checked(self):   # fast／lean：原地算的運算都是插樁產生的，其他照舊檢查
        src = 'a = 1\nb = [1, 2]\nc = -a < a + 1 <= 9 and 2 in b and a is not b\ndef f(x):\n    x += 1\n    b[0] -= x\n    return ~x if x != 3 else -1\n'
        for lean in (False, True):
            tree = engine.ast.fix_missing_locations(engine._Instrument(lean=lean).visit(engine.parse(src)))
            engine.check_fast(tree); engine.check_bytecode(compile(tree, '<program>', 'exec'), engine.FAST_OK)
        with self.assertRaises(AssertionError): engine.check_fast(engine.ast.parse('a = 1 + 2'))

    def test_lean_matches_fast(self):   # 判定用的 lean 和回放用的 fast 步數一樣（沒有中途跳出時）
        src = 'x = 0\nfor i in range(50):\n    x += i * 3 % 7\n    if x > 9:\n        x -= 9\nwhile x < 100:\n    x += 13\n'
        lean = engine._exec(src, {}, 10 ** 6)[1]; fast = engine._exec(src, {}, 10 ** 6, watch={'lo': 10 ** 9, 'hi': 10 ** 9 + 1})[1]
        self.assertEqual(lean, fast)

    def test_lean_size_charge_hits_limit(self):   # 直線程式裡大小補收的錢也要擋上限（不能等到下一段）
        with self.assertRaises(engine.StepLimit) as e:
            engine._exec('a = 1\nx = [0] * 100000\nb = 2\n', {}, 10)
        self.assertEqual(e.exception.line, 2)

    def test_nested_compare_compiles_small(self):   # 比較的右邊不能抄兩份：巢狀時程式會指數變大
        import time
        src = 'x = 1\ny = ' + '(x < ' * 40 + '2' + ')' * 40 + '\n'
        t = time.perf_counter(); engine._exec(src, {}, 10 ** 6)
        self.assertLess(time.perf_counter() - t, 2)

    def test_guard_catches_raw_ops(self):   # 沒插樁的程式一定會被抓到
        with self.assertRaises(AssertionError):
            engine.check_bytecode(compile('a = 1\nb = a + 1', '<raw>', 'exec'))


if __name__ == '__main__': unittest.main()
