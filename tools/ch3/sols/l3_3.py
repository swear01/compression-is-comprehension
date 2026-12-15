# 3-3 校準板：四塊都由座標的式子決定。
import sys, os; sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from gen import board

D1 = "img = pack\n"
D2 = """img = []
for y in range(64):
    for x in range(64):
        if x < 32 and y < 32:
            v = 255 * ((x >> 2 ^ y >> 2) & 1)
        elif y < 32:
            v = 8 * (x - 32) if y >> 3 & 1 else 255 - 8 * (x - 32)
        elif x < 32:
            v = 255 * pack[(y - 32) * 32 + x]
        else:
            v = 255 * (x + 2 * y >> 2 & 1)
        img.append(v)
"""
D3 = """img = []
for y in range(64):
    for x in range(64):
        if x < 32 and y < 32:
            v = x >> 2 ^ y >> 2
        elif y < 32:
            v = 8 * (x - 32) if y >> 3 & 1 else 255 - 8 * (x - 32)
        elif x < 32:
            v = (x - 16) * (x - 16) + (y - 48) * (y - 48) >> 4
        else:
            v = x + 2 * y >> 2
        img.append(v if y < 32 and x > 31 else 255 * (v & 1))
"""

def sols(L):
    circ = [board(x, y) // 255 for y in range(32, 64) for x in range(32)]
    return [(D1, '=img', 'raw'), (D2, [circ], 'formulas for three quarters, the circles stored 1 bit a pixel'),
            (D3, [[]], 'every quarter is a formula of (x, y)')]
