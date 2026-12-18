# 產生器只用到 os.path 的 dirname／abspath／join。
from _builtin import builtin
_os = builtin('os')
getcwd = _os.getcwd; listdir = _os.listdir; sep = '/'


class path:
    @staticmethod
    def join(a, *p):
        for b in p:
            a = b if b.startswith('/') else (a if a.endswith('/') or not a else a + '/') + b
        return a
    @staticmethod
    def dirname(p):
        i = p.rfind('/') + 1; h = p[:i]
        return h.rstrip('/') or h
    @staticmethod
    def basename(p): return p[p.rfind('/') + 1:]
    @staticmethod
    def abspath(p):
        if not p.startswith('/'): p = _os.getcwd() + '/' + p
        out = []
        for part in p.split('/'):
            if part in ('', '.'): continue
            if part == '..':
                if out: out.pop()
            else: out.append(part)
        return '/' + '/'.join(out)
    @staticmethod
    def exists(p):
        try: _os.stat(p); return True
        except OSError: return False
