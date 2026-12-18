# CPython operator 模組裡 engine.py 用到的部分。
def add(a, b): return a + b
def sub(a, b): return a - b
def mul(a, b): return a * b
def floordiv(a, b): return a // b
def truediv(a, b): return a / b
def mod(a, b): return a % b
def pow(a, b): return a ** b
def lshift(a, b): return a << b
def rshift(a, b): return a >> b
def and_(a, b): return a & b
def or_(a, b): return a | b
def xor(a, b): return a ^ b
def eq(a, b): return a == b
def ne(a, b): return a != b
def lt(a, b): return a < b
def le(a, b): return a <= b
def gt(a, b): return a > b
def ge(a, b): return a >= b
def is_(a, b): return a is b
def is_not(a, b): return a is not b
def neg(a): return -a
def pos(a): return +a
def invert(a): return ~a
def not_(a): return not a
def index(a):
    if type(a) is not int: raise TypeError(f"'{type(a).__name__}' object cannot be interpreted as an integer")
    return a
