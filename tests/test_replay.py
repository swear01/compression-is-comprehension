# 回放和每行步數的單元測試：每行步數加起來等於總步數、不改變步數；回放停在寫出錯字的那一行、當掉的那一行、超過上限的地方。
# 用法：python3 -I -m unittest discover -s tests -v   （在專案根目錄）
import json, os, sys, unittest
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import engine

LEVEL = json.dumps({'id': 't', 'sym': ['A', 'B', 'C'], 'data': 'ABCABCACCCBA'})
PACK = '012012032210'
DEC = '''data = []
i = 0
while i < len(pack):
    c = int(pack[i])
    if c == 3:
        data.append(1)
    else:
        data.append(c)
    i += 1
'''


def judge(dec, dbg=None):
    return json.loads(engine.judge(LEVEL, '', dec, PACK, 'zh', '', None, dbg))


class Lines(unittest.TestCase):
    def test_sum_is_total(self):
        r = judge(DEC)
        self.assertEqual(sum(r['lines']), r['steps'])
        self.assertGreater(r['lines'][9], 0)   # i += 1 每一圈都跑

    def test_caller_line_after_return(self):   # f() 回來以後那一行剩下的步數記給呼叫的那一行
        r = json.loads(engine.judge(LEVEL, '', 'def f():\n    return 0\ndata = [0]\nx = f() + min([0] * 200000)\n', PACK))
        self.assertGreater(r['lines'][4], 10000); self.assertLess(r['lines'][2], 10)

    def test_while_condition_line(self):   # while 的條件每次都記給 while 那一行
        r = json.loads(engine.judge(LEVEL, '', 'data = [0]\nxs = [0] * 200000\ni = 0\nwhile min(xs) == 0 and i < 3:\n    i += 1\n', PACK))
        self.assertGreater(r['lines'][4], 40000); self.assertLess(r['lines'][5], 100)

    def test_while_condition_crash(self):   # while 的條件出錯：回放停在 while 那一行
        r = judge('data = []\ni = 0\nwhile 1 // (1 - i):\n    i += 1\n')
        self.assertEqual(r['line'], 3)
        e = judge('data = []\ni = 0\nwhile 1 // (1 - i):\n    i += 1\n', json.dumps({'case': 0, 'step': r['at']}))
        self.assertEqual(e['events'][-1][0], 3)

    def test_caller_crash_after_return(self):   # f() 回來以後那一行才出錯：回放停在呼叫的那一行
        dec = 'def f():\n    return 1\ndata = []\nx = f() // 0\n'
        r = judge(dec); self.assertEqual(r['line'], 4)
        e = judge(dec, json.dumps({'case': 0, 'step': r['at']}))
        self.assertEqual(e['events'][-1][0], 4)

    def test_cyclic_intermediate(self):   # 中間自己包含自己：回放不會出錯，照樣找到寫出錯值的那一行
        L = json.dumps({'id': 't', 'sym': ['A', 'B'], 'data': 'A'})
        e = json.loads(engine.judge(L, '', 'data = []\ndata.append(data)\ndata = [1]\nx = 0\n', '1', 'zh', '', None, json.dumps({'case': 0, 'at': 0, 'val': 1})))
        self.assertEqual([e['events'][e['mark']][0]], [3])

    def test_rgb332_worst(self):
        L = json.dumps({'id': 't', 'image': {'w': 2, 'h': 1, 'fmt': 'rgb332'}, 'data': engine.base64.b64encode(engine.zlib.compress(bytes([0, 31]))).decode(), 'tol': 'psnr:99'})
        r = json.loads(engine.judge(L, '', 'img = [32, 0]\n', ''))
        self.assertEqual(r['worst'], 1)

    def test_error_inside_function_keeps_its_line(self):
        r = json.loads(engine.judge(LEVEL, '', 'def f(a):\n    return a[5]\ndata = [0]\nx = f(data)\n', PACK))
        self.assertEqual(r['line'], 2)

    def test_same_steps_as_before(self):
        g, n = engine._exec(DEC.replace('pack', '"' + PACK + '"'), {}, 10 ** 6)
        g2, n2 = engine._exec(DEC.replace('pack', '"' + PACK + '"'), {}, 10 ** 6, prof=[])
        self.assertEqual(n, n2)


