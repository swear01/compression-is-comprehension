# 4-9 交錯的波紋。從像素擬合一層正弦隱藏單元；訓練只在 encoder 做。
import cmath, math
from gen import frames_of
from sols import l4_4
import vbasic


def fit(frames):
    # 空間頻率用整數週期：每幀先沿 x、再沿 y 做離散傅立葉轉換。
    roots = [cmath.exp(-1j * math.tau * i / 256) for i in range(256)]
    def project(row, w):
        return sum(v * roots[i * w % 256] for i, v in enumerate(row)) / len(row)

    def dft(rows):
        return [[project(row, w) for row in rows] for w in range(0, 256, 4)]

    freq = [dft(dft([f[y:y + 64] for y in range(0, len(f), 64)])) for f in frames]
    pack = [round(sum(F[0][0].real for F in freq) / len(freq))]
    units = []
    for y in range(64):
        for x in range(32):   # 只取一半，另一半是共軛
            if x == 0 and not 0 < y < 32: continue
            line = [F[y][x] for F in freq]
            if max(map(abs, line)) < 1: continue
            # 最小平方：試每個時間權重，取投影最大的，複數係數給出相位和振幅。
            c, t = max(((project(line, t), t) for t in range(256)), key=lambda p: abs(p[0]))
            b = round(cmath.phase(c) * 256 / math.tau) + 64
            units.append((round(2 * abs(c)), x * 4, y * 4, t, b % 256))
    for a, x, y, t, b in sorted(units, reverse=True)[:48]:   # 只留振幅最大的 48 個
        pack += [x, y, t, b, 128 + a]
    return pack


def sols(L):
    frames = frames_of(L)
    q = [1, 1, 2, 4, 7, 13, 23]
    _, toks = l4_4.code(frames, q)
    dec = l4_4.D2.replace('QQ', repr(q)).replace('TT', str(len(frames)))
    pack = fit(frames)
    return [vbasic.one_star(L),
            (dec, [l4_4.write(toks)], f'every frame with Haar (3-11), steps {q}'),
            ('img = infer(pack)\n', [pack], f'fit {len(pack) // 5} sine units to (x,y,t) with Fourier projections')]
