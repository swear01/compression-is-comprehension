# 第四章主線的一星解：第三章的基本演算法，把整段影片當成一張很高的圖（一幀接在上一幀下面），不看幀和幀的關係。
import sys, os; sys.path.append(os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ch3'))
import importlib.util
_s = importlib.util.spec_from_file_location('ch3basic', os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'ch3', 'basic.py'))
B = importlib.util.module_from_spec(_s); _s.loader.exec_module(B)

def tall(L):
    sp = L['image']; return {**L, 'image': {'w': sp['w'], 'h': sp['h'] * sp.get('frames', 1), 'fmt': sp['fmt']}}

PICK = {'4-1': B.rle}
def one_star(L):
    return PICK.get(L['id'], B.left_rice if not L.get('tol') else B.quant)(tall(L))
