// 快速體驗：第零到三章，程式寫好一大半，核心演算法（第零章是那一題教的重點行）挖掉，玩家自己寫那幾行（不是填一個數字或選選項）。
// 資料借正式題目（from）。dec 是畫面上的 decoder，獨佔一行的 {k} 是第 k 個洞，玩家寫的程式會照那一行的縮排放進去；
// enc 是寫好的 encoder，在 encoder 分頁唯讀顯示（和正式題一樣的程式，只是寫好了），pack 由它產生、格式固定。
// 註解只放很碎的劇情，不解釋演算法或資料（大約一半的題目有）：#zh、#en 開頭的行只在那個語言顯示（判定時就是一般註解）。
// 框底下的底線是作者寫了幾行、每行多長，只是提示，不限制長度。
// 第三章（圖片）：decoder 是作者二星解（和正式題同一個演算法）；encView 是它的 encoder（遊戲語言），在 encoder 分頁唯讀顯示。
// pack 不存在這裡：載入時用 encView 跑這一題的圖片產生（不計步，tools/levelgen.py 的 easy_pack），和 packSha（指紋）對得上才拿來判定。
// tools/easy_check.py 也會用遊戲的 engine（計步）跑 encView，確認兩種跑法產生的 pack 一樣。
// 某一題換了洞時給它 qv（預設 2）加一，舊存檔寫的和過關紀錄會清掉。
// 快速體驗沒有星數，輸出對了就過關。holes[k].answer 是作者的寫法，refs 是別的寫法，tools/easy_check.py 判定它們都要過關。
const EASY = [
  { id:'e0-1', from:'0-1', name:'第一則訊息', en:'The First Message', limit:5000000,
    holes:[
      { answer:`data = 'THIS IS GROUND CONTROL. IF YOU CAN READ THIS, YOU ARE READY.'
` },
    ],
    dec:`{0}
`,
    enc:`` },

  { id:'e0-2', from:'0-2', name:'船員名單', en:'The Crew List', limit:5000000,
    holes:[
      { answer:`line = '=' * 30 + '\\n'
` },
    ],
    dec:`{0}
data = line + 'CREW\\n' + line
data += 'CAPTAIN\\nCOMMS OFFICER\\nPLANETARY SCIENTIST\\nBIOLOGIST\\nMATHEMATICIAN\\nENGINEER\\nAGRONOMIST\\nCOOK\\n'
data += line
`,
    enc:`` },

  { id:'e0-3', from:'0-3', name:'補給清單', en:'The Cargo Manifest', limit:5000000,
    holes:[
      { answer:`data += 'BAY ' + s + ' ' + bays[i] + '\\n'
` },
    ],
    dec:`bays = ['WATER', 'OXYGEN', 'SEEDS', 'SEEDS', 'TOOLS', 'SEEDS', 'SPARE PARTS', 'SEEDS', 'MEDICINE', 'SEEDS', 'RATIONS', 'NUCLEAR FUEL']
d = '0123456789'
data = ''
for i in range(len(bays)):
    n = i + 1
    s = d[n % 10]
    if n >= 10:
        s = d[n // 10] + s
    {0}
`,
    enc:`` },

  { id:'e0-4', from:'0-4', name:'太陽能板', en:'The Solar Panels', limit:5000000,
    holes:[
      { answer:`for r in range(6):
    for c in range(8):
        data += 'PANEL ' + 'ABCDEF'[r] + '12345678'[c] + ' OK\\n'
` },
    ],
    dec:`data = ''
{0}
`,
    enc:`` },

  { id:'e0-5', from:'0-5', name:'發射場的天氣', en:'Launch Site Weather', limit:5000000,
    holes:[
      { answer:`if w <= 30:
    data += ' GO\\n'
else:
    data += ' HOLD\\n'
` },
    ],
    dec:`wind = [34, 31, 29, 33, 27, 22, 18, 15, 12, 9, 8, 11, 14, 19, 24, 28, 31, 36, 38, 35, 30, 26, 21, 17]
d = '0123456789'
data = ''
for h in range(24):
    w = wind[h]
    s = d[w % 10]
    if w >= 10:
        s = d[w // 10] + s
    data += d[h // 10] + d[h % 10] + ' WIND ' + s
    {0}
`,
    enc:`` },

  { id:'e0-6', from:'0-6', name:'燃料加注', en:'Fuelling', limit:5000000,
    holes:[
      { answer:`return 'TANK ' + k + ': ' + what + ': FULL\\n'
` },
    ],
    dec:`def tank(k, what):
    {0}

data = tank('A', 'LIQUID OXYGEN') + tank('B', 'LIQUID OXYGEN')
data += tank('C', 'LIQUID HYDROGEN') + tank('D', 'LIQUID HYDROGEN')
data += tank('E', 'WATER') + tank('F', 'NITROGEN')
data += 'CORE: FUEL RODS: LOADED\\n'
`,
    enc:`` },

  { id:'e0-7', from:'0-7', name:'發射公告', en:'The Launch Notice', limit:5000000,
    holes:[
      { answer:`n = read(10)
for i in range(n):
    data.append(read(5))
` },
    ],
    dec:`data = []
{0}
`,
    enc:`pack = []
for k in range(10):
    pack.append((len(data) >> (9 - k)) & 1)
for c in data:
    for k in range(5):
        pack.append((c >> (4 - k)) & 1)
` },

  { id:'e0-8', from:'0-8', name:'倒數', en:'Countdown', limit:5000000,
    holes:[
      { answer:`for n in range(9, 0, -1):
    data += d[n] + '\\n'
` },
    ],
    dec:`d = '0123456789'
data = '10\\n'
{0}
data += 'LIFTOFF\\n'
`,
    enc:`` },

  { id:'e1-1', from:'1-1', name:'一切正常', en:'All Systems Normal', limit:1000000,
    holes:[
      { answer:`key = read(5)
n = read(11)
data = [key] * n
` },
    ],
    refs:[[`data = []
k = read(5)
for i in range(read(11)):
    data.append(k)
`]],
    dec:`#zh 今天也沒事。
#en nothing happened today either.
{0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    p = []
    put(p, d[0], 5)
    put(p, len(d), 11)
    pack.append(p)
` },

  { id:'e1-2', from:'1-2', name:'又見那顆星', en:'That Star Again', limit:1000000,
    holes:[
      { answer:`unit = []
for i in range(read(4)):
    unit.append(read(5))
t = read(7)
data = unit * t
` },
    ],
    dec:`{0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    p = []
    m = 1
    k = 0
    while k < len(d):
        if d[k] != d[k % m]:
            m += 1
            k = 0
        else:
            k += 1
    put(p, m, 4)
    for i in range(m):
        put(p, d[i], 5)
    put(p, len(d) // m, 7)
    pack.append(p)
` },

  { id:'e1-3', from:'1-3', name:'校準訊號', en:'Calibration Signal', limit:2000000,
    holes:[
      { answer:`n = read(20)
for i in range(read(12)):
    if prime(n):
        if data:
            data.append(10)
        f(n)
    n += 1
` },
    ],
    dec:`def f(n):
    if n:
        f(n // 10)
        data.append(n % 10)
def prime(n):
    d = 2
    while d * d <= n:
        if n % d == 0:
            return 0
        d += 1
    return 1
data = []
{0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    p = []
    ns = []
    v = 0
    for c in d:
        if c == 10:
            ns.append(v)
            v = 0
        else:
            v = v * 10 + c
    ns.append(v)
    put(p, ns[0], 20)
    put(p, ns[len(ns) - 1] - ns[0] + 1, 12)
    pack.append(p)
` },

  { id:'e1-4', from:'1-4', name:'月底記帳', en:'Month-End Expenses', limit:1000000,
    holes:[
      { answer:`day += read(2)
it = read(3)
if it == 0:
    amt = 45000
elif it == 1:
    amt = 0 - 12000
else:
    amt = 0 - read(10)
bal += amt
` },
    ],
    dec:`#zh 房租還是照付。
#en rent still gets paid.
D = "0123456789"
N = ["Salary", "Rent  ", "Coffee", "Snacks", "Books ", "Soap  "]
def two(v):
    return D[v // 10] + D[v % 10]
def num(v, w):
    s = ""
    n = abs(v)
    while n:
        s = D[n % 10] + s
        n //= 10
    if v < 0:
        s = "-" + s
    return " " * (w - len(s)) + s
mon = read(4)
bal = read(17)
day = 1
data = "| Date       | Item   | Amount | Balance |\\n|------------|--------|-------:|--------:|\\n"
for i in range(22):
    {0}
    data += "| 2026-" + two(mon) + "-" + two(day) + " | " + N[it] + " | " + num(amt, 6) + " | " + num(bal, 7) + " |\\n"
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
def num(d, a, b):
    v = 0
    for i in range(a, b):
        if 3 <= d[i] <= 12:
            v = v * 10 + d[i] - 3
    return v
pack = [[]]
for d in data:
    p = []
    put(p, num(d, 93, 95), 4)
    a = num(d, 110, 116)
    if d[110] == 2 or d[111] == 2 or d[112] == 2 or d[113] == 2 or d[114] == 2 or d[115] == 2:
        a = 0 - a
    put(p, num(d, 119, 126) - a, 17)
    day = 1
    for r in range(22):
        s = 86 + 43 * r
        put(p, num(d, s + 10, s + 12) - day, 2)
        day = num(d, s + 10, s + 12)
        c = d[s + 15]
        e = d[s + 16]
        it = 4
        if c == 20:
            it = 5
            if e == 21:
                it = 0
            elif e == 28:
                it = 3
        elif c == 19:
            it = 1
        elif c == 16:
            it = 2
        put(p, it, 3)
        if it > 1:
            put(p, num(d, s + 24, s + 30), 10)
    pack.append(p)
` },

  { id:'e1-5', from:'1-5', name:'小行星的探勘路線', en:'The Asteroid Survey Route', limit:1000000,
    holes:[
      { answer:`for k in range(1, n * n + 1):
    g[y * n + x] = k
    nx = x + dx
    ny = y + dy
    if nx < 0 or nx >= n or ny < 0 or ny >= n or g[ny * n + nx]:
        dx, dy = 0 - dy, dx
    x += dx
    y += dy
` },
    ],
    refs:[[`for k in range(n * n):
    g[y * n + x] = k + 1
    if not (0 <= x + dx < n and 0 <= y + dy < n) or g[(y + dy) * n + x + dx]:
        dx, dy = -dy, dx
    x += dx
    y += dy
`]],
    dec:`n = read(5)
g = [0] * (n * n)
x = 0
y = 0
dx = 1
dy = 0
{0}
w = 2 + (n * n > 99)
data = []
for y in range(n):
    for x in range(n):
        v = g[y * n + x]
        q = 10 ** (w - 1)
        data.append(1)
        for i in range(w):
            data.append(v // q % 10 + 2 if v >= q else 1)
            q //= 10
    data.append(0)
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    p = []
    n = 0
    for c in d:
        if c == 0:
            n += 1
    put(p, n, 5)
    pack.append(p)
` },

  { id:'e1-6', from:'1-6', name:'培養皿觀察簿', en:'Petri Dish Notebook', limit:25000000,
    holes:[
      { answer:`n = [0] * (W * H)
for y in range(H):
    for x in range(W):
        c = 0
        for dy in range(3):
            for dx in range(3):
                u = x + dx - 1
                v = y + dy - 1
                if 0 <= u < W and 0 <= v < H:
                    c += b[v * W + u]
        c -= b[y * W + x]
        n[y * W + x] = 1 if c == 3 or c == 2 and b[y * W + x] else 0
b = n
` },
    ],
    dec:`#zh 第三盤長得最好。
#en dish three is doing best.
data = []
W = read(6)
H = read(6)
b = [0] * (W * H)
for i in range(read(6)):
    b[read(6) * W + read(6)] = 1
for g in range(read(8)):
    for y in range(H):
        for x in range(W):
            data.append(b[y * W + x])
        data.append(2)
    data.append(2)
    {0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    p = []
    W = 0
    while d[W] != 2:
        W += 1
    j = 0
    while d[j] != 2 or d[j + 1] != 2:
        j += 1
    F = j + 2
    H = (F - 1) // (W + 1)
    cells = []
    for y in range(H):
        for x in range(W):
            if d[y * (W + 1) + x] == 1:
                cells.append(y)
                cells.append(x)
    put(p, W, 6)
    put(p, H, 6)
    put(p, len(cells) // 2, 6)
    for v in cells:
        put(p, v, 6)
    put(p, len(d) // F, 8)
    pack.append(p)
` },

  { id:'e1-7', from:'1-7', name:'巡天紀錄', en:'The Sky Survey Log', limit:2000000,
    holes:[
      { answer:`x ^= x << 13 & 4294967295
x ^= x >> 17
x ^= x << 5 & 4294967295
` },
    ],
    dec:`#zh 那顆旁邊好像還有東西。
#en something next to that one?
data = []
H = "0123456789abcdef"
A = ["Aquarius", "Aries", "Cancer", "Capricornus", "Cetus", "Gemini", "Leo", "Libra", "Ophiuchus", "Orion", "Pisces", "Sagittarius", "Scorpius", "Sextans", "Taurus", "Virgo"]
def two(v):
    data.append(H[v // 10] + H[v % 10])
def step(x):
    {0}
    return x
x = read(32)
h = read(5)
t = h * 3600
two(h)
data.append(":00:00 telescope on, id generator xorshift32\\n")
for u in range(read(6)):
    t += read(6)
    two(t // 3600)
    data.append(":")
    two(t // 60 % 60)
    data.append(":")
    two(t % 60)
    data.append(" ")
    s = A[read(4)]
    data.append(s)
    for i in range(13 - len(s)):
        data.append(" ")
    data.append("mag ")
    two(12 + read(4))
    data.append("  ")
    two(10 + read(7))
    data.append(" m  id ")
    k = 0
    for w in range(4):
        for j in range(8):
            d = x >> 28 - 4 * j & 15
            if k == 12:
                d = 4
            if k == 16:
                d = 8 + d % 4
            data.append(H[d])
            if k % 4 == 3 and 6 < k < 20:
                data.append("-")
            k += 1
        x = step(x)
    data.append("\\n")
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
S = "\\n ,-0123456789:ACGLOPSTVabcdefghilmnopqrstux"
A = ["Aquarius", "Aries", "Cancer", "Capricornus", "Cetus", "Gemini", "Leo", "Libra", "Ophiuchus", "Orion", "Pisces", "Sagittarius", "Scorpius", "Sextans", "Taurus", "Virgo"]
def num(d, i, n):
    v = 0
    for k in range(n):
        v = v * 10 + d[i + k] - 4
    return v
def hexd(c):
    if c < 14:
        return c - 4
    return c - 14
def sec(d, i):
    return num(d, i, 2) * 3600 + num(d, i + 3, 2) * 60 + num(d, i + 6, 2)
pack = [[]]
for d in data:
    p = []
    n = (len(d) - 47) // 76
    h = num(d, 0, 2)
    x = 0
    for j in range(8):
        x = x * 16 + hexd(d[86 + j])
    put(p, x, 32)
    put(p, h, 5)
    put(p, n, 6)
    prev = h * 3600
    for u in range(n):
        r = 47 + 76 * u
        t = sec(d, r)
        put(p, t - prev, 6)
        prev = t
        for k in range(16):
            if A[k][0] == S[d[r + 9]] and A[k][1] == S[d[r + 10]] and A[k][2] == S[d[r + 11]]:
                put(p, k, 4)
        put(p, num(d, r + 26, 2) - 12, 4)
        put(p, num(d, r + 30, 2) - 10, 7)
    pack.append(p)
` },

  { id:'e1-8', from:'1-8', name:'等不完的下載', en:'The Endless Download', limit:2000000,
    holes:[
      { answer:`r = read(4) if read(1) else 0
p = 1
while p <= 10:
    t += read(2)
    bar(p)
    if p == r:
        t += read(2)
        warn()
        r = 0
        p = 0
    p += 1
` },
    ],
    dec:`data = []
D = "0123456789"
def two(v):
    data.append(D[v // 10] + D[v % 10])
def clock():
    data.append("2026-03-14 ")
    two(t // 3600)
    data.append(":")
    two(t // 60 % 60)
    data.append(":")
    two(t % 60)
def num(v, w):
    s = ""
    while v:
        s = D[v % 10] + s
        v //= 10
    while len(s) < w:
        s = " " + s
    data.append(s)
def bar(p):
    clock()
    data.append(" INFO  " + name + " [")
    for i in range(10):
        data.append("#" if i < p else "-")
    data.append("] ")
    num(p * 10, 3)
    data.append("%\\n")
def warn():
    clock()
    data.append(" WARN  retry " + name + "\\n")
t = read(17)
for k in range(1, read(5) + 1):
    name = "pkg-" + D[k // 10] + D[k % 10]
    clock()
    data.append(" INFO  start " + name + " (")
    num(read(14), 1)
    data.append(" KB)\\n")
    {0}
    clock()
    data.append(" INFO  done " + name + "\\n")
    t += 5 + read(6)
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
S = "\\n #%()-0123456789:ABFIKNORW[]adegknoprsty"
def num(d, i, n):
    v = 0
    for k in range(n):
        v = v * 10 + d[i + k] - 7
    return v
pack = [[]]
for d in data:
    p = []
    L = []
    i = 0
    while i < len(d):
        L.append(i)
        while d[i] != 0:
            i += 1
        i += 1
    T = []
    K = []
    for a in L:
        T.append(num(d, a + 11, 2) * 3600 + num(d, a + 14, 2) * 60 + num(d, a + 17, 2))
        K.append(S[d[a + 26]])
    n = 0
    for k in K:
        if k == "s":
            n += 1
    put(p, T[0], 17)
    put(p, n, 5)
    a = 0
    while a < len(L):
        i = L[a] + 40
        v = 0
        while d[i] != 1:
            v = v * 10 + d[i] - 7
            i += 1
        put(p, v, 14)
        b = a + 1
        r = 0
        while K[b] != "d":
            if K[b] == "r":
                r = b - a - 1
            b += 1
        if r:
            put(p, 1, 1)
            put(p, r, 4)
        else:
            put(p, 0, 1)
        for c in range(a + 1, b):
            put(p, T[c] - T[c - 1], 2)
        if b + 1 < len(L):
            put(p, T[b + 1] - T[b] - 5, 6)
        else:
            put(p, 0, 6)
        a = b + 1
    pack.append(p)
` },

  { id:'e1-9', from:'1-9', name:'背誦大賽，獎品是派', en:'Recite for a Slice of Pie', limit:400000,
    holes:[
      { answer:`t = p // x
s = t
k = 1
while t:
    t //= x * x
    k += 2
    s += t // k * (2 - k % 4)
return s
` },
    ],
    dec:`#zh 船長沒報名。
#en the captain didn't sign up.
data = []
p = 10 ** 1010
def f(x):
    {0}
n = 16 * f(5) - 4 * f(239)
data.append(n // p)
data.append(10)
for i in range(999):
    p //= 10
    data.append(n // p % 10)
`,
    enc:`pack = [[], []]
` },

  { id:'e1-10', from:'1-10', name:'來路不明的訊號', en:'A Signal of Unknown Origin', limit:1000000,
    holes:[
      { answer:`data = []
for i in range(1200):
    data.append(read(5))
` },
    ],
    dec:`#zh 不是我們的頻道。
#en not one of our channels.
{0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = []
for c in data:
    put(pack, c, 5)
` },

  { id:'e1-11', from:'1-11', name:'生日快樂', en:'Happy Birthday', limit:1000000,
    holes:[
      { answer:`n = read(6)
y = read(11)
fam = []
for i in range(read(2)):
    fam.append([read(4), read(5), read(5), read(5), read(6)])
for i in range(n):
    for f in fam:
        line(y + i, f[0], f[1], f[2], f[3], f[4] + i)
` },
    ],
    dec:`#zh 星璃要會唱歌的那種。
#en Stella wanted the kind that sings.
def two(v):
    data.append(v // 10 + 3)
    data.append(v % 10 + 3)
def line(y, m, d, a, b, age):
    two(y // 100)
    two(y % 100)
    data.append("-")
    two(m)
    data.append("-")
    two(d)
    data.append(" ")
    data.append(a)
    data.append(b)
    data.append(" ")
    if age > 9:
        data.append(age // 10 + 3)
    data.append(age % 10 + 3)
    data.append(" 歲生日快樂\\n")
data = []
{0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
def num(d, i, n):
    v = 0
    for k in range(n):
        v = v * 10 + d[i + k] - 3
    return v
pack = [[]]
for d in data:
    p = []
    L = []
    i = 0
    while i < len(d):
        L.append(i)
        while d[i] != 0:
            i += 1
        i += 1
    y = num(d, 0, 4)
    k = 0
    while k < len(L) and num(d, L[k], 4) == y:
        k += 1
    put(p, len(L) // k, 6)
    put(p, y, 11)
    put(p, k, 2)
    for j in range(k):
        a = L[j]
        put(p, num(d, a + 5, 2), 4)
        put(p, num(d, a + 8, 2), 5)
        put(p, d[a + 11], 5)
        put(p, d[a + 12], 5)
        if d[a + 15] == 1:
            put(p, d[a + 14] - 3, 6)
        else:
            put(p, num(d, a + 14, 2), 6)
    pack.append(p)
` },

  { id:'e2-1', from:'2-1', name:'十個頻道的雜訊', en:'Static on Ten Channels', limit:1000000,
    holes:[
      { answer:`t = []
for i in range(8):
    t.append(read(5))
for i in range(read(11)):
    data.append(t[read(3)])
` },
    ],
    dec:`data = []
{0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    p = []
    f = [0] * 26
    for x in d:
        f[x] = 1
    t = []
    m = [0] * 26
    for c in range(26):
        if f[c]:
            m[c] = len(t)
            t.append(c)
    for i in range(8):
        put(p, t[i] if i < len(t) else 0, 5)
    put(p, len(d), 11)
    for x in d:
        put(p, m[x], 3)
    pack.append(p)
` },

  { id:'e2-2', from:'2-2', name:'郵件附件', en:'An Email Attachment', limit:3000000,
    holes:[
      { answer:`for i in range(0, n, 3):
    v = txt[i] * 65536 + txt[i + 1] * 256 + txt[i + 2]
    for k in range(4):
        data.append(B[v >> 18])
        v = v % 262144 * 64
` },
    ],
    dec:`txt = []
n = read(11)
while len(txt) < n:
    if read(1):
        b = read(9) + 1
        copy(txt, b, read(4) + 3)
    else:
        txt.append(read(7))
B = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/"
data = []
{0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    t = []
    for i in range(0, len(d), 4):
        v = 0
        for k in range(4):
            s = d[i + k]
            v = v * 64 + (s - 12 if s > 11 else (s + 50 if s > 1 else s + 62))
        t.append(v >> 16)
        t.append(v >> 8 & 255)
        t.append(v & 255)
    n = len(t)
    p = []
    put(p, n, 11)
    head = [0] * 2097152
    mx = (1 << 4) + 2
    i = 0
    while i < n:
        k = 0
        b = 0
        if i + 2 < n:
            j = head[(t[i] * 128 + t[i + 1]) * 128 + t[i + 2]]
            if j and i - j < (1 << 9):
                b = i - j + 1
                while i + k < n and k < mx and t[i + k - b] == t[i + k]:
                    k += 1
        adv = 1
        if k > 2 and k * (7 + 1) > 1 + 9 + 4:
            put(p, 1, 1)
            put(p, b - 1, 9)
            put(p, k - 3, 4)
            adv = k
        else:
            put(p, 0, 1)
            put(p, t[i], 7)
        for q in range(i, i + adv):
            if q + 2 < n:
                head[(t[q] * 128 + t[q + 1]) * 128 + t[q + 2]] = q + 1
        i += adv
    pack.append(p)
` },

  { id:'e2-3', from:'2-3', name:'家鄉的招牌', en:'Signs from Home', limit:1000000,
    holes:[
      { answer:`x = 0
c = 1
while x < n:
    k = read(5)
    x += k
    for i in range(k * 3):
        data.append(c)
    c = 3 - c
` },
    ],
    dec:`#zh 那家茶店還開著嗎？
#en is the tea shop still open?
data = []
n = read(5)
for r in range(18):
    {0}
    data.append(0)
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    p = []
    w = 0
    while d[w] != 0:
        w += 1
    put(p, w // 3, 5)
    i = 0
    while i < len(d):
        x = 0
        c = 1
        while x < w:
            k = 0
            while x + k < w and d[i + x + k] == c:
                k += 1
            put(p, k // 3, 5)
            x += k
            c = 3 - c
        i += w + 1
    pack.append(p)
` },

  { id:'e2-4', from:'2-4', name:'各區的小行星數量', en:'Asteroid Counts by Zone', limit:2000000,
    holes:[
      { answer:`v = read(17)
d = 1
while d * 10 <= v:
    d *= 10
if len(data):
    data.append(0)
while d:
    data.append(v // d % 10 + 1)
    d //= 10
` },
    ],
    dec:`data = []
for i in range(read(8)):
    {0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    p = []
    ns = []
    v = 0
    for c in d:
        if c == 0:
            ns.append(v)
            v = 0
        else:
            v = v * 10 + c - 1
    ns.append(v)
    put(p, len(ns), 8)
    for v in ns:
        put(p, v, 17)
    pack.append(p)
` },

  { id:'e2-5', from:'2-5', name:'每日回報', en:'Daily Reports', limit:3000000,
    holes:[
      { answer:`c = [0] * 16
s = []
for l in range(1, 16):
    for i in range(40):
        if L[i] == l:
            s.append(i)
            c[l] += 1
` },
    ],
    dec:`data = []
L = [0] * 40
for i in range(40):
    L[i] = read(4)
{0}
for k in range(read(10)):
    data.append(huffman(c, s))
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
f = [0] * 40
for d in data:
    for x in d:
        f[x] += 1
w = [0] * 79
alive = [0] * 79
par = [0] * 79
for i in range(40):
    w[i] = f[i]
    alive[i] = 1
for m in range(40, 79):
    a = 99
    for i in range(m):
        if alive[i] and (a == 99 or w[i] < w[a]):
            a = i
    alive[a] = 0
    b = 99
    for i in range(m):
        if alive[i] and (b == 99 or w[i] < w[b]):
            b = i
    alive[b] = 0
    w[m] = w[a] + w[b]
    par[a] = m
    par[b] = m
    alive[m] = 1
L = [0] * 40
for i in range(40):
    j = i
    while j != 78:
        j = par[j]
        L[i] += 1
code = [0] * 40
fc = 0
for l in range(1, 16):
    for i in range(40):
        if L[i] == l:
            code[i] = fc
            fc += 1
    fc *= 2
t = []
for i in range(40):
    put(t, L[i], 4)
pack = [t]
for d in data:
    p = []
    put(p, len(d), 10)
    for x in d:
        put(p, code[x], L[x])
    pack.append(p)
` },

  { id:'e2-6', from:'2-6', name:'寫給學校的專欄', en:'A Column for Schools', limit:3000000,
    holes:[
      { answer:`for i in range(read(11)):
    if read(1):
        data.append(t[read(5)])
    else:
        data.append(read(9))
` },
    ],
    dec:`#zh 小朋友問我們吃什麼。
#en the kids asked what we eat.
data = []
t = []
for i in range(1 << 5):
    t.append(read(9))
{0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
f = [0] * 430
for d in data:
    for x in d:
        f[x] += 1
used = [0] * 430
pos = [0] * 430
t = []
for j in range(1 << 5):
    b = 429
    for i in range(429):
        if used[i] == 0 and f[i] > f[b]:
            b = i
    used[b] = 1
    pos[b] = j
    put(t, b, 9)
pack = [t]
for d in data:
    p = []
    put(p, len(d), 11)
    for x in d:
        if used[x]:
            put(p, 1, 1)
            put(p, pos[x], 5)
        else:
            put(p, 0, 1)
            put(p, x, 9)
    pack.append(p)
` },

  { id:'e2-7', from:'2-7', name:'小行星上的地震儀', en:'The Seismometer on the Asteroid', limit:3000000,
    holes:[
      { answer:`for i in range(read(10)):
    data.append('.' * rice(5) + 'E')
` },
    ],
    refs:[[`for i in range(read(10)):
    q = 0
    while read(1):
        q += 1
    data.append('.' * (q * 32 + read(5)) + 'E')
`]],
    dec:`data = []
{0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    p = []
    g = 0
    gs = []
    for x in d:
        if x:
            gs.append(g)
            g = 0
        else:
            g += 1
    put(p, len(gs), 10)
    for g in gs:
        for i in range(g >> 5):
            p.append(1)
        p.append(0)
        put(p, g, 5)
    pack.append(p)
` },

  { id:'e2-8', from:'2-8', name:'小行星在視野裡停留了幾秒', en:'How Long Each Asteroid Stayed in View', limit:1000000,
    holes:[
      { answer:`q = 0
while inp(1):
    q += 1
if i:
    data.append(0)
pr((q << 2) + inp(2) + 1)
` },
    ],
    dec:`data = []
p = [0]
def inp(w):
    v = 0
    for i in range(w):
        v = v * 2 + pack[p[0]]
        p[0] += 1
    return v
def pr(x):
    if x > 9:
        pr(x // 10)
    data.append(x % 10 + 1)
for i in range(inp(9)):
    {0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
vs = []
for d in data:
    v = []
    x = 0
    for c in d:
        if c == 0:
            v.append(x)
            x = 0
        else:
            x = x * 10 + c - 1
    v.append(x)
    vs.append(v)
pack = [[]]
for v in vs:
    p = []
    put(p, len(v), 9)
    for x in v:
        x -= 1
        for i in range(x >> 2):
            p.append(1)
        p.append(0)
        put(p, x & ((1 << 2) - 1), 2)
    pack.append(p)
` },

  { id:'e2-9', from:'2-9', name:'小行星的照片索引', en:'The Asteroid Photo Index', limit:1000000,
    holes:[
      { answer:`v = inp(6)
for j in range(inp(4)):
    if j:
        data.append(2)
        data.append(1)
        v += inp(4) + 1
        while inp(1):
            v += 1 << 4
    pr(v)
` },
    ],
    dec:`data = []
p = [0]
def inp(w):
    v = 0
    for i in range(w):
        v = v * 2 + pack[p[0]]
        p[0] += 1
    return v
def pr(x):
    if x > 9:
        pr(x // 10)
    data.append(x % 10 + 3)
while p[0] < len(pack):
    if p[0]:
        data.append(0)
    for j in range(inp(4)):
        c = inp(5)
        if j:
            data.append(39 + c)
        else:
            data.append(13 + c)
    data.append(1)
    {0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    p = []
    lines = []
    cur = []
    for c in d:
        if c == 0:
            lines.append(cur)
            cur = []
        else:
            cur.append(c)
    lines.append(cur)
    for ln in lines:
        nm = []
        nums = []
        x = -1
        i = 0
        while ln[i] != 1:
            nm.append(ln[i])
            i += 1
        i += 1
        while i < len(ln):
            if ln[i] == 2:
                nums.append(x)
                x = -1
                i += 1
            else:
                if x < 0:
                    x = 0
                x = x * 10 + ln[i] - 3
            i += 1
        nums.append(x)
        put(p, len(nm), 4)
        for j in range(len(nm)):
            if j:
                put(p, nm[j] - 39, 5)
            else:
                put(p, nm[j] - 13, 5)
        put(p, nums[0], 6)
        put(p, len(nums), 4)
        for j in range(1, len(nums)):
            g = nums[j] - nums[j - 1] - 1
            put(p, g & ((1 << 4) - 1), 4)
            for t in range(g >> 4):
                p.append(1)
            p.append(0)
    pack.append(p)
` },

  { id:'e2-10', from:'2-10', name:'又在下載', en:'Downloading Again', limit:1000000,
    holes:[
      { answer:`q = 1
w = 0
while q < 11:
    if read(1):
        t += read(5) + 1
    if w:
        L("WARN  retry ")
        w = 0
        q = 1
    else:
        bar(q)
        if q == f:
            w = 1
            f = 0
        else:
            q += 1
    data.append(0)
` },
    ],
    dec:`data = []
def d(x):
    data.append(7 + x // 10)
    data.append(7 + x % 10)
def L(s):
    data.append("2026-")
    d(M)
    data.append(6)
    d(D)
    data.append(1)
    d(t // 3600)
    data.append(":")
    d(t // 60 % 60)
    data.append(":")
    d(t % 60)
    data.append(1)
    data.append(s)
    data.append("pkg-")
    d(k)
def pr(x):
    if x > 9:
        pr(x // 10)
    data.append(7 + x % 10)
def bar(q):
    L("INFO  ")
    data.append(" [")
    for j in range(10):
        data.append(2 + 4 * (j >= q))
    data.append("] ")
    if q < 10:
        data.append(1)
    pr(q * 10)
    data.append("%")
M = read(4)
D = read(5)
t = read(17)
for k in range(1, read(5) + 1):
    S = read(14)
    f = read(4)
    L("INFO  start ")
    data.append(" (")
    pr(S)
    data.append(" KB)")
    data.append(0)
    {0}
    L("INFO  done ")
    data.append(0)
    t += 5 + read(8)
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    ls = []
    cur = []
    for c in d:
        if c == 0:
            ls.append(cur)
            cur = []
        else:
            cur.append(c)
    n = len(ls)
    T = []
    for l in ls:
        T.append((l[11] - 7) * 36000 + (l[12] - 7) * 3600 + (l[14] - 7) * 600 + (l[15] - 7) * 60 + (l[17] - 7) * 10 + l[18] - 7)
    p = []
    put(p, (ls[0][5] - 7) * 10 + ls[0][6] - 7, 4)
    put(p, (ls[0][8] - 7) * 10 + ls[0][9] - 7, 5)
    put(p, T[0], 17)
    cnt = 0
    for l in ls:
        if l[26] == 38:
            cnt += 1
    put(p, cnt, 5)
    i = 0
    while i < n:
        l = ls[i]
        x = 0
        j = 0
        while l[j] != 4:
            j += 1
        j += 1
        while l[j] != 1:
            x = x * 10 + l[j] - 7
            j += 1
        put(p, x, 14)
        e = i + 1
        f = 0
        while ls[e][26] != 30:
            if ls[e][20] == 26:
                f = lastq
            elif ls[e][26] == 36:
                lastq = 0
                for c in ls[e]:
                    if c == 2:
                        lastq += 1
            e += 1
        put(p, f, 4)
        for r in range(i + 1, e):
            g = T[r] - T[r - 1]
            if g:
                p.append(1)
                put(p, g - 1, 5)
            else:
                p.append(0)
        if e + 1 < n:
            put(p, T[e + 1] - T[e] - 5, 8)
        else:
            put(p, 0, 8)
        i = e + 1
    pack.append(p)
` },

  { id:'e2-11', from:'2-11', name:'第七課講義', en:'Lesson 7 Handout', limit:2000000,
    holes:[
      { answer:`while len(data) < n:
    if read(1):
        copy(data, read(10), read(6) + 3)
    else:
        data.append(read(6))
` },
    ],
    refs:[[`while len(data) < n:
    if read(1):
        b = read(10)
        for j in range(read(6) + 3):
            data.append(data[len(data) - b])
    else:
        data.append(read(6))
`]],
    dec:`#zh 星璃的作業，紅筆改。
#en Stella's homework, marked in red.
data = []
n = read(11)
{0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    n = len(d)
    p = []
    put(p, n, 11)
    i = 0
    while i < n:
        bl = 0
        bd = 0
        j = 1
        while j <= i and j < (1 << 10):
            if d[i - j] == d[i]:
                m = 0
                while m < (1 << 6) + 2 and i + m < n and d[i + m] == d[i + m - j]:
                    m += 1
                if m > bl:
                    bl = m
                    bd = j
            j += 1
        if bl >= 3:
            p.append(1)
            put(p, bd, 10)
            put(p, bl - 3, 6)
            i += bl
        else:
            p.append(0)
            put(p, d[i], 6)
            i += 1
    pack.append(p)
` },

  { id:'e2-12', from:'2-12', name:'勇者的自動存檔', en:'The Hero\'s Autosaves', limit:1000000,
    holes:[
      { answer:`if i:
    a = read(1)
    if read(1):
        V[3 + a] += 1
    else:
        V[3 + a] -= 1
    if read(1):
        V[1] -= read(4)
    if read(1):
        V[2] += read(5)
    if read(1):
        n += 1
` },
    ],
    dec:`#zh 輪到我玩了。
#en my turn.
data = []
def num(v):
    if v > 99:
        data.append(v // 100 + 5)
    if v > 9:
        data.append(v // 10 % 10 + 5)
    data.append(v % 10 + 5)
V = [0, read(7), read(9), read(6), read(6)]
n = read(3) + 1
for i in range(30):
    V[0] += 1
    {0}
    data.append('{\\n  "turn": ')
    num(V[0])
    data.append(',\\n  "hp": ')
    num(V[1])
    data.append(',\\n  "gold": ')
    num(V[2])
    data.append(',\\n  "x": ')
    if V[3] < 0:
        data.append('-')
    num(abs(V[3]))
    data.append(',\\n  "y": ')
    if V[4] < 0:
        data.append('-')
    num(abs(V[4]))
    data.append(',\\n  "items": [\\n    "sword"')
    if n > 1:
        data.append(',\\n    "potion"')
    if n > 2:
        data.append(',\\n    "key"')
    if n > 3:
        data.append(',\\n    "map"')
    if n > 4:
        data.append(',\\n    "shield"')
    if n > 5:
        data.append(',\\n    "lamp"')
    if n > 6:
        data.append(',\\n    "rope"')
    data.append('\\n  ]\\n}\\n')
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    S = []
    cur = []
    for c in d:
        cur.append(c)
        if c == 38:
            S.append(cur)
            cur = []
    R = []
    for s in S:
        v = []
        x = 0
        neg = 0
        ins = 0
        q = 0
        for c in s:
            if c == 2:
                q += 1
            if c >= 5 and c <= 14:
                x = x * 10 + c - 5
                ins = 1
            elif c == 4:
                neg = 1
            elif ins:
                v.append(x * (1 - 2 * neg))
                x = 0
                neg = 0
                ins = 0
        v.append((q - 12) // 2)
        R.append(v)
    p = []
    put(p, R[0][1], 7)
    put(p, R[0][2], 9)
    put(p, R[0][3], 6)
    put(p, R[0][4], 6)
    put(p, R[0][5] - 1, 3)
    for i in range(1, len(R)):
        a = R[i]
        b = R[i - 1]
        ax = 0
        dl = a[3] - b[3]
        if dl == 0:
            ax = 1
            dl = a[4] - b[4]
        p.append(ax)
        if dl > 0:
            p.append(1)
        else:
            p.append(0)
        if a[1] < b[1]:
            p.append(1)
            put(p, b[1] - a[1], 4)
        else:
            p.append(0)
        if a[2] > b[2]:
            p.append(1)
            put(p, a[2] - b[2], 5)
        else:
            p.append(0)
        if a[5] > b[5]:
            p.append(1)
        else:
            p.append(0)
    pack.append(p)
` },

  { id:'e2-13', from:'2-13', name:'寄給船長的信', en:'Letters to the Captain', limit:2000000,
    holes:[
      { answer:`c = huffman(C, S)
while c != '\\r':
    if c == '\\t':
        copy(b, read(10), read(6) + 4)
    else:
        b.append(c)
    c = huffman(C, S)
` },
    ],
    dec:`#zh 船長自己收著的。
#en the captain kept these himself.
data = []
S = ' etaos\\tnirhlw.dyfumgc\\nbp,Ikv1:T\\rASx38DWjq206CGHJKLNOPRY宇恆'
C = [0, 0, 0, 2, 5, 6, 11, 3, 6, 8, 16]
b = []
for z in range(2):
    m = len(b)
    {0}
for j in range(m, len(b)):
    data.append(b[j])
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
SY = '\\n ,.012368:ACDGHIJKLNOPRSTWYabcdefghijklmnopqrstuvwxy宇恆'
S = ' etaos\\tnirhlw.dyfumgc\\nbp,Ikv1:T\\rASx38DWjq206CGHJKLNOPRY宇恆'
C = [0, 0, 0, 2, 5, 6, 11, 3, 6, 8, 16]
PRE = 'To: 恆宇\\n\\nDear Henry,\\n\\nDay 1 out here. \\n\\nShip report, the way you asked for it:\\nReactor: steady\\nOxygen: \\nGreenhouse: the potatoes in the back row are flowering.\\nLink: clear\\n\\nSay hello to everyone at the lab, and tell them we still read every message they send. Write back when you can.\\n\\nYour friend,\\nTom\\nComms, Albatross\\n'
cv = []
cl = []
first = 0
for L in range(1, len(C)):
    for j in range(C[L]):
        cv.append(first + j)
        cl.append(L)
    first = (first + C[L]) * 2
def emit(p, ch):
    for k in range(len(S)):
        if S[k] == ch:
            put(p, cv[k], cl[k])
def lz(p, hist, s):
    t = hist + s
    h = len(hist)
    n = len(s)
    i = 0
    while i < n:
        q = h + i
        bl = 0
        bd = 0
        j = 1
        while j <= q and j < (1 << 10):
            if t[q - j] == t[q]:
                m = 0
                while m < (1 << 6) + 3 and i + m < n and t[q + m] == t[q + m - j]:
                    m += 1
                if m > bl:
                    bl = m
                    bd = j
            j += 1
        if bl >= 4:
            emit(p, '\\t')
            put(p, bd, 10)
            put(p, bl - 4, 6)
            i += bl
        else:
            emit(p, SY[t[q]])
            i += 1
    emit(p, '\\r')
pre = []
for ch in PRE:
    for k in range(len(SY)):
        if SY[k] == ch:
            pre.append(k)
sh = []
lz(sh, [], pre)
pack = [sh]
for d in data:
    p = []
    lz(p, pre, d)
    pack.append(p)
` },

  { id:'e2-14', from:'2-14', name:'感測器自我檢查', en:'Sensor Self-Tests', limit:6000000,
    holes:[
      { answer:`if i % 100 < 8:
    h = 2
else:
    h = 0
` },
      { answer:`c[h + s] += 1
` },
    ],
    refs:[[`h = 2 * (i % 100 < 8)
`, `c[h + s] += 1
`]],
    dec:`#zh 溫室三號艙先關了。
#en greenhouse bay 3 is shut for now.
data = []
pack = pack + [0] * 40
low = 0
high = 0
code = 0
q = 0
c = [1, 1, 1, 1]
for i in range(2000):
    while low ^ high < 2147483648:
        low = low * 2 % 4294967296
        high = high * 2 % 4294967296 + 1
        code = code * 2 % 4294967296 + pack[q]
        q += 1
    {0}
    total = c[h] + c[h + 1]
    step = (high - low + 1) // total
    v = (code - low) // step
    if v < c[h]:
        s = 0
        high = low + step * c[h] - 1
    else:
        s = 1
        low = low + step * c[h]
    {1}
    data.append(s)
`,
    enc:`pack = [[]]
for d in data:
    p = []
    low = 0
    high = 4294967295
    c = [1, 1, 1, 1]
    for i in range(len(d)):
        h = 0
        if i % 100 < 8:
            h = 2
        total = c[h] + c[h + 1]
        step = (high - low + 1) // total
        if d[i] == 0:
            high = low + step * c[h] - 1
        else:
            low = low + step * c[h]
        c[h + d[i]] += 1
        while low ^ high < 2147483648:
            p.append(low >> 31)
            low = low * 2 % 4294967296
            high = high * 2 % 4294967296 + 1
    done = 0
    for k in range(1, 33):
        if done == 0:
            sh = 32 - k
            v = ((low + (1 << sh) - 1) >> sh) << sh
            if v <= high:
                for t in range(k):
                    p.append(v >> (31 - t) & 1)
                done = 1
    pack.append(p)
` },

  { id:'e2-15', from:'2-15', name:'通訊線路的一天', en:'A Day on the Link', limit:3000000,
    holes:[
      { answer:`s = 0
cum = 0
while cum + c[s] <= v:
    cum += c[s]
    s += 1
data.append(s)
high = low + step * (cum + c[s]) - 1
low = low + step * cum
c[s] += 4
if total > 126:
    for j in range(4):
        c[j] = (c[j] + 1) // 2
` },
    ],
    dec:`#zh 天線今天只排到三小時。
#en three hours on the dish today.
data = []
pack = pack + [0] * 40
low = 0
high = 0
code = 0
q = 0
c = [1, 1, 1, 1]
for i in range(1728):
    while low ^ high < 2147483648:
        low = low * 2 % 4294967296
        high = high * 2 % 4294967296 + 1
        code = code * 2 % 4294967296 + pack[q]
        q += 1
    total = c[0] + c[1] + c[2] + c[3]
    step = (high - low + 1) // total
    v = (code - low) // step
    {0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    p = []
    low = 0
    high = 4294967295
    c = [1, 1, 1, 1]
    for s in d:
        while low ^ high < 2147483648:
            p.append(low >> 31)
            low = low * 2 % 4294967296
            high = high * 2 % 4294967296 + 1
        total = c[0] + c[1] + c[2] + c[3]
        step = (high - low + 1) // total
        cum = 0
        for j in range(s):
            cum += c[j]
        high = low + step * (cum + c[s]) - 1
        low = low + step * cum
        c[s] += 4
        if total > 126:
            for j in range(4):
                c[j] = (c[j] + 1) // 2
    j = 32
    while ((low + (1 << j) - 1) >> j << j) > high:
        j -= 1
    put(p, (low + (1 << j) - 1) >> j, 32 - j)
    pack.append(p)
` },

  { id:'e2-16', from:'2-16', name:'日本筆友的來信', en:'Letters from a Pen Pal in Japan', limit:6000000,
    holes:[
      { answer:`base = prev * 43
total = 0
for s in range(43):
    total += T[base + s] * 24 + 1
` },
      { answer:`T[base + s] += 1
prev = s
` },
    ],
    dec:`#zh 回信晚了一年，她說沒關係。
#en a year late replying; she says it's fine.
data = []
pack = pack + [0] * 40
n = read(12)
code = read(32)
q = 44
T = [0] * 1849
low = 0
high = 4294967295
prev = 0
for i in range(n):
    while low ^ high < 2147483648:
        low = low * 2 % 4294967296
        high = high * 2 % 4294967296 + 1
        code = code * 2 % 4294967296 + pack[q]
        q += 1
    {0}
    step = (high - low + 1) // total
    v = (code - low) // step
    s = 0
    cum = T[base] * 24 + 1
    while cum <= v:
        s += 1
        cum += T[base + s] * 24 + 1
    data.append(s)
    high = low + step * cum - 1
    low = low + step * (cum - T[base + s] * 24 - 1)
    {1}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = [[]]
for d in data:
    p = []
    put(p, len(d), 12)
    T = [0] * 1849
    low = 0
    high = 4294967295
    prev = 0
    i = 0
    for s in d:
        while low ^ high < 2147483648:
            p.append(low >> 31)
            low = low * 2 % 4294967296
            high = high * 2 % 4294967296 + 1
        base = prev * 43
        total = 0
        for j in range(43):
            total += T[base + j] * 24 + 1
        step = (high - low + 1) // total
        cum = 0
        for j in range(s):
            cum += T[base + j] * 24 + 1
        hi = cum + T[base + s] * 24 + 1
        high = low + step * hi - 1
        low = low + step * cum
        T[base + s] += 1
        prev = s
        i += 1
    j = 32
    while ((low + (1 << j) - 1) >> j << j) > high:
        j -= 1
    put(p, (low + (1 << j) - 1) >> j, 32 - j)
    pack.append(p)
` },

  { id:'e2-17', from:'2-17', name:'第一頻道，請再說一次', en:'Channel One, Say Again', limit:1500000,
    holes:[
      { answer:`for e in range(read(6)):
    p = read(11)
    o = read(2)
    while i < p:
        data.append(T[R[i]])
        i += 1
    if o < 1:
        data.append(T[read(3)])
        i += 1
    elif o < 2:
        data.append(T[read(3)])
    else:
        i += 1
` },
    ],
    dec:`data = []
T = [5, 6, 14, 16, 17, 18, 23, 25]
R = []
for i in range(1348):
    R.append(read(3))
i = 0
{0}
while i < 1348:
    data.append(T[R[i]])
    i += 1
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
def agree(r, i, x, j):
    n = 0
    while n < 8:
        if i + n < len(r) and j + n < len(x) and r[i + n] != x[j + n]:
            return n
        n += 1
    return n
def align(r, x, ops, vl, vd, vi):
    i = 0
    j = 0
    while i < len(r) or j < len(x):
        if i >= len(r):
            ops.append(1)
            ops.append(i)
            ops.append(x[j])
            vi[i * 8 + x[j]] += 1
            j += 1
        elif j >= len(x):
            ops.append(2)
            ops.append(i)
            ops.append(0)
            vd[i] += 1
            i += 1
        elif r[i] == x[j]:
            vl[i * 8 + x[j]] += 1
            i += 1
            j += 1
        else:
            a = agree(r, i + 1, x, j + 1)
            b = agree(r, i + 1, x, j)
            c = agree(r, i, x, j + 1)
            if a >= b and a >= c:
                ops.append(0)
                ops.append(i)
                ops.append(x[j])
                vl[i * 8 + x[j]] += 1
                i += 1
                j += 1
            elif b >= c:
                ops.append(2)
                ops.append(i)
                ops.append(0)
                vd[i] += 1
                i += 1
            else:
                ops.append(1)
                ops.append(i)
                ops.append(x[j])
                vi[i * 8 + x[j]] += 1
                j += 1
T = [5, 6, 14, 16, 17, 18, 23, 25]
C = []
for d in data:
    x = []
    for s in d:
        for t in range(8):
            if T[t] == s:
                x.append(t)
    C.append(x)
ref = C[0]
for rnd in range(3):
    vl = [0] * (len(ref) * 8)
    vd = [0] * len(ref)
    vi = [0] * (len(ref) * 8 + 8)
    E = []
    for x in C:
        ops = []
        align(ref, x, ops, vl, vd, vi)
        E.append(ops)
    new = []
    for i in range(len(ref) + 1):
        for l in range(8):
            if vi[i * 8 + l] * 2 > len(C):
                new.append(l)
        if i < len(ref):
            if vd[i] * 2 <= len(C):
                best = 0
                for l in range(8):
                    if vl[i * 8 + l] > vl[i * 8 + best]:
                        best = l
                new.append(best)
    ref = new
sh = []
for t in ref:
    put(sh, t, 3)
pack = [sh]
for ops in E:
    p = []
    put(p, len(ops) // 3, 6)
    for e in range(len(ops) // 3):
        put(p, ops[e * 3 + 1], 11)
        put(p, ops[e * 3], 2)
        if ops[e * 3] < 2:
            put(p, ops[e * 3 + 2], 3)
    pack.append(p)
` },

  { id:'e2-18', from:'2-18', name:'用過的字', en:'Words Already Played', limit:6000000,
    holes:[
      { answer:`p = rice(1)
for i in range(p):
    data.append(w[i])
while 1:
    c = huffman(Q, R)
    data.append(c)
    if c == '\\n':
        break
    w[p] = c
    p += 1
` },
    ],
    dec:`#zh 換對手了，聽說是這屆新生。
#en New opponent. I hear it’s someone from the incoming class.
data = []
Q = [0, 0, 0, 2, 8, 5, 4, 2, 2, 4]
R = '\\neailnorstchmpubdgyfkvwjqxz'
w = [''] * 30
for k in range(700):
    {0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
Q = [0, 0, 0, 2, 8, 5, 4, 2, 2, 4]
R = [0, 5, 1, 9, 12, 14, 15, 18, 19, 20, 3, 8, 13, 16, 21, 2, 4, 7, 25, 6, 11, 22, 23, 10, 17, 24, 26]
pr = [0] * 27
cd = [0] * 27
ln = [0] * 27
first = 0
k = 0
for L in range(1, 10):
    for t in range(Q[L]):
        cd[R[k]] = first + t
        ln[R[k]] = L
        pr[R[k]] = k
        k += 1
    first = (first + Q[L]) * 2
def rice(p, v, k):
    for i in range(v >> k):
        p.append(1)
    p.append(0)
    put(p, v % (1 << k), k)
pack = [[]]
for d in data:
    p = []
    prev = []
    word = []
    for s in d:
        if s == 0:
            n = 0
            while n < len(prev) and n < len(word) and prev[n] == word[n]:
                n += 1
            rice(p, n, 1)
            for x in range(n, len(word)):
                put(p, cd[word[x]], ln[word[x]])
            put(p, cd[0], ln[0])
            prev = word
            word = []
        else:
            word.append(s)
    pack.append(p)
` },

  { id:'e2-19', from:'2-19', name:'斜斜的霓虹燈', en:'The Slanted Neon Sign', limit:300000,
    holes:[
      { answer:`data.append(' ' * (1 + S - y // sl))
for g in L:
    for c in range(6):
        v = 0
        if c < 5:
            v = pack[35 * g + 5 * (y // sy) + c]
        data.append(' #'[v] * sx)
` },
    ],
    dec:`#zh 晚餐少一道菜。
#en one dish fewer at dinner.
data = []
read(350)
sx = read(2) + 1
sy = read(2) + 1
sl = read(2) + 1
L = []
for k in range(read(4)):
    L.append(read(4))
H = 7 * sy
S = (H - 1) // sl
for y in range(H):
    {0}
    data.append(' ' * (1 + y // sl))
    data.append('\\n')
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
def fit(rows, sx, sy, sl, gl):
    H = len(rows)
    if H != 7 * sy:
        return 0
    S = (H - 1) // sl
    M = len(rows[0]) - 2 - S
    if M <= 0 or M % (6 * sx):
        return 0
    n = M // (6 * sx)
    if n > 15:
        return 0
    for k in range(n):
        for r in range(7):
            off = 1 + S - r * sy // sl
            for c in range(5):
                gl.append(rows[r * sy][off + 6 * k * sx + c * sx])
    for y in range(H):
        off = 1 + S - y // sl
        for x in range(len(rows[y])):
            e = 0
            if x >= off and x < off + 6 * n * sx:
                q = (x - off) // sx
                if q % 6 < 5:
                    e = gl[q // 6 * 35 + 5 * (y // sy) + q % 6]
            if rows[y][x] != e:
                return 0
    return n
F = []
per = []
for d in data:
    rows = []
    row = []
    for s in d:
        if s == 0:
            rows.append(row)
            row = []
        else:
            row.append(s // 2)
    best = []
    for sx in range(1, 5):
        for sy in range(1, 5):
            for sl in range(1, 5):
                gl = []
                n = fit(rows, sx, sy, sl, gl)
                if n and not best:
                    best = [sx, sy, sl, n]
                    best.append(gl)
    gl = best[4]
    idx = []
    for k in range(best[3]):
        f = 0
        found = 100
        while f * 35 < len(F):
            same = 1
            for t in range(35):
                if F[f * 35 + t] != gl[k * 35 + t]:
                    same = 0
            if same:
                found = f
            f += 1
        if found == 100:
            found = f
            for t in range(35):
                F.append(gl[k * 35 + t])
        idx.append(found)
    per.append([best[0], best[1], best[2], idx])
pack = [F]
for e in per:
    p = []
    put(p, e[0] - 1, 2)
    put(p, e[1] - 1, 2)
    put(p, e[2] - 1, 2)
    put(p, len(e[3]), 4)
    for g in e[3]:
        put(p, g, 4)
    pack.append(p)
` },

  { id:'e2-20', from:'2-20', name:'船長的資料夾', en:'The Captain\'s Folder', limit:1500000,
    holes:[
      { answer:`p = 0
for j in range(rice(1) + 2):
    if j:
        data.append(3)
        data.append(1)
    p += rice(4) + 1
    num(p)
` },
    ],
    dec:`#zh 他花了兩年整理這些。
#en He spent two years sorting these.
data = []
Q = [0, 0, 1, 1, 4, 6, 5, 8, 4, 8, 12, 8]
R = [1, 39, 35, 42, 48, 52, 38, 43, 45, 47, 50, 51, 4, 37, 40, 53, 55, 3, 25, 36, 41, 44, 46, 49, 57, 0, 20, 33, 54, 8, 11, 14, 17, 19, 24, 32, 34, 5, 6, 7, 12, 15, 18, 23, 26, 27, 29, 30, 56, 9, 10, 13, 16, 21, 22, 28, 31]
def num(v):
    if v > 9:
        num(v // 10)
    data.append(5 + v % 10)
B = [0] * 20
for r in range(9):
    p = 0
    v = 1
    while p < 20:
        for j in range(rice(0) + 1):
            B[p] = v
            p += 1
        v = 3 - v
    for k in range(2):
        for j in range(60):
            data.append(B[j // 3])
        data.append(0)
for r in range(30):
    x = read(2)
    num(read(10 + 4 * x - (x > 1)))
    data.append(0)
for i in range(read(11)):
    data.append(huffman(Q, R))
data.append(0)
for r in range(10):
    while 1:
        s = huffman(Q, R)
        data.append(s)
        if s == 1:
            break
    {0}
    data.append(0)
p = 0
while p < 320:
    g = min(rice(5), 320 - p)
    for j in range(g):
        data.append(4)
    p += g
    if p < 320:
        data.append(21)
        p += 1
data.append(0)
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
Q = [0, 0, 1, 1, 4, 6, 5, 8, 4, 8, 12, 8]
R = [1, 39, 35, 42, 48, 52, 38, 43, 45, 47, 50, 51, 4, 37, 40, 53, 55, 3, 25, 36, 41, 44, 46, 49, 57, 0, 20, 33, 54, 8, 11, 14, 17, 19, 24, 32, 34, 5, 6, 7, 12, 15, 18, 23, 26, 27, 29, 30, 56, 9, 10, 13, 16, 21, 22, 28, 31]
pr = [0] * 64
cd = [0] * 64
ln = [0] * 64
first = 0
k = 0
for L in range(1, len(Q)):
    for t in range(Q[L]):
        cd[R[k]] = first + t
        ln[R[k]] = L
        pr[R[k]] = k
        k += 1
    first = (first + Q[L]) * 2
def rice(p, v, k):
    for i in range(v >> k):
        p.append(1)
    p.append(0)
    put(p, v % (1 << k), k)
def letter(p, s):
    put(p, cd[s], ln[s])
pack = [[]]
for d in data:
    p = []
    lines = []
    cur = []
    for s in d:
        if s == 0:
            lines.append(cur)
            cur = []
        else:
            cur.append(s)
    nl = len(lines)
    for r in range(9):
        row = lines[2 * r]
        run = 0
        v = 1
        for j in range(20):
            if row[3 * j] == v:
                run += 1
            else:
                rice(p, run - 1, 0)
                v = row[3 * j]
                run = 1
        rice(p, run - 1, 0)
    for r in range(18, 48):
        v = 0
        for s in lines[r]:
            v = v * 10 + s - 5
        x = len(lines[r]) - 3
        put(p, x, 2)
        put(p, v, 10 + 4 * x - (x > 1))
    prose = []
    for r in range(48, nl - 11):
        if r > 48:
            prose.append(0)
        for s in lines[r]:
            prose.append(s)
    put(p, len(prose), 11)
    for s in prose:
        letter(p, s)
    for r in range(nl - 11, nl - 1):
        line = lines[r]
        k = 0
        while line[k] != 1:
            letter(p, line[k])
            k += 1
        letter(p, 1)
        nums = []
        v = 0
        for t in range(k + 1, len(line)):
            if line[t] == 3:
                nums.append(v)
                v = 0
            elif line[t] > 4:
                v = v * 10 + line[t] - 5
        nums.append(v)
        rice(p, len(nums) - 2, 1)
        prev = 0
        for q in nums:
            rice(p, q - prev - 1, 4)
            prev = q
    srv = lines[nl - 1]
    g = 0
    for s in srv:
        if s == 4:
            g += 1
        else:
            rice(p, g, 5)
            g = 0
    if g > 0:
        rice(p, g, 5)
    pack.append(p)
` },

  { id:'e2-21', from:'2-21', name:'船長收著的封包', en:'The Packet the Captain Kept', limit:1500000,
    holes:[
      { answer:`c = -1
p = 0
for e in range(1, 16):
    for b in range(128):
        if L[b] == e:
            c = (c + 1) << (e - p)
            p = e
            C[b] = c
            Q[e] += 1
            R.append(b)
            put(b, 8)
            put(e, 5)
` },
    ],
    dec:`data = []
def put(v, w):
    for j in range(w):
        data.append(v >> w - 1 - j & 1)
U = [0] * 128
for b in range(128):
    U[b] = read(1)
L = [0] * 128
n = 0
for b in range(128):
    if U[b]:
        L[b] = read(4)
        n += 1
put(n, 8)
C = [0] * 128
Q = [0] * 16
R = []
{0}
t = []
n = read(12)
while len(t) < n:
    if read(1):
        l = rice(2) + 3
        d = read(10) + 1
        copy(t, d, l)
    else:
        t.append(huffman(Q, R))
for x in t:
    put(C[x], L[x])
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
def rd(d, ps, w):
    v = 0
    for i in range(w):
        v = v * 2 + d[ps[0]]
        ps[0] += 1
    return v
def rice(p, v, k):
    for i in range(v >> k):
        p.append(1)
    p.append(0)
    put(p, v % (1 << k), k)
cap = 400
maxd = 1 << 10
pack = [[]]
for d in data:
    ps = [0]
    n = rd(d, ps, 8)
    L = [0] * 128
    for e in range(n):
        b = rd(d, ps, 8)
        L[b] = rd(d, ps, 5)
    cd = [0] * 128
    ln = [0] * 128
    Q = [0] * 16
    R = []
    c = -1
    q = 0
    for e in range(1, 16):
        for b in range(128):
            if L[b] == e:
                c = (c + 1) << (e - q)
                q = e
                cd[b] = c
                ln[b] = e
                Q[e] += 1
                R.append(b)
    t = []
    while ps[0] < len(d):
        v = 0
        k = 0
        for e in range(1, 16):
            v = v * 2 + d[ps[0]]
            ps[0] += 1
            if v < Q[e]:
                t.append(R[k + v])
                break
            v -= Q[e]
            k += Q[e]
    p = []
    for b in range(128):
        p.append(min(L[b], 1))
    for b in range(128):
        if L[b]:
            put(p, L[b], 4)
    NT = len(t)
    put(p, NT, 12)
    head = [0] * 2097152
    prv = [0] * (NT + 1)
    ins = 0
    i = 0
    while i < NT:
        while ins < i:
            if ins + 2 < NT:
                key = (t[ins] * 128 + t[ins + 1]) * 128 + t[ins + 2]
                prv[ins] = head[key]
                head[key] = ins + 1
            ins += 1
        best = 0
        bd = 0
        if i + 2 < NT:
            cand = head[(t[i] * 128 + t[i + 1]) * 128 + t[i + 2]]
            tr = 0
            while cand > 0 and tr < 60:
                j = cand - 1
                if i - j > maxd:
                    break
                l = 0
                while i + l < NT and l < cap and t[j + l] == t[i + l]:
                    l += 1
                if l > best:
                    best = l
                    bd = i - j
                cand = prv[j]
                tr += 1
        if best >= 3:
            p.append(1)
            rice(p, best - 3, 2)
            put(p, bd - 1, 10)
            i += best
        else:
            p.append(0)
            put(p, cd[t[i]], ln[t[i]])
            i += 1
    pack.append(p)
` },

  { id:'e3-1', from:'3-1', name:'小小的船徽', en:'Tiny Badges', limit:5000000,
    holes:[
      { answer:`img.append(pack[y // 16 * 8 + x // 16])
` },
    ],
    dec:`#zh 每個人都要畫一個。
#en everyone had to draw one.
img = []
for y in range(128):
    for x in range(128):
        {0}
`,
    enc:``,
    encView:`pack = [[]]
for b in img:
    p = []
    for y in range(8):
        for x in range(8):
            p.append(b[y * 16 * 128 + x * 16])
    pack.append(p)
`,
    packSha:'2131318edc4661c8' },

  { id:'e3-2', from:'3-2', name:'終端機的畫面', en:'The Terminal', limit:5000000,
    holes:[
      { answer:`img.append(c if read(1) else 4)
` },
    ],
    dec:`img = []
for r in range(16):
    c = 222 if read(1) else 57
    for y in range(8):
        for x in range(128):
            {0}
`,
    enc:``,
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
pack = []
for r in range(16):
    c = 57
    for i in range(r * 1024, r * 1024 + 1024):
        if img[i] != 4:
            c = img[i]
    put(c == 222, 1)
    for i in range(r * 1024, r * 1024 + 1024):
        put(img[i] != 4, 1)
`,
    packSha:'65b7ef169e8064a9' },

  { id:'e3-3', from:'3-3', name:'校準板', en:'Calibration Card', limit:5000000,
    holes:[
      { answer:`v = 255 * ((x >> 2 ^ y >> 2) & 1)
` },
    ],
    refs:[["v = 255 * ((x // 4 + y // 4) % 2)\n"]],
    dec:`img = []
for y in range(64):
    for x in range(64):
        if x < 32 and y < 32:
            {0}
        elif y < 32:
            v = 8 * (x - 32) if y >> 3 & 1 else 255 - 8 * (x - 32)
        elif x < 32:
            v = 255 * pack[(y - 32) * 32 + x]
        else:
            v = 255 * (x + 2 * y >> 2 & 1)
        img.append(v)
`,
    enc:``,
    encView:`pack = []
for y in range(32, 64):
    for x in range(32):
        pack.append(img[y * 64 + x] // 255)
`,
    packSha:'e0856713ab09cf73' },

  { id:'e3-4', from:'3-4', name:'窗花', en:'Window Papercut', limit:5000000,
    holes:[
      { answer:`img.append(Q[min(y, 127 - y) * 64 + min(x, 127 - x)])
` },
    ],
    dec:`#zh 地球寄上來的，說是她自己剪的。
#en from Earth. They say she cut it herself.
P = []
for i in range(8):
    P.append(read(8))
Q = []
for i in range(4096):
    Q.append(P[read(3)])
img = []
for y in range(128):
    for x in range(128):
        {0}
`,
    enc:``,
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
P = []
for v in img:
    if v not in P:
        P.append(v)
def ix(v):
    for k in range(8):
        if P[k] == v:
            return k
pack = []
for v in P:
    put(v, 8)
for y in range(64):
    for x in range(64):
        put(ix(img[y * 128 + x]), 3)
`,
    packSha:'cb74c2e4014c5c54' },

  { id:'e3-5', from:'3-5', name:'兩幅圖樣', en:'Two Designs', limit:5000000,
    holes:[
      { answer:`c = read(8)
for k in range(gamma()):
    img.append(c)
` },
    ],
    dec:`img = []
while len(img) < 4096:
    {0}
`,
    enc:``,
    encView:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
def gamma(p, n):
    z = 0
    while n >> z + 1:
        z += 1
    for i in range(z):
        p.append(0)
    p.append(1)
    put(p, n - (1 << z), z)
pack = [[]]
for b in img:
    p = []
    i = 0
    while i < len(b):
        n = 1
        while i + n < len(b) and b[i + n] == b[i]:
            n += 1
        put(p, b[i], 8)
        gamma(p, n)
        i += n
    pack.append(p)
`,
    packSha:'a67e81b41f3d5727' },

  { id:'e3-6', from:'3-6', name:'幾何海報', en:'The Poster', limit:5000000,
    holes:[
      { answer:`c = P[read(3)]
for k in range(gamma()):
    img.append(c)
` },
    ],
    dec:`#zh 這張她用了好多顏色。
#en She used so many colours this time.
P = []
for i in range(8):
    P.append(read(8))
img = []
while len(img) < 16384:
    {0}
`,
    enc:``,
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def gamma(n):
    z = 0
    while n >> z + 1:
        z += 1
    for i in range(z):
        pack.append(0)
    pack.append(1)
    put(n - (1 << z), z)
P = []
for v in img:
    if v not in P:
        P.append(v)
P += [0] * (8 - len(P))
def ix(v):
    for k in range(8):
        if P[k] == v:
            return k
pack = []
for v in P:
    put(v, 8)
i = 0
while i < len(img):
    n = 1
    while i + n < len(img) and img[i + n] == img[i]:
        n += 1
    put(ix(img[i]), 3)
    gamma(n)
    i += n
`,
    packSha:'33c957a4f7860a3d' },

  { id:'e3-7', from:'3-7', name:'行星的明暗', en:'Light and Shade', limit:10000000,
    holes:[
      { answer:`a = img[i - 1] if i % 64 else 0
` },
      { answer:`img.append(a + (-(v + 1 >> 1) if v & 1 else v >> 1))
` },
    ],
    refs:[["a = 0\nif i % 64 > 0:\n    a = img[i - 1]\n", "if v % 2 == 0:\n    img.append(a + v // 2)\nelse:\n    img.append(a - (v + 1) // 2)\n"]],
    dec:`c = [0] * 66
s = []
for i in range(read(8)):
    c[read(4)] += 1
    s.append(read(9))
img = []
for i in range(4096):
    {0}
    v = huffman(c, s)
    {1}
`,
    enc:``,
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def zz(e):
    return 2 * e if e >= 0 else -2 * e - 1
def table(vals, vb):
    f = [0] * (1 << vb)
    for v in vals:
        f[v] += 1
    add = 0
    while 1:
        N = [0] * (1 << vb)
        g = []
        for v in range(1 << vb):
            if f[v]:
                g.append([f[v] + add, [v]])
        if len(g) == 1:
            N[g[0][1][0]] = 1
        while len(g) > 1:
            a = 0
            for k in range(len(g)):
                if g[k][0] < g[a][0]:
                    a = k
            b = 1 if a == 0 else 0
            for k in range(len(g)):
                if k != a and g[k][0] < g[b][0]:
                    b = k
            for v in g[a][1] + g[b][1]:
                N[v] += 1
            h = []
            for k in range(len(g)):
                if k != a and k != b:
                    h.append(g[k])
            h.append([g[a][0] + g[b][0], g[a][1] + g[b][1]])
            g = h
        if max(N) <= 15:
            break
        add = max(1, max(f) >> 12)
    C = [0] * (1 << vb)
    n = 0
    for v in N:
        n += v > 0
    put(n, 8)
    code = -1
    prev = 0
    for l in range(1, 16):
        for v in range(1 << vb):
            if N[v] == l:
                put(l, 4)
                put(v, vb)
                code = (code + 1) << (l - prev)
                prev = l
                C[v] = code
    return [C, N]
pack = []
r = []
for i in range(4096):
    a = img[i - 1] if i % 64 else 0
    r.append(zz(img[i] - a))
t = table(r, 9)
for v in r:
    put(t[0][v], t[1][v])
`,
    packSha:'2c259ec05cb3979c' },

  { id:'e3-8', from:'3-8', name:'有雜訊的行星', en:'A Noisy Planet', limit:10000000,
    holes:[
      { answer:`if d >= max(a, b):
    p = min(a, b)
elif d <= min(a, b):
    p = max(a, b)
else:
    p = a + b - d
` },
    ],
    dec:`c = [0] * 66
s = []
for i in range(read(8)):
    c[read(4)] += 1
    s.append(read(9))
img = [0] * 4096
for i in range(4096):
    a = img[i - 1] if i % 64 else 0
    b = img[i - 64] if i >= 64 else 0
    d = img[i - 64 - 1] if i % 64 and i >= 64 else 0
    {0}
    v = huffman(c, s)
    e = -(v + 1 >> 1) if v & 1 else v >> 1
    img[i] = p + e
`,
    enc:``,
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def zz(e):
    return 2 * e if e >= 0 else -2 * e - 1
def table(vals, vb):
    f = [0] * (1 << vb)
    for v in vals:
        f[v] += 1
    add = 0
    while 1:
        N = [0] * (1 << vb)
        g = []
        for v in range(1 << vb):
            if f[v]:
                g.append([f[v] + add, [v]])
        if len(g) == 1:
            N[g[0][1][0]] = 1
        while len(g) > 1:
            a = 0
            for k in range(len(g)):
                if g[k][0] < g[a][0]:
                    a = k
            b = 1 if a == 0 else 0
            for k in range(len(g)):
                if k != a and g[k][0] < g[b][0]:
                    b = k
            for v in g[a][1] + g[b][1]:
                N[v] += 1
            h = []
            for k in range(len(g)):
                if k != a and k != b:
                    h.append(g[k])
            h.append([g[a][0] + g[b][0], g[a][1] + g[b][1]])
            g = h
        if max(N) <= 15:
            break
        add = max(1, max(f) >> 12)
    C = [0] * (1 << vb)
    n = 0
    for v in N:
        n += v > 0
    put(n, 8)
    code = -1
    prev = 0
    for l in range(1, 16):
        for v in range(1 << vb):
            if N[v] == l:
                put(l, 4)
                put(v, vb)
                code = (code + 1) << (l - prev)
                prev = l
                C[v] = code
    return [C, N]
pack = []
r = []
for i in range(4096):
    a = img[i - 1] if i % 64 else 0
    b = img[i - 64] if i >= 64 else 0
    d = img[i - 64 - 1] if i % 64 and i >= 64 else 0
    if d >= max(a, b):
        p = min(a, b)
    elif d <= min(a, b):
        p = max(a, b)
    else:
        p = a + b - d
    r.append(zz(img[i] - p))
t = table(r, 9)
for v in r:
    put(t[0][v], t[1][v])
`,
    packSha:'ae4b5236d95dfe1f' },

  { id:'e3-9', from:'3-9', name:'濾鏡下的星球', en:'A Planet Through Filters', limit:10000000,
    holes:[
      { answer:`a = D[i - 3] if i % 192 > 2 else 0
b = D[i - 192] if i >= 192 else 0
d = D[i - 192 - 3] if i % 192 > 2 and i >= 192 else 0
` },
    ],
    dec:`#zh 邊緣再放大一點。
#en Zoom in on the edge a little more.
def tab():
    c = [0] * 66
    s = []
    for i in range(read(8)):
        c[read(4)] += 1
        s.append(read(11))
    return [c, s]
H = [tab(), tab(), tab()]
D = [0] * 12288
for i in range(12288):
    {0}
    if d >= max(a, b):
        p = min(a, b)
    elif d <= min(a, b):
        p = max(a, b)
    else:
        p = a + b - d
    t = H[i % 3]
    v = huffman(t[0], t[1])
    D[i] = p + (-(v + 1 >> 1) if v & 1 else v >> 1)
img = D
`,
    enc:``,
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def zz(e):
    return 2 * e if e >= 0 else -2 * e - 1
def table(vals, vb):
    f = [0] * (1 << vb)
    for v in vals:
        f[v] += 1
    add = 0
    while 1:
        N = [0] * (1 << vb)
        g = []
        for v in range(1 << vb):
            if f[v]:
                g.append([f[v] + add, [v]])
        if len(g) == 1:
            N[g[0][1][0]] = 1
        while len(g) > 1:
            a = 0
            for k in range(len(g)):
                if g[k][0] < g[a][0]:
                    a = k
            b = 1 if a == 0 else 0
            for k in range(len(g)):
                if k != a and g[k][0] < g[b][0]:
                    b = k
            for v in g[a][1] + g[b][1]:
                N[v] += 1
            h = []
            for k in range(len(g)):
                if k != a and k != b:
                    h.append(g[k])
            h.append([g[a][0] + g[b][0], g[a][1] + g[b][1]])
            g = h
        if max(N) <= 15:
            break
        add = max(1, max(f) >> 12)
    C = [0] * (1 << vb)
    n = 0
    for v in N:
        n += v > 0
    put(n, 8)
    code = -1
    prev = 0
    for l in range(1, 16):
        for v in range(1 << vb):
            if N[v] == l:
                put(l, 4)
                put(v, vb)
                code = (code + 1) << (l - prev)
                prev = l
                C[v] = code
    return [C, N]
pack = []
R = [[], [], []]
for i in range(12288):
    a = img[i - 3] if i % 192 > 2 else 0
    b = img[i - 192] if i >= 192 else 0
    d = img[i - 192 - 3] if i % 192 > 2 and i >= 192 else 0
    if d >= max(a, b):
        p = min(a, b)
    elif d <= min(a, b):
        p = max(a, b)
    else:
        p = a + b - d
    r = R[i % 3]
    r.append(zz(img[i] - p))
H = [table(R[0], 11), table(R[1], 11), table(R[2], 11)]
for i in range(12288):
    t = H[i % 3]
    v = R[i % 3][i // 3]
    put(t[0][v], t[1][v])
`,
    packSha:'df34654bbeecf7aa' },

  { id:'e3-10', from:'3-10', name:'報紙上的照片', en:'Newspaper Photo', limit:10000000,
    holes:[
      { answer:`a = img[i - 2] // 85 if i % 128 > 1 else 0
` },
    ],
    dec:`#zh 船長把這一角剪下來了。
#en the captain cut this corner out.
c = [0] * 66
s = []
for i in range(read(8)):
    c[read(4)] += 1
    s.append(read(3))
img = []
for i in range(16384):
    {0}
    v = huffman(c, s)
    img.append(85 * (a + (-(v + 1 >> 1) if v & 1 else v >> 1)))
`,
    enc:``,
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def zz(e):
    return 2 * e if e >= 0 else -2 * e - 1
def table(vals, vb):
    f = [0] * (1 << vb)
    for v in vals:
        f[v] += 1
    add = 0
    while 1:
        N = [0] * (1 << vb)
        g = []
        for v in range(1 << vb):
            if f[v]:
                g.append([f[v] + add, [v]])
        if len(g) == 1:
            N[g[0][1][0]] = 1
        while len(g) > 1:
            a = 0
            for k in range(len(g)):
                if g[k][0] < g[a][0]:
                    a = k
            b = 1 if a == 0 else 0
            for k in range(len(g)):
                if k != a and g[k][0] < g[b][0]:
                    b = k
            for v in g[a][1] + g[b][1]:
                N[v] += 1
            h = []
            for k in range(len(g)):
                if k != a and k != b:
                    h.append(g[k])
            h.append([g[a][0] + g[b][0], g[a][1] + g[b][1]])
            g = h
        if max(N) <= 15:
            break
        add = max(1, max(f) >> 12)
    C = [0] * (1 << vb)
    n = 0
    for v in N:
        n += v > 0
    put(n, 8)
    code = -1
    prev = 0
    for l in range(1, 16):
        for v in range(1 << vb):
            if N[v] == l:
                put(l, 4)
                put(v, vb)
                code = (code + 1) << (l - prev)
                prev = l
                C[v] = code
    return [C, N]
pack = []
r = []
for i in range(16384):
    a = img[i - 2] // 85 if i % 128 > 1 else 0
    r.append(zz(img[i] // 85 - a))
t = table(r, 3)
for v in r:
    put(t[0][v], t[1][v])
`,
    packSha:'bcbdc706eed52729' },

  { id:'e3-11', from:'3-11', name:'儀表板', en:'The Dashboard', limit:20000000,
    holes:[
      { answer:`img[i] = min(255, max(0, p + 13 * e))
` },
    ],
    refs:[["img[i] = p + 13 * e\nif img[i] < 0:\n    img[i] = 0\nif img[i] > 255:\n    img[i] = 255\n"]],
    dec:`c = [0] * 66
s = []
for i in range(read(8)):
    c[read(4)] += 1
    s.append(read(8))
img = [0] * 16384
for i in range(16384):
    a = img[i - 1] if i % 128 else 0
    b = img[i - 128] if i >= 128 else 0
    d = img[i - 128 - 1] if i % 128 and i >= 128 else 0
    if d >= max(a, b):
        p = min(a, b)
    elif d <= min(a, b):
        p = max(a, b)
    else:
        p = a + b - d
    v = huffman(c, s)
    e = -(v + 1 >> 1) if v & 1 else v >> 1
    {0}
`,
    enc:``,
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def zz(e):
    return 2 * e if e >= 0 else -2 * e - 1
def table(vals, vb):
    f = [0] * (1 << vb)
    for v in vals:
        f[v] += 1
    add = 0
    while 1:
        N = [0] * (1 << vb)
        g = []
        for v in range(1 << vb):
            if f[v]:
                g.append([f[v] + add, [v]])
        if len(g) == 1:
            N[g[0][1][0]] = 1
        while len(g) > 1:
            a = 0
            for k in range(len(g)):
                if g[k][0] < g[a][0]:
                    a = k
            b = 1 if a == 0 else 0
            for k in range(len(g)):
                if k != a and g[k][0] < g[b][0]:
                    b = k
            for v in g[a][1] + g[b][1]:
                N[v] += 1
            h = []
            for k in range(len(g)):
                if k != a and k != b:
                    h.append(g[k])
            h.append([g[a][0] + g[b][0], g[a][1] + g[b][1]])
            g = h
        if max(N) <= 15:
            break
        add = max(1, max(f) >> 12)
    C = [0] * (1 << vb)
    n = 0
    for v in N:
        n += v > 0
    put(n, 8)
    code = -1
    prev = 0
    for l in range(1, 16):
        for v in range(1 << vb):
            if N[v] == l:
                put(l, 4)
                put(v, vb)
                code = (code + 1) << (l - prev)
                prev = l
                C[v] = code
    return [C, N]
pack = []
r = []
D = [0] * 16384
for i in range(16384):
    a = D[i - 1] if i % 128 else 0
    b = D[i - 128] if i >= 128 else 0
    d = D[i - 128 - 1] if i % 128 and i >= 128 else 0
    if d >= max(a, b):
        p = min(a, b)
    elif d <= min(a, b):
        p = max(a, b)
    else:
        p = a + b - d
    e = img[i] - p
    e = (e + 6) // 13 if e >= 0 else -((6 - e) // 13)
    D[i] = min(255, max(0, p + 13 * e))
    r.append(zz(e))
t = table(r, 8)
for v in r:
    put(t[0][v], t[1][v])
`,
    packSha:'a1a98ededabe5c8a' },

  { id:'e3-12', from:'3-12', name:'沒訊號的電視', en:'No Signal', limit:20000000,
    holes:[
      { answer:`a = T[k] + (T[h + k] + 1 >> 1)
C[2 * k * 128 + x] = a
C[2 * k * 128 + 128 + x] = a - T[h + k]
` },
      { answer:`a = T[k] + (T[h + k] + 1 >> 1)
C[y * 128 + 2 * k] = a
C[y * 128 + 2 * k + 1] = a - T[h + k]
` },
    ],
    dec:`def tab(m):
    c = [0] * 66
    s = []
    for i in range(read(8)):
        c[read(4)] += 1
        s.append(read(m))
    return [c, s]
R = tab(8)
V = tab(10)
Q = [1, 1, 1, 1, 3, 6, 11, 22]
C = [0] * 16384
Z = []
G = []
for l in range(8):
    n = 1 << l
    for y in range(n):
        for x in range(n):
            if max(y, x) >= n >> 1:
                Z.append(y * 128 + x)
                G.append(Q[l])
i = 0
while i < 16384:
    r = huffman(R[0], R[1])
    i += r
    if r < 255 and i < 16384:
        v = huffman(V[0], V[1])
        C[Z[i]] = G[i] * (-(v + 1 >> 1) if v & 1 else v >> 1)
        i += 1
n = 2
while n <= 128:
    h = n >> 1
    for x in range(n):
        T = []
        for y in range(n):
            T.append(C[y * 128 + x])
        for k in range(h):
            {0}
    for y in range(n):
        T = []
        for x in range(n):
            T.append(C[y * 128 + x])
        for k in range(h):
            {1}
    n = n * 2
img = []
for v in C:
    img.append(min(255, max(0, v)))
`,
    enc:``,
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def zz(e):
    return 2 * e if e >= 0 else -2 * e - 1
def table(vals, vb):
    f = [0] * (1 << vb)
    for v in vals:
        f[v] += 1
    add = 0
    while 1:
        N = [0] * (1 << vb)
        g = []
        for v in range(1 << vb):
            if f[v]:
                g.append([f[v] + add, [v]])
        if len(g) == 1:
            N[g[0][1][0]] = 1
        while len(g) > 1:
            a = 0
            for k in range(len(g)):
                if g[k][0] < g[a][0]:
                    a = k
            b = 1 if a == 0 else 0
            for k in range(len(g)):
                if k != a and g[k][0] < g[b][0]:
                    b = k
            for v in g[a][1] + g[b][1]:
                N[v] += 1
            h = []
            for k in range(len(g)):
                if k != a and k != b:
                    h.append(g[k])
            h.append([g[a][0] + g[b][0], g[a][1] + g[b][1]])
            g = h
        if max(N) <= 15:
            break
        add = max(1, max(f) >> 12)
    C = [0] * (1 << vb)
    n = 0
    for v in N:
        n += v > 0
    put(n, 8)
    code = -1
    prev = 0
    for l in range(1, 16):
        for v in range(1 << vb):
            if N[v] == l:
                put(l, 4)
                put(v, vb)
                code = (code + 1) << (l - prev)
                prev = l
                C[v] = code
    return [C, N]
pack = []
C = []
for v in img:
    C.append(v)
n = 128
while n >= 2:
    h = n >> 1
    for y in range(n):
        T = []
        for x in range(n):
            T.append(C[y * 128 + x])
        for k in range(h):
            C[y * 128 + k] = T[2 * k] + T[2 * k + 1] >> 1
            C[y * 128 + h + k] = T[2 * k] - T[2 * k + 1]
    for x in range(n):
        T = []
        for y in range(n):
            T.append(C[y * 128 + x])
        for k in range(h):
            C[k * 128 + x] = T[2 * k] + T[2 * k + 1] >> 1
            C[(h + k) * 128 + x] = T[2 * k] - T[2 * k + 1]
    n = h
Q = [1, 1, 1, 1, 3, 6, 11, 22]
R = []
V = []
z = 0
for l in range(8):
    n = 1 << l
    for y in range(n):
        for x in range(n):
            if max(y, x) >= n >> 1:
                c = C[y * 128 + x]
                q = (abs(c) + Q[l] // 2) // Q[l]
                if q == 0:
                    z += 1
                    if z == 255:
                        R.append(255)
                        V.append(-1)
                        z = 0
                else:
                    R.append(z)
                    V.append(2 * q - (c < 0))
                    z = 0
if z:
    R.append(z)
    V.append(-1)
U = []
for v in V:
    if v >= 0:
        U.append(v)
a = table(R, 8)
b = table(U, 10)
for k in range(len(R)):
    put(a[0][R[k]], a[1][R[k]])
    if V[k] >= 0:
        put(b[0][V[k]], b[1][V[k]])
`,
    packSha:'7ba09cbed5e34384' },

  { id:'e3-13', from:'3-13', name:'彩色圖表', en:'The Chart', limit:20000000,
    holes:[
      { answer:`P.append([read(8), read(8), read(8)])
` },
      { answer:`img.append(P[huffman(c, s)])
` },
    ],
    dec:`#zh 溫室寄來的。
#en From the greenhouse.
P = []
for i in range(read(5)):
    {0}
c = [0] * 66
s = []
for i in range(read(8)):
    c[read(4)] += 1
    s.append(read(5))
img = []
for i in range(16384):
    {1}
`,
    enc:``,
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def zz(e):
    return 2 * e if e >= 0 else -2 * e - 1
def table(vals, vb):
    f = [0] * (1 << vb)
    for v in vals:
        f[v] += 1
    add = 0
    while 1:
        N = [0] * (1 << vb)
        g = []
        for v in range(1 << vb):
            if f[v]:
                g.append([f[v] + add, [v]])
        if len(g) == 1:
            N[g[0][1][0]] = 1
        while len(g) > 1:
            a = 0
            for k in range(len(g)):
                if g[k][0] < g[a][0]:
                    a = k
            b = 1 if a == 0 else 0
            for k in range(len(g)):
                if k != a and g[k][0] < g[b][0]:
                    b = k
            for v in g[a][1] + g[b][1]:
                N[v] += 1
            h = []
            for k in range(len(g)):
                if k != a and k != b:
                    h.append(g[k])
            h.append([g[a][0] + g[b][0], g[a][1] + g[b][1]])
            g = h
        if max(N) <= 15:
            break
        add = max(1, max(f) >> 12)
    C = [0] * (1 << vb)
    n = 0
    for v in N:
        n += v > 0
    put(n, 8)
    code = -1
    prev = 0
    for l in range(1, 16):
        for v in range(1 << vb):
            if N[v] == l:
                put(l, 4)
                put(v, vb)
                code = (code + 1) << (l - prev)
                prev = l
                C[v] = code
    return [C, N]
K = 9
n = len(img) // 3
def far(c, j):
    return (img[3 * j] - c[0]) ** 2 + (img[3 * j + 1] - c[1]) ** 2 + (img[3 * j + 2] - c[2]) ** 2
P = [[img[0], img[1], img[2]]]
while len(P) < K:
    b = 0
    bd = -1
    for j in range(0, n, 5):
        d = far(P[0], j)
        for c in P:
            d = min(d, far(c, j))
        if d > bd:
            bd = d
            b = j
    P.append([img[3 * b], img[3 * b + 1], img[3 * b + 2]])
for it in range(11):
    S = []
    for c in P:
        S.append([0, 0, 0, 0])
    L = []
    for j in range(n):
        b = 0
        for k in range(K):
            if far(P[k], j) < far(P[b], j):
                b = k
        L.append(b)
        s = S[b]
        for t in range(3):
            s[t] += img[3 * j + t]
        s[3] += 1
    for k in range(K):
        s = S[k]
        if s[3] and it < 10:
            P[k] = [(s[0] + s[3] // 2) // s[3], (s[1] + s[3] // 2) // s[3], (s[2] + s[3] // 2) // s[3]]
pack = []
put(K, 5)
for c in P:
    for v in c:
        put(v, 8)
t = table(L, 5)
for v in L:
    put(t[0][v], t[1][v])
`,
    packSha:'95425b301983160d' },

  { id:'e3-14', from:'3-14', name:'地表的照片', en:'Surface Photo', limit:30000000, qv:3,   // 第一版是每個值量化，換成 DCT：舊的寫法和過關紀錄清掉
    holes:[
      { answer:`t = 1 << 25
for v in W:
    t += T[v * 8 + y] * G[v * 8 + x]
X[(by + y) * n + bx + x] = (t >> 26) + 128
` },
    ],
    dec:`def tab(m):
    c = [0] * 66
    s = []
    for i in range(read(8)):
        c[read(4)] += 1
        s.append(read(m))
    return [c, s]
R = tab(8)
V = tab(4)
K = [2896, 4017, 3784, 3406, 2896, 2276, 1567, 799]
T = []
for u in range(8):
    for x in range(8):
        m = (2 * x + 1) * u % 32
        if m > 16:
            m = 32 - m
        T.append(-K[16 - m] if m > 8 else K[m])
Z = []
for s in range(15):
    for k in range(s + 1):
        u = k if s % 2 else s - k
        if u < 8 and s - u < 8:
            Z.append((s - u) * 8 + u)
S = [0] * 196608
i = 0
while i < 196608:
    r = huffman(R[0], R[1])
    i += r
    if r < 255 and i < 196608:
        n = huffman(V[0], V[1])
        v = read(n)
        S[i] = v if v >> n - 1 else v + 1 - (1 << n)
        i += 1
Q = [32, 0]
P = []
b = 0
for p in range(3):
    n = 256
    a = Q[0]
    e = Q[0 + 1]
    X = [0] * (n * n)
    dc = 0
    for by in range(0, n, 8):
        for bx in range(0, n, 8):
            F = [0] * 64
            for k in range(64):
                F[Z[k]] = S[b * 64 + k]
            dc += F[0]
            F[0] = dc
            G = [0] * 64
            W = []
            for v in range(8):
                for u in range(8):
                    f = F[v * 8 + u] * (a + e * (u + v))
                    if f:
                        if W == [] or W[-1] != v:
                            W.append(v)
                        for x in range(8):
                            G[v * 8 + x] += T[u * 8 + x] * f
            for y in range(8):
                for x in range(8):
                    {0}
            b += 1
    P.append(X)
img = []
for i in range(65536):
    for p in range(3):
        img.append(min(255, max(0, P[p][i])))
`,
    enc:``,
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def zz(e):
    return 2 * e if e >= 0 else -2 * e - 1
def table(vals, vb):
    f = [0] * (1 << vb)
    for v in vals:
        f[v] += 1
    add = 0
    while 1:
        N = [0] * (1 << vb)
        g = []
        for v in range(1 << vb):
            if f[v]:
                g.append([f[v] + add, [v]])
        if len(g) == 1:
            N[g[0][1][0]] = 1
        while len(g) > 1:
            a = 0
            for k in range(len(g)):
                if g[k][0] < g[a][0]:
                    a = k
            b = 1 if a == 0 else 0
            for k in range(len(g)):
                if k != a and g[k][0] < g[b][0]:
                    b = k
            for v in g[a][1] + g[b][1]:
                N[v] += 1
            h = []
            for k in range(len(g)):
                if k != a and k != b:
                    h.append(g[k])
            h.append([g[a][0] + g[b][0], g[a][1] + g[b][1]])
            g = h
        if max(N) <= 15:
            break
        add = max(1, max(f) >> 12)
    C = [0] * (1 << vb)
    n = 0
    for v in N:
        n += v > 0
    put(n, 8)
    code = -1
    prev = 0
    for l in range(1, 16):
        for v in range(1 << vb):
            if N[v] == l:
                put(l, 4)
                put(v, vb)
                code = (code + 1) << (l - prev)
                prev = l
                C[v] = code
    return [C, N]
K = [2896, 4017, 3784, 3406, 2896, 2276, 1567, 799]
T = []
for u in range(8):
    for x in range(8):
        m = (2 * x + 1) * u % 32
        if m > 16:
            m = 32 - m
        T.append(-K[16 - m] if m > 8 else K[m])
Z = []
for s in range(15):
    for k in range(s + 1):
        u = k if s % 2 else s - k
        if u < 8 and s - u < 8:
            Z.append((s - u) * 8 + u)
pack = []
a = 32
d = a << 26
S = []
for p in range(3):
    dc = 0
    for by in range(0, 256, 8):
        for bx in range(0, 256, 8):
            H = []
            for y in range(8):
                for u in range(8):
                    h = 0
                    for x in range(8):
                        h += T[u * 8 + x] * (img[((by + y) * 256 + bx + x) * 3 + p] - 128)
                    H.append(h)
            F = [0] * 64
            for v in range(8):
                for u in range(8):
                    f = 0
                    for y in range(8):
                        f += T[v * 8 + y] * H[y * 8 + u]
                    q = (abs(f) + (d >> 1)) // d
                    F[v * 8 + u] = q if f >= 0 else -q
            for k in range(64):
                c = F[Z[k]]
                if k == 0:
                    c -= dc
                    dc = F[0]
                S.append(c)
R = []
V = []
z = 0
for c in S:
    if c == 0:
        z += 1
        if z == 255:
            R.append(255)
            V.append(0)
            z = 0
    else:
        R.append(z)
        V.append(c)
        z = 0
if z:
    R.append(z)
    V.append(0)
def cat(c):
    n = 0
    while abs(c) >> n:
        n += 1
    return n
N = []
for c in V:
    if c:
        N.append(cat(c))
A = table(R, 8)
B = table(N, 4)
for k in range(len(R)):
    put(A[0][R[k]], A[1][R[k]])
    c = V[k]
    if c:
        n = cat(c)
        put(B[0][n], B[1][n])
        put(c if c > 0 else c + (1 << n) - 1, n)
`,
    packSha:'9592212389a32e5d' },

  { id:'e3-15', from:'3-15', name:'掃描的簡報', en:'A Scanned Slide', limit:20000000,
    holes:[
      { answer:`t = L[y * 128 + x]
if t:
    img.append(P[t - 1])
else:
    j = (y >> 2) * 96 + (x >> 2) * 3
    img.append([G[j], G[j + 1], G[j + 2]])
` },
    ],
    dec:`P = []
for i in range(read(2)):
    P.append([read(8), read(8), read(8)])
c = [0] * 66
s = []
for i in range(read(8)):
    c[read(4)] += 1
    s.append(read(3))
L = [0] * 16384
i = 0
while i < 16384:
    t = huffman(c, s)
    for k in range(gamma()):
        L[i] = L[i - 128] if t == 0 else t - 1
        i += 1
G = []
for i in range(3072):
    G.append(read(8))
img = []
for y in range(128):
    for x in range(128):
        {0}
`,
    enc:``,
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def zz(e):
    return 2 * e if e >= 0 else -2 * e - 1
def table(vals, vb):
    f = [0] * (1 << vb)
    for v in vals:
        f[v] += 1
    add = 0
    while 1:
        N = [0] * (1 << vb)
        g = []
        for v in range(1 << vb):
            if f[v]:
                g.append([f[v] + add, [v]])
        if len(g) == 1:
            N[g[0][1][0]] = 1
        while len(g) > 1:
            a = 0
            for k in range(len(g)):
                if g[k][0] < g[a][0]:
                    a = k
            b = 1 if a == 0 else 0
            for k in range(len(g)):
                if k != a and g[k][0] < g[b][0]:
                    b = k
            for v in g[a][1] + g[b][1]:
                N[v] += 1
            h = []
            for k in range(len(g)):
                if k != a and k != b:
                    h.append(g[k])
            h.append([g[a][0] + g[b][0], g[a][1] + g[b][1]])
            g = h
        if max(N) <= 15:
            break
        add = max(1, max(f) >> 12)
    C = [0] * (1 << vb)
    n = 0
    for v in N:
        n += v > 0
    put(n, 8)
    code = -1
    prev = 0
    for l in range(1, 16):
        for v in range(1 << vb):
            if N[v] == l:
                put(l, 4)
                put(v, vb)
                code = (code + 1) << (l - prev)
                prev = l
                C[v] = code
    return [C, N]
def gam(n):
    z = 0
    while n >> z + 1:
        z += 1
    for i in range(z):
        pack.append(0)
    pack.append(1)
    put(n - (1 << z), z)
L = []
for i in range(16384):
    r = img[3 * i]
    g = img[3 * i + 1]
    b = img[3 * i + 2]
    L.append(0 if r < 225 else 1 if b > 150 else 2 if g > 150 else 3)
pack = []
put(3, 2)
for t in range(1, 4):
    s = [0, 0, 0, 0]
    for i in range(16384):
        if L[i] == t:
            for k in range(3):
                s[k] += img[3 * i + k]
            s[3] += 1
    for k in range(3):
        put((s[k] + s[3] // 2) // s[3], 8)
A = []
M = []
i = 0
while i < 16384:
    u = 0
    if i >= 128:
        while i + u < 16384 and L[i + u] == L[i + u - 128]:
            u += 1
    c = 0
    while i + c < 16384 and L[i + c] == L[i]:
        c += 1
    if u >= c:
        A.append(0)
        M.append(u)
        i += u
    else:
        A.append(L[i] + 1)
        M.append(c)
        i += c
t = table(A, 3)
for k in range(len(A)):
    put(t[0][A[k]], t[1][A[k]])
    gam(M[k])
for gy in range(32):
    for gx in range(32):
        s = [0, 0, 0, 0]
        for y in range(gy * 4, gy * 4 + 4):
            for x in range(gx * 4, gx * 4 + 4):
                if L[y * 128 + x] == 0:
                    for k in range(3):
                        s[k] += img[(y * 128 + x) * 3 + k]
                    s[3] += 1
        if s[3] == 0:
            for y in range(gy * 4, gy * 4 + 4):
                for x in range(gx * 4, gx * 4 + 4):
                    for k in range(3):
                        s[k] += img[(y * 128 + x) * 3 + k]
                    s[3] += 1
        for k in range(3):
            put((s[k] + s[3] // 2) // s[3], 8)
`,
    packSha:'19ef43ce25e5ac26' },

  { id:'e3-16', from:'3-16', name:'地表原照', en:'Raw Surface Image', limit:50000000,
    holes:[
      { answer:`Pr[k] += 2048 - Pr[k] >> 5
` },
      { answer:`Pr[k] -= Pr[k] >> 5
` },
      { answer:`q = 0
for t in T:
    if D > t:
` },
    ],
    dec:`Pr = [1024] * 200
S = [4294967295, 0, 5]
for i in range(5):
    S[1] = S[1] << 8 | pack[i]
def bit(k):
    r = S[0]
    b = (r >> 11) * Pr[k]
    if S[1] < b:
        S[0] = b
        {0}
        v = 0
    else:
        S[1] -= b
        S[0] = r - b
        {1}
        v = 1
    while S[0] < 16777216:
        S[0] = S[0] << 8
        S[1] = S[1] << 8 | pack[S[2]]
        S[2] += 1
    return v
def res(q):
    k = 0
    while k < 9 and bit(q * 10 + k):
        k += 1
    if k == 0:
        return 0
    v = 1
    for t in range(k - 1):
        v = v * 2 + bit(100 + k * 10 + t)
    return v
T = [5, 15, 25, 42, 60, 85, 140]
Sb = [0] * 128
Nb = [1] * 128
img = [0] * 65536
ew = 0
for y in range(256):
    for x in range(256):
        i = y * 256 + x
        w = img[i - 1] if x else 0
        ww = img[i - 2] if x > 1 else 0
        n = img[i - 256] if y else 0
        nn = img[i - 512] if y > 1 else 0
        nw = img[i - 257] if x and y else 0
        ne = img[i - 255] if y and x < 255 else 0
        nne = img[i - 511] if y > 1 and x < 255 else 0
        dh = abs(w - ww) + abs(n - nw) + abs(n - ne)
        dv = abs(w - nw) + abs(n - nn) + abs(ne - nne)
        if nw >= max(w, n):
            p = min(w, n)
        elif nw <= min(w, n):
            p = max(w, n)
        else:
            p = w + n - nw
        D = dh + dv + 2 * abs(ew)
        {2}
                q += 1
        v = res(q)
        ew = -(v + 1 >> 1) if v & 1 else v >> 1
        img[i] = p + ew
`,
    enc:``,
    encView:`Pr = [1024] * 200
E = [0, 4294967295, 0, 1]
pack = []
def shift():
    if E[0] < 4278190080 or E[0] >= 1 << 32:
        c = E[0] >> 32
        t = E[2]
        while E[3]:
            pack.append(t + c & 255)
            t = 255
            E[3] -= 1
        E[2] = E[0] >> 24 & 255
    E[3] += 1
    E[0] = (E[0] & 16777215) << 8
def bit(k, v):
    b = (E[1] >> 11) * Pr[k]
    if v:
        E[0] += b
        E[1] -= b
        Pr[k] -= Pr[k] >> 5
    else:
        E[1] = b
        Pr[k] += 2048 - Pr[k] >> 5
    while E[1] < 16777216:
        E[1] = E[1] << 8
        shift()
def res(q, v):
    k = 0
    while v >> k:
        k += 1
    for j in range(min(k + 1, 9)):
        bit(q * 10 + j, j < k)
    for t in range(k - 1):
        bit(100 + k * 10 + t, v >> k - 2 - t & 1)
T = [5, 15, 25, 42, 60, 85, 140]
ew = 0
for y in range(256):
    for x in range(256):
        i = y * 256 + x
        w = img[i - 1] if x else 0
        ww = img[i - 2] if x > 1 else 0
        n = img[i - 256] if y else 0
        nn = img[i - 512] if y > 1 else 0
        nw = img[i - 257] if x and y else 0
        ne = img[i - 255] if y and x < 255 else 0
        nne = img[i - 511] if y > 1 and x < 255 else 0
        dh = abs(w - ww) + abs(n - nw) + abs(n - ne)
        dv = abs(w - nw) + abs(n - nn) + abs(ne - nne)
        if nw >= max(w, n):
            p = min(w, n)
        elif nw <= min(w, n):
            p = max(w, n)
        else:
            p = w + n - nw
        D = dh + dv + 2 * abs(ew)
        q = 0
        for t in T:
            if D > t:
                q += 1
        ew = img[i] - p
        res(q, 2 * ew if ew >= 0 else -2 * ew - 1)
for i in range(5):
    shift()
`,
    packSha:'b26727b05b2234a9' },

  { id:'e3-17', from:'3-17', name:'桌面的截圖', en:'Desktop Screenshot', limit:50000000,
    holes:[
      { answer:`img[3 * i + 1] = D[3 * i + 1]
img[3 * i] = D[3 * i] + D[3 * i + 1]
img[3 * i + 2] = D[3 * i + 2] + D[3 * i + 1]
` },
    ],
    dec:`Pr = [1024] * 2530
S = [4294967295, 0, 5]
for i in range(5):
    S[1] = S[1] << 8 | pack[i]
def bit(k):
    r = S[0]
    b = (r >> 11) * Pr[k]
    if S[1] < b:
        S[0] = b
        Pr[k] += 2048 - Pr[k] >> 5
        v = 0
    else:
        S[1] -= b
        S[0] = r - b
        Pr[k] -= Pr[k] >> 5
        v = 1
    while S[0] < 16777216:
        S[0] = S[0] << 8
        S[1] = S[1] << 8 | pack[S[2]]
        S[2] += 1
    return v
def res(b):
    k = 0
    while k < 10 and bit(b + k):
        k += 1
    if k == 0:
        return 0
    v = 1
    for t in range(k - 1):
        v = v * 2 + bit(b + 10 + k * 8 + t)
    return v
def num(b):
    k = 0
    while bit(b + k):
        k += 1
    v = 1
    for t in range(k):
        v = v * 2 + bit(b + 20 + t)
    return v - 1
T = [2, 5, 10, 20, 40, 80, 160]
img = [0] * 196608
D = [0] * 196608
i = 0
m = 0
o = 0
f = 0
while i < 65536:
    if bit(2400 + m):
        if o == 0 or not bit(2402):
            dy = num(2410)
            v = num(2450)
            o = dy * 256 + (-(v + 1 >> 1) if v & 1 else v >> 1)
        for k in range(num(2490) + 1):
            for c in range(3):
                img[3 * i + c] = img[3 * (i - o) + c]
                D[3 * i + c] = D[3 * (i - o) + c]
            i += 1
        m = 1
    elif i % 256 and bit(2403 + f):
        for c in range(3):
            img[3 * i + c] = img[3 * i + c - 3]
            D[3 * i + c] = D[3 * i + c - 3]
        i += 1
        m = 0
        f = 1
    elif i > 255 and bit(2406 + f):
        for c in range(3):
            img[3 * i + c] = img[3 * i + c - 768]
            D[3 * i + c] = D[3 * i + c - 768]
        i += 1
        m = 0
        f = 2
    else:
        x = i % 256
        f = 0
        for c in (1, 0, 2):
            j = 3 * i + c
            a = D[j - 3] if x else 0
            b = D[j - 768] if i > 255 else 0
            d = D[j - 771] if x and i > 255 else 0
            if d >= max(a, b):
                p = min(a, b)
            elif d <= min(a, b):
                p = max(a, b)
            else:
                p = a + b - d
            if c == 1:
                e = abs(a - d) + abs(b - d)
                q = 0
                for t in T:
                    if e > t:
                        q += 1
            v = res((c * 8 + q) * 100)
            D[j] = p + (-(v + 1 >> 1) if v & 1 else v >> 1)
        {0}
        i += 1
        m = 0
`,
    enc:``,
    encView:`Pr = [1024] * 2530
E = [0, 4294967295, 0, 1]
pack = []
def shift():
    if E[0] < 4278190080 or E[0] >= 1 << 32:
        c = E[0] >> 32
        t = E[2]
        while E[3]:
            pack.append(t + c & 255)
            t = 255
            E[3] -= 1
        E[2] = E[0] >> 24 & 255
    E[3] += 1
    E[0] = (E[0] & 16777215) << 8
def bit(k, v):
    b = (E[1] >> 11) * Pr[k]
    if v:
        E[0] += b
        E[1] -= b
        Pr[k] -= Pr[k] >> 5
    else:
        E[1] = b
        Pr[k] += 2048 - Pr[k] >> 5
    while E[1] < 16777216:
        E[1] = E[1] << 8
        shift()
def res(b, v):
    k = 0
    while v >> k:
        k += 1
    for j in range(min(k + 1, 10)):
        bit(b + j, j < k)
    for t in range(k - 1):
        bit(b + 10 + k * 8 + t, v >> k - 2 - t & 1)
D = []
for i in range(196608):
    D.append(img[i] if i % 3 == 1 else img[i] - img[i - i % 3 + 1])
def same(i, j):
    return img[3 * i] == img[3 * j] and img[3 * i + 1] == img[3 * j + 1] and img[3 * i + 2] == img[3 * j + 2]
T = [2, 5, 10, 20, 40, 80, 160]
f = 0
for i in range(65536):
    bit(2400, 0)
    if i % 256:
        bit(2403 + f, same(i, i - 1))
        if same(i, i - 1):
            f = 1
            continue
    if i > 255:
        bit(2406 + f, same(i, i - 256))
        if same(i, i - 256):
            f = 2
            continue
    x = i % 256
    f = 0
    for c in (1, 0, 2):
        j = 3 * i + c
        a = D[j - 3] if x else 0
        b = D[j - 768] if i > 255 else 0
        d = D[j - 771] if x and i > 255 else 0
        if d >= max(a, b):
            p = min(a, b)
        elif d <= min(a, b):
            p = max(a, b)
        else:
            p = a + b - d
        if c == 1:
            e = abs(a - d) + abs(b - d)
            q = 0
            for t in T:
                if e > t:
                    q += 1
        e = D[j] - p
        res((c * 8 + q) * 100, 2 * e if e >= 0 else -2 * e - 1)
for i in range(5):
    shift()
`,
    packSha:'b6ab4743ffa3952a' },

  { id:'e3-18', from:'3-18', name:'空拍的地面', en:'From Above', limit:50000000,
    holes:[
      { answer:`t = 1 << 25
for v in W:
    t += T[v * 8 + y] * G[v * 8 + x]
` },
    ],
    dec:`#zh 家鄉，從上面看。
#en home, from above.
Pr = [1024] * 600
S = [4294967295, 0, 5]
for i in range(5):
    S[1] = S[1] << 8 | pack[i]
def bit(k):
    r = S[0]
    b = (r >> 11) * Pr[k]
    if S[1] < b:
        S[0] = b
        Pr[k] += 2048 - Pr[k] >> 5
        v = 0
    else:
        S[1] -= b
        S[0] = r - b
        Pr[k] -= Pr[k] >> 5
        v = 1
    while S[0] < 16777216:
        S[0] = S[0] << 8
        S[1] = S[1] << 8 | pack[S[2]]
        S[2] += 1
    return v
def num(b):
    k = 0
    while bit(b + k):
        k += 1
    v = 1
    for t in range(k):
        v = v * 2 + bit(b + 20 + t)
    return v - 1
K = [2896, 4017, 3784, 3406, 2896, 2276, 1567, 799]
T = []
for u in range(8):
    for x in range(8):
        m = (2 * x + 1) * u % 32
        if m > 16:
            m = 32 - m
        T.append(-K[16 - m] if m > 8 else K[m])
Z = []
for s in range(15):
    for k in range(s + 1):
        u = k if s % 2 else s - k
        if u < 8 and s - u < 8:
            Z.append((s - u) * 8 + u)
Q = [18, 1, 10, 2]
P = []
for p in range(3):
    n = 256 if p == 0 else 128
    a = Q[2 * (p > 0)]
    e = Q[2 * (p > 0) + 1]
    g = 300 * (p > 0)
    R = [0] * (n * n)
    for by in range(0, n, 8):
        for bx in range(0, n, 8):
            s = 8
            for k in range(8):
                s += R[(by - 1) * n + bx + k] if by else 128
                s += R[(by + k) * n + bx - 1] if bx else 128
            s = s >> 4
            F = [0] * 64
            if bit(g + 20):
                k = 0
                while k < 64:
                    if bit(g + 30 + k):
                        v = num(g + 100) + 1
                        F[Z[k]] = -v if bit(g + 98) else v
                        if k == 63 or bit(g + 150 + k):
                            k = 64
                    k += 1
            G = [0] * 64
            W = []
            for v in range(8):
                for u in range(8):
                    f = F[v * 8 + u] * (a + e * (u + v))
                    if f:
                        if W == [] or W[-1] != v:
                            W.append(v)
                        for x in range(8):
                            G[v * 8 + x] += T[u * 8 + x] * f
            for y in range(8):
                for x in range(8):
                    q = s
                    {0}
                    R[(by + y) * n + bx + x] = min(255, max(0, q + (t >> 26)))
    P.append(R)
img = []
for y in range(256):
    for x in range(256):
        L = P[0][y * 256 + x]
        c = P[1][(y >> 1) * 128 + (x >> 1)] - 128
        d = P[2][(y >> 1) * 128 + (x >> 1)] - 128
        img.append(min(255, max(0, L + (91881 * d >> 16))))
        img.append(min(255, max(0, L - (22554 * c + 46802 * d >> 16))))
        img.append(min(255, max(0, L + (116130 * c >> 16))))
`,
    enc:``,
    encView:`Pr = [1024] * 600
E = [0, 4294967295, 0, 1]
pack = []
def shift():
    if E[0] < 4278190080 or E[0] >= 1 << 32:
        c = E[0] >> 32
        t = E[2]
        while E[3]:
            pack.append(t + c & 255)
            t = 255
            E[3] -= 1
        E[2] = E[0] >> 24 & 255
    E[3] += 1
    E[0] = (E[0] & 16777215) << 8
def bit(k, v):
    b = (E[1] >> 11) * Pr[k]
    if v:
        E[0] += b
        E[1] -= b
        Pr[k] -= Pr[k] >> 5
    else:
        E[1] = b
        Pr[k] += 2048 - Pr[k] >> 5
    while E[1] < 16777216:
        E[1] = E[1] << 8
        shift()
def num(b, v):
    v += 1
    k = 0
    while v >> k + 1:
        k += 1
    for j in range(k):
        bit(b + j, 1)
    bit(b + k, 0)
    for t in range(k):
        bit(b + 20 + t, v >> k - 1 - t & 1)
K = [2896, 4017, 3784, 3406, 2896, 2276, 1567, 799]
T = []
for u in range(8):
    for x in range(8):
        m = (2 * x + 1) * u % 32
        if m > 16:
            m = 32 - m
        T.append(-K[16 - m] if m > 8 else K[m])
Z = []
for s in range(15):
    for k in range(s + 1):
        u = k if s % 2 else s - k
        if u < 8 and s - u < 8:
            Z.append((s - u) * 8 + u)
Y = []
for i in range(65536):
    Y.append(299 * img[3 * i] + 587 * img[3 * i + 1] + 114 * img[3 * i + 2])
U = [0] * 16384
V = [0] * 16384
for i in range(65536):
    j = (i >> 9) * 128 + (i % 256 >> 1)
    r = img[3 * i]
    g = img[3 * i + 1]
    b = img[3 * i + 2]
    U[j] += 500000 * b - 168736 * r - 331264 * g + 128000000
    V[j] += 500000 * r - 418688 * g - 81312 * b + 128000000
Q = [18, 1, 10, 2]
for p in range(3):
    n = 256 if p == 0 else 128
    X = [Y, U, V][p]
    M = 1000 if p == 0 else 4000000
    a = Q[2 * (p > 0)]
    e = Q[2 * (p > 0) + 1]
    g = 300 * (p > 0)
    R = [0] * (n * n)
    for by in range(0, n, 8):
        for bx in range(0, n, 8):
            A = []
            for k in range(8):
                A.append(R[(by - 1) * n + bx + k] if by else 128)
            L = []
            for k in range(8):
                L.append(R[(by + k) * n + bx - 1] if bx else 128)
            s = 8
            for k in range(8):
                s += A[k] + L[k]
            s = s >> 4
            H = []
            for y in range(8):
                for u in range(8):
                    h = 0
                    for x in range(8):
                        h += T[u * 8 + x] * (X[(by + y) * n + bx + x] - M * s)
                    H.append(h)
            F = [0] * 64
            for v in range(8):
                for u in range(8):
                    f = 0
                    for y in range(8):
                        f += T[v * 8 + y] * H[y * 8 + u]
                    d = M * (a + e * (u + v)) << 26
                    q = (abs(f) + (d >> 1)) // d
                    F[v * 8 + u] = q if f >= 0 else -q
            last = -1
            for k in range(64):
                if F[Z[k]]:
                    last = k
            bit(g + 20, last >= 0)
            for k in range(last + 1):
                c = F[Z[k]]
                bit(g + 30 + k, c != 0)
                if c:
                    num(g + 100, abs(c) - 1)
                    bit(g + 98, c < 0)
                    if k < 63:
                        bit(g + 150 + k, k == last)
            G = [0] * 64
            W = []
            for v in range(8):
                for u in range(8):
                    f = F[v * 8 + u] * (a + e * (u + v))
                    if f:
                        if W == [] or W[-1] != v:
                            W.append(v)
                        for x in range(8):
                            G[v * 8 + x] += T[u * 8 + x] * f
            for y in range(8):
                for x in range(8):
                    t = 1 << 25
                    for v in W:
                        t += T[v * 8 + y] * G[v * 8 + x]
                    R[(by + y) * n + bx + x] = min(255, max(0, s + (t >> 26)))
for i in range(5):
    shift()
`,
    packSha:'13f55587eba05777' },

  { id:'e4-1', from:'4-1', name:'兩張星空', en:'Two Skies', limit:10000000,
    holes:[
      { answer:`b = a + []
for j in range(read(3)):
    i = read(14)
    b[i] = read(8)
` },
    ],
    dec:`def sky():
    f = [0] * 16384
    i = -1
    for j in range(read(10)):
        i += gamma()
        f[i] = read(8)
    return f
a = sky()
{0}
img = [a, b]
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def gamma(n):
    z = 0
    while n >> z + 1:
        z += 1
    for i in range(z):
        pack.append(0)
    pack.append(1)
    put(n - (1 << z), z)
def sky(f):
    n = 0
    for v in f:
        n += v > 0
    put(n, 10)
    last = -1
    for i in range(16384):
        if f[i]:
            gamma(i - last)
            put(f[i], 8)
            last = i
pack = []
a = img[0]
b = img[1]
sky(a)
d = []
for i in range(16384):
    if a[i] != b[i]:
        d.append(i)
put(len(d), 3)
for i in d:
    put(i, 14)
    put(b[i], 8)
`,
    packSha:'07d169407905dc77' },

  { id:'e4-2', from:'4-2', name:'掠過地表', en:'A Pass over the Surface', limit:10000000,
    holes:[
      { answer:`k = (y + j) * 128 + x + i
if C[k] < 0:
    C[k] = read(8)
` },
    ],
    dec:`C = [-1] * 16384
x = read(7)
y = read(7)
img = []
for t in range(12):
    if t:
        x += read(3) - 3
        y += read(3) - 3
    f = []
    for j in range(64):
        for i in range(64):
            {0}
            f.append(C[k])
    img.append(f)
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def shift(a, b):
    for dy in range(-3, 5):
        for dx in range(-3, 5):
            bad = 0
            for y in range(max(0, -dy), min(64, 64 - dy)):
                for x in range(max(0, -dx), min(64, 64 - dx)):
                    if b[y * 64 + x] != a[(y + dy) * 64 + x + dx]:
                        bad = 1
                        break
                if bad:
                    break
            if not bad:
                return [dx, dy]
    return []
T = len(img)
S = [[0, 0]]
X = [0]
Y = [0]
for t in range(1, T):
    s = shift(img[t - 1], img[t])
    S.append(s)
    X.append(X[t - 1] + s[0])
    Y.append(Y[t - 1] + s[1])
x0 = 1 - min(X)
y0 = 1 - min(Y)
pack = []
put(x0, 7)
put(y0, 7)
C = [-1] * 16384
for t in range(T):
    if t:
        put(S[t][0] + 3, 3)
        put(S[t][1] + 3, 3)
    for j in range(64):
        for i in range(64):
            k = (y0 + Y[t] + j) * 128 + x0 + X[t] + i
            if C[k] < 0:
                C[k] = img[t][j * 64 + i]
                put(C[k], 8)
`,
    packSha:'786bd4a8c4be069b' },

  { id:'e4-3', from:'4-3', name:'窗外飄過的石頭', en:'Rocks Drifting By', limit:10000000,
    holes:[
      { answer:`for y in range(q[5]):
    for x in range(q[4]):
        X = q[0] + q[2] * t + x
        Y = q[1] + q[3] * t + y
        v = q[6][y * q[4] + x]
        if v and 0 <= X < 64 and 0 <= Y < 64:
            f[Y * 64 + X] = v
` },
    ],
    dec:`bg = []
for i in range(4096):
    bg.append(read(8))
S = []
for j in range(3):
    q = [read(7) - 16, read(7) - 16, read(4) - 8, read(4) - 8, read(4), read(4)]
    g = []
    for i in range(q[4] * q[5]):
        g.append(read(8))
    q.append(g)
    S.append(q)
img = []
for t in range(16):
    f = bg + []
    for q in S:
        {0}
    img.append(f)
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
S = [[-6, 8, 5, 1, 12, 10], [66, 30, -4, 1, 9, 9], [20, -10, 1, 5, 14, 11]]
T = len(img)
bg = []
for i in range(4096):
    n = [0] * 256
    for f in img:
        n[f[i]] += 1
    m = 0
    for v in range(256):
        if n[v] > n[m]:
            m = v
    bg.append(m)
top = []
for t in range(T):
    top.append([0] * 4096)
for j in range(len(S) - 1, -1, -1):
    q = S[j]
    g = []
    for y in range(q[5]):
        for x in range(q[4]):
            seen = []
            for t in range(T):
                X = q[0] + q[2] * t + x
                Y = q[1] + q[3] * t + y
                if 0 <= X < 64 and 0 <= Y < 64 and not top[t][Y * 64 + X]:
                    seen.append(img[t][Y * 64 + X])
            v = seen[0] if seen and min(seen) == max(seen) else 0
            g.append(v)
            if v:
                for t in range(T):
                    X = q[0] + q[2] * t + x
                    Y = q[1] + q[3] * t + y
                    if 0 <= X < 64 and 0 <= Y < 64:
                        top[t][Y * 64 + X] = 1
    q.append(g)
pack = []
for v in bg:
    put(v, 8)
for q in S:
    put(q[0] + 16, 7)
    put(q[1] + 16, 7)
    put(q[2] + 8, 4)
    put(q[3] + 8, 4)
    put(q[4], 4)
    put(q[5], 4)
    for v in q[6]:
        put(v, 8)
`,
    packSha:'ed4f171c086a19f9' },

  { id:'e4-4', from:'4-4', name:'雲與雲之間', en:'Between Clouds', limit:10000000,
    holes:[
      { answer:`a = img[-1]
m = []
for i in range(4096):
    m.append(a[i] + f[i] + 1 >> 1)
img.append(m)
` },
    ],
    dec:`img = []
for t in range(9):
    f = []
    for i in range(4096):
        f.append(read(8))
    if t:
        {0}
    img.append(f)
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
pack = []
for t in range(0, len(img), 2):
    for v in img[t]:
        put(v, 8)
`,
    packSha:'dc585e6843509b12' },

  { id:'e4-5', from:'4-5', name:'旅途剪影', en:'Scenes from the Journey', limit:10000000,
    holes:[
      { answer:`C = [-1] * 16384
x = read(6) + 1
y = read(6) + 1
` },
    ],
    dec:`img = []
for t in range(16):
    if read(1):
        {0}
    else:
        x += read(3) - 3
        y += read(3) - 3
    f = []
    for j in range(64):
        for i in range(64):
            k = (y + j) * 128 + x + i
            if C[k] < 0:
                C[k] = read(8)
            f.append(C[k])
    img.append(f)
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def shift(a, b):
    for dy in range(-3, 5):
        for dx in range(-3, 5):
            bad = 0
            for y in range(max(0, -dy), min(64, 64 - dy)):
                for x in range(max(0, -dx), min(64, 64 - dx)):
                    if b[y * 64 + x] != a[(y + dy) * 64 + x + dx]:
                        bad = 1
                        break
                if bad:
                    break
            if not bad:
                return [dx, dy]
    return []
T = len(img)
K = [1]
S = [[0, 0]]
X = [0]
Y = [0]
for t in range(1, T):
    s = shift(img[t - 1], img[t])
    if s:
        K.append(0)
        S.append(s)
        X.append(X[t - 1] + s[0])
        Y.append(Y[t - 1] + s[1])
    else:
        K.append(1)
        S.append([0, 0])
        X.append(0)
        Y.append(0)
t = 0
while t < T:
    e = t + 1
    while e < T and not K[e]:
        e += 1
    x0 = 1
    y0 = 1
    for u in range(t, e):
        x0 = max(x0, 1 - X[u])
        y0 = max(y0, 1 - Y[u])
    for u in range(t, e):
        X[u] += x0
        Y[u] += y0
    t = e
pack = []
for t in range(T):
    put(K[t], 1)
    if K[t]:
        C = [-1] * 16384
        put(X[t] - 1, 6)
        put(Y[t] - 1, 6)
    else:
        put(S[t][0] + 3, 3)
        put(S[t][1] + 3, 3)
    for j in range(64):
        for i in range(64):
            k = (Y[t] + j) * 128 + X[t] + i
            if C[k] < 0:
                C[k] = img[t][j * 64 + i]
                put(C[k], 8)
`,
    packSha:'3384f164a4ecd338' },

  { id:'e4-6', from:'4-6', name:'條紋行星', en:'The Banded Planet', limit:10000000,
    holes:[
      { answer:`if not m and 0 <= x + dx < 64 and 0 <= y + dy < 64:
    f[y * 64 + x] = g[(y + dy) * 64 + x + dx]
else:
    f[y * 64 + x] = read(8)
` },
    ],
    dec:`f = []
for i in range(4096):
    f.append(read(8))
img = [f]
for t in range(15):
    g = img[t]
    f = [0] * 4096
    for by in range(0, 64, 8):
        for bx in range(0, 64, 8):
            dx = read(3) - 4
            dy = read(3) - 4
            m = read(1)
            for y in range(by, by + 8):
                for x in range(bx, bx + 8):
                    {0}
    img.append(f)
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def block(g, f, bx, by, n):
    best = [0, 0, 1, 64]
    for dy in range(-4, 4):
        for dx in range(-4, 4):
            bad = 0
            out = 0
            for y in range(by, by + 8):
                for x in range(bx, bx + 8):
                    if 0 <= x + dx < 64 and 0 <= y + dy < 64:
                        for c in range(n):
                            if g[((y + dy) * 64 + x + dx) * n + c] != f[(y * 64 + x) * n + c]:
                                bad = 1
                    else:
                        out += 1
                if bad:
                    break
            if not bad and out < best[3]:
                best = [dx, dy, 0, out]
    return best
def frame(g, f, n):
    for by in range(0, 64, 8):
        for bx in range(0, 64, 8):
            b = block(g, f, bx, by, n)
            put(b[0] + 4, 3)
            put(b[1] + 4, 3)
            put(b[2], 1)
            for y in range(by, by + 8):
                for x in range(bx, bx + 8):
                    if b[2] or not (0 <= x + b[0] < 64 and 0 <= y + b[1] < 64):
                        for c in range(n):
                            put(f[(y * 64 + x) * n + c], 8)
pack = []
for v in img[0]:
    put(v, 8)
for t in range(1, len(img)):
    frame(img[t - 1], img[t], 1)
`,
    packSha:'703a2aba55760d0b' },

  { id:'e4-7', from:'4-7', name:'慢慢飄過的地面', en:'Drifting Ground', limit:10000000,
    holes:[
      { answer:`if 0 <= X and X + u < 64 and 0 <= Y and Y + v < 64:
    p = g[Y * 64 + X] + g[Y * 64 + X + u] + g[(Y + v) * 64 + X] + g[(Y + v) * 64 + X + u] + 2 >> 2
    f.append(p + res())
else:
    f.append(read(8))
` },
    ],
    dec:`def res():
    v = gamma() - 1
    return -(v + 1 >> 1) if v & 1 else v >> 1
f = []
for i in range(4096):
    f.append(read(8))
img = [f]
for t in range(15):
    g = img[t]
    dx = read(3) - 4
    dy = read(3) - 4
    f = []
    for y in range(64):
        Y = y + y + dy
        v = Y & 1
        Y = Y >> 1
        for x in range(64):
            X = x + x + dx
            u = X & 1
            X = X >> 1
            {0}
    img.append(f)
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def gamma(n):
    z = 0
    while n >> z + 1:
        z += 1
    for i in range(z):
        pack.append(0)
    pack.append(1)
    put(n - (1 << z), z)
def guess(g, x, y, dx, dy):
    X = x + x + dx
    Y = y + y + dy
    u = X & 1
    v = Y & 1
    X = X >> 1
    Y = Y >> 1
    if 0 <= X and X + u < 64 and 0 <= Y and Y + v < 64:
        return g[Y * 64 + X] + g[Y * 64 + X + u] + g[(Y + v) * 64 + X] + g[(Y + v) * 64 + X + u] + 2 >> 2
    return -1
pack = []
for v in img[0]:
    put(v, 8)
for t in range(1, len(img)):
    g = img[t - 1]
    f = img[t]
    best = []
    for dy in range(-4, 4):
        for dx in range(-4, 4):
            e = 0
            for y in range(8, 56, 3):
                for x in range(8, 56, 3):
                    e += abs(f[y * 64 + x] - guess(g, x, y, dx, dy))
            if not best or e < best[0]:
                best = [e, dx, dy]
    put(best[1] + 4, 3)
    put(best[2] + 4, 3)
    for y in range(64):
        for x in range(64):
            p = guess(g, x, y, best[1], best[2])
            if p < 0:
                put(f[y * 64 + x], 8)
            else:
                e = f[y * 64 + x] - p
                gamma(2 * e + 1 if e >= 0 else -2 * e)
`,
    packSha:'bc81a44698fe20fb' },

  { id:'e4-8', from:'4-8', name:'最後一段錄影', en:'The Last Recording', limit:20000000,
    holes:[
      { answer:`i = (y * 64 + x) * 3
if not m and 0 <= x + dx < 64 and 0 <= y + dy < 64:
    j = ((y + dy) * 64 + x + dx) * 3
    f[i] = g[j]
    f[i + 1] = g[j + 1]
    f[i + 2] = g[j + 2]
else:
    f[i] = read(8)
    f[i + 1] = read(8)
    f[i + 2] = read(8)
` },
    ],
    dec:`img = []
for t in range(16):
    if read(1):
        f = []
        for i in range(12288):
            f.append(read(8))
    else:
        g = img[t - 1]
        f = [0] * 12288
        for by in range(0, 64, 8):
            for bx in range(0, 64, 8):
                dx = read(3) - 4
                dy = read(3) - 4
                m = read(1)
                for y in range(by, by + 8):
                    for x in range(bx, bx + 8):
                        {0}
    img.append(f)
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def block(g, f, bx, by, n):
    best = [0, 0, 1, 64]
    for dy in range(-4, 4):
        for dx in range(-4, 4):
            bad = 0
            out = 0
            for y in range(by, by + 8):
                for x in range(bx, bx + 8):
                    if 0 <= x + dx < 64 and 0 <= y + dy < 64:
                        for c in range(n):
                            if g[((y + dy) * 64 + x + dx) * n + c] != f[(y * 64 + x) * n + c]:
                                bad = 1
                    else:
                        out += 1
                if bad:
                    break
            if not bad and out < best[3]:
                best = [dx, dy, 0, out]
    return best
def frame(g, f, n):
    for by in range(0, 64, 8):
        for bx in range(0, 64, 8):
            b = block(g, f, bx, by, n)
            put(b[0] + 4, 3)
            put(b[1] + 4, 3)
            put(b[2], 1)
            for y in range(by, by + 8):
                for x in range(bx, bx + 8):
                    if b[2] or not (0 <= x + b[0] < 64 and 0 <= y + b[1] < 64):
                        for c in range(n):
                            put(f[(y * 64 + x) * n + c], 8)
pack = []
for t in range(len(img)):
    k = t == 0
    if t:
        m = 0
        for by in range(0, 64, 8):
            for bx in range(0, 64, 8):
                m += block(img[t - 1], img[t], bx, by, 3)[2]
        k = m > 32
    put(k, 1)
    if k:
        for v in img[t]:
            put(v, 8)
    else:
        frame(img[t - 1], img[t], 3)
`,
    packSha:'7e020a6865eef116' },

  { id:'e5-1', from:'5-1', name:'泵浦', en:'The Pump', limit:5000000,
    holes:[
      { answer:`for i in range(16000):
    snd.append(w[i % n])
` },
    ],
    dec:`#zh 泵浦 B 今天也沒停。
#en Pump B didn't stop today either.
n = read(8)
k = read(3)
w = [read(8)]
for i in range(n - 1):
    z = rice(k)
    w.append(w[-1] + (z >> 1 if z % 2 == 0 else -(z + 1 >> 1)))
snd = []
{0}
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def zz(d):
    if d >= 0:
        return 2 * d
    return -2 * d - 1
def rice(z, k):
    for i in range(z >> k):
        pack.append(1)
    pack.append(0)
    put(z & ((1 << k) - 1), k)
def bestk(z):
    best = 0
    cost = -1
    for k in range(8):
        c = 0
        for v in z:
            c += (v >> k) + 1 + k
        if cost < 0 or c < cost:
            best = k
            cost = c
    return best
def same(p):
    for i in range(p, len(snd)):
        if snd[i] != snd[i - p]:
            return 0
    return 1
n = 1
while same(n) == 0:
    n += 1
z = []
for i in range(1, n):
    z.append(zz(snd[i] - snd[i - 1]))
k = bestk(z)
pack = []
put(n, 8)
put(k, 3)
put(snd[0], 8)
for v in z:
    rice(v, k)
`,
    packSha:'bb54cac9ec9b4ebf' },

  { id:'e5-2', from:'5-2', qv:3, name:'隆隆聲', en:'The Rumble', limit:12000000,
    holes:[
      { answer:`snd.append(v[j] + ((v[j + 1] - v[j]) * (i & 15) >> 4))
` },
    ],
    dec:`k = read(3)
v = [read(8)]
for j in range(1500):
    z = rice(k)
    v.append(v[-1] + (z >> 1 if z % 2 == 0 else -(z + 1 >> 1)))
snd = []
for i in range(24000):
    j = i >> 4
    {0}
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def zz(d):
    if d >= 0:
        return 2 * d
    return -2 * d - 1
def rice(z, k):
    for i in range(z >> k):
        pack.append(1)
    pack.append(0)
    put(z & ((1 << k) - 1), k)
def bestk(z):
    best = 0
    cost = -1
    for k in range(8):
        c = 0
        for v in z:
            c += (v >> k) + 1 + k
        if cost < 0 or c < cost:
            best = k
            cost = c
    return best
key = []
for j in range(1500):
    key.append(snd[16 * j])
key.append(snd[len(snd) - 1])
z = []
for j in range(1, len(key)):
    z.append(zz(key[j] - key[j - 1]))
k = bestk(z)
pack = []
put(k, 3)
put(key[0], 8)
for v in z:
    rice(v, k)
`,
    packSha:'68f8a0f0081fac39' },

  { id:'e5-3', from:'5-3', qv:3, name:'風扇', en:'The Fans', limit:12000000,
    holes:[
      { answer:`ph[j] += f[j]
v += a[j] * sin(ph[j] >> 13) + 16384 >> 15
` },
    ],
    dec:`f = []
a = []
ph = []
for m in range(3):
    b = read(9)
    for k in range(read(4)):
        f.append(b * (k + 1) * 4096 * 8192 // 8000)
        a.append(read(6))
        ph.append(0)
snd = []
for i in range(24000):
    v = 128
    for j in range(len(f)):
        {0}
    snd.append(v)
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
fans = [[114, [36, 20, 13, 9, 6, 4, 3, 2]], [257, [22, 12, 7, 4, 2]], [418, [14, 7, 4, 2]]]
pack = []
for f in fans:
    put(f[0], 9)
    put(len(f[1]), 4)
    for a in f[1]:
        put(a, 6)
`,
    packSha:'797627c9d894ce47' },

  { id:'e5-4', from:'5-4', qv:3, name:'追蹤音', en:'The Tracking Tone', limit:12000000,
    holes:[
      { answer:`ph += f[i >> 9] * 4096 * 8192 // 8000
` },
    ],
    dec:`#zh 殘差又跳了一下。
#en the residual jumped again.
k = read(3)
f = [read(11)]
for j in range(62):
    z = rice(k)
    f.append(f[-1] + (z >> 1 if z % 2 == 0 else -(z + 1 >> 1)))
snd = []
ph = 0
for i in range(32000):
    {0}
    snd.append(128 + (64 * sin(ph >> 13) + 16384 >> 15))
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
def zz(d):
    if d >= 0:
        return 2 * d
    return -2 * d - 1
def rice(z, k):
    for i in range(z >> k):
        pack.append(1)
    pack.append(0)
    put(z & ((1 << k) - 1), k)
def bestk(z):
    best = 0
    cost = -1
    for k in range(8):
        c = 0
        for v in z:
            c += (v >> k) + 1 + k
        if cost < 0 or c < cost:
            best = k
            cost = c
    return best
f = [1486, 1486, 1486, 1485, 1485, 1484, 1484, 1484, 1483, 1483, 1483, 1482, 1482, 1482, 1481, 1481, 1480, 1480, 1480, 1479, 1479, 1479, 1479, 1478, 1478, 1478, 1477, 1477, 1477, 1477, 1477, 1477, 1477, 1478, 1479, 1481, 1485, 1489, 1492, 1494, 1494, 1495, 1495, 1495, 1495, 1495, 1494, 1494, 1494, 1494, 1493, 1493, 1493, 1492, 1492, 1492, 1491, 1491, 1491, 1490, 1490, 1490, 1489]
z = []
for j in range(1, len(f)):
    z.append(zz(f[j] - f[j - 1]))
k = bestk(z)
pack = []
put(k, 3)
put(f[0], 11)
for v in z:
    rice(v, k)
`,
    packSha:'c9cb9c25dee46214' },

  { id:'e5-5', from:'5-5', qv:3, name:'新歌', en:'The New Song', limit:40000000,
    holes:[
      { answer:`play(a + b + b + c + b + b, 1 - h)
` },
    ],
    dec:`snd = [128] * 96000
t = [0]
def play(s, h):
    for f, d in s:
        ph = 0
        for i in range(d):
            ph += f
            q = ph >> 13
            if h:
                snd[t[0]] += 28 * sin(q) + 14 * sin(2 * q) + 7 * sin(3 * q) + 16384 >> 15
            else:
                snd[t[0]] += 30 * sin(q) + 16384 >> 15
            t[0] += 1
def sect():
    s = []
    for j in range(read(3)):
        s.append([read(10) * 4096 * 8192 // 8000, read(3) * 2000])
    return s
for h in range(2):
    t[0] = 0
    a = sect()
    b = sect()
    c = sect()
    {0}
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
song = [[[[330, 1], [392, 1], [440, 2], [392, 1], [330, 1], [294, 2]], [[523, 2], [494, 1], [440, 1], [392, 2], [330, 1], [392, 1]], [[349, 1], [440, 1], [523, 2], [494, 1], [392, 1], [587, 2]]], [[[110, 2], [165, 2], [98, 2], [147, 2]], [[87, 2], [131, 2], [65, 2], [98, 2]], [[73, 2], [110, 2], [98, 2], [123, 2]]]]
pack = []
for part in song:
    for s in part:
        put(len(s), 3)
        for n in s:
            put(n[0], 10)
            put(n[1], 3)
`,
    packSha:'afdb1852dbad0aae' },

  { id:'e5-6', from:'5-6', qv:3, name:'琵琶', en:'The Pipa', limit:40000000,
    holes:[
      { answer:`v += g[k] * sin((k + 1) * (ph >> 13))
g[k] = g[k] * r[k] >> 16
` },
    ],
    dec:`#zh 子睿說下次會彈對。
#en Jerry says he'll get it right next time.
a = []
r = []
for k in range(6):
    a.append(read(5) << 11)
    r.append(65535 - read(8))
snd = []
C = []
for j in range(read(7)):
    f = read(10) * 4096 * 8192 // 8000
    d = read(3) * 800
    w = []
    for e in C:
        if e[0] == f and e[1] == d:
            w = e[2]
    if len(w) == 0:
        g = a + []
        ph = 0
        for i in range(d):
            ph += f
            v = 0
            for k in range(6):
                {0}
            w.append(128 + (v + (1 << 24) >> 25))
        C.append([f, d, w])
    snd += w
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
inst = [[18, 25], [14, 38], [10, 48], [7, 58], [4, 66], [3, 74]]
plucks = [[196, 6], [220, 2], [262, 2], [294, 2], [330, 2], [349, 2], [0, 4], [196, 6], [220, 2], [262, 2], [294, 2], [330, 2], [392, 2], [440, 1], [440, 1], [440, 1], [440, 1], [440, 1], [440, 1], [440, 1], [440, 1], [440, 1], [440, 1], [440, 1], [440, 1], [440, 1], [440, 1], [440, 1], [440, 1], [440, 2], [523, 4], [440, 2], [392, 2], [330, 2], [392, 4], [440, 2], [523, 4], [440, 2], [392, 2], [330, 2], [392, 4], [440, 2], [523, 4], [440, 2], [392, 2], [330, 2], [392, 2], [440, 2], [330, 1], [330, 1], [330, 1], [330, 1], [330, 1], [330, 1], [330, 1], [330, 1], [330, 1], [330, 1], [330, 1], [330, 1], [330, 1], [330, 1], [330, 1], [330, 1]]
pack = []
for h in inst:
    put(h[0], 5)
    put(h[1], 8)
put(len(plucks), 7)
for p in plucks:
    put(p[0], 10)
    put(p[1], 3)
`,
    packSha:'b38fed23c327bb5f' },

  { id:'e5-7', from:'5-7', name:'好幾座站', en:'Many Stations', limit:20000000,
    holes:[
      { answer:`if read(1):
    blk = []
    for i in range(492):
        blk.append(97 + read(6))
    blocks.append(blk)
else:
    blk = blocks[read(4)]
` },
    ],
    dec:`#zh 天線轉了一圈，哪個方向都有。
#en turned the antenna all the way round. it's in every direction.
snd = []
blocks = []
for ch in range(4):
    st = read(8)
    q = read(8)
    for k in range(12):
        snd += [97, st, q + k, 97 + read(6), 97 + read(6), 159, 128, 128]
        {0}
        snd += blk
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
seen = []
pack = []
for c in snd:
    put(c[1], 8)
    put(c[2], 8)
    for k in range(12):
        h = k * 500
        put(c[h + 3] - 97, 6)
        put(c[h + 4] - 97, 6)
        blk = []
        for i in range(h + 8, h + 500):
            blk.append(c[i])
        j = -1
        for i in range(len(seen)):
            if seen[i] == blk:
                j = i
        if j < 0:
            put(1, 1)
            for v in blk:
                put(v - 97, 6)
            seen.append(blk)
        else:
            put(0, 1)
            put(j, 4)
`,
    packSha:'2b542c90312a768b' },

  { id:'e5-9', from:'5-9', name:'歌聲', en:'The Singing Voice', limit:40000000,
    holes:[
      { answer:`g = g * F * F // isq((F * F - f * f) ** 2 + (f * BW[j]) ** 2)
` },
    ],
    dec:`#zh 別笑。
#en don't laugh.
AMP = 192
BW = [90, 110, 160]
def isq(x):
    if x < 2:
        return x
    r = x
    y = r + 1 >> 1
    while y < r:
        r = y
        y = r + x // r >> 1
    return r
def amps(hz, fm):
    out = []
    k = 1
    while k * hz <= 3900:
        f = k * hz
        g = AMP << 24
        for j in range(3):
            F = fm[j]
            {0}
        out.append(g // isq(k << 24) >> 17)
        k += 1
    return out
def sing(f, L, amp):
    ph = 0
    vp = 0
    for i in range(L):
        vp += 23069
        dq = min(1600, max(0, i - 1600))
        ph += f + f * dq * sin(vp >> 13) // 4369066667
        e = min(240, i, (L - i) * 3 // 4)
        v = 0
        q = ph >> 13
        for k in range(len(amp)):
            v += amp[k] * sin((k + 1) * q)
        snd[t[0]] = 128 + (v * e // 240 + 32768 >> 16)
        t[0] += 1
def pluck(f, L):
    g = a + []
    ph = 0
    for i in range(L):
        ph += f
        v = 0
        for k in range(3):
            v += g[k] * sin((k + 1) * (ph >> 13))
            g[k] = g[k] * r[k] >> 16
        snd[t[0]] += v + (1 << 24) >> 25
        t[0] += 1
a = []
r = []
for k in range(3):
    a.append(read(5) << 11)
    r.append(65535 - read(8))
fms = []
for v in range(5):
    fm = []
    for j in range(3):
        fm.append(read(12))
    fms.append(fm)
snd = []
t = [0]
for j in range(read(5)):
    hz = read(10)
    L = read(3) * 3200
    amp = amps(hz, fms[read(3)])
    snd += [0] * L
    sing(hz * 4096 * 8192 // 8000, L, amp)
t[0] = 0
for j in range(read(5)):
    pluck(read(8) * 4096 * 8192 // 8000, 6400)
`,
    enc:'',
    encView:`def put(v, w):
    for i in range(w):
        pack.append(v >> (w - 1 - i) & 1)
inst = [[13, 15], [5, 24], [2, 31]]
formants = [[730, 1090, 2440], [530, 1840, 2480], [270, 2290, 3010], [570, 840, 2410], [300, 870, 2240]]
notes = [[220, 2, 0], [196, 1, 3], [165, 1, 4], [147, 4, 0], [165, 1, 2], [196, 1, 1], [220, 2, 0], [247, 2, 3], [196, 2, 4], [262, 2, 0], [247, 1, 2], [220, 1, 1], [196, 2, 3], [165, 2, 0], [147, 1, 4], [165, 1, 1], [196, 2, 2], [220, 4, 0]]
bass = [110, 82, 73, 87, 82, 98, 98, 82, 87, 110, 82, 110, 73, 98, 110, 110]
pack = []
for h in inst:
    put(h[0], 5)
    put(h[1], 8)
for v in formants:
    for F in v:
        put(F, 12)
put(len(notes), 5)
for n in notes:
    put(n[0], 10)
    put(n[1], 3)
    put(n[2], 3)
put(len(bass), 5)
for f in bass:
    put(f, 8)
`,
    packSha:'0a54d506aa98616a' },
];

// 把玩家寫的程式放進洞：洞那一行的縮排加到每一行前面（空行不加）
const easyFill = (L, fill, key) => L[key].replace(/^( *)\{(\d)\}$/gm, (_, ind, k) =>
  (fill[k] ?? '').replace(/\s+$/, '').split('\n').map(l => l.trim() ? ind + l : l).join('\n'));
