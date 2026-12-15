# 1-12 的圖：星璃畫的「揮手送火箭」。用幾何圖形拼起來，取整個聯集的外框，存成 earth_path.json 給 earth.py。
# 一個封閉外框、不走回頭路、線越短越好：傅立葉圓圈 200 個就畫得清楚（每個圓能畫的細節約是 線長 ÷ 圓數）。
# 用法：pip install shapely；python3 -I tools/earth_shape.py（改了圖才要重跑，平常 make_levels.py 只讀 json）
import os, json, math
from shapely.geometry import Point, LineString, Polygon
from shapely.ops import unary_union
from shapely import affinity

def ell(x, y, a, b, rot=0): return affinity.rotate(affinity.scale(Point(x, y).buffer(1, 64), a, b), rot)
def stroke(pts, w): return LineString(pts).buffer(w / 2, 32)
def poly(*p): return Polygon(p)
def smooth(g, r): return g.buffer(r, 32).buffer(-2 * r, 32).buffer(r, 32)   # 把尖角磨圓：尖角要很多高頻的圓

def scene():
    P = lambda x, y: (190 + x, 830 + y)   # 星璃：站在左下，一手揮
    kid = [Point(*P(0, -330)).buffer(64, 64), ell(*P(-62, -300), 22, 40, 20),                        # 頭、馬尾
           poly(P(-40, -270), P(40, -270), P(100, -95), P(-100, -95)),                                # 裙子
           stroke([P(-30, -110), P(-32, -5)], 36), stroke([P(30, -110), P(32, -5)], 36),             # 腳
           stroke([P(35, -250), P(105, -330), P(120, -425)], 30), Point(*P(122, -437)).buffer(24, 32),   # 揮的手
           stroke([P(-35, -250), P(-75, -165)], 28)]
    s, cx, top = .72, 720, 40             # 火箭：右上，稍微往右偏
    R = lambda x, y: (cx + x * s, top + y * s)
    rk = unary_union([ell(*R(0, 220), 70 * s, 220 * s), poly(R(-62, 290), R(-140, 450), R(-55, 405)), poly(R(62, 290), R(140, 450), R(55, 405)),
                      poly(R(-42, 420), R(42, 420), R(28, 465), R(-28, 465)), ell(*R(0, 540), 34 * s, 90 * s)])
    rk = affinity.rotate(rk, -10, origin=R(0, 300))
    a = affinity.rotate(Point(*R(0, 600)), -10, origin=R(0, 300)).coords[0]   # 煙：從火焰往下，越下越寬，落地散成一排雲接到星璃腳下
    P0, P1, P2 = a, (a[0] - 20, 620), (a[0] - 70, 800)
    B = lambda t: tuple((1 - t) ** 2 * p + 2 * t * (1 - t) * q + t * t * r for p, q, r in zip(P0, P1, P2))
    smoke = unary_union([stroke([B(i / 40), B((i + 1) / 40)], 34 + 170 * (i / 40) ** 1.8) for i in range(40)])
    ground = unary_union([Point(x, 845 - 18 * math.sin(x / 47)).buffer(58 + 22 * max(0, 1 - abs(x - 640) / 220), 64) for x in range(240, 940, 75)])
    return smooth(unary_union(kid + [rk, smoke, ground]), 7)

if __name__ == '__main__':
    g = scene(); assert g.geom_type == 'Polygon', g.geom_type
    pts = list(g.simplify(.3).exterior.coords)[:-1]
    i = min(range(len(pts)), key=lambda j: pts[j][1]); pts = pts[i:] + pts[:i]   # 從火箭的頭起筆
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'earth_path.json')
    with open(out, 'w', encoding='utf-8') as f:
        json.dump([[round(x, 1), round(y, 1)] for x, y in pts], f, separators=(',', ':'))
    print(len(pts), 'points ->', out)
