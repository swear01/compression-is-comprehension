# levelgen._load 用的 spec_from_file_location → module_from_spec → loader.exec_module：讀檔後 exec 進一個物件。
class _Module:
    pass


class _Loader:
    def __init__(self, path): self.path = path
    def exec_module(self, m):
        g = {'__name__': m.__name__, '__file__': self.path}
        with open(self.path) as f: src = f.read()
        exec(compile(src, self.path, 'exec'), g)
        for k, v in g.items(): setattr(m, k, v)


class _Spec:
    def __init__(self, name, path): self.name = name; self.origin = path; self.loader = _Loader(path)


def spec_from_file_location(name, path): return _Spec(name, path)


def module_from_spec(spec):
    m = _Module(); m.__name__ = spec.name; m.__file__ = spec.origin
    return m
