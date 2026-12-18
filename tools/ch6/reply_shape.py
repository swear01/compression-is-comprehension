# 6-6「回信」的圖：十七歲的星璃畫的，和 1-12 同一座發射場、同一個位置。她站在媽媽旁邊，已經比媽媽高了；發射塔空著，火箭當年飛走的那條線一路回到天上那個點。
# 跟 tools/earth_shape.py 一樣用幾何圖形拼起來取外框，存成 reply_path.json 給 reply.py。
# 用法：pip install shapely；python3 -I tools/ch6/reply_shape.py [preview.png]
import os, sys, json, math
from shapely.geometry import Point, LineString, Polygon
from shapely.ops import unary_union
from shapely import affinity

def ell(x, y, a, b, rot=0): return affinity.rotate(affinity.scale(Point(x, y).buffer(1, 64), a, b), rot)
def stroke(pts, w): return LineString(pts).buffer(w / 2, 32)
def poly(*p): return Polygon(p)
def smooth(g, r): return g.buffer(r, 32).buffer(-2 * r, 32).buffer(r, 32)

def scene():
    P = lambda x, y: (190 + x, 830 + y)   # 星璃：和 1-12 同一個位置
    teen = [Point(*P(0, -560)).buffer(48, 64), ell(*P(-6, -535), 50, 56),                          # 頭、披肩的頭髮
            poly(P(-44, -480), P(44, -480), P(56, -280), P(-56, -280)),                            # 外套
            stroke([P(-30, -290), P(-38, -5)], 30), stroke([P(30, -290), P(52, -150), P(84, -90)], 30),         # 腳
            stroke([P(-40, -450), P(-105, -540), P(-112, -650)], 24), Point(*P(-112, -662)).buffer(20, 32),   # 揮的手
            stroke([P(40, -450), P(72, -360), P(80, -290)], 24)]                                    # 另一隻手垂著
    M = lambda x, y: (190 + 230 + x, 830 + y)   # 媽媽：在右邊，比她矮一點
    mom = [Point(*M(0, -470)).buffer(44, 64), Point(*M(30, -505)).buffer(24, 32),                  # 頭、髮髻
           poly(M(-40, -420), M(40, -420), M(95, -100), M(-95, -100)),                             # 裙子
           stroke([M(-26, -110), M(-28, -5)], 30), stroke([M(26, -110), M(28, -5)], 30),
           stroke([M(-36, -400), M(-70, -320), M(-74, -270)], 22)]
    tower = unary_union([poly((690, 790), (770, 790), (752, 330), (708, 330)),                    # 空的發射塔
                         stroke([(752, 380), (800, 380)], 16), stroke([(752, 500), (800, 500)], 16)])
    star = Point(780, 60).buffer(22, 32)                                                           # 天上那個點
    trail = stroke([(730, 340), (742, 220), (760, 120), (778, 70)], 18)                            # 一筆回到那個點
    ground = unary_union([Point(x, 850 - 16 * math.sin(x / 53)).buffer(56 + 18 * max(0, 1 - abs(x - 560) / 260), 64) for x in range(90, 900, 70)])
    return smooth(unary_union(teen + mom + [tower, star, trail, ground]), 6)

if __name__ == '__main__':
    g = scene(); assert g.geom_type == 'Polygon', g.geom_type
    pts = list(g.simplify(.3).exterior.coords)[:-1]
    i = min(range(len(pts)), key=lambda j: pts[j][1]); pts = pts[i:] + pts[:i]   # 從天上那個點起筆
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'reply_path.json')
    with open(out, 'w', encoding='utf-8') as f:
        json.dump([[round(x, 1), round(y, 1)] for x, y in pts], f, separators=(',', ':'))
    print(len(pts), 'points ->', out)
    if len(sys.argv) > 1:
        from PIL import Image, ImageDraw
        im = Image.new('RGB', (1000, 950), 'white'); ImageDraw.Draw(im).line(pts + pts[:1], fill='black', width=3); im.save(sys.argv[1])
