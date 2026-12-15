# Haar（整數 lifting：s = b + (a - b) // 2... 用 S-transform）。開發和作者解共用。
# 一維 S-transform：a, b → s = (a + b) >> 1, d = a - b；反過來 a = s + ((d + 1) >> 1), b = a - d。
# 二維：每一層先對每一列做，再對每一行做，只轉左上的 n×n；n 從 128 一直減半到 2。
def fwd(P, w, levels):
    P = [row[:] for row in P]; n = w
    for _ in range(levels):
        h = n // 2
        for y in range(n):
            r = P[y][:n]; P[y][:h] = [(r[2 * i] + r[2 * i + 1]) >> 1 for i in range(h)]; P[y][h:n] = [r[2 * i] - r[2 * i + 1] for i in range(h)]
        for x in range(n):
            c = [P[y][x] for y in range(n)]
            for i in range(h): P[i][x] = (c[2 * i] + c[2 * i + 1]) >> 1; P[h + i][x] = c[2 * i] - c[2 * i + 1]
        n = h
    return P


def inv(C, w, levels):
    P = [row[:] for row in C]; n = w >> (levels - 1)
    for _ in range(levels):
        h = n // 2
        for x in range(n):
            c = [P[y][x] for y in range(n)]
            for i in range(h):
                a = c[i] + ((c[h + i] + 1) >> 1); P[2 * i][x] = a; P[2 * i + 1][x] = a - c[h + i]
        for y in range(n):
            r = P[y][:n]
            for i in range(h):
                a = r[i] + ((r[h + i] + 1) >> 1); P[y][2 * i] = a; P[y][2 * i + 1] = a - r[h + i]
        n *= 2
    return P
