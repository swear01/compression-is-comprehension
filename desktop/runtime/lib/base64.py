import binascii


def b64encode(b): return binascii.b2a_base64(b, newline=False)


def b64decode(s):
    if isinstance(s, str): s = s.encode()
    return binascii.a2b_base64(s)
