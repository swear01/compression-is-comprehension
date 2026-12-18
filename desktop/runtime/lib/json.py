# MicroPython 的 json.dumps 不收 ensure_ascii、indent（輸出本來就不跳脫非 ASCII）。
from _builtin import builtin
_j = builtin('json')
loads = _j.loads; load = _j.load


def dumps(obj, ensure_ascii=True, separators=None, indent=None, **kw):
    return _j.dumps(obj, separators=separators) if separators else _j.dumps(obj)
