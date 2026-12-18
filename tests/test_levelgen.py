# 即時產生的題目（levels.js 裡有 gen 的：第三四章的產生器、第一二章的作者解、劇情題自己的 dec）：CPython 和 Pyodide 產生的每一筆資料，都要和 levels.js 記下的指紋（gen.sha）一模一樣。
# 指紋是改成即時產生之前、星數和作者解量的那份資料算的，所以一樣就代表星數不用重量。
# 用法：python3 -I -m unittest discover -s tests -v   （在專案根目錄；Pyodide 那個要 node 和 npm 的 pyodide@0.27.2，沒有就略過）
import os, sys, re, json, shutil, subprocess, unittest
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path[:0] = [ROOT, os.path.join(ROOT, 'tools')]
import levelgen


def levels():
    with open(os.path.join(ROOT, 'levels.js'), encoding='utf-8') as f: js = f.read()
    js = re.sub(r"^  '(\d)':", r'  "\1":', js[js.index('{'):js.rindex('}') + 1], flags=re.M).replace('],\n}', ']\n}')
    return [L for ch in json.loads(js).values() for L in ch]


class LevelGen(unittest.TestCase):
    def test_cpython(self):
        A = levels(); G = [L for L in A if 'gen' in L]
        heard = next(L['heard'] for L in A if 'heard' in L)   # 第六章節點聽過的（存在 6-1）
        self.assertGreater(len(G), 45)
        for L in G:
            with self.subTest(L['id']):
                levelgen.fill(L, heard)   # 指紋對不上會 assert
                self.assertTrue(L.get('cases') or L.get('data'))

    def test_pyodide(self):
        node = shutil.which('node')
        if not node or subprocess.run([node, '-e', "require.resolve('pyodide')"], cwd=ROOT, capture_output=True).returncode:
            self.skipTest('沒有 node 或 pyodide（npm install pyodide@0.27.2）')
        r = subprocess.run([node, 'tools/levelgen_pyodide.mjs'], cwd=ROOT, capture_output=True, text=True, timeout=900)
        self.assertEqual(r.returncode, 0, r.stdout[-3000:] + r.stderr[-3000:])


if __name__ == '__main__': unittest.main()