class Replay(unittest.TestCase):
    def test_wrong_output(self):
        r = judge(DEC); self.assertEqual(r['diff'], 7)
        v = ['A', 'B', 'C'].index(r['outputs'][0][r['diff']])
        e = judge(DEC, json.dumps({'case': 0, 'at': r['diff'], 'val': v}))
        before = [x for x in e['events'] if x[1] < e['end']]
        self.assertEqual(before[-1][0], 6)   # data.append(1) 寫出錯的那個字
        self.assertEqual(before[-1][2]['c'], '3')

    def test_crash(self):
        dec = DEC.replace('    i += 1', '    i += 1\n    x = data[i + 5]')
        r = judge(dec); self.assertEqual(r['line'], 10); self.assertIn('at', r)
        e = judge(dec, json.dumps({'case': 0, 'step': r['at']}))
        self.assertEqual(e['events'][-1][0], 10); self.assertIn('IndexError', e['error'])

    def test_step_limit_keeps_window_small(self):
        dec = 'data = []\nwhile 1:\n    data.append(0)\n'
        r = judge(dec); self.assertIn('at', r)
        e = judge(dec, json.dumps({'case': 0, 'step': r['at']}))
        self.assertEqual(len(e['events']), engine.REPLAY)
        self.assertTrue(all(x[0] in (2, 3) for x in e['events']))   # while 的條件和迴圈裡那一行

    def test_functions_show_locals_and_outside(self):
        dec = 'def f(a):\n    b = a + 1\n    return b\ndata = []\ndata.append(f(1))\ndata.append(f(5))\n'
        r = judge(dec)
        self.assertIn('at', r)
        e = judge(dec, json.dumps({'case': 0, 'step': r['at']}))
        ev = [x for x in e['events'] if len(x) > 3]
        self.assertTrue(ev and ev[-1][3] == 'f' and 'a' in ev[-1][2] and 'data' in ev[-1][4])

    def test_last_line_writes_it(self):   # 最後一行才寫出錯字：停在最後一行，不往前退
        L = json.dumps({'id': 't', 'sym': ['A', 'B'], 'data': 'A'})
        e = json.loads(engine.judge(L, '', 'x = 0\ndata = [1]\n', '1', 'zh', '', None, json.dumps({'case': 0, 'at': 0, 'val': 1})))
        self.assertFalse(e['back']); self.assertEqual(e['events'][-1][0], 2)

    def test_last_write_wins(self):   # 改錯、改對、又改錯：算最後那一次
        L = json.dumps({'id': 't', 'sym': ['A', 'B'], 'data': 'A'})
        e = json.loads(engine.judge(L, '', 'data = [1]\ndata[0] = 0\ndata[0] = 1\nx = 0\n', '1', 'zh', '', None, json.dumps({'case': 0, 'at': 0, 'val': 1})))
        self.assertTrue(e['back'])
        self.assertEqual([x[0] for x in e['events'] if x[1] < e['end']][-1], 3)

    def test_big_int_and_expensive_statement(self):
        L = json.dumps({'id': 't', 'sym': ['A', 'B'], 'data': 'A', 'limit': 1000})
        e = json.loads(engine.judge(L, '', 'x = 1 << 15000\ndata = [1]\n', '1', 'zh', '', None, json.dumps({'case': 0, 'at': 0, 'val': 1})))
        self.assertIn('15001 bits', e['events'][-1][2]['x'])
        r = json.loads(engine.judge(L, '', 'data = []\nx = min([0] * 200000)\n', '1'))
        e = json.loads(engine.judge(L, '', 'data = []\nx = min([0] * 200000)\n', '1', 'zh', '', None, json.dumps({'case': 0, 'step': r['at']})))
        self.assertEqual(e['events'][-1][0], 2)

    def test_step_limit_line_recorded(self):   # 超過上限的那一行要在回放裡（函式庫放進來先花幾步，上限要比它多一點）
        L = json.dumps({'id': 't', 'sym': ['A', 'B'], 'data': 'A', 'limit': 13})
        r = json.loads(engine.judge(L, '', 'data = []\nx = 0\ny = 0\n', '1'))
        e = json.loads(engine.judge(L, '', 'data = []\nx = 0\ny = 0\n', '1', 'zh', '', None, json.dumps({'case': 0, 'step': r['at']})))
        self.assertEqual(e['events'][-1][0], r['line'])

    def test_writer_after_return(self):   # data.append(f())：寫的是呼叫的那一行，不是 f 的 return；在函式裡寫的就是函式裡那一行
        L = json.dumps({'id': 't', 'sym': ['A', 'B'], 'data': 'A'})
        for dec, want in (('def f():\n    return 1\ndata = []\ndata.append(f())\nx = 0\n', 4),
                          ('def put(v):\n    data.append(v)\ndata = []\nput(1)\nx = 0\n', 2)):
            e = json.loads(engine.judge(L, '', dec, '1', 'zh', '', None, json.dumps({'case': 0, 'at': 0, 'val': 1})))
            self.assertEqual([e['events'][e['mark']][0]], [want], dec)

    def test_short(self):
        self.assertEqual(engine._short(list(range(20))), '[0, 1, 2, …, 16, 17, 18, 19] (20)')
        self.assertEqual(engine._short([[1, 2], []]), '[[…](2), []]')

    def test_flat_at(self):   # 混著整數、list、字串時照攤平後的位置算
        for memo in (None, {}):
            self.assertEqual(engine._flat_at([1, [2, 3], 4], 2, memo), 3)
            self.assertEqual(engine._flat_at([1, 'abc', 2], 2, memo), 'b')
            self.assertEqual(engine._flat_at([1, 2, 3], 5, memo), None)
            v = [[[1, 2], [3, 4]], [[5, 6], [7, 8]]]   # 多層（影片：幀、列、值）
            self.assertEqual([engine._flat_at(v, j, memo) for j in range(9)], [1, 2, 3, 4, 5, 6, 7, 8, None])
        memo = {}; v = [1, 2]
        self.assertEqual(engine._flat_at(v, 1, memo), 2)
        v += [[7, 8], 9]   # 接上一個 list 之後不能再當成全是整數
        self.assertEqual(engine._flat_at(v, 3, memo), 8)


if __name__ == '__main__':
    unittest.main()
