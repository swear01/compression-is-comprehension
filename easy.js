// 快速體驗：第零到三章，程式寫好一大半，核心演算法（第零章是那一題教的重點行）挖掉，玩家自己寫那幾行（不是填一個數字或選選項）。
// 資料借正式題目（from）。dec 是畫面上的 decoder，獨佔一行的 {k} 是第 k 個洞，玩家寫的程式會照那一行的縮排放進去；
// enc 是看不到的 encoder，pack 的格式固定。提示只寫成洞上方一兩行註解：#zh、#en 開頭的行只在那個語言顯示（判定時就是一般註解）。
// 第三章（圖片）的 encoder 太慢、也不是重點：enc 空著，pack 是題目給好的（作者二星解的 pack，3-14 換成每個值量化），
// 寫成 "寬度,個數,base64"（每個值固定寬度、高位在前；多筆時是共用加每筆一份的 list），easyPack 解開後交給 judge。
// 快速體驗沒有星數，輸出對了就過關。holes[k].answer 是作者的寫法，refs 是別的寫法，tools/easy_check.py 判定它們都要過關。
const EASY = [
  { id:'e0-1', from:'0-1', name:'第一則訊息', en:'The First Message', limit:5000000,
    holes:[
      { answer:`data = 'THIS IS GROUND CONTROL. IF YOU CAN READ THIS, YOU ARE READY.'
` },
    ],
    dec:`#zh data = 左邊那段文字
#en data = the text on the left
{0}
`,
    enc:`` },

  { id:'e0-2', from:'0-2', name:'船員名單', en:'The Crew List', limit:5000000,
    holes:[
      { answer:`line = '=' * 30 + '\\n'
` },
    ],
    dec:`#zh line = 一整排 = 再換行
#en line = a full row of = and a newline
{0}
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
    #zh 'BAY ' + 編號 s + ' ' + 第 i 個貨物 + 換行
    #en 'BAY ' + number s + ' ' + cargo i + newline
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
#zh 排 A–F × 號碼 1–8：'PANEL A1 OK\\n'
#en rows A–F × numbers 1–8: 'PANEL A1 OK\\n'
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
    #zh ' GO\\n' 還是 ' HOLD\\n'？
    #en ' GO\\n' or ' HOLD\\n'?
    {0}
`,
    enc:`` },

  { id:'e0-6', from:'0-6', name:'燃料加注', en:'Fuelling', limit:5000000,
    holes:[
      { answer:`return 'TANK ' + k + ': ' + what + ': FULL\\n'
` },
    ],
    dec:`def tank(k, what):
    #zh 回傳 'TANK k: what: FULL\\n'
    #en return 'TANK k: what: FULL\\n'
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
#zh pack：長度 (10) | 每個字 (5)
#en pack: length (10) | each char (5)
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
#zh 9 到 1，每個一行
#en 9 down to 1, one per line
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
    dec:`#zh pack：字母 (5) | 次數 (11)
#en pack: letter (5) | count (11)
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

  { id:'e1-2', from:'1-2', name:'轉一圈看到的星星', en:'Stars in One Turn', limit:1000000,
    holes:[
      { answer:`unit = []
for i in range(read(4)):
    unit.append(read(5))
t = read(7)
data = unit * t
` },
    ],
    dec:`#zh pack：m (4) | m 個字母 (5) | 圈數 (7)
#en pack: m (4) | m letters (5) | turns (7)
{0}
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
#zh pack：起點 (20) | 往後看幾個整數 (12)
#en pack: start (20) | how many integers to check (12)
#zh 數字之間放 10
#en put 10 between numbers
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
    dec:`D = "0123456789"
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
    #zh 每列：隔幾天 (2) | it (3) | it > 1 才有花費 (10)
    #en each row: days since last (2) | it (3) | expense (10) only if it > 1
    #zh it 0 = +45000，1 = −12000；算出 day、it、amt、bal
    #en it 0 = +45000, 1 = −12000; set day, it, amt, bal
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
#zh 把 1..n*n 填進 g[y * n + x]
#en fill 1..n*n into g[y * n + x]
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
    dec:`data = []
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
    #zh 從 b 算出下一張，放回 b
    #en compute the next b from b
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
    dec:`data = []
H = "0123456789abcdef"
A = ["Aquarius", "Aries", "Cancer", "Capricornus", "Cetus", "Gemini", "Leo", "Libra", "Ophiuchus", "Orion", "Pisces", "Sagittarius", "Scorpius", "Sextans", "Taurus", "Virgo"]
def two(v):
    data.append(H[v // 10] + H[v % 10])
def step(x):
    #zh xorshift32：13, 17, 5（左移後 & 4294967295）
    #en xorshift32: 13, 17, 5 (& 4294967295 after a left shift)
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
    #zh 斷不斷 (1) → 斷在第幾成 (4) | 每印一行前：秒 (2)
    #en breaks? (1) → at which tenth (4) | before each line: seconds (2)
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

  { id:'e1-9', from:'1-9', name:'圓周率背誦大賽', en:'The Pi Recitation Contest', limit:400000,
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
    dec:`data = []
p = 10 ** 1010
def f(x):
    #zh 回傳 p * arctan(1/x)
    #en return p * arctan(1/x)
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

  { id:'e1-10', from:'1-10', name:'來路不明的訊號', en:'A Signal from Nowhere', limit:1000000,
    holes:[
      { answer:`data = []
for i in range(1200):
    data.append(read(5))
` },
    ],
    dec:`#zh pack：1200 個符號 (5)
#en pack: 1200 symbols (5)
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
    dec:`def two(v):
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
#zh pack：年數 (6) | 第一年 (11) | 家人數 (2)
#en pack: years (6) | first year (11) | family size (2)
#zh 每人：月 (4) 日 (5) 縮寫 (5) (5) 歲 (6)
#en each: month (4) day (5) initials (5) (5) age (6)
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
#zh pack：字母表 8 × (5) | 長度 (11) | 每個字 (3)
#en pack: alphabet 8 × (5) | length (11) | each char (3)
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
#zh txt 每 3 個 byte → 4 個 B 裡的字
#en every 3 bytes of txt → 4 characters of B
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
    dec:`data = []
n = read(5)
for r in range(18):
    #zh 一段段長度 (5)，空白 (1)、# (2) 輪流，合計 n；每段 3 倍寬
    #en run lengths (5), space (1) and # (2) taking turns, summing to n; 3× wide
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
    #zh 數字 (17) → 十進位；換行 = 0，數字 d = d + 1
    #en number (17) → decimal; newline = 0, digit d = d + 1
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
#zh c[l] = 碼長 l 的個數；s = 照碼長排好的 i
#en c[l] = how many have length l; s = the i sorted by length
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
    dec:`data = []
t = []
for i in range(1 << 5):
    t.append(read(9))
#zh pack：字數 (11) | 每字：常用? (1) → t[(5)]，否則 (9)
#en pack: count (11) | each: common? (1) → t[(5)], else (9)
{0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
f = [0] * 429
for d in data:
    for x in d:
        f[x] += 1
used = [0] * 429
pos = [0] * 429
t = []
for j in range(1 << 5):
    b = 428
    for i in range(428):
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
#zh pack：地震數 (10) | 每次：q 個 1 + 0，r (5)
#en pack: quakes (10) | each: q ones + a 0, r (5)
#zh q * 32 + r 個 '.'，再 'E'
#en q * 32 + r dots, then 'E'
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
    #zh q 個 1 + 0，r (2)；x = q * 4 + r + 1；筆間 0
    #en q ones + a 0, r (2); x = q * 4 + r + 1; 0 between entries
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
    #zh 第一個 (6) | 個數 (4) | 之後每個：差 − 1 = (4)，每個 1 再 +16
    #en first (6) | count (4) | then each: gap − 1 = (4), +16 per 1
    #zh 「, 」= 2, 1
    #en ", " = 2, 1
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

  { id:'e2-10', from:'2-10', name:'第二天的下載', en:'The Next Day\'s Downloads', limit:1000000,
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
    #zh 每印一行前：時間動了? (1) → 秒 − 1 (5)；行尾 0
    #en before each line: clock moved? (1) → seconds − 1 (5); 0 ends a line
    #zh f = 斷在第幾成，只斷一次
    #en f = the tenth where it breaks, once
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
    dec:`data = []
n = read(11)
#zh 旗標 (1)：1 → 往回 (10)、長度 (6) + 3；0 → 一個字 (6)
#en flag (1): 1 → back (10), length (6) + 3; 0 → one char (6)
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
    dec:`data = []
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
    #zh x 或 y (1)、+1 或 −1 (1) | 掉血? (1) → (4) | 拿錢? (1) → (5) | 多道具? (1)
    #en x or y (1), +1 or −1 (1) | hp lost? (1) → (4) | gold? (1) → (5) | item? (1)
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
    dec:`data = []
S = '\\t eatosnilrh.wdympufb\\ncg,kIvTA\\rW:SxD8312qjROGLYCJ6NP0K'
C = [0, 0, 0, 2, 6, 4, 12, 3, 4, 7, 4, 12]
b = []
for z in range(2):
    m = len(b)
    #zh huffman(C, S)：'\\t' → 往回 (10)、長度 (6) + 4；'\\r' → 結束
    #en huffman(C, S): '\\t' → back (10), length (6) + 4; '\\r' → end
    {0}
for j in range(m, len(b)):
    data.append(b[j])
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
SY = '\\n ,.012368:ACDGIJKLNOPRSTWYabcdefghijklmnopqrstuvwxy'
S = '\\t eatosnilrh.wdympufb\\ncg,kIvTA\\rW:SxD8312qjROGLYCJ6NP0K'
C = [0, 0, 0, 2, 6, 4, 12, 3, 4, 7, 4, 12]
PRE = 'Dear Wei,\\n\\nDay 1 out here. \\n\\nShip report, the way you asked for it:\\nReactor: steady\\nOxygen: \\nGreenhouse: the sweet potatoes are taking over the \\nLink: clear\\n\\nSay hello to everyone at the lab, and tell them we still read every message they send. Write back when you can.\\n\\nYour friend,\\nTom\\nComms, Albatross\\n'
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
    dec:`data = []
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
    #zh h = 這個 bit 用哪組計數（0 或 2）
    #en h = which pair of counts this bit uses (0 or 2)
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
    #zh 更新計數
    #en update the counts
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
    dec:`data = []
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
    #zh 找 s、縮 [low, high]、c[s] += 4，舊 total > 126 就減半
    #en find s, shrink [low, high], c[s] += 4, halve if old total > 126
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

  { id:'e2-16', from:'2-16', name:'日本筆友的信', en:'Letter from a Pen Pal', limit:6000000,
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
    dec:`data = []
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
    #zh 選 base，total = Σ T[base + s] * 24 + 1
    #en pick base, total = Σ T[base + s] * 24 + 1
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
    #zh 更新
    #en update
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

  { id:'e2-17', from:'2-17', name:'同一段雜訊，收到十次', en:'The Same Noise, Ten Times', limit:1500000,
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
#zh 改動數 (6) | 每個：位置 (11) 種類 (2) 新字 (3)
#en edits (6) | each: position (11) kind (2) new value (3)
#zh 種類 0 換、1 插、2 刪（刪沒有新字）
#en kind 0 replace, 1 insert, 2 delete (no new value)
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
    dec:`data = []
Q = [0, 0, 0, 2, 8, 5, 4, 2, 2, 4]
R = '\\neailnorstchmpubdgyfkvwjqxz'
w = [''] * 30
for k in range(700):
    #zh 共用開頭 rice(1) | huffman(Q, R) 到換行
    #en shared prefix rice(1) | huffman(Q, R) up to a newline
    {0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
Q = [0, 0, 0, 2, 8, 5, 4, 2, 2, 4]
R = [0, 5, 1, 9, 12, 14, 15, 18, 19, 20, 3, 8, 13, 16, 21, 2, 4, 7, 25, 6, 11, 22, 23, 10, 17, 24, 26]
mode = "huffman(Q, R)"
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
                if mode == "huffman(Q, R)":
                    put(p, cd[word[x]], ln[word[x]])
                elif mode == "R[read(5)]":
                    put(p, pr[word[x]], 5)
                else:
                    rice(p, pr[word[x]], 2)
            if mode == "huffman(Q, R)":
                put(p, cd[0], ln[0])
            elif mode == "R[read(5)]":
                put(p, pr[0], 5)
            else:
                rice(p, pr[0], 2)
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
    dec:`data = []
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
    #zh 字 g 第 r 列第 c 行 = pack[35 * g + 5 * r + c]
    #en glyph g row r col c = pack[35 * g + 5 * r + c]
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
    dec:`data = []
Q = [0, 0, 0, 2, 7, 3, 9, 5, 4, 4, 15, 2]
R = [1, 39, 35, 42, 47, 48, 50, 51, 52, 38, 43, 45, 4, 37, 40, 41, 46, 49, 53, 55, 57, 3, 25, 33, 36, 44, 0, 24, 32, 54, 18, 19, 20, 21, 9, 13, 15, 16, 17, 22, 23, 26, 27, 28, 29, 30, 31, 34, 56, 5, 8]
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
    #zh 個數 rice(1) + 2 | 每個：差 − 1 = rice(4)；「, 」= 3, 1
    #en count rice(1) + 2 | each: gap − 1 = rice(4); ", " = 3, 1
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
Q = [0, 0, 0, 2, 7, 3, 9, 5, 4, 4, 15, 2]
R = [1, 39, 35, 42, 47, 48, 50, 51, 52, 38, 43, 45, 4, 37, 40, 41, 46, 49, 53, 55, 57, 3, 25, 33, 36, 44, 0, 24, 32, 54, 18, 19, 20, 21, 9, 13, 15, 16, 17, 22, 23, 26, 27, 28, 29, 30, 31, 34, 56, 5, 8]
mode = "huffman(Q, R)"
pr = [0] * 64
cd = [0] * 64
ln = [0] * 64
first = 0
k = 0
for L in range(1, 12):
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
    if mode == "huffman(Q, R)":
        put(p, cd[s], ln[s])
    elif mode == "R[read(6)]":
        put(p, pr[s], 6)
    else:
        put(p, s, 6)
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
#zh canonical Huffman：照 (L[b], b) 配碼 → C、Q、R，put(b, 8)、put(e, 5)
#en canonical Huffman: codes in (L[b], b) order → C, Q, R, put(b, 8), put(e, 5)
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
def gam(p, v):
    z = 0
    while (v >> (z + 1)) > 0:
        z += 1
    for i in range(z):
        p.append(0)
    p.append(1)
    put(p, v - (1 << z), z)
def rice(p, v, k):
    for i in range(v >> k):
        p.append(1)
    p.append(0)
    put(p, v % (1 << k), k)
ml = "rice(2) + 3"
lit = "huffman(Q, R)"
cap = 400
if ml == "read(5) + 3":
    cap = 34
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
            if ml == "gamma() + 2":
                gam(p, best - 2)
            elif ml == "rice(2) + 3":
                rice(p, best - 3, 2)
            else:
                put(p, best - 3, 5)
            put(p, bd - 1, 10)
            i += best
        else:
            p.append(0)
            if lit == "huffman(Q, R)":
                put(p, cd[t[i]], ln[t[i]])
            else:
                put(p, t[i], 7)
            i += 1
    pack.append(p)
` },

  { id:'e3-1', from:'3-1', name:'小小的船徽', en:'Tiny Badges', limit:5000000,
    holes:[
      { answer:`img.append(pack[y // 16 * 8 + x // 16])
` },
    ],
    dec:`img = []
for y in range(128):
    for x in range(128):
        #zh pack：每張 8×8 的小圖（64 個值）
        #en pack: one 8×8 picture per case (64 values)
        #zh 放大 16 倍：每 16×16 一格
        #en scale ×16: each 16×16 block is one value
        {0}
`,
    enc:``,
    pack:["0,0,", "8,64,AQEB//8BAQEBAf8vL/8BAQEB/y8v/wEBAf///////wH//8T//8T//wEB/////wEBAfgBAQEB+AH47PgBAfjs+A==", "6,64,AA1111AAA11LL11A11LLLL111LL11LL11L1111L111LLLL11A11LL11AAA1111AA", "8,64,AQEBAQEBAQEBAQH+AQEBAQEB/v7+AQEBAf7+8P7+AQEBAf7+/gEBkgEBAf4BAQGSAQEBAQEBkv4BkgEBAQGSAQ=="] },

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
            #zh 每點 1 bit：亮的是這一列字的顏色 c，暗的是 4
            #en 1 bit a pixel: lit is this text row's colour c, dark is 4
            {0}
`,
    enc:``,
    pack:"1,16400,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" },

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
            #zh 左上：黑白棋盤，一格 4×4（左上角那格是黑的 0）
            #en top-left: a black/white checkerboard of 4×4 squares (top-left square black, 0)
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
    pack:"1,1024,DVgNWA1YDVgNWA1YGUwZTPKn8qfms+azDVgNWPKn8qcNWA1Y8qfypw1YDVjms+az8qfypxlMGUwNWA1YDVgNWA1YDVgNWA1YDVgNWBlMGUzyp/Kn5rPmsw1YDVjyp/KnDVgNWPKn8qcNWA1Y5rPms/Kn8qcZTBlMDVgNWA1YDVg=" },

  { id:'e3-4', from:'3-4', name:'窗花', en:'Paper Cut', limit:5000000,
    holes:[
      { answer:`img.append(Q[min(y, 127 - y) * 64 + min(x, 127 - x)])
` },
    ],
    dec:`P = []
for i in range(8):
    P.append(read(8))
Q = []
for i in range(4096):
    Q.append(P[read(3)])
img = []
for y in range(128):
    for x in range(128):
        #zh 左右、上下對稱：Q 只存左上 64×64
        #en mirrored left-right and top-bottom: Q holds only the top-left 64×64
        {0}
`,
    enc:``,
    pack:"1,12352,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" },

  { id:'e3-5', from:'3-5', name:'兩張旗子', en:'Two Flags', limit:5000000,
    holes:[
      { answer:`c = read(8)
for k in range(gamma()):
    img.append(c)
` },
    ],
    dec:`img = []
while len(img) < 4096:
    #zh 一段 = 顏色 (8 bits) + 長度 gamma()
    #en one run = colour (8 bits) + length gamma()
    {0}
`,
    enc:``,
    pack:["0,0,", "1,2222,+AT/4ZLwaf4z4Bn/jS8Hf+U1C3+CqSCn+CymP/g5+AS/4b+AW/4Tpgb/4nEBT/hfEDf+CXEBJ/hymFf4NvgEf+HcQGX+Opgz/gnxAR/4dLy/4O8QMf4KPgd/gykh3+DI1Ef4OPgHX+b4E/4N5Id/gyphH+DiSGf4NDUGX+ONQcf4g1DH+Cg1BX/hX4N/g6kga/4s1Br/i5IEn+HMQGn+MxAef5PgF3+EjUE/+GcQV/g2NQ5/gkLwdf5jUEH+CDEBf/hGSCn+CwvBl/jpIJ/4LS8HH+Ipi/4O8QT/g3phf+DXEH/4MaYZ/g0kgR/4dxAV/4VNQXf4SLwSf4ckgc/55ILf4KqYEH+CDEDv+CM1Bh/hCSBx/iA=", "1,10880,+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviXw=="] },

  { id:'e3-6', from:'3-6', name:'幾何海報', en:'The Poster', limit:5000000,
    holes:[
      { answer:`c = P[read(3)]
for k in range(gamma()):
    img.append(c)
` },
    ],
    dec:`P = []
for i in range(8):
    P.append(read(8))
img = []
while len(img) < 16384:
    #zh 一段 = 調色盤編號 (3 bits) + 長度 gamma()
    #en one run = palette index (3 bits) + length gamma()
    {0}
`,
    enc:``,
    pack:"1,8326,Af/kL/g1p/ABUgsAFQgsAFQgsAFQgsB8JAEQgsBcNAEIgsDwRAEAgsCwTAPyCwcFQD4gsHBUA+ILMFwD0gswXAPSCvBkA8IK8GQDwgrwZAPCCvBkA8IK8GQDwgrwZAPCCpcGQJgRAIiCpcGQJgRAIiCpcGQJgRAIiCpLBcCoEQCIgqSwXAqBEAiIKk8FQLgRAIiGkJJ08FQLgRAIiGENJUTBMDIEQCIhZBEtFwRA2BEAiIVQTKR8NA+BFjQFSFEFTQnCVAQgRY0BUlY9BVjkYBCBFjQFSVjkF2NRgEIEWNAaY5BdjUYBCBFjQGmNQZYxGAQgRY0BpjUGWMRgLRYEWNAaY1BljEYC0WBFjQGmNQZYxGAtFgRY0BpjUGWMRgLRYEWNAaY1BljEYC0WBFjQGmNQZYxGAtFgRY0Bhj0GWMRgLRYEWNAXYQQZYxGAtFgRY0BZhJBdjUYC0WBFjQFWE0F2NRgLRYEWNAVYUQVY5GAtFgRY0BVhRBVjkYC0WBFjQFWFUE2PRgEIEWNAVYWQRYQRgEIEWNAVYYQ1hJGY4KBFjQFWGkJYURmOqgRY0BZg2RmMpIEcNAXYEWmgRw0BhgQ6eBHDQGmBAoiBHDQGmDKDaJgRw0BpgygyioEcNAaYMoMoqBHDQGmDLi6LgRw0AkQvgoouBHDQCNKiuCihXBQAjSorgooVwrigCJOiuCihbH4wAiTorgooWxOPAIk6K4KKF8uEACJOnIQY2DaGOEgCJOnIQY2DaF+EwCJOnIQY2DaFuFACJOnIQY2DaFeFQCJOnIQY2DaFOFgicBlOnIQY2DaE+FxIkBlKnIQY2DqEeGCLAYSpyEANg6hHhgiwGVpyEANg+j+GSLAapyEANg+juGiLD40CqchADYEKN4aIvhMHpyEANgRozhoieFwWnIQA2BKiuGyfhsOnIQA2BOieGxJeHQqchADYFabhwIrghpyEANgXpOHA+CMGIQA2BvhwLglBSEANgb4cHgnhCEIIBYG+HB4J4QhCCAWBvgRYyEIIAIOBGiIQggAg4EaIhCCACDgR5IQggAg4EeSEIIAIOBIIQggAg4EghCCACDyJ4PiEIIAICL4PiPggB8jeD0j4IAeI/g8I+CAHSEeDsj4IAdIR4OyPggB0hHg7I+CAHSEeDsj4IAdIR4OyPggB0hHg7I+CAHSEeDsj4IAdIR4OyPggB0hHg7I+CAHiP4PIFwHyN4PIGACAi+D2BgAhIng+gYALODuBkAt4OoGQDDg2gaAMuDSBoA84KYGwD3gngcAPeCeBwA+4JYHQD/gjgeAEDghAXoXAM+HQGaFwDThsBqhcA24XAcoXAOOEwHqFwDvjQCGhcAaaFwBpoXAGmhcAaaFwBpoXAGmhcAaaFwC0" },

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
    #zh 預測 a = 左邊那一點（每列開頭當 0）
    #en prediction a = the pixel to the left (0 at the start of a row)
    {0}
    v = huffman(c, s)
    #zh v 是 zigzag 過的差：0,1,2,3,4… → 0,-1,1,-2,2…
    #en v is the zigzagged difference: 0,1,2,3,4… → 0,-1,1,-2,2…
    {1}
`,
    enc:``,
    pack:"1,13966,XBACAFAGgFQDoCVASgtgIwNYRuBnBDgpwfAMgHQEZCEhKQnIVkLyJKClBuoBUEsLWGbDVhyw9Zps4WkLgVwi4dcQucXYLz16bAxgdwP4IcEWCXBNguwYYMcHOD7CRhNwnYUsLeGPDVh/xC4k8TuKjFli7xnY0MdWPDIVkMyQZMMmWTPJpk2yb5UsrmXbL1mCzFZlMy2ZgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8fjhETNVd5nPy/pAAAAAAAPx+nAiZmaqqu83vn5fzAAAAAAD/DxxpERMVNVVVd5eb35+H8oAAAAAP8vTtoiJmZqpuqu7vMze+fb5fxgAAAAH+/fjSIiZmqmrq6u8vMzN88+fh/IAAAAD/j39uBEzM1NVdXV3l5mZm98+fPw+n7oAAAB/z69+BExNTVVV1d3eXmZvN7558+fj9n7oAAAH/nr340RMTNTVVdXd3l5mZvN8758+fb4/T/CAAAH//r441pETE1NVVXV3d5eZm83vfPPnz5+Hy+n+AAAA/N7/HbWiIiZmqqquru8vMzM3ve+eefPt7fH5fpfugAAfm+j078a0iIiZmqqqq7u7zMzM3vfO+fPnz7fD5fZ6/aAAD/37fr37a1pEREzNVVVV3d3mXvM3ve+efPnz7e3x+X6P6vQAA/P7vHfjWtQiJmZmqqrq7u8y83m973zzz58+3t8Pj9n9P9kAA/++j079uNaIiImZqaq6urvLzMzN73vnfnnz59vh8fj9Py6AA/6+57vHbjjWkImJmZqqqru7u8zMzeb3zzzz58+fb4fH5fS6AB/37/Tv241oRETE1NTV1V3d3mXvM3m+d888+fPn4e3y+U9AB+X7fu79+ONNQiImZmaqqqru7u8zMzN5vnfPPPPn29vh8adAD8v0eO/bjhoiIiZmZqqqqu6u8vLzM3m973vnnz58+3wp0Af6/qevjvxxpqERETMzNVNXVXdXeXeZmZm83vnfPPn29pOgH5PseO/bjhoiIiJmZmpqqq6q7u7vLy8zN5ve+d8+faDoB/j7vHfjjWiERExMzU1NVVVdXV3d5d5mZmbznfPPkdAfX8/Txx21pqERERMzMzU1U1V1V1d3d3l5eZvN7552HQPw/Y9O/HGtNQiIiJmJmpmqmqqqurq7u7vLzM3m+d4HQPr9/jvxxrQhERMTEzNTNTVVVVVXdXd3l5mZve+aDoH4PXx27a1oIiIiJiZmZqZqpqququru8vLzeb3vmA6B9Xr37dta1ohERETEzMzM1NVNVdVd3d3l5m973zgOgfV69+3HGtaIQiJiJmZmZqamququru8vMzeb53zQOgfg9e/btrjRqEIiJiYmZqZqqqqq7u7vMzM3vfPPIHQPr9fHfjjWtNQRERMTEzUzVTV1V3d3l5m83vfPPNgdA/D7vHbtxxrQQiJiYmZqamqurq7vLzM3m975558gOgf3+707duONa0QiIiZiamaqqq6u7vMvN5ve988882A6B+L3+nftxxrWiERMTMzNTVVdXd3eXmbze9755555AOgfi+j079+ONaCIiYmZqaqqq7u7vLzN5ve975558yAdA/u+x6eO/HGtCExEzNTVVV1d3d5l5vM3vfO+eecAHQPq+16+O3bjWhERMTUzVVVXd1l3mZmZvec73zzyAHQP7fue7x37caaRERMzM1VVVXd3d3mZmZvN753zzAAdA/r/X9/p3441oiIiZmamqqrq7u7y8vM3m83vndAA6A/s+j079uNBExMzM1VVVXV3d3l5eZvN5vdgA6Af1fa9PHHHAREzE1M1VVVXV3d3eZeZm83YAHQD+f9b18duNaEREzMzNTVVV1dXd3d5l5m7AAdAH9Hv8du2tCIiJmZmamqqququ7u7y8ywAHQA+/9r078caCIiYmZmpqaqqq6uru7y7AAOgA+/6+OONaERERMxNTNTVVVVdXd3dAAHQAPvfoeO3bWtEREREzE1M1NVVVV1d3IAA6AA+96+OONaEIiYmZmZmqmqq6urgAAdAAH8Xp341rQiIiYmZmampqquroAAOgAB+/9Hftxw0hERMTMzM1U1V1UgAA6AAD973d+3GtERERMTNTNVVVVAAAdAAAfuevftrQhMTEzU1NVVQAAB0AAAft+vfjhqEREzMzU1VQAAA6AAAD9j178cNQiYmZqaoAAAdAAAB+T/b59/HGtERMzMwAAAHQAAAB8zWtIiAAAADoAA/0/zAAfMAAAAB0AAAAAfMAAAAHQAAAAAPmAAAA6AAAAAAHzAAAHQAAAAAAB8wAB0AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" },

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
    #zh MED：用左 a、上 b、左上 d 猜 p
    #en MED: guess p from left a, up b, up-left d
    #zh d ≥ 兩者 → 小的；d ≤ 兩者 → 大的；否則 a + b - d
    #en d ≥ both → the smaller; d ≤ both → the larger; else a + b - d
    {0}
    v = huffman(c, s)
    e = -(v + 1 >> 1) if v & 1 else v >> 1
    img[i] = p + e
`,
    enc:``,
    pack:"1,20030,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" },

  { id:'e3-9', from:'3-9', name:'三張濾鏡照', en:'Three Filters', limit:10000000,
    holes:[
      { answer:`a = D[i - 3] if i % 192 > 2 else 0
b = D[i - 192] if i >= 192 else 0
d = D[i - 192 - 3] if i % 192 > 2 and i >= 192 else 0
` },
    ],
    dec:`def tab():
    c = [0] * 66
    s = []
    for i in range(read(8)):
        c[read(4)] += 1
        s.append(read(11))
    return [c, s]
H = [tab(), tab(), tab()]
D = [0] * 12288
for i in range(12288):
    #zh R,G,B 交錯：同一色的左邊在 3 個值前，上面在 192 個值前
    #en R,G,B interleaved: same colour to the left is 3 values back, above is 192 back
    #zh 不存在的鄰居當 0
    #en missing neighbours count as 0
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
    pack:"1,61045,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" },

  { id:'e3-10', from:'3-10', name:'報紙上的照片', en:'Newspaper Photo', limit:10000000,
    holes:[
      { answer:`a = img[i - 4] // 85 if i % 128 > 3 else 0
` },
    ],
    dec:`c = [0] * 66
s = []
for i in range(read(8)):
    c[read(4)] += 1
    s.append(read(3))
img = []
for i in range(16384):
    #zh 網點每 4 點重複：跟同一列往左第 4 點比（值是 0–3 × 85，每列開頭當 0）
    #en the dots repeat every 4: compare with the 4th pixel to the left (values 0–3 × 85, 0 at row start)
    {0}
    v = huffman(c, s)
    img.append(85 * (a + (-(v + 1 >> 1) if v & 1 else v >> 1)))
`,
    enc:``,
    pack:"1,18116,BhBE0kVrgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADduAAAABAqoAAAAAAAAAAAAADt2GAAAQAHr0AAAAAAAAAAAAABu3AAAAAJFUAAAAAAAAAAAAAB3dgGAQAgA9egAAAAAAAAAAAA3bjAAAIAACBBVAAAAAAAAAAAHd3AAAAAgBAEK9AAAAAAAAAAAG7dgAAAQAAASKoAAAAAAAAAAA7u4AAAAAECAJ6oAAAAAAAAAAO7uAAAAAIAQAQKqAAAAAAAAAA7u4wAAAIAACBAHr0AAAAAAAAAB3dwAAAAABIAAJVQAAAAAAAAAH+7jAAAIEAAAEgPXoAAAAAAAAO7uAYGABAAIACBABKCoAAAAAAA7u7MAAAAAAgBABAgkqgAAAAAADu7mBgAAAQAgAAkAEiqAAAAAAAO7uzAAAAAAAIEABIJKoAAAAAAA7u+wAAAAAIAQAECAlVAAAAAAAH+/wAMAAAgAACBAQIPXoAAAAAAA7/cMAAAAAAIEABIAlVAAAAAAAH+/wMAAAAIAAAkABIPXoAAAAAAO7uGYAAAAAAQAgCBAQKqAAAAAA/3+AAGAAABAABAgAkElUAAAAAB3dzMAAAAAAACQABIAkVQAAAAAH+/wAwAwCAAQAABIAJBPVAAAAAG7uwAZgAAABACAAgQASCRIAAAAO7uMwAAAAAAAAgQAQIJESgAAAA7u4GBgAAAAAQIAAJABIkSAAAADu7swAAGAQAAAAQIACQEhVAAAABu7sAAAAAAAAAgQAQIIESAAAADu7gMDAAAAgAEAAQIAgREoAAAAO7cYAADAIAAAAIEAASAkSAAAADu7gwMAAAAACBAAASAJAKoAAADbcwBgYAABAAIAACBAASAkAAAB27DMAAAAAAAAIAQAECAgUgAABu3BgBgAAAAECAAACQAEgJAAAB27MwAAAAAAAAAJAABIAJEgAABtszAAAAAAAAAgBAAQIAJAAAAduwAMAMAgAAQAAAECACBBIAAAbthgAAAAAAAAAQIAAJABIAAAO3YGAGAAAAEAIAAAgQABIkAAANtgGBgAAAAEAAgAACBABIAAADbtgAAAAAAAAABACAAIEEgAABtswMAAAAAAAgBAAAEgACQAAAduwAAAwAIAAAAACBAAEgJAAADbYBgAGAAEAAAIAAAgQECAAAA27YAAAAAAAAAAQAgACBBIAAAbbAwAwAAAAAIAQAABIACQAAAHbYwAAAAAAAAAACBAAEgJAAADbYBgBgAAAAEAAgAAgQECAAAA27YAAAAAAAAAABACACBQIAAAbbAwMAAAAAAACBAABIACQAAAHbYwAAAYAAQAAAABIAAkBIAAAbbAMwAAAAAAAIAQAECAkAAAAG3bAAABgAAAQAABACAgQQIAAAbbMDAAAAAAAAAIEABIAJAAAAHbsAAwAAAAAAgAACQABICQAAA22GBgAAAAAAAQAgCBAQIAAAANu2AAMAAAAAgAACBABAoAQAAA22YGAAAAAAAAASAAJAEgAAAAO3YAYABgAAEAIAAIEAEgAkAAANtgGYAAAAAAQAgAIEBAgAAAADbbMAAAYAAQAABACACBBACAAAG2zAwAAAAAAAIEABIACQAAAAB22MAGAAAAAQAABIAAkAASAAADbYAAwAAAAgAACBABAgAAAAANtjMAAAAAAACBAAECAIABAAADZjAYAYAABACAAAJAASAAAAAA22wMAAAAAAAAJAAASAAAkAAAGYzAAAAAAAAgBAAECAAAAAADMZgAwAAAAgAAAgBAEAACAAADNgYAAAAAAAASAAAkAAAAAABtgwYAYAAQACAAACQAAABIAAAAzABgAAABAAAAECAAAAAAAADMGYAAAAAABACAAgAABAAAAAZgwAAAAAAgAAACQAAAAAAABtgwAAAAAAAAgQAAAAEgAAAAAMwAAAAAAAIAQAAAAAAAAAGYADAAAAAIAAACAAAAQAAAAAZgAAAAAAAAECAAAAAAAAADMBgAGAAEAAgAAAAAAJAAAAAABgYAAAAQACAAAAAAAAAAAAzAAAAAAAAACAAAABAAAAAAAYGAAAAABACAAAAAAAAAAADMAAAAAAAAAAAAAAkAAAAAAAAAYAABAAAAAAAAAAAAAAABmAAAAAAAQAAAAAgAAAAAAAAMAAAAAgAAAAAAAAAAAAADMAAAAAAAAAAAACQAAAAAAAAAAAAAAAAAAAAAAAAAAAADAAAAAAAAAAAAAIAAAAAAAAAAAAAAAAAAAAAAAAAAAAGYAAAAAAAAAAAAEgAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAAAAABAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADMAAAAAAAAAAkAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAZgAAAAAAAASAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMwAAAAACQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" },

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
    #zh 近無損：差 e 一格是 13；結果夾在 0–255
    #en near-lossless: one step of e is 13; clamp to 0–255
    {0}
`,
    enc:``,
    pack:"1,22863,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" },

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
            #zh Haar（直的）：T 前半是平均、後半是差，還原上下兩點
            #en Haar (vertical): first half of T is averages, second half differences; rebuild the two pixels
            {0}
    for y in range(n):
        T = []
        for x in range(n):
            T.append(C[y * 128 + x])
        for k in range(h):
            #zh Haar（橫的）：同上，還原左右兩點
            #en Haar (horizontal): same, rebuild the left and right pixels
            {1}
    n = n * 2
img = []
for v in C:
    img.append(min(255, max(0, v)))
`,
    enc:``,
    pack:"1,13505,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" },

  { id:'e3-13', from:'3-13', name:'彩色圖表', en:'The Chart', limit:20000000,
    holes:[
      { answer:`P.append([read(8), read(8), read(8)])
` },
      { answer:`img.append(P[huffman(c, s)])
` },
    ],
    dec:`P = []
for i in range(read(5)):
    #zh 調色盤：每色 R, G, B 各 8 bits
    #en palette: R, G, B, 8 bits each
    {0}
c = [0] * 66
s = []
for i in range(read(8)):
    c[read(4)] += 1
    s.append(read(5))
img = []
for i in range(16384):
    #zh 每點一個調色盤編號，用 huffman(c, s) 讀
    #en each pixel is one palette index, read with huffman(c, s)
    {1}
`,
    enc:``,
    pack:"1,31073,T6+vgUFB59SwoPUHNzHloeZB43Hm5zFBR9cw8EiAyoJBoRDIhQqcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACSSQAAAAAAAAAAAAAAAAAAAAkkkAAAAAAAAAAAAAAAAAAAAJJJAAAAAAAAAAAAAAAAAAAACSSQAAAAAAAAAAAAAAAAAAAAkkkAAAAAAAAAAAAAAAAAAAAJJJAAAAAAAAAAAAAAAAAAAACSSQAAAAAAAAAAAAAAAAAAAAkkkAAAAAAAAAAAAAAAAAAAAJJJAAAAAAAAAAAAAAAAAAAACSSQAAAAAAAAABVVVVVVVVVcAAAAAAAEkkgAAAAAAAAAVVVVVVVVVVVXd3AAAAAAAJJJAAAAAAAAAFVVVVVVVVVVVVV3d3dwAAAAAASSSAAAAAAAAAVVVVVVVVVVVVVXd3d3dwAAAAAAkkkAAAAAAAACqqqqqqqqqqqqqqu7u7u7u4AAAAABJJIAAAAAAAAKqqqqqqqqqqqqqqru7u7u7u4AAAqqqqACSSQAAAAAAAB+qqqqqqqqqqqqqqqru7u7u7u7uAAAqqqqACSSQAAAAAAAD//1VVVVVVVVVVVVVVXd3d3d3d3dwAAKqqqgAkkkAAAAAAAB////qqqqqqqqqqqqqq7u7u7u7u7u7gAAqqqqACSSQAAAAAAAP/////1VVVVVVVVVVVVXd3d3d3d3d3dwAAqqqqACSSQAAAAAAAf//////VVVVVVVVVVVVVd3d3d3d3d3d3cAAVVVVABJJIAAAAAAAP///////VVVVVVVVVVVVXd3d3d3d3d3d3AAFVVVQASSSAAAAAAAH////////+qqqqqqqqqqq7u7u7u7u7u7u7uAAVVVVABJJIAAAAAAA///////////VVVVVVVVVVXd3d3d3d3d3d3d3AAVVVVABJJIAAAAAAA///////////+qqqqqqqqqru7u7u7u7u7u7u7gAKqqqgAkkkAAAAAAA////////////9VVVVVVVVVXd3d3d3d3d3d3d3cACqqqoAJJJAAAMzMzAAAf/////////////6qqqqqqqq7u7u7u7u7u7u7u7ugAVVVVABJJIAABmZmYAAD//////////////+qqqqqqqru7u7u7u7u7u7u7pIAFVVVQASSSAAAZmZmAAA////////////////VVVVVVVd3d3d3d3d3d3d0kkACqqqoAJJJAAAMzMzAAA/////////////////9VVVVVVd3d3d3d3d3d3SSSSACqqqoAJJJAAAMzMzAAA/////////////////9VVVVVVd3d3d3d3d3dJJJJIAKqqqgAkkkLu7uwAzMzMAAD//////////////////qqqqqu7u7u7u7u7pJJJJJABVVVUAEkkhd3d2AGZmZgAA////////////////////qqqqru7u7u7u7pJJJJJJIAVVVVABJJIXd3dgBmZmYAAP////////////////////1VVVd3d3d3d0kkkkkkkkAKqqqgAkkkLu7uwAzMzMAAH/////////////////////1VVXd3d3d0kkkkkkkkkAKqqqgAkkkLu7uwAzMzMAAH/////////////////////1VV3d3d3SSSSSSSSSSQAqqqqACSSQu7u7ADMzMwAAf/////////////////////+qru7u6SSSSSSSSSSSAFVVVQASSSF3d3YAZmZmAAD///////////////////////qu7ukkkkkkkkkkkkgBVVVUAEkkhd3d2AGZmZgAA////////////////////////13SSSSSSSSSSSSSQAqqqqACSSQu7u7ADMzMwAAf///////////////////////5JJJJJJJJJJJJJJAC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" },

  { id:'e3-14', from:'3-14', name:'地表的照片', en:'Surface Photo', limit:30000000,
    holes:[
      { answer:`img.append(min(255, pack[i] * 28 + 14))
` },
    ],
    dec:`img = []
for i in range(196608):
    #zh 每個值只送 v // 28：放回那一格的中間（加 14），不超過 255
    #en each value is sent as v // 28: put it back in the middle of its step (+14), at most 255
    {0}
`,
    enc:``,
    pack:"4,196608,QyQyMhIRMhQiMhIRMhIhEQEQQyVDVDUyVCVDQyMiQyQyQyUyUyQyMiMhQyUyQyQyMiIhIRMhUyQyQyMiIRERIRMhIREQEQERMhQyMhIRIRIRMhMhEQAAAAEQERIRMhMiMiMhMhIhIRERIRIRMhMhMhMhIRERIRIhQyUyQyQyQyQyQyQyIhERERIRMhMiMhMhIRERIRERAAAAAAAAIRQyMhIRMhMiMiMhMhMiMiMhIREQEQEQIRMhQiQyIhERIhMiMhIRIhMhMhQiQyQiMhIhIRIRIRIRIRIRMhQiMiIhERIRIhMhMhIhIRIhQiUyVDQyERAAAAAAEQIhMhIhEAAAMhQyQiMiUyUyMhEQIRQyMiIRQyZDVDUyZDZDMhIRIhMiZDdUZTZDdTdUdUdTZDQyMhIRMhUyZDZDQyMhQyQyl1hkhkdUdUdTZTZDQyMiVCVDQyMiEQAAQyZDQyQyZDdUdUdTQyMhIhIRIRIRIRIhMhMhQyQyQyMiMhIRIRERMhQyQyMiIREAIRMhMhIhMhIREQMhVCZDVDUyUyUyQyQyQyVDVDVDVDUyQyMiQyQyQyQyMhIRIRQyUyQyQyMhIRIRIhIRIREQEQIRMiQiMhIRIRIRIREQAAAAAAEQIRIRMhQiMiMhIRIREQEQEQIRMhMhMhIREREQIRMiQyQyQyUyUyQyQyMiEREAEQIRMhMhMhMhIRIRERAAAAAAAAEAMhQyMhIRMhQyQiMhMhIRIRIhEQAAAAEQIhMiQyMiIRIRIhMhIhIRIRIhMhQyQyMhIRIREQEQERERIRIRMhMiMhEREQIRMhIhIRIRIRMhQyVDUzMhAAAAAAAAEAIRIREQAAEQQiQyMhMiQyMhEQEAIRQyMhIRQyZDVDUyVDQyIRIRMhQyZDdUZDZDdThUdUZTVDQiIhIhQiVDZTVDMhMhQil1lkhkhUdUdTdTZDVDQyQyVDQyMiMhEQAAIRAAMhZDhUdTVDQyIREQEAAAEAERMhMhMiMhQiQyMhIREAEQEQEQMhMhMiIREQAAIRMiMhIhIRIRMiVCZDZDUyQyQyQyQyUyVDVDVDVDVDUyMiMhQyUyUyQyMhIRQyUyQyQyQiIhIRIhIhIREREQIRMhMiMiMhIRIRERAAAAAAAAEAIRIRERMhMiMhIRIRIRIRIRIRIhMhMhIhIRIRIRIhMiMhMhUyUyUyMiMiMhEREQIRMhMhIhIhIhIREQAAAAAAEREQEQMhQyMhIRQiQyMiIhIREAERIREQEAIRIhMhQyQiMhIhIRIRMhIhIRIRMhQyUyMhEQEQEQEQEQERIRIRIhMhMhIREAEQIhIRIRIRIhMhQyUyUyMhEQAAAAAAAAEAEQEQEQEQIhIRIRIhMhMhIREQEQIRMiMhIhQyZDUyQyQiMhMhQyUyZDdUhUZTdThkhkdTZDQyMhMhQyVDZDZDQyMhQyQyl1hkhkdUdUdTZDVDUyQyUyUyMiIRIRAAAAAAAAZDhkhUVDQyMhEQEREREQIRMhMiMiMhIRIhMhIhEQEQERERIRIRMhMhIREREAIhMiMhMhMhQyVDVDVDUyMiMhQyUyVDVDZDVDVDUyUyMiMhQyVDUyUyUyMiQyUyQyQyQyMiIRIRMhIhIRERIRMhMiMiMiIREREAAAAAAAAAEAEQIRIRIRMhMhMhMhMhIRIhMhMhMhMhMiMhIhIhIRIhMhMhQyVDUyQyMiMhMhIRMhMiMiMhIRIhIREQEQAAAAEQIRERIRMhQiMhMhQyMiIREREAAAERIRERIhMiIhMhQyQiMiMhIRIRMhMhMhMhQyQyMhEAEAEQEQEREQEQIRIRIhMhIhEREAERIRIRIRMhMhQyQyQyMhEREAEAAAAAAAEQEQEQIRIREQEAIRMhMhMhIRIREQIRQyMiIRQiUyQyIhMhUyZDZDdTdUhkdTZThklkdUZDQyMhMiQyZDZTUyQyQyQyVDVDl1hkhkdUdTZTZDUyQyUyVDQyIhIREQAAAAAAAAhkhkdUUyMiIRIhQiMiIhMhMhMhMhEREQIRMhMhIRIhIRIRIRIRQyMhIREQEAIhQyQyQyQyUyQyQyQyQyMhMiUyZDZDZDZDVDUyUyMiIRMhUyUyQyQyQyQyUyQyQyQyQiIRERMhMiIREQEQIRMhMhIhIREREAEAAAAAEAEAEAIRMhIRIRMhMiQiQyMhIhMiQyQyQyUyUyQyMiMhMhQiQyQyVDUzUyMiMhIhIRMhMiMhIhIRIRIRIRIRIREAAAERIRIhIhMhMiMhMhIhEREAAAAAAAIRIRMhMiMhIRMhQyQiMiIRERIRMiQiQiQyUyMiEQEQIRIREREAAAERIRIRIREREQEAEAIhMhMhMiQiMiMiMhIREQAAAAAAAAAAAAEAEQMhMhIRERMhQyMiMhIREQIRIRMhUyMhIRMhQyMhMhVDdTZDZDdTdTdTZDdUlkhUZDUyQyQyUyVDZDQyMhVCZDVDZTVDl1hkhkdUdTZDQyMiMiQyUyIhEAEAEAAAAAAAEAhkhkdTQyIREQMiUyQyMhQyQyQyMiIRIRIhQyQiMhMhMiQyQyZDZDIhIREAEAMhUyVDQyQyQyQyQyQyMiMhQyZDZDZDVDVDVDUyMiIRIRQyUyUyQiQiQyQyQyQyQyMiIREQIRMhMhERAAEQIhIhIREREQEAEAEAEAEAEAEQIRMhMhMhMhMiQiQiMhMhMiQyUyUyUyUyUyQyMiMhQyQyMiQyVDUyMhIRIRIRIhMhMhIRIRIRIRIhMhMhIREAEAIRMhMhMhMhMhIRIREQAAAAAAAAEQMhIhMhMiIhIRMiQyMiIhIRIRMhQyUyQyUyQyMhIRIhIREREAAAEQIREQEAEAEAEQERIhMiMhMiQyQyMhIhEREAAAAAAAAAAAAAEQIRMhQyMhIhQyVDQyMhIREQIRMhMiQyUyMhIRIhMiMhUydUZTZDZTZTZDZDZDdUhkZDVDUyQyUyUyUyQyMhQydTZTZDdTVCl1hkhkdUdTVDQiMhMhQyMhEAAAEAEQEAAAAAERhkhkZTMhEQIRQyUyQyVDZDZDVDdUdUdThUhUQyQyQyVDZDdThkdUIhIREAEQMiVDVDQyQyQyQyQyQyQyQyUyZDZDVDVDVDUyQiMhMhMiUyQyQyMhMiQyQiQiMiMiIREAEQIRIRIREQEAIRMhEREAEAEAEAEQEQEAEAEQIRMhMiMiMiMhMiMiMiMiQyQyQyQyQyQyQyQyMhMhMhMiIhIRMiUyMiIRIRMhMhMhMhMhMhMhMhMhMiMiIREQEQERMhMiMhIRIRIRIRIREQAAAAAAERMhMhMhMiQyMhMhMiQyMiMhMhMiQyQyQyQyQiMhIRERIREQAAAAEAIRIREQIRIRIRIhMhMiMiIhQyUyMiIREQEAEAAAAAAAAAERIRMhMiQyMhIRMhUyQyMhMhIhMiUyUyQyQyQyMhIRMhQyQydThUZDZTdUZDVCQyUyZDdTZDVDQyQyUyUyQyQyUyZDdUdUhUdTQyl1hkhkdUdTZDQyQyQyMiIREAAAAAEAEAAAAAMihkhkZDMhIhQyZDZDdUhUdUdUdUZTdTdTdTZDdThUhUhkVCZDZDZDIhIREQIRQyVDVDUyQyQyQyUyUyUyUyVDZDZDVDUzUyQyQiQyQyQyQyQyMiIRMhMhMhMhMhMiIREQIRIRIRIRIRIRIhIRAAAAEQEQERIRIREAEQIRMhMiMiQyQiMhMhQiQiQyQyQyQiQyQyQiMiIRIRIRIhIREAIRQiMiIRIRMhMiMiMhMhQiMiMhMiQiQiMhIRIRIRIhMiMiIhEQEAERIRIREREAEAEQIhMiMiMiQyQyMiMhQiQyQiMhMiQyQyMiMhMhIREQEAEQEQAAAAEAIRIhIRMhMhIRIhMiQiMiMhIRMiQyIRAAAAEQEQAAAAAAEQMhMiMiMiIhEREQMhMhIRMhMiQiUyVDUyQiMhMiMhMiQyMiUyhkhkZTdTdTVCMiMiQyZDdTZDQyQyUyZDVCUyZDZTdThkhkhkQyIRlldUhkdUdTZDQyQyMiMhEQAAAAAAEQEQEQAAQyhkhkZDQyQyVDhkhkhUdTZTZTZTQyUyVDZDZTZDZTdTQiUyhkhkVCIREAEAIRQiVDUyQyQyQyVDVDVDQyQyQyVDVDVDUzUyQyUyUyQyQyQyQyMiIRIhMhMhMhQyQyMhIRMhMhMhMiMhIRIREQEQIRIRIRMhMhEQEAIRMiMhMhMiQyMiMhMiQyQiQyQiMhMhMiMhIRIREAEAERIREQIRMhMhIhIhMiQyQyQyQyQyQyMiMhMiQiMiMhMhIhIRIhMhMhIREAEAIRMhIREAAAAAEAIRMiMhMhMiMiMhIhMhMiMhIRMiQyMiIRIhIhERAAEQERAAAAAAIRMhMhIhMhIREAIRMiMhMhIRIRMhMhEQAAAAEQEAAAAAEQMhQyMiMhIREQEAEAERIRIhMhMhIRMhQyQyMhMhMiQyQyMhMhZDllhkdTdUdTQyMiQyZDdUdUVCQyZDdTZDVCVDZDZDZDdUhkUyEQIRQydUdTdUZDQyMhMhIREAAAAAAAAAIREQAAAAhUhkhkVDMhMhhUdTdTZTVDVDZDUyUyVDVDZTZDUyMhMiUydTdTUyVCEQEAEQIhQyVDVDUyUyUyZDVDQyQiMiQyUyVDUzUyUyUyQyQyQyQyQyQyMiIRIRIRIhQyQyQyMhMhMiIhMhQiMiIRIRIRMhIhMhMiMiIREAIRMiMhMhMhMiQyMiMhMiQiMiMiMhMhMhIREQEQAAAAAAERIRERIRMhIhIhMiQyUyUzUyUyQyQyMiMhMiQiMiMiMhIhIRMhMiMhERAAEQIhIhEAAAAAAAAAERIhIRMhMhIhIhIRIhMiMhIhMiQyMhIRIhIREAEQERAAAAAAEQMiQyIREREQAAEAIRIRIRMhIRERIRIRAAAAAAEAAAEAIRMhQyMiIhIhERAAAAAAAAERIRERAAAAERQyQyMhMhMhMhIhIRQidUlklkhkhkZDQyVCdThUhkZDUyZDhkdUZDZDZDZTZDUyZDZDIhEQMhQyQydThkUyMhMhIRAAAAAAAAAAEAEAAAAAdUZDdUdTQyhUhkdTdTZTZDZDZDZDVDVDZDZDZDZDMiMhQyVDZDZDUydTIRIRMhQyVDZDUyUyQyQyVDVDUyQyQyUyVDUzUyUyQyQyQyQyQyQyQyMiIRIRERIRMiQyQyQyQiMiIREQIhQyMhIRMhMiMhIRMhMiMhERIhQiMiMhMhMiQyQyMiMhQyQyQyQyMiMhIhEQAAAAAAAAAAEREREQIRIRIhMiUyVDUzUyUyQyQyQiMiMhMiQyQyQiMiMhMiQiMhIREQAAIRMhERAAAAAAAAAAEQIRMhMhIhIRIhIRMhQiMhMhQyQiIhIREQEAERIREAAAAAAAIRMiIhEAEAEQEAIRIRERMhQyIREAEQEQAAAAAAAAAAEQMhMhMhMhMiMiIRAAAAAAEAIREAAAAAAAIhQyMhEAEQIRIhMhQyZDhklkhkdUZTUyUydThkhUZDVCZThkhkdUdUZTZDZDQyMhUyUyMhIhMhMiVDl1dTAAQyQyEQAAAAAAAAAAAAAAAAIRZDZDhUdThkdUdTdTZDZDVDUyQyQyQyVDZDZDUyQyMhMiUyZDZDVDQyUyMhMhQyUyVDUyQyQyQyVDVDVDUzUyUyUyUyUyQyQyQyQyQyQyMiMhIhIRIREQEQIhQyQyQyQiMiIREAEAIRMiMhMhMiMhIRERIhMiMhMhQyMiMhMhMiQyQyQyMiQyQyQyQyMiMhMhIRAAAAAAAAAAEAEQEQEQIRIRMhUyVDUyUyUyQyQyQyMiMhMhMiQyQiMiMiMiMiMiIRIREAEAIRIREAAAEAEAAAAAIRMhMhMhIRIhMhMiMiMiMhMiQyMhEQEAEAIRIhIRAAAAAAAAIRMhIREAERERIRIRERIRQyMhEQAAEAEAAAAAAAAAAAIRMhIRIRMhQyMhEQEQEAAAEQEQAAAAAAEQMiMiEQAAEQIRMiUyZDZTdUdTZTdTZDQyVDhkhkVDQyZDhkhkdUhUdUZDUyMiIhMhUyUyQyMhQyZDdUhkMhdUZDMhAAAAAAAAAAAAAAAAEQdTZDhkhkhkdTdTdTZDZDUyQyMiMiQyUyZDZDUyQiQiQyQyVDZDZDQyMiQyQiQyQyUyVDUyUyUyVDVDVDUyUyQyUyUyQyQyQyMiQyQyQyMiMhIRIRIRIREAERIhMhMhIhIRIREQAAEAIRMhQiQiMiIRERERMiQyMiMhMhIRMhQiQiQyQyMiMiQyQyMiMhIRIRIREQAAAAEAEAEQEREQEQEQIRMhQyUzVDUyQyQyQyQyQiMiMhMhQyQyMiMiMhIhIRIREQAAAAAAEAEAAAAAEAEQEAEQMhQiMiMhMhQyQyQyMiMiQyQyMhIREREQIhMiIREQAAAAAAEQMhQyMhIRIRIRIRIRIRMhQyMhIREQEQEQAAAAAAAAIRQyMhEQIRMhIREAEAEQAAAAERIREQEQMhQyUyQyMhIhMhQyVDZDZDVDZDZDdUhkZTUyZDhkVDMhVChkdTZTdUdUZDQyQyMhQyVCVDVDVDZDdThUhUhkhkdUVDQyAAAAAAAAAAAAAAdUdUhklllkhkdTdTZTZDZDZDQyQiQyUyVDZDZDUyMhMhMiQiQyUyUyQiIhMhUyQyQyQyVDVDVDVDUyVDVDUzUyQyQyQyQyMiQyQyMiQyQyQyMiMhIRIRIhIREAEQIRIRIRIRIREQAAAAEQIhQyQyMiIhIRIRMhQyQyMiIRIRMhQiMiMiMiMiIhMhQyMiIRIREREREREAAAEAEQERIRIREQEQIRIhQiQyUyVDUyQyMiMiQyQiMiMhMhQyQiMiMhIRIREQAAAAAAAAAAEAEAAAAAEQIRIRIRMiQyQyQyQyQyQyQyQiQyQyMiIRIhIRIRMhMhEREAAAAAEQIRQyVDQyIhIhIRIREQIRQyUyQyMiIREQEAAAEQIRERMhMhEQEQERAAAAAAAAAAAAEAMhMhMhUyZDZDZDVDQyMiQyZDdTZDUyUyVDZThkhkZDQyVDZDQyQydTdTZDdUhkZTUyUyUyQyVDZDZDdTdUlkhkhkhkdUdTdTdTAAAAAAAAAAAAERhkhkl1lllkhkdUdTZTZDZDZDVDQyQyZDZDZDZDVDMiIRIhMiMiMiQyMiIRIRMiZDQyQyQyUyQyQyQiMiVDVDUzUyQiMiQyQyQyQyQyMiQyQyQyMiIREQERIREAAAEQIRIRIRIRIRIREAEAERMhQiMiMhIRIRMhMiQiMiIREQIRMiMhMhMhMhIRIRMhQyMhIRIREREREREAAAEAEQIRIREAAAEQMhQyUyUzVDUzUyQyMhMiQyMiMiMhMhQyMiMiIRIRERAAAAAAAAEAEREREQEQEQERIRIRIhMiQyQyQyQyQyUyQyMiMiMiMhMiMiIREQEREREQEQEAEQIRMiUyVDMiIRIREQEAEQMiVDVDQyIRAAAAAAEQIhIREQMhMhIhIRAAAAAAAAAAAAEAMhQyQiVDZTVDQyQyQyMhMhVCdTZDQyQyQyUyVDdTZDQyMiVDZTZDZTdTdThkhkdUZDZDZDQyMiVDZDZThklkhkhkhkhkdUdTdTZDVDQyVCVDZDdUlllllllllkhkdUdTZTZDVDZDZDVDQyUyZDZDUzVDUyMhIhMiQyQyQyQyQyQyQyZDZDQyQyQyQyMiMiMhQyVDVDUyQyMhQyQyQyQyQyMiMiQyQiMiMhEREAEQEAAAAAIRMhMhIRIRMhIREQEQIRMhMhIhIRIRMhMiMiMhIREQEQIhMhIhIhMhIREQIRMhMiIhIhIhIRIREREAEAEAEAEQEQAAAAIRUyVDVDUyUyUyUyQyMhMiMiMhMhMhMiMiMiIRIRIREAAAAAAAEQIRIRIRIRIREAEQEQERMhQiMiQiQyQyUyUyMhIhMhMiQiQyMhEAAAEAIRIRIREQIRMhQyUyMiIRERERAAEAMhUyVDQyMhEQEQERIRMhIRERMhQyQyMiERAAEAEREQEQERMhUyUyVCZDUyMhMhMhIRIhQyZTZTUyMiMhQiQyUyZDZDQyVCdUdUdTdTdUhkhkdUZDZTZTQyIhQyZDVDZDhkhkhkhkhkhkZTZDZDZDZDUyQyUydUlklklklklkhkhkdTdTZDZDUyZDZDVDUyVDVDVDUyUyQyMiQyUyVDUyVDVDVDZDZDZDVDMiQyMiMiQyUyUyVDVDUzUyMhMiQyQyMiMhMhMhMhIhIhIREREQEAEAAAEAIRIhMhIRERIRMhIREQIRIRIhMhIhIRMiQyMiIREREAAAEAIRIRIRIRIREAERIhMhMhMhMhIREQEQEQEAEAAAAAEQEQEAIRQyVDUyQiMiQyQyMiMhIRMhMiMiMiMiMiMiIhIRIREQEAEAEAAAEQIRIRIRIREAAAERIRMiQyMiMhMhMiUyUyQiIhMhQyQyQyMhERAAAAIRMhMhIRERIRIhMhIREQEQEREQEAIhQyUyUyUyQyMiMhIhMhMhMhQyVDVDQyIhERIhQyQyMiMiQyVDdTZDZDVCMiMiQyMiQiZDhUdUZDQyMiQyQyUyZDdTdUdThkhkhkdTZTdUhUZDMiQyZDQyIhQiZDVCQydThkhkdUhUhkdTQyUyZDdUdUdTZDdUlkhkhkhkhkhkhkdTdTZDZDZDUyZDZDVDUyUyUyQyQyQyQyUyZDVDVDVDVDVDVDVDVDVDVDMiMiQyVDZDVDZDVDVDUzQyMhQiQyMhIhIRIRIREQEAEREQEAEAAAAAEQIRIRIRIREQIRMhMhIRIRIRIhIhMhMhMiQyQiMhEQAAAAAAEAEQIRIRIRERIRIhIRIRIhIhIREQEQEQEAAAAAAAEQIRIRIRMhQyUyQiIRIRIhIRIhIRIRIhMiMiMiMiMiMhIREQEQEQIRIREAAAEQIRIRIREAAAERMhQyUyQyMhIRMhUyVDQyMhMiQyUyQyMhEREQEAEQIhMiMhIRERIREREAAAEQIREREQIhQyQyUyZDZDUyQyMhMhMhQiUyZDZDVCMhIRMhUyVDVDVCVCVCZTdUZDVDUyQyVDVDVDdThkhkZTVDQyQyUyUyZDdUhklklkhkhkhUZDZDZDVDMhIRMhMiIhMhQyVDQyZDhkhkhUdUdUdUZDQyUydThkhkhkdUhkhUZDdTdTdThkdUdTZTZDZDZDVDZDVDUyQyQiMiMiMhQyVDVDVDVDVDVDVDVDUyUzVDUzQyUyUyVDZDZDVDVDVDUzQyQiMhQiQyQiMhIhIREAAAAAIREREAEAAAEAEQEQEQEQEQIRMhMhMhIRERIRIRIRIhMhMhMhIREQEAEQEQEQERIRIRIRIRIRIRIREQERIRIhIRIREREQAAAAAAEAMhIhIRIRQiUyUyQiMhMhIhIRIRIRIRMhQyQiMiMhMhIREQEQEQIRIREQAAEAIRIRIhERAAIRQyQyQyQyMiMhMhUyVDQyMhMhQyQyQiMhERIRIRIRIRMiMiMhIRIRIREREAERIhIRIRMiQyUyQyVDZDUyMiIhIhMhQyVCVCUyQyMhERIRQyVDUyQyQyQyQyZDZDQyQyQyUyZDZDdThkhkdTUyQyQyQyQyQyZThklklkhkhkhkdUdTZDVDUyMhIhIhMhMhQyUyUyUydThkhkhkhUhkhkdTZDdThUhUdUZDZDdUZTZDdUZDZThkdUdTZDZDZDVDVDVDVDUyQyMhMhMhQyVDUyUyUyUyQyUyUyUyQyVDUzQiIRVDVDZDZDVDVDVDQyMiQyMiMhQiQyQyMhIREQAAAAERMhIREAEAEQEQAAAAEAEQIhMiMiMhIREQEQERIRIhIRIhIREREREQIRMhIRIRIRIhIRIRIRIREQEAEAEQIRMhIhIREREAEAAAEAIRMhIRIRMiUyVDQyQiQyQiIRIRIRIRMhQyQyMiIhIRIhIREQERIRIRERAAAAERIRIRIRERIRQyQyMhMhMhMiMiQyVDQyIhIhMhMiMiIhIRIRMhMhMhMhMiMhIRIhMhIRIRIRMhIhIRQyUyUyQyQyQyQyMhIRIRMhQyVDVDQiMhMhIRIRMiVDUyMhIRIhIhMiUyQyMhQyUyZTdUdUhUhUdTUyMhMhQyQyQyVCdUlkhkhkhkhkhkhUdUVCQyVCQyMhMhQyUyVDVDUyVDhkhUhUhUhUhUdUdUdUdUdUZDZDVDdUdUZDZDZDVDdUhkdTZTZDZDVDUzUzVDUzQyMiMhMhQiUzUyUyQyQyQyQyUyQyQyQyQyQyIREQUzUyVDVDUzUyQiIhMiQyMiIhMhMiMhIREQAAAAAAIRMhIRAAEQIREAAAEAIRIhMiMiMhIhIRERIRIhMhIREREQERIRIhMiQiIhEQEQIRERERIRIRIREREQEQIRIhIhIREQAAAAAAEAEQIRIhIRIRMiQyMiIhMiQyIREQIRMhQiQyQyQiMhIRIhMhEREAERIRIREAEAIRIRIhIRIRIRMhMhIRIRIRIRMhMhMiMiMhMhQiQyQyMhIhMhMhQiMiMhMhIREQIhMiMhIRIRMhMhIhQyVDQyMiMhMhMiMiMhMhQyVDZDVDMiERIRMhMhMhUyVDMhEQMhQiQyUyUyQyQyVDdTdUdUdUdUdUZDQyQyVDZDZTZDZDhkhkhkhkhkhkhUdUQyMhQyUyMiIhMiUyZDZDVDVChkhkdUdUdUdUdUdUdUdUZDVDVDZDdTdUdTQyUyZDdUhkdTZTZDZDVDUyQyQyQyUyQyMiMiQiVDUyQyQyQyQyQyQyQyQyQyMhMiMhEQIRUyQyUyUyQyMiIhMhQyQyMhIRIRIREREQAAAAAAEAIRIhEQAAEQEQAAAAEQIRMhMiMhMhIhIRIhMhMhIREQEAEQMhQyQyQyMiERAAEAEAEAIRIRIRIhIRIRIRIhIhIRAAAAAAAAEAEQERIRIRIRIRMhIhIRIhMhIRAAEQMhQyUyQyQyMiIhIRIhIREAEQIRIRIRIRIRIhIhIhIREQEQEREQEQEQEQEQIRIRIRMhQyQyUyUyQyMhMhMiMiMiMhIREQEAIRQiQiMhIRIRIhIhMiUyQyIhIhIRIRMhQyQyUyZDZTZDMhEQEQIhQyQyQyVCQyIRMhUyQyUyZDVCQyUyZDhUdUdUdTdTdTZDUyZDdUhkdUdTdUhkhkhkhkhkhUdUUyIhMhQyMiIhMhQyVDZDZDZDdUhkhUdUdUdTdTdTdTdTZDVDVDZDZDdUdUVCQyVDdUhUhUZTZDZDVDVDUyQyMiQyQyQyQyQyQyUzUyQyQyQyQyQyQyQyQyMhIhMhIRERQiQyQyQyQiMhMhMhQiQyMhIRERIRIREAAAAAAAAAAAIRIRAAAAEAEAAAAAIRMhMhMhIRIRIRIRIRIREREQEQIRMiUyQyQyMhIREREQEQEAEQIRIRIRIRIRIRIRIRIREQAAAAAAEQIRIRIRIRERIRIRIhIRMhMhIRAAERMhQyQyQyQyMiMhIRIRIRIRIRIhMhMhIRIRIhIhIRIREQAAEAERERIREREQERIRIRMhQyUyQyQyMhIRIhMhMhMhMhMhIRIRMhQyQyMhIRIRIRERIRMhMiIREQIRIRIRQiQyUyVDZDZDQiEQERMhQyVCUyQyMhIRMhQyQyMhQyUyMhIRQyZDhUdUdTZDZDZDUyUydTdUZTVDZDdUdUdThkhkhUdTVDQyUyZDQyMhQyVCVDVDUyVDdUhkhUdUdUdTdTZDZDZDVDVDVDVDVDUyZDZDQyQydTdUdUdUZDZDVDVDVDUyQyMhQyQyQyMiMiQiUyQyQyQyQyQiMiQyQiMiMhIRIRERIhQyQyMhMhMhMhMhQiQiMiIhIRIRIREQAAAAAAAAAAIRIhEQAAEQERAAAAERMhMhMhIREQEREREREQEAAAEQIRMiUyUyQyMhIRIhIRIRIREQEQIRIRIRIREQEQIRIRIREQEAERIhMhIRERIhIhIRIRIhIhMhMhIRAAIRMiQyQyQyMiMiMhIhIRMhMhIhMhMiMiMhIRIRIhIRIRIREQAAEQIRIRIhIRIRIRIRMhUyVDQyMhIhIRIRIhMiMhIhMhMhMhMiQyQyMiIREQIRERAAEQMhMhEAEAIRIRMiUyQyUyVDVDQyIhIRMiUyVDUyQiIRIRMhQyQyMhMhQiMhIRMhVDhUdUdUdTZDVDUyQyZDdTVDQyQyUyVDZDdThkhkdUZDVDdTdUZDQyQyZDZDVDQyUyhkhUhUdUdUdTdTVDZDZDVDVCVDVDUyUyQyUyQyQydTdTdTdTdTZDVDVDVDUzUyQyQyQyQyMiIhIRMiQyQyQyQiMiMiMiMiMiMhIhEREQIRMiQyMiMhMhMhMiQyQyQyMiMhIhMhIREQEQEREQEQMhQyMhEAERMhEREAIhMiMiMiMhIRIRMhMhIREQEAERIhMiQyUyQyIhEQIRIhIRIREAAAEQIRMhMhIREAIRIREAAAAAAAIRMhIhERIRMiIhIRMhMhMhMhIhEQIRQyQyQyQyQiQiQyMiMiQyQyMiMhMiQiMiMhMhIhEREAERIREAAAIRIhMhMhIRIRIRIRQyVDVDMiMhMhIRIhMiQyIhIRMhMhMiQyQyQiMhIRIRMhERAAMhQyIREQIhQyUyVDUyQyUyVDVDQyIhMhUyVDQyQyMhIhQyUyQyQyUyVCVCQyQyZDhkhUdUdTZTZDZDVDVDZTVDMhMhQiUyVDZDdUhkhUdTVDdTdUdTQyMiUyZTdTZDVDhkhkdUdUdUdTdTdTdTZTZDZDZDVDUyQyQyQiQyQyZDdTZDZDZDVDVDVDVDUyUyUyQyQyQyQiMhIhMiQyQyQyQyMiMiMhMiMiMiMhIRERIRMiQiQyIhIRIhMhQiQyUyQyQiMhMhMhIRIRMhMhMhQyUyQyMhERIhMhIRMiUyQyMiQyQiMiQyQyQyIRERIRMhMhMiQyQiMhEREQIRIhIREAAAAAERIhMhMhERIRIRAAAAAAAAEAIhMhIRIRMhMiMhMiMiMhIhMhIhIRMiUyQyQyQyQyQyQyQyQyUyQyMiMiQyQyMiMiMhERAAAAERIREQERMhMhMhIhIRIhMhMhUyVDQyMhMhIhMhMiQyMhIRIhMhMhMiQyQyQiMhIRIRMhIRIRQyQiIRQiVDZDZDVDQyQyVDZDZDQiMhQyVDQyMiQyQiQyZDUyUyZDdTZDZDVCZDhUhUdUdUdTdTZTZDVDVDZDQyIRIhQyVDVCZDdUhUdUZDVDdTdUUyMhMiZDdUdTZDdUhkhUdUdUdUdTZDZDZDZDZDZDVDQyMhMhMhMhQyVDdTdTZDQyZDVDVDVDUyUyQyQyQyQyQiMiMhMiQyQyQyQyMiMiMhMhMiMiMhIRIRIRMiMiMhMiIRIRIRIhMiQyQiQiMiMhIhIhIhMhMhMiUyVDQyMhIRERMhMiQyVDQyMhQyUyQyMiQyQyMhEQERIRIRIRMhMhIhIRIRIRIRIREQAAAAEAIRMhMhMhMhIhAAAAAAAAEAERIRIRERIRMhMiQyUyMiIRIhMhIRIRQyVDQyQiMiMiQiQyUyUyUyQyQiQyQiMiMiMhERAAAAEAIRIRIRIRMhMhMhIRIRMhMhMhQiQyMhIRIRIRMhQyMhIRIRMhIhIRQiQyQyMhEREAIRMiIhMhQiMiQyZDUyQyQyQiMiQyZDZDQyMhQyZDZDQyUyUyQyVDVDQyZDdUZDUyQyQyZTdUdUdUdTdTZTZDZDQyUyZDMiIRMiZDVDQyZDhUdUdTZDZDdUdUVCQyZDdUdUZDVDZDdUdUdUdUdTZTZDZDZDZDVDQyMhIhIhMhQyQyVCZDdTZTZDUyZDVDUyQyUyQyQyQyQiMiMiMhMhMiMiMiQiMiMiMhMhIRIRIRIRIRIhMhIRIREQIRIRERIRMhMiMhMhQyMiIRIRIRMhMiQyUyVDMiIRIREQIRMiQyQyQyMhQiUyQyMhMiMiIhEQEAEQIREREQIRIRIRMiMiIRIRIREAEQEREQIRMhMiQyMiEQAAAAEAIREREQERIRIRIhQyQyVDUyMhIRIRIREQMhUyQyMhIhIRMhMiQyUyUyQyMiMhMiMiMiMiIREAEAEQERIRIhIRIRIRIRIREQIRMhIRERIRIRERERIRMhQyQyMhIhIRIRIRIhQyQyMhEQAAEAIhMhMhMhMiQyUyQyMhMhMhMhQyVDZDZDQyQyVDZDVDVDVDQyQyVDVDVDZTZDQyIRIhUydUdUdUdTdTZTZDZDUyQiUyVDQiMhUyZDVDQydTdUdUZTZDdUdUdUZDZDdTdTZDQiMiQyZDdUdUdTdTZDZDZDVDUyMhIRIRMhQiQyVDVDZDZDZDZDZDUyZDVDQyQyUyQyQiMiMiMiMhIhIhIRIRMiMiMiMiMhIRIRIRIRIRIRIhIREQAAAAEQIRIRIhMhIhIRQiUyIREAERIhMiQyQyQyMiEQEAEQIRMhMhMhMhIhMhQyMhIRIRMhIREQAAEAEQEREAEAIRIRIhQyMiIRIRIRIhIhEREQIRMhQyQyIRAAAAAAIRIhIRIRIhMiQyQyQyQyQyQiIREQAAEAIRMiMiIRERIRIRMhMiQyQyQiMhIRMhQiQyMiIhIRIRIRIRIRMhMhIRIREREREAAAEQIREREAIRIRIRIhMhQiQyMhIhIREQEAEQIhQyMiERAAAAERIRMhMhMhIRIhMhIhMhMhIRIhQyZDZDQyQyQyQyQiQiQyMhIRQyZDZDVCUyQyMhMhVDdUdUdUdTdTZTZDZDZDQyQyUyVDQyMiVDZTUyUydUdTZDUyZTdUdTdTZDZDZTZDQyMhQyUyZDdUdTdTZTZDZDVDVDMhIRIRMhMiMiQyUyQyUyVDVDZDVDQyZDQyQyUyUyQiQyQyMiMiMhMhMhMhMiMiMhMhMhMhIRIRIRIRIRIREREQEAEAEQIhMhIRIhIhIRMhQyMhEAEAIRMiQyQyQiQiIRAAAAIRIRIRIRIRIRIhMhIREQEAIRMhIREAAAAAEAAAAAERIRERMhQyMhIRIhMiQiIREQIRMhMhMiMhEAAAAAEQIRMhMhMhQyVDZDUyQyQyQyMhERAAAAIRMiMhIREQEQIRIRIRMhMhMhMhIhIRMhQyQiMhIRMhMhIRIRIhMhIREQEQEAEAAAAAEAIREREQIRMhMhMhMiMiMhIhIREAAAAAEQMhMiMhEQAAEAEQERMhIhEQEAIRIhMhMiIREQIRQyVDUyQiMiMhIhIRIRIREQMhVDVDQyMiMhQyQyVDdUdUdUZDVDZDVDUyVDVDQyMiQyUyQyQyVDZDUyZDZTZTQyVDdTdTdTZTZTVDUyUyQyQyUyUyZTdTdTZTZDZDVDVDQyIRIRIRIhIRMhQyQyMiQyUyVDVDUyMhMhQyVDUyQyQyQyQyQiMiMiMiMhMhMhMhMhIRIRIRIRIRIREREREREAEQERERIRMhMhIRIRIRIRMhMiIREQIRMhMiMiMhMiQyIRAAEAIREREQIRIRIRMhIREREQERMhQiIREAAAAAAAAAIRMhIREQMhQyMhIRMhMiIREAERMhMhIhMhIhEQEAEQIRIhMhMhMiUyZDVDQyMiQyQyMhEAAAIRMiMhIREREQIRMhIRERIRMhMhMiIRIRIhMiMiMhQiQyMhIRIRIhIREQEQEQEQEQAAAAEAIREQEQIRMhMhMiMiMiMiMhIREAAAEQIRMhMhMhEQAAAAAAIRMhIRAAEQIhMhMhMhIRMhMiUyVDQiIRIRIRIhIRIhIRIhQyQyMhIhIRMhUyVDdTdTZTVDQyUyZDZDVDZDZDQiMhQyUyQyQyUyUyUyZDZDQyUydTdTZTZDZDVDQyUyUyQyQyMiMhZDdTZDZDZDZDVDUyMhIRIRIRIRIRQyVDQyMhQyVDVDUyMiIhMiZDVDUyQyMiQyQyQiMiMiMhMhMhIRIRERERIRIRIRIREAAAEQEREQERERERIRMhIREQEQIRMhMiMhIRIRMhMhMiMhMhMiQyIREAEAEQERIhMiMhMhMhIRIhMhIhQyQyIREAAAAAAAIhQyMiIRIRMiQyMhMhMiMhEQEQIRIhIRMhMiMhIRIRIRIRIRMhMhQyUyUyQiIhIhQiMiEQAAEQMhMiIRIRIRMhMiMhIRIRMhQyQyMiIRIRMhQyQyQyQyQyIhIRIRIREAEAERIRIRAAAAAAEQIREQEAIRMhMiMhMhMiMiMiIhEREQIRIhMhMhMhIRAAAAEQIhMhIREQIRIhMhQiMhMiQyMiQyQiIREQIRMhMiIhIhMhMhIRIRIRIRMhQyVDZDZDZDQyQiQyVDdTdTZDZDUyMhMiQyQyQyQyQyMiQyUyQyQyZDZDZDVDUyVDQyQyUyUyQyMhIRMhZDdTZDZDZDVDVDQyMhIRIRIRIRMhQyUyMiIhQyVDUyQiMhMiQyZDUzQyMiMiQyQyQiMiMiMhIhIREQEQEQEQERIREREAAAEAEREREQEQEAEQERIRIREQEQMhQyUyQiIhMhQiQiMiMhMhQiQyIREAEAEQIRMiMiMhMhMiMiQyMiMiVDUyIhEQEQEAIhQyQyMhMhMhQyQyQyQyQyMhMhMhMhMhMiQyMiIhIhIhIRIRMhQyQyQyQiMhIREQIhQyIREAIRMiQyQyMhIRIRMhMhIRIRMhQyUyUyQyMiQiVDVDUyQyQyIhEQEQEQEQEQEQEREQEAAAAAERIRIREQEQMhMiIhIRIRMhIhMhIREQEAERIRIhQiQyIhEQIRIhMiMiMhIRIhMhQyUyQyMiIhERIhIhIRIRMhQyMhERIRIREQEQIRMhMiQyQyZDZDVDQiMhMiQyVDdTZTZDVDQyUyVDUyQyQiQiMhIhQiUyQyQyUyVDQyMiUyVDQyQyQyQyQyMhMhUydTdTZDZDZDVDQyMhMhIhIRIRIRQiVDVDQyMhQyVDQyMiQyQyQyZDQyQyQyQyQyQyQiMiMhMhIREREAEAEQERIRIREREAEQEREQEAEAEAEAEQEAERIREQIRQyVDUyQyMhMiQyMiMiMhMhQyMiIREAEAEQIRQyMhMhMiQiQyQyQyQyVDQyIRIRIRIRMiQyMiMhMhMiQyQyUyUyQyUyQyMiMiQyQyQyMhMhMhMhIRMhQyQyQyMhIRIRERIRMiQiIRIRQyQyQyUyMiIRIRMhIhMhMhMhQyZDZDUyUyZDVDVDUyQyIhEQAAEAEREREREQEAAAAAAAERIRERIRERIRMhIhEQERIRIRIRMhIRAAEAIRMhQiQyQyMhMhMiQiQyQyMhIhIhMiUyQyMhIhEQEQIRMhMhMhMhMhEREAEQEAEAIhQyQyQyMiQyZDZDMiIhQyUyQyVDZDZDVDVDZDZDVDQyMiMhMhIhMhQyVDQyMiQyQyQiQyVDQyMhQyQyQyQyQyUyZDdTZDZDZDQyQiMhMhMhMhIRERIhUyZDVDQyQyUyUyQyQyUyUyQyQyUyUyUyQyQyQyMhIhIhMhIREQEAEQERIRIRIREREQEREQAAEAEQEQEAEAAAEAIhIRMiUyQyMiMhMhMiMiMhMhIhMhMiMiIhEREQIRMiQyMhIRIRMhMiMhMhQiMhIRIRMhEREAIRMhQiMiMiQyUyUyVDUyUyUyQyMhMiQyMiMhMhMiMhIRIRMhMhMhIhIRIRMhMiQyQyQyMhMhMhMiUyQyIhIRMhQyQyQyQyQyVDZTZDUyVDVDVDUyQyMiIREQEAERIRIREREAAAAAEAIRIRIRIhIRIRIhIREAEQIRIRIRIhMhEQEAMhQyQyQyQyQyQyQyQyQyQyQyMiMhMhQiQyQyMhIhEQEAIRIRIREREREQAAAAAAAAEQMhMiMhMhIRQiZDQyIRMiVDUyQyZDdTZDZDZDZDVDQyMiMhMiQiMhMhQyUyQiIhMhMiMiQiMhIRMiQyQyQyQyQiQyVDZDZDVDQiMiQyQyQyQyMiEREQMiVDUyQyMhMhMhMhMhQyQyUyUyUyZDUyQyQyMiIhIRIRMiMiIRERERIRIhIhIRIREREQEQEQEQEREREQEAAAAAEAMhIhMiMiIhMhMhMhMiMhIRIhIhMhQyQyMhIRERIhMiMhEQEAIRIhMhIRERIRIRIhMiIRAAAAEAQyQyQyQyUyVDUyUyQyQyQyMhMhMiMhIhIRIhMhIREQEQIRIRIRIRIRMhQyVDVDVDQyMhIRMhUyVDQiIhMiUyZDZDVDUyQyVDZTZDQyUyZDVDQyQyMhIREAEQIhIhIREQEQEAEQIRIhMhMiMhIRERIREQEQIRMhMhIhMhIREAMhVDQyQyMhMhQyQyMiMiQyQyQyMiIhMhMiQyQyMiIREQEAEQEREQAAAAAAAAAAAAAAIRMhMhIRIREQMhQyMhMhUyVDQyVDZTZDZDZDZDVDQyMiMhMhQyMiMhMhQiQiIhEQERIhIhIhIRMhQyUyQyQyMiIhMhVDZDVCMiMiUyVDVDVDQyIREAIRQyMiMhIhIRIRIRIRMhQyUyUyUyQyVDMhMhIhIRIRIhMiMiMiIhIRIRMhIhIRIRIREREQEQERIRIREREQEAEAAAEQMhMhMiMhMiQyQyQyMhIRIRMhMhQyUyQyMhEQEQIRIREAAAAAEQIhIREQIRMhMhMiIREAAAAAMhZDUyMiQyUyQyQyQyQyQyQyMhIRIRERIRIRIRIhIREAERMhMiMhIhIhQyZDZDZDUyQiMhMhVCZTZDQyQyZDVDVDUyQyMiMiZDdTZDQyUyUyQyMiMhIREAAAIRMhIREQEAEAEAEAIRIRIhMhEREAIRIRIRIRMhQyMiMhIRERMhZDUyMhIhIRMhQyMiMhQiQyMiMhIREQIRMhQyQyIhEREQERIhIREQAAEQEQEAEQEQERMhQiMhIREQERQiUyVDZDZDZDZDZTZDUyVDZDVDQyQyQyMhMiMhIRIRIRIRIREAAAEQIRIhMhMhQyQyQyQyQiMhIRQyZDVDMiQiQyVDVDUyQyIhEAEQMhMhIRMhMiMiMhMhMiQyUyUzQyMiIhIRMhIRIRIRMhMiQyMiMhIRIRIRIRERERERERERERERIRIRIREREAEAEAAAEQMhQyQyMiQyZDUyMhERIRIRMhMiUyUyQiIRAAAAEQEAAAAAAAEQMhMhMhQiMiMhIREAEQEQIRQyVDQyMiQyMiMhQyQyQyQyMhEREQEAERIRIRIRIhIREQIhQyUyMiMhMiUyZDZDUyQyMiMhQyZDZDZDVDZDZDQyQyQiMiMhUydTZTVDUyQyMiMhMhIhEAAAEAIRIREQAAAAAAAAEAIRIRIREREAERIhIRIRMhQyQyQiIhIhMiVDVDMiIhIRIRMhMhMhMhQyMhIRIhEREAIRIhMhIhEREQIRMhQiIREQIRIhEQEAIRIhIRMiQyMhIRIRMiVDZTdUdTdTZDZDZTVDQyUyUyQyUyVDQiMhMiIRAAAAAAEAEQEAEAIRIRMhMiQyQyQyMiMhMhIhMhUyVDQyMiQyUyUyQyQiMhIRIRIhMhIhIhQyUyUyQiMiQyUyUyQyMhIREQEQERIRUyMhIRMhQiMiIhIREREQEQEAEQERIRIRERERIRIREREAEAAAAAAAERQyUyQyMhUyVDMhEAEQIRIhMiVDZDQyIhEQAAAAEAAAAAAAEQIhQyQiMhMhIRIRERIRIRERIRMiQyQyQyQyMiQyUyQyMiMhIREQIRMhMiIhIRIRIhIRERMiVDQyIhMhQyUyZDVDUyUyQyQyVDZDZDZDVDUyQyMiMiQyQyUyZDZDUyUyQyMhIRMhQiIREAEQIRIREQEAAAAAEAEQIRIRIRIRERIRMhIREQIRMhQyQyIRIRMhQyVDQyIRIREQEAEQEQIRQiQyIhMhMhEAAAEQIRMhMhMhMhQyQyIREAIRMhIREAIRMiMhIhMiQyMiIhMiVDVDVDZDZTVDVDZDZDQyMiQyQyUyVDQyMhMiMiEQAAEAERERIRIRIRIRMhQyVDVDVDUyMiMhMiQiQyQyQyQyQyQyQyMiMiQyMhIRIRIhIRIRMhQyUyQiIhMhQyUyQyMiIREREQIRIRZDMhIhIRMiQyMiMhIREREREQEQEREREREQEAERIREREQEQEAAAAAEQIRQyQyMhMhQyMhEAAAIRMhMiVDZDUyMhIREQAAAAEAAAAAEQIRMhQyQyIhEREAERMhMiIREQIRMiUyUyQyQyUyVDQyMhMhMhIRIhQyUyQyMhIRIRIRIRMhUyUyMiMhMiQiUyZDZDZDVDUyQyUyZDVDVDQiMhMhIhQiQyQyUyZDUyMhMhMhIRIRQiQiIhIRIRIhIRAAAAAAEAEQERIRIRIRIREQIRIhEREAIRMhMhIREAIhQyQyQyERAAEQAAAAAAEAIhQyQyMhMhIRAAAAEAMhQyQyQyQyQyIhEAIRMiMhERIRMiMiMhIhQiVDUyQyUyUyQyQyVCVDUyZDZTVCMiMhMiQyQyQyQiQyQyIhEAERIhIRIRMhMhMhMiUyZDZDZDZDQyMhMiQyQyQyQyQyQyQyQyMhIhQyQyMhIRMhIhIRIRMhQyQyIhIRMiQyQyMhIhIhIhMhMiIhMhQyMhMiQyQiMiMiMhIRIREQEQEREREAAAEAEQEREQEQEQAAAAEAIRIRMhMhIRIRIhERAAEAIRMiUyZDQyIRIRIRIhIREREQEAERIhMhQyVDQyMhIRIRQyVCMiIRMhMiQyUyQyQyQyQyMiIRMhQyMhIRQiVDQyMhIRIRIRIhMiQyQyQyQyMiQyQyVDZDZDVDUyQiQyQyVDVDMiERIRIRMhQyQyMiQyUyMhIRMhIhIRIRMhIhIRIRIRIREAAAAAEQEQEREREQEAEAEAAAEQIRAAAAEAIRIREQIRMiMiMiIRAAAAIREQAAEQMhUyZDQyIRERAAAAAAMhQyMiQiQyQyMhIRIhQyMhEQEQIhMhMhIRMhVDdTUyQyQyQyQyVDdTZDZDZDUyMiQiQyQyQyQyQyQyQyMhEAEAIREQAAIRMiMhMiQyUyQyUyVDUyMhERIRMhMhMhQyUyUyUyMhERMhVDQyMhMiQyIRERIhMiQyMiMhMhMiQyMhIRIhMhMhQiMhIRMhQyQyMiMiMhQiQyIhEREQEAERIRIREQEAEAEAEAEAEAAAAAEAEREREQIRIREQEQEQEAEAERMhQyVDQyIRIRIhQyQyIRIREQEQMhQyQyZDZDUyQyQyUyZDVDMiQyUyUyVCUyQyQyQyMhIRIRMiQyQiMhQyUyMiIRIRIRIRMhQyQyQyVDUyQyQyUyZDVDVDVDQyQyQyQiQyMiEREAIRMhMhMhMhMiUyQyMhMiQyIhERIRIREQEAEAEAEQAAAAEQEQEQEQEAAAAAAAAAAAAAAAAAAAAAIRIRIRMhIRIRMiIRAAIRMhIREQMhUyZDVCMhEQEAEAEAERMhIhIRMhMiQyQyMiQyQyIREAERMhIhERIRQyZTZDQyQyQyQyVCdUdUVDQyQyQiQyUyQyQyQyMiMiMiMhEQAAAAAAAAEQMhMhMhMiMiMhIhQyUyMiERAAEAERIhQyZDUyQyMiIRMhUyVDQyQyQyMhERIRMhQyQyMiMhIhMhMhIRIRMhMhMhMiMhMhQyVDUyUyQyMiQyMhEREQEQEQIRMhIREQEAAAAAAAAAAAAAEAEREREAEAEREQAAAAAAAAIRIhMiUyUyQiMhMiQyUyMhEQEQEQMhQyQyQyUyUyQyUyZDdTZTZDZDZDUyUyUyQyVCZDUyMhMhQiUyUyQyMiUyUyMiIRERIRMhQyQyQyVDZDUyMiQyQyQyQyVDVDQiMhIRERERIREREQIRIhIRMhQyUyVCUyUyUyMhERIRMhIREQEQEQIRIREREQAAAAEAEAAAAAEAAAAAAAAAAAAAAAEQIhIRIREQEQQyUyIRAAIRIhEREQMiUyQyMhIREAEQEQEAEQEQEQMhQyQyUyVDVDVCQyMhIRMhQyIRIRQyZDZDVCQyUyVDVDZTdUZDMiQyVDZDZDUyMiIRIRIRIRIREQAAAAAAAAEAMhMhIRMhMiIRIRQyVDQyMhEQAAEQIRQyZDVDQyMiMhMiQyUyQyQyQyMiIhMhQyVDVDQiMhIhIhMhMhMiMiMhMhQiQyQyUyZDZDZDVDQyMiAAIRIRIRIRIRIRIhERAAAAAAAAAAAAAAEQEREQAAAAAAEAAAAAAAAAIhMiIhMhQyQyQyQyQyQyMhEQEAEQIhQyQyMhQiQiQiQyZDdTdTZTZDZTUyQiUyUyUyZDdTVDQyQyUyVDUyQyUyVDUyMhERIRMiQyQyQyUyZDZDQyMiMiMiMhQyVDQyIRERAAAAEAIRMhEQEQMhMhQyUyUyUyVDUyMhEQIRMhIRERIRIhIhMhMhERAAAAAAEAAAAAERERAAAAAAAAAAAAEAIRIREQAAAAMhVDQyEQEQIREREQIRMiMhIhIREQEQIREQAAAAEQIRQyUyVCZTdTZDVDQyMhIhMhMiIhMiZDZDVCVDVDZDZTZDZTdTUyQyZDdTdTZDQyEREAEQEQAAAAAAAAAAEQEQMhMhIhQiQyMhIhQyZDVDQyIhEQIRIhMiVDVDQyMiMiQyQyQyMiMiMiQiMiMhQyZDVDQyIhMhMhMiQyQyQyMiMhQyQyUyVDVDVDVDUyQyQiAAMiIRIRMhIhIRERERAAAAAAEAEAAAAAEQIREREAAAAAAAEAAAAAEQQiVDQyIRMhUyUyQyQyMiIhEQIRIhIhMhMhIRMhQyMiQyVDZDUyQyQyQyQyIhMiVDUyQyZDZTUyMiQyUyVDVDZDZDVDQyIhEQMhUyQyQyUyVDZDVDQiMhIhMhQiQyQyMhMhIREAAAERMhIRAAIRQyQyQyMiMhQyQyZDVDZDdTdTEQEAIRIRIRIhIRAAAAAAEQEAAAAAIRAAAAAAAAAAEQIRIREREAAAAAIRUyQyIRIRIhEQAAEQIhMhIhIhIhMhMhMhIREQIRMhUyZDZDdThkdUVDQyMhIRIRMhMhMhQyQyQyUyVDVDZDVDUyVDVDUyVCZDdTZTVDMhEAEQIREQAAAAAAEQMhMhIhQyQyUyZDUyMiUyZDVDQyMhIhIRIhMhMiQyQyQyQyQyQyQyQiQyQyQyQyMiMiUyVDQyIRIhMiQyQyQyQyQyMhQyUyUyUyVDUzQyMiIhIhMiQyMhIhMhAAAAEAEAEAAAAAEAEQAAAAAAEREREAAAAAAAAAEQEQIRQyZDZDQyMhQyVDVDQyMhIhIRIRMiMhIhMhIRIRMhQyQyUyVCMhIRIhIhIhIRIhQyVDUyQyVDZDQyQyUyZDZDZDZDZDUyQyIREQMhUyUyQyVDUyUyQyMhIhIhMhQyQiMiQyQyIREAAAEQIRAAIRMiQyMhIhIRZDZDZDVDVDZDZDQyIRVDVDAAEQERAAAAAAEAIhEQAAAAEQAAAAAAAAEQMiMiERAAAAAAEQMiMhIRIhMhEAAAAAERIRIhIhMhMiQiMiMhIhMhQyZDZTdTdUhUhkZTMiIRIhIRERMhMiMiMhMiQyVDUyQyUyQyQyUyUyUyVDZDZTZDQyIRERIRIREQEAEAEAIRQyQyQyVDZDdTdTUyUyZDZTUyMhMhIRIRMhMhMhQyUyUyUyQyQyQyUyUyUyUyQyMhMiQyQyMhIhMiQyQyQyQiQyQyQyUyVDUyVDVDQyIREAEAIhQiMhMhMiAAAAMhEQAAAAAAEAEQEQAAAAAAAAAAAAAAAAAAMhIRIRMhUyVDVDQyMhQyUyQyMhIhIRIRIhMiMhIhIhIRIRQyQyQyQyIRAAEQMhIhMhMhMiQyVCUyQyVDZDZDVDVDZDZDZDZDZDUyQyIREQQiVDUyUyQyQyUyUyQyMhMhMhMhIhQyUyMhEAAAAAAAEQIRQiQiMiMhIRZDVDVDVDQyUyUyUyMiUyUyERIREQAAAAAAEQMhQyERAAEQERAAAAAAAAIRQyIhAAAAAAEAMhMhIhMhMiEQAAEAIRIRIhMhMhMiQyQyMhIhMhQyUyVDVDVDZDZTdTUyIRIRMhIRIRMiQyQyQyVDZTZDVCZDZDZDVDUyQyQyUyVDZDUyMiMhIRIREREQEAAAAAMhZDVDZDdTZDZDZDVDVDZDZDQyMhMhMhMhQyMhMhQyVDVDVDQyQyUyVDUyQyQiMhMhQyQyQyQyQiQyQyQyQyUyUyUyUzVDVDQyQyMiIREQEAIRQiMiMhQyUyQyQyMhAAAAAAIhIRAAAAAAAAAAAAAAAAIhIRIRIRIRIRIhQyQyUyQyMhMiQyMhIhIRERERMhQiMhIRIRIRMhQyUyQyIRAAAAMhMhMhQyUyQyQyVDUyQyZDdTZTUyUyZDZDZDZDVDQyMhEQIRQyUyQyQyQyUyZDVDQyIhIRIhIRIhQyQyIRAAAAAAAAIRQyQyMiMiMhZDVDUzUyUyUyQyQiMiIREQIRIhERAAAAAAMhQyVDUyIREQIRIREAAAAAAAIhMiIREREQEQIRMiQiQyUyMiIRMhQyMhIRMhMiMhQyUyQyIRIRQyUyQyMhMhMhQyVDZDQyEQIRMhIhMiUyQyQyVCZTZDVDZDZTZDZDVDQyQiMiQyQyUyQyMiMhIREQEQEAEAEAIRUyZTZTdTdTZDVDZDVDVDZDUyMhMhQiMiQyQyMhMhQyZTZDVDUyUyVDUyQyQyMhIhMiQyQyUyQyQiQiQyQyQyUyUyUyVDUzQiMhMhIRIRIRIRMiQyMiQyUyUyQyMhMhMiQyQyQyEAEAAAAAAAQyUzUyMiIRIRIRIhIRERMhQyUyVDQyMhQyQyQyMhIREQMhQyQiIREQEQIRMhUyUyIRAAEQIhMhMhQyZDQyMhQyUyQyQyZDdTVCQyVDZTZDUyQyQyIhEAEAIRMhMiMiMhQyUyVDQyMhEQIRMhMhQiUyQyERAAAAAAEQQiUyQyQyMiZDVDUyUyQyQyMhIRIhMhIREQEAAAAAAAEQQyUyVCUyQyIhIREQEQIRIREQIRUyVDQyQyQyMhQyVCVDZDZDUyVCZDQyIRQyVDUyUyVDVDMhIRMhVDUyMhIhMhQyVCZDZDMiERMhQyUyUyMhIRIhQiQyQyUyZDZDVDVCUyMiMhQyVDZDZDUyQyMiIRERIRIRIRIRMiZDdUdUdTZTVDZDZDUyQyQiMhIhMhMhMhUyVDUyUyZDdTZDZDUyUyUyQyQiQiIhIRMiQyUyUyQiMhMhMiMiQyMiMiQyUyMhIRMhMiIhIhMhMhQyQyQyQyQyMiIRIRMhMiMiMhQyVDUyMhIhMiVDUyQyMiMiMhMhMiEQIRQyVDZDVDQyUyZDUyQyIhERIRMhQyIhAAAAERMhQyUyMhEQEQIhIRIRMiUyUyMhMhQyUyUyVDdTZDQyVCZDZDQyMiMhIREQAAEAEAIRMiQiMhQyUyQyQiIhIRMhQyUyVDVDMhEQEAAAAAIhUyVDUyQiZTVDQyQyMiMhIhIRERIRIhIRAAAAAAAAIRQyQyUyQyQyQyMhERERMhUyQyMiZDhkdUdTZDVCQyUyZTdUhkhkZTdTZDQyUydTZTZDZDZDQyIhMhUyZDQyMhMhQyZDVDVDZDMiIRMiVDVDMhEQEAEQIhMhQyVCZDZDUyQyQyMhVCdTdUdTZDQyQyQiIRIRMiQyMhMhQydThUdUdTZDZDZDUyQyMhIRIRIRIRIhUydTdTZDVCdTdTZDVDUyQyQyMiMhMhIRIRMiQyQyQyMhIRMhMiMiMhMhMhQyMiIRMiQyMiIhMhMhMiQyQyQyQyMiIREQIRIhIhIRMhUyVDUyMhMiUzUyUyQyQyQyMhMhQiMhQyVDZTdTZDZDZDQyMiMhERIRIhMhMiEQAAIRMiQyQyMhEAAAEQAAAAIRUyVDUyQyVCZDZDZDZDVDQyUyZDUyQyQyMiMiMhMhIREQEAIRQyQyMiQyVDUyQyMhMhQyUyVDVDQiEREQIRIRIRQyZDUyMhZTZDQyQyQiMhMhMhMhIRIhMhEQAAAAAAEQMhMhMhQyQyZDdTUyQyVDdTZTZDhUhkhkdTZDZDQyMhZDdUhkhkdTVDVDVCZDdUdTUyQyUyQyMhMhQyZDZDQyMhQyUyQyQyUyVCMhIRUyZDQiIRERIRMhQyVCVDZDZDVDUyUyQyVDdUdUdTdTQyQyQyIRERMhQyMhMhQyZDhUdUdUdTdTZDZDMiMhMhMhIRIRIRUydTZTVDQyQidTdTZDUyQyQyMhMhMiMhIRIhMhMhMiMiIhIRIhMhIRIhMhMhQyMiQyUyMiIRIRIhMhQiUyUyUyQyMhERIRMhIhIhQyUyVDVDQyMhUyUyQyMiMhMhMhIRMhMiUyVDdThUdUZDVDQyIRIhIRIRIhMhIhIREAMhUyQyQiMhAAAAAAAAAAEAQyZDZDVDVDZDdTZDVDUyQyQyUyUyQyQyQyQyQyUyQyMhEREAIhUyQyQiQyVDUyQyMiMiQyUyUyQiIREQIRMiMhMhQyQyIhUyZDVDVDQyMiMhMiQyMiIRIRIREAAAAAAAERIREQIRQyAAdUhkdUdUhkhkhkhkhkhkdUVDQyMiIhQydThUhkdTQyQyUyZDdUdTUyMhMhQyQiQyVCZDZDQyMhQyUyQyMhMiQyQyMhQyVCMiIRIRMhMhQyVDZTZDZDZDZDZDZDZDZTdTdTdTZDQyMiIREQIhQiMiMhQyVDZDdUdUdTZTZDZDQyIRIhMiMiIRIRQyZDZDUyMiMhQydTdTVDUyQyIhIhQyQyMhIRIhMhMhMhMiMhIRIRIRIRMhMhQyQyUyUyQiIRIRIRIRIhQyUzUyUyMiIRIRMhMhMhQyVDUzVDUzQiQyUyUyMiIRERIRIRERMhMhVDVDdUhUZDMiIhIRIhMhIRERIRIRIREQMiVDQyIhIREQAAAAIRMhIRMhQyZDZDVDZDdTZDUyUyQyQyUyVDUyQyUyUyQyQyQyMhEQAAAAMhVDQyMiQyVDUyQyQyQiQyQyMiIREQEQIhMhIREQEQEQAAQyZDVDQyMhIhIRMhMiIRAAAAEAAAAAAAAAEQEQEQIRAAAAhklkhkhkhkhkhkhUdTVDQyMiMiMhQyZTdUdTZDVCUyVDZDdTZDUyQyIhMhVCVDVDZDZDVDQyVDdUZDQyQyUyUyQyQyQyMhERMhQyQyQyUyZDZDVDZTdUZTdTZDVDVDZDdTdTQyIhIRIRMiVDUyQiQyVCUyVDdUdUdTZDZDQyIhIRMhQyIREQQiZDZDUyQyQyQyZDZDVCUyQyMhEQMhQyMhIRIhMhMhMhQyQyMhIRIRIRIhQiQyQyUyQyMiIhIhMhIhIhMiUyUyQyMiIRIRIRMhMiUyVDUzQyUyQyQyQyQyQiIhERIRMhMhIRMhIhVDUyZDZTMiEAEAIRMhIREAEQIRIRIRMhUyQyIRIREREAEAIhQyQiMhIhQyZTdUZTdTZDVDQyQyQyQyUyUyUyUyVDUyQiMhIREAAAAAIRQyUyMiMiQyUyQyQyQyMhMiMiIREAAAIRMhIRAAAAAAAAAAdUZTQyMhIRIRIRIhIRAAAAAAAAAAAAAAAAEQAAAAEQAAUylkhkhkhkhkdTZDUyMiMiMiQyQyQyZDdTdTZDVDVDZDdUdUUyQyUyQyMhQyZDZDUyVDdTZDVDdUhUZTVDVDUyQyQyMiMiIRMhUyUyQyQyVDZDZDdTdUZTZDZDVDUyUyVDZDQyIRIRIRQyZDZDUyQyQyQyQyZDdUdTdTZDMiMhIRIRMhMhIRMhVDZDVDUyUyVDZDZDVDQyQyMhEREQMhMhERIRMiMhMhMiQyQyIhIRIRIRMhQyQyUyQyMiMhMhQiQiMiMiQyQyQyMiIRIRIRIRMhQyVDUzQyQyQyQiMiQyQiMiMhIRMiQyMiIRIRIRUyQyZDVCEQAAEAMhIhEAEAEREQERIRMhMhIRMhMhEQAAERMiQyMhIhMhUyhkhkdTVDUyQiMhMhMhMiQyMiMiQyQyMiMhMhIRERERIRQyQyQyQyQiMiQyQyQyMhIhMhIhEAAAIRMhIhEAAAAAAAAAMhdTQyQyIRIREQEQIRIRAAAAEAEQAAAAAAAAAAAAAAEQERVDMihkhkhkdUVDQyQyVCVDVDVDQyQiZDZTZDVDZDZDdTdUVCMiVCZDQyMhQyZDQyQyZDdUdTZDdTdUZTQyIhIRIRERIRMhMhMhMhIhMhMiUyZDdUdUZDUyUyZDVDUyUyUyQiIRIhMiQyVDVDQyQyMiMiMiQyZDdTdTZDQyMiMiIhIRMhMhMhQyQyUyVDVDZDZDUyQyQyMiQyMiIRIhMhIRIhQyQiMhMiQiQiMiIRIRMhIhMhQyUyVDQyMhMiQyQyQiMhMhQiMiMhMhIRIRIRIRQyUzUyUyQyQyMiIhMhQyMiMhIhIRMhMiMhEQEQERQyQyQyIhAAAAMhQyMhIRIREREQIhMhMhMhQyQyIhEAIRMhQyQyMhMhMhZDhkhUVDQyQyMhIRMhQiQyMiMhQyQyQyMiQyQyMhMhMiQyQyQyQyQyMhMhMiQiQyMhIRIREQAAIRQiMhIRAAAAAAAAAAQydUUyMhEQEQEAIRMhIhERIRIhIhEQAAAAEAEAAAEAIRIRAAMhhkhkhkVDQyUyZTdUdTZDQyIhQyZDVDVCZTdTZDZDZDQyVCdTVDQiQyUyQyMhVCdUdUZDQyVDdTUyAAAAAAEAAAIRMhMhEQEAIRMhMiVDhUhkZDQyQyUyZDVDVDQyQyMhMiUyUyUyUyQiMiMhMhMhMhQyZDZTVDQyQyQyQyMhMhMhQyQyQyMiUyZDZDZDQyMhMhMiQyQyMiMiQyQyMhQyVDQyMiQyMiMhMhIRMhMiIhMhQyUyQyMhMiQyQyQiMhIRMhMhIRIhIhIhMhMhMhQyUyUyQyMiMiMhIRMiQyMiMhIRIhMhMhERAAAAEQMiMhIREQIRQyZDZDQyMhMiQyVDZDZDVDUyVCQyIRMhQyUyZDUyMiMhMidThkdUQyUyVCMiMhQyVDUyQyUyZDZDVDVDZDQyMhMhQyQyMiMhQiMhIRMiQyUyUyMhIRIREQMhQyMhEQAAAAAAAAAAAAZTdUQyIRIhMhMhQiMiIhIRIRIRIRAAAAAAIREREQIRIhIRAAZDhkhkVCUyVDZTdUZDUyQyIhIhQyUyUyZTdUZDVDZDZDZDdUZDQyUyZDUyQyVCdTdUZDMhIRQyVDERAAAAEQEQEQMhQyMiIRMhUyUyVDhkhkZTQyMiQiUyZDZDZDUyQyQyUyZDZDZDZDVDVDQyMiMiQyZDdTVDQyQyUyUyQyQyQyQyQyQyQyUyZDZDVDQyMhMhMhMiQyMhIRMiQyQyMhVDZDQyQyMiMhMhMhMiQyMhIRQyVDVDUyUyUyUyQyMiIhIhMhMhIhMhQiQyQyMiMiQyUyQyMiMiMiIhIRMiQyMiMhIhIREREQAAAAAAIRMhIRIRMiZDdUdUZDQyUyZDhUhkhkdUZTZDVCMiMhUyVDZDZDUyQiQyUydUhkZDUyVDUyQiQyVDVCVCZDdUdUdUZTZDVDMiIRMhQyQiIhIhMhMhMhQyQyUyQyIhIRIRMhQyMhAAAAAAAAAAAAIRIRhkdUQyMiQyQyQyMiIhIREREAEAEQAAAAEQMhIhMhMhIRIRIRdUhkZDQyZDdUdUZDQyQyMhIRIhMiQyZDdUZDQyZDdUZDdTdUZDQyZDZTZDZDdTdTVCMhEAEQMhIhAAAAAAEQEQIRQyUyQyMhQyZTdTlklkdUUyQyQyQyZDdUdTZDUyQyQydTdUdUdUdTdTZDUyQyQyZDdTVDQyQyVDVDVDUyUyQyUyUyUyZDZDZDVDQyQiMhMhMiMiMhIRERMhQyQyVDZTZDQyQyQiMhQyQyQyQyMhMhUyZDVDVDVDUyQyQyMhIhMhMiMhMiQyUyUyQyQiQyUyQyQyQyQiMhIRIRMhMiMhIRIRAAAAAAAAAAERMhMhMhQyZThkhkZDQyUyZDdThUdUdTZDZDZTVDQyUyZDZDdTdTQyQyUyZDhkhkZDVCVCUyQyQyUyUyZTdUdUdUdTZDZDQyIhERIhQyMhIRIhMhIRIRMhMiUyQyMhMhQyQyMiEAAAAAAAAAEQIRIhIRZTMhMiMiMhMhMiMhIRIREREQEQIRAAAAMhQyQyQyIhEAIRAAQydUdTdThkdUdTQyQyQyIREQIRMiZDdUdTUyZDhkdTVDZDdTVDUyZDdUdUdTdTVDMiEQEAEQIREAAAAAAAAAEQIhQyUyQyQiZDhklklkdUVCVCZDVDVDdThUdTVDQiMhVDdUdTZDZDVDQyQyQyQyZDdTZDQyQyZDVDUyUyUyQyQyUyVDZDZDZDUyQyQyQiMhMhMhMhMhIhMhVDdTdTZDZDUyUyUyQyMiQyQyQiMiMhMiQyVDVDVDQyMiMiMiMhIRIhMhMiMiMiMiQiMiQyQyQyQyQiQyMiMhIRIRMhMhIhIRAAAAAAAAAAERMhMiMhQydThkhUZDMiQyVDZDZDZDVCVCZDdTdTQyQyZDdTdTdTVDMiUyZThUdUZTVCVDZDZDVCQyQyVDdUdUdUZDVDVDUyMhEQEQIhQyMhIRIhIREAEQIRQyZDQyMhQyQyQyIRAAAAAAERMhMiMhIRAAAAIRdUIhIRMhMiIRIRMhIhIRIREREAIhQyQyQyIhAAAAAAAAhkhkhkhkhUdUVDMhMhMhERIRMiUydTdUZDZDhkhkZTZDdTdTZDVDdTdUdUZDVDQyIREQEQEREQEAAAAAAAAAIRIRQiVDVCUydUlkhkdUVDVDdTZDVDZDdUdUZDMhIRQyZDZDUyQyMiMhMhMiQyUyZTZDQyQyVCVDQyUyUyQyQyUyVDZDZDVDQyQyQyQyQiMhMhMhMiQyQyVDZTZTZDZDZDQyQyQyMiQyQyMhMhMhMhMhQyVDVDUyMhMhMhMhIhIRIRQiQiIhIRMhMhMiQyQyQyMiMiMiMhMhIRIhMhIRIREQAAAAAAAAIRMhMiMhQyUyZDZTUyMhIhQyVCVDZDZTZDZDdTdUUyMhUydUdUZDUyQyVDdUdUdUdTQyQyVDZDVDQyMiQyVCZDdTUyQiMhQyMhIREQIRQyVCIhERIRIRERMhUyZDUyMhMiQyQiMhIREAEAIRQyVDQyIREAAAEAlkhkMiMhQyMhERMhQyMiMhMhMhMhUyQyMhIRAAAAAAAAIhlkhkhkdUdUZTQyIhMhQiQyUyVDZDdTdUdTdThUdUZDZDZDZDZDVCZDdTVDQyMhIREQEAERIRMhIRAAAAEAMhIhIhUydTZDZDhUlkhkdUdUhkhkdTdUhUdUZDQyIRQyZDZDZDQyMiMhMhMiQyQyQyQyMiMhMiUyVCVDZDUyQyQyQyUyVDUzQyMhMhQyQyMhMhQiQyQyUyUyVDZDZDZDZDQyMhQyQyQyQyMhIRMhMiIhMhVCZDVDQyMhMhMiMiIhIRQyUyMiIRIhMiMiQiUyQyQyMiMiMiMiMhIhIhIREQEQEAAAEAEQERMhQiMhIhQyQiQyUyMhEQIRQyUyZDdUhkdUdTdTVDMiQydUdUdUVCQyVDdUdUdUdUVDMhQyQyQyQyMhQyUyQyQyUyMhEQERMhIhIRMhQyVDMiEQIhMhIRMhUyZDVDQyMiQyQiMhMiMhERIRQyZDZTQyEQAAIRMilkQyQyMiQyMhIhQyQyQyQyQyQyQyUyMiIREQAAAAAAAAZDlkhkdUdUdUUyMhMiQyVDZDZDZDZDdTdTdTdTZTVDUyUyVDZDVDQyVCQyIhEQEAERIRIRMhQyQyIREAIRMiMhMhQydTdUZDZThklklklklkhkhkhkhkhkZTUyMhQyZTdTZDVDQyMiMhMiQyQyQyMhIRIRIRUyZDZDZDZDUyQyQyUyVDUyQyMhMhQiQyIhIRMiQyQyQyUyQyQyQyVDVDVDQyMiQyQiMiMhIRMiQyMhIhQyZDZDUyQiMhQiQyMiMhQiUyQyMhIhMhMhMhQyQyQyQyMiMiQiQiMhIRIREQAAAAEAEQEQIRIhMiMhIhIhMhMhUyVDMiIRMhUyZDdThkhkZTVCQyQyUyZTdUdUZDQyVCdTdTZTdTZDQyMiQyUyUyQyQyVDQyMhQyUyMhEQIhQyQyMhMhQyMhEQIRQyIhIRQiVDUyQyQyVCVCQyQyQyIREQMhUyZDVDMhAAEQMhQyMhIhEQIhMiMhMhMhQiQyUyVDQyQyQyMhIREQAAAAAAAAlkhkdUdUdUUyMhIhMhMiQyZDVDZDZTdTdTZDZDUyQyQyUyUyVDUyQyQiMhIhIRIhQiMhIhQyVCMiEQIhQyMhIhMhVDdTdTZDZThUhkhkhkhkhkdUdUdUZDQyMiMiUyVDVCUyUyQyQiMhMiQyQyMhIRIRMhUyZTZDVDVDUzQyQyUyZDUyQyIhIRMiQyIREAIhQyMhIhMhQyUyUyVDZDVDQyMiMhIRIRMhMhQyUyQiIRMhUyVDUyQyMiMiQyMiMhMhQiMiMhIhIRIRIRMhUyQyQyQiMiQiQyMiMhIRIREQAAAAEQERIRMhMiMhMhQyMiQyUydTZDUyQyUyZDdTdUhkdUUyMhMhUyZDdTZDVDUyUyZDZDVDUyVDZDQyQyUyQyUyQyUyVDQyIhQyZDQyMhQyZDUyMhMhMhIRIRMhMhIRIRQyUyQyQyZDdTZDQyQyMhIRIRQyUyUyQyIREAIRQyMhEAAAAAIRMiMhIRIRMiQyVDVDQyQyMhIRIREQAAAAAAlkhkZThkhkZDMhIhIhIhMhVDZDZDZDZDZDVDQyQyMiQyQyQyQyUyQyMhMiQyQyMiQyQyMiQiQyQyIRIRQyMiIRIRMiZDdTZDVCVDZDdTdTdTdTZDZDZDZDQyIhMiQyQyQyUyVCZDVDQyMiQyQyUyQyMhQyVDdTZTUyQyUyUyUyQyUyVDQyIRIRMhQyIRAAEQMhMhIRIRMiUyVDVDVDQyQyMhIREQEQIRMiQyVDUyMhIRMhQyQyUyQyQiQyQyMhMhMhIhIRIhIhIRERIRQiUyQyQyMiQiQiMiMhIRIREREAAAEAEQIRMhMiMhMhQyVDQiUyZDZTZDVDUyZDdUhUhkdUZTQyMiVDdTdTZDVCQyUyUyQyQyQiQyZDZDQyMiIhIRMiQyUyVDMhIhZDdUVCMhUydTVDQiQyQyMiMiQyMiMiQyZDZDVDZDdUdUVDMiQiMhMhQyVDVDUyQyIREQMhQyMhAAAAEQMhQyMiIhQyUyVDZDQyMhIREQIRIRAAAAAAdUZTVDdUhkhkQyMiQyQyQyZDdUZTUyUyQyQyQyQyQyQyQyQyQiQyVDQyMhQyVDQyQyUyVCVDVCQyMhIhIhIRIRERIRQydUdUVDVCVDZDZDZTdTZDVCZDZDQyMhQyVDUyUyVDVDZDZDUyMiUyZDdThUZDVDZDdUdTZTVDUyUyUyQyMiQyQyIhEQIRQyMhEAERMhMiMhMiQyUyZDZDQyMiIhIhIRIRIRIhQyQyUyQyMiIhMhQyUyUyUyQyQiQyQyQiMiMiMhMhMiMhIRIhMhUyUyQyMhMiQiMhIRIREQAAEAEAAAEQIRMhQiMhMhQiUyQiMhUyZDZDdTZDZDdThkhkdUdTZTVDVDdUdTZDUyQyUyVDMiIhMiQyZDdTQyIRIREQIRQiQyUyQyMhUyhUdUVDQyVDdTVDUyUyUyQyQyQyUyVDdTdUdTdTdUdUZTQyQyQyIhMhZDZDVDQyQiIRERMhMiIRAAEQIRQyVDUyQyZDZDZDUyIhEAAAEQEQAAAAAAVDQyQyZDhkhkdTQyUyZDZDVDdTdUVCMiMhMhMiQyUyQyQyQyQyQyVDVDQyUyZDUyQyVCZDZTdTVDMiMhIREAAAIRIRIRVChkdTUyQyQyQyVDVDUyQyVCVDQyQyUyZDVDQyVDZDZDZDVDQyVDdUhkhkhUdUdUdUdUdTZDZDQyQyUyQyIhMhMhIREQIRMhIRIRMhMiQiUyVDUyVDZDUyMhIRIRIhIRIRMhQyUyUyQyMhIhMhQyVDUyUyVDQyQyQyQyQyQyQyMhMiQyQiMiQyQyUyQyMhMhMiIhIRIRERAAAAEQERERIRMhMiMhMhQyQyQyIhMhZDdUhkhkdUdThkhkdUZDZTZTZDZDZDVDUyQyVDZDVDMiMiQyVDZDQyEQEQIRMhQyVDVDUyQyVCdUdUZTQyMiZDhUdTZDUyQyQyQyUyUyZDdUdUZDZDdTdTZDUyQyIhERQyZTVDQyQyMhEAAAERIhEQEAIRMhQyZDZDdTIRAAUyQyIhEAEQAAAAAAAAVCQiMhUydUhkhkZDQyQyUyQyQyUyVCMiIRIRIRIRMiQyMiMiQyQyVDZTdTZDZDZDUyVCdTZDZDVDQyMhIhEQAAEQMiMhIhZDdTQyIREQERMiQyQyQyZDZDUyQyVDdTZDQyQyVDZDVDQyQyVDdUhUhUdUdUdUdUdUdTdTZDVDQyVDZDQyMhMhMhIRERIRIRIRIhIhIhMiUyQyMiQyVDUyMhMhMhIRIRIhMhQyVDUyMiMhMhQyZDVDUyVDVDQyQyQyQyQyQyMhMhQyUyQyQiMiMiQyMiMhMhIRERERIRERAAEQIRIRIRIRIRIRIRMiUyUyMhIhMhdUhUhkhkdTdTdUZTUyVCZDZDZDVDVCVDVDVDZDdTVDMiQyUyUyMhEAAAIRQyUyVDVDQyQyQyZDdUdTVDQyQyZTdUdUQyMiMiMiQyQyUyZDdTZDUyVCdTZTVDUyMhEQMhVDVDQyQyMiEQAAAAEQIREQIRMiQyVDdThUMhMhdTZDEQAAAAAAAAAAAAUyQyMiUydThkhkhkVCIhMhQyMhMhMiMiIREQEAAAEQMhMhMhMhQyVCdTdUdUdTZTZDUyVDZDVDUyQyMiMhIREQEAIhQyQiMhUyQyEAAAAAIRQyMiQydThkZDQyZDdTZDQyMhQyVDVDQyQiVDdUhkhUdUdUdUdTdTdTZTZTZDUyUyZDZDUyMhMhMiMhIhMhIRERIRIRIhQiQyMiMhQyZDUyQyMiMhIRIRMhMiUyZDUyMhMhQyVDZDVDVDZDVDQyMiQyQyQyQyMiQyUyUyMiMhIhMiMiMhMhIRERERIRIhIREQIRIhIREQAAAAEAIRQyVDQyMhIRIhZDdUhkdUVCVCUyQyUyVDVDVDUyUyVCVDVCUyZDZDMiIRQyQyMhEQAAEQQyZDUyQyMhIhMiVCdUdUZDQyQyQydTdUVDIhIhMhMhQyUyVDZDZTUyQyZDdTVDQyMiIRMhUyVDQyUyVCMhEAAAEQIRMhQyQyQyQyZDZTdTlkllhkMhMhEREAIRhkZDUyUyVDVDZTdTdUhUZTMiEAERMhIRIRMiMiMhMhIREQMhQyMiMhMhQyZDdUZTZDZDVCQyQiQyUyUyQyQyMiIREQAAAAMhQyMhIhQiMhIRIRQyZDZDQyZDlkdTQyZDdUdTVDMiIhQiVDQyMiVCdThUhkdUdUdTVDdTZTZDZDZDZDZDZDZDVDQiIhMiQyMiMhIREQIRQiQyQiQyQyMhMhUyZDVDQyMhIRIRMiQyQyUyZDQyIRIhQyUyVDVDUyUyQyMiQyUzVDVDVDQyUyUyMiIhIRIhMiMhIRIRIRIRMhMiMiIRERERIREAAAAAAAIRMiVDVDMiIRIRMhZThkhUQyIRMhMiUyZDQyQyQyQyUyUyQyQyQyQyMiIRMhQyIhEQAAEQQyZDQyMhIRIRIhUydTdUdUUyQyQyUyZDdTQyIRIRIhMhUyZDZDZTVCQyQyZDUyMhMiMhMhQyVDVDUyUyQyIhEQIRMhQyVDVDUyQyUyZDVCZDlllkhkhkhkZDZDdUhkZDUyVDZTZTVDUyZDZDVDIhAAEAIRIRMhQyQyQyQyQiMhQyQyMhMhQyVDdUZDVDZDVDMiMhIhMhVCVDQyQyMhEQEAAAEQMhMhIRMhQyQyUyVDdUhkZTZDdUhkZDZDhkhUZDQyIhIRMiUyQyUydTdUhkhUdUdTQyVDdTZTZDZDZDZDZDVDUyQyMhMhQyQyMiMhIRIhQyVDVDQyQyQyQyUyZDZDUyMiIhIRMhVDVDQyUyUyMhIRIhQyUyVDUyQyQyQyQyVDVDVDVDUyUyUyQyMhIRIRIRMhIRIRIRIRMhQyQyQiIREAAAAAAAAAAAEQMiQyUyQiIRIRIRMiZDdTQyAAIRQyQyVCQyIRIRMhQyVDUyQyMiMiMhIhMhQyIREAEQEQMiZDVDIhIRIRIRQyZDdUdTVDUyQyUyVDZDZDMhEQEAEQMhUyZDZDQyMhQyQyMiIRIhMiIhIhQyQyQyMiMiMhEQEQMhQyZDZDQyMiQyVCVDVDhklklkhklkhUZDZDdTdUZDUyZThUZDQyUyZTdTZDIhEAIRIRMhUyVDQyQyQyIhIRQiMiMhMiQyZDZTZDdTZDQiIRIRMhUydTZDUyQyMiIhEQAAEQIRIRMhQyQyQyVDZDdUhkZDZDdThkhkhkhkZDQyIRIRIhQyUyUyZDdTdUhkdUdUZDZDdTZTZDZDZDVDUyQyQyQyQyMiQyQyMiMiMiQyQyZDZDQyMhMiQyUyZDZDVDQyMiMhMhUyZDQyMhQyQyMhIhQiQyUyUyQyQiMiQyUyVDUyUyUyUyUyUyMiIRIRERIRIRIhIRIRIRMhQyQyMiIRAAAAAAAAAAEAIRIhMhIhERIRMhMhQyUyQyEREQQyVDVDUyMhIRIhUyZTZTVDMiMhMhMhQyQyMhEQIRMiMiZDdUUyIRIRMhMiZDdUdTZDZDVDUyVDVDVDQyEQAAAAEAMhVDZDQiIhQyUyMhERIRMhMhIRIhMiMiMhIRIREQAAIRQyVCZDQyMhMhQyVDZDdThkhkhkhkhkdTUyVCZDdTZDZDhkdTUyQyZDdUdUVCMhMhMhIRMiZDVDQyMiIhEQMhQyMhMhMiQyZDdTdUdUQyEREAIhVCdUdUZDUyQyQyMhEAAAAAEQMhUyMiMhQyVCZDdTZTVDZDdUlkl1lkdTVCMhIRIhQyVCZDZDZDdUhkhUdUdUdUdTdTZDZDZDVDQyQiQyQyUyQyQiMiMiMiQiQyUyUyVDQyIRIRMiUyZDZDUyQyQyMhMiQyVDUyMiMhQyMiMiQyUyQyQyUyQyMiMiQyVDUzUyUyQyQyQyMiIRIRIREQIRMhMhMhIRIRMhQyMiMhEQAAAAAAAAEAIREQEAEQEQEQIhQyQiMiUyQyMhQyZDZDZDZDQyQiVDdUhUZTUyMiQyVDZDZDQyMhMhVCZDZDhkhUVDMhQyVDZThUdUdUdTZDQyQyUyUyQyMhEREQIRIhUyZDUyMhQyZDQyIRIRMiQyMiMhMiQyQiMiMhIRERMhQyUyVDUyMhIhMhUyZDZDZTZTZDdUhkdUUyUyVDZTdTUyQyMhIREQIRMiVCUyQiQyQiIREQUydUZDQyMhIRIhQyIREQMhUydThkhUdUVDIREAIRUydTZTVDQyMhMiMhEQAAAAEQMhVDQyMhQyZDZDVDZDVDUyZDdUlkl1hkZDUyQyQyZDdUdTZDZDZDhUhkhUdUdTdTdTZDZDUyUyQyMhMiQyQyQyMiMiMiMhMhMhMhMiMiMhIRIRMhQyVDVDQyQyMiMhMiQyUyVDQyQyQyQyMiQyUyQyMiUyVDQyMiUyVDVDUyUyQyQyQyMhIRIRIhIRIRMhMiMhIREREQMhQyQiMhEQAAAAAAAAMhIRAAEQIREQIRQiQyMhMhZDQyQyZDdTZTZTZDVDZDdUhkhUVDQyVDdThkhkZTUyQyVDdUhkhkhUdUZDZDdUhUhUdUdUdUdTUyQyUyVDUyQyMhIhMhMhMhUyVDQyQyZDZDQyMhQyUyQyQyMiMhQyUyQyMiMhQyVDUyUyUyQyMhMhQyZDVDUyQyQyUydUdUVCQyUyUyQyMhAAAAAAAAAAAAEQIhMhQyQyEREAQydUhkZDMhIhMhMhEQAAERUyhUhkhkhkdUQyEQIRQydTZDQyMhIRIRMhERAAAAEQMhUyZDQyVDdTZDVCUyVCUyQyVCdThkhkdTVDZTdTdUlkhkdTZDZDdThkhkdUZDZDZDVDUyQyMiMiMhMhQyQyQyQiMhMhIhIREREQERERIRIRIRIhMiQyQyQyMiMhMhMhQiQyUyUyQyQyQyQyMiQyQiMhUyZDUyQyQyVDVDVDUyQyMiMhMhIRIRIhIRIRIRMhIhEREAEAEQMhQyMiIREAAAAAAAIRIhEQEQIRIRERMhQyMiIRIhVDQyUydTZDZDZTdTdUdUhkhkdTZDdThUhUhkdUVDVCZDdUhUdUdUdUdUdTdUdUdUdUdUdTdTVDQyUyZDZDQyMhERIRIhIREQMhQyUyZDdTZDQyQyVDUyMhIREQIRUyVDQyMhMhQyUyQiQyQyMhMhQyVDVCQyQyUyVCZDZTZDUyQyMiIREQAAAAAAAAAAAAAAAAEQIhMhIRAAQyhklkdTQyIRIRMhIRAAEQQydThkhkdTdTZTQyIRQyZDZDQyMiMhIRIREQAAAAERQyVDZTdTdTdTUyQyUyUyUyVCVCZDhkl1hkZTZThkhkhUdUdTZTZDdThkhkhkdTVDZDZDUyQyIhIRIhMhMiQyQyQyMiIhEREAAAAAEAEQIRIREQEQIRMiQyQyQyQyQyQyMiQyQyQyQyQyQyQyMhMhMiQyVDVDVDQyQyQyQyUyVDUyUyMiMhIhEREREREQEQIRIRIREQEQERIhMiQyIhEQAAAAAAAAEQIRIRIRIREAIRMhIREQIRIRVDUyVDVDVCZDdUhkhkdUdUhkdTdThkdTZDdTZDVDZDZTdUdUdUdUdTdTdTdTdTZDdUdTdTVDUyQyVDZDUyMhIRAAEAERAAEAMhQyZDdUdTVCQyZDVDMhAAAAAAMiZDUyMhMhMhQyQyMhQyQiMiQyUyUyQyMhQyZDZDZDZDZDVCQiEQEQIRAAAAdUlkhkdUdTAAEAIRMhIhQyhklkdUUyMhIRMhMiIREQMhUydTdUZDZDZDZDQyMiVDZDQyQyMiIREREQAAIRMhUyZTdTdTdTZTQyMhUyZDQyQyZDdTdUl1l1lkdThUlkhkdTZTdTdUdThkhkhkdUZDZDZTZDQyIREQIRMhMiQyUyQyQyMhEQAAAAAAAAIRIhIREQEAIRMhQyUyUyVDVDVDQyMiMiQyUyUyUyUyMiIhMhQyVDVDVDQyMhMiMhMiVDUzUyQyMhIREQEAEREREAEQIRIRIRIRIRIRMhMiMhEREREAAAAAAAEQIRIRIREREAEQEQAAERIREQZTVDUyVCZTdUhklkhkdTdUhkdTdTZDUyVDdTZTZDZDZDdTdUdTZDZDdTdTdTZDUydTdTZDQyQyMiUyVCMhERAAAAIRIhEQIRMiUydTdUUyMhQyZDMiAAAAAAIRZDZDMiIRIRIhMhIhIRMhQiUyZDVDUyQyQyVDdTZTZDZDZDQyEQAAIREAVCl1hkhklkllMiQyl1UyZDZDdUl1lkVCMhIRIRMiQiIREQIhUyhkhkZDZTdUdUVCQyVDUyMiMiIREQIhIhMhUyUyZDdTVDVCVDQyMhQyZDQyMhVDdTZDdThklkhkdUhklkhkdUhkhkdUdThkhkdUZDZDZDZDVDMiIRIRQyVDVDZDVDQyMiIRAAAAEAAAEQIhMhIhIRIhQyUyVDQyQyUyVDQyQiQyQyVDZDVDVDQyMhQiQyUyVDVDQyQiMiMhMiVDVDUyQyMiEREAEAERIhEREAIRIREREQEQEQIRMhIhIRMhMiIREAEQERIRIhIRIREAAAAAAAEQMhIRAAdUUyQyZThkhkhkhkdUdTdUdUZDVDQyUyZDdUZTVDUyQyVDdTZDZDZTdTdTVDQyVCZTZTQyMhIhMhQyMhEQAAAAEQMhIhIRIhQyZDdTVCIhIhQyQyIRAAAAAAQyZDUyIREQEQEQEQEQIhQyVDZTZDVDZDZDVDZDdTZDVDVDUyMhAAEQEQlkhkhkhkhUdUdUdTl1ZDdUhklkl1llZTMhIRIRMhQyMhEAEAMhdUl1dUdThkhkdTVCVDVDMhIhMhIRIhQyQyUyZDZDdUZTQyMiQyQyQyUyQyIRMhZDZDVDdThkl1lkhklklkhkhkhkhkdTZDZDZDZDVDVDdTZDUyMiMhUydUdTdTZDQyMhIhEQAAEAEQEQIhMiQyMhMiQyQyUyQyMhMiQyQyQyQyVDUyZDVDVDUzQyQyQyQyQyVDUyQyQiQiQiQyVDUzUyQyMhEAAAEQIRIRERIRIREQAAAAAAAAEQIhMhQyUzQyIhIRIhMhMhIREREQAAAAAAEQMhQyIRAAZDMiQydUdUdTdUhkdTZDZDZDUyUyVDZDZTdTVDQyQyUyZTdUZDZDZDZDVDQyUyZDZDUyMhIRIRMhMhIREQAAEAIRIhEQERMhQyVDVCQyMiQyZDUyERAAAAERQyZDMiEQEAEQEQIRMhUyZDdTZDZDZDdTZDVDUyUyQyUyZDVDMhIRIRhkhkhkhUhUdUdTVDUyVCZDhUIhl1l1lkQyIRIRMhQyQyMhIRIRUyhkdUVCdThkhUVDVCVDMhERMhQyIhIhIhMiZTdUhUdUVDIhMhQyQyQyMhIRIhUyZDZDhkl1l1lklklklkhkhkhkhUdTZDUyVDZTZDVDZDdTVDQyQyQydTdUdTZDQyMiMhMhIREREQERIRMiQyQyQiMiMiMhMiMhMhQyUyUyUyVDUyQyZDVDUzUyQyQyMiMhQyUzQyMhMhMiMiQiQyQyUyQyIRAAEAEQIRIhIhMhIREAAAAAAAEAMhQyUyVDUyMiMhIhIhIhIREAEAEQEQEQIRIhMiQiEQAAUyMiUydTdTZDdUdUZTVDVCUyUyZDdUZDZDZDUyVDZDZDdUdUZDVDVDVDQyQyVDVDUyQyIhIRIhMhMhMhMhIRIRMhIREQERIhQyQyQyQyVDdTdTMiEQERIRMhQyQyMhIRIRIhMhQyVDdUhUdTZDZDdTZTVDMhIRMhQyZDdTUyIhMhIhlkhUdUdUdTZDQyMhMhQyZDEQl1l1l1dTMiIRMiQyQyQyMiIhIhVCZTVDZDlklkdUVDVCQyIhMiVDQyIREQIRZDhUdUdUdTQiIRMiVDUyIhEQIRQiZDdThkl1lllklkhkhkhkhkhkhkhUZDUyUyZDdTZDVDZDVDQyQyVDZDdUdTZTZTZTZTZDZDZDIRERIRMhQyUyQiMhIRIRMhMiMiQyUyUyVDVDUyQyQyVDVDUyMiMhMiMhIRMiUyQiIhMhMhIhIRIRQiUyQiIREAEQERIhMhMiMhIREQEAEAEQMhUyVDVDVDQyMhMhIRIRIREAAAEAIRMhIhMhMhMhMhEQEQUyMiQyZDdTdTdUhkdUZDZDZDdThkdUZDZDZTdTdUZDdTdUdTZDZDZDZDVDVDVDUyQyQiIhIRMhQyQyQyMhIRMhQyMhIRMhQyVDVDVCVCZDZDQyERIRMiMhMhMhMiMiQyQyQyUyZDdUhkdUVDQyQyQyQyIRAAIRMhQyZDUyIRIRIRdThkhUdUZTZDMiIRMhQiQyVCUyZDEQhkVCMiQyVCVCUyQyMhIhMhZDdUhkl1l1lkhkdUdTZDZDdTVDMhIRIhZDhkdUZDZDUyIRIRQyVCMhEAEQMhUyZDdThklllklkhkdUhkdUdThkhkdTQyQyVCVDZDZDUyQyQyQyhUdUdUZDZDVDVDVDVDVDVDQyMhZDZTQyVCQyMhIRIRQiUyQyQyQyUyZDZDVDQyMiQyUyVDQyMhMiMiIRIRQyUyQyMhMhMhIhIRQyUyUyMiIRIRIRIRMhQyQyMiMhIRIREQIhQyUyQyQyQyMiMhIREREQEQEAAAIRMhIhIRMhIhIhIhIRIRQyMhQydUhkdUhkhkhkhkhkdUhUhUdTZTdUhUdUdTZDdUdTdTdTdTZTZDZDVDUyQyMiQyMhIRMhQyQyQyMhMiQyVDQyMiQyZDdTZDUyUyQyQyMhIhQyQyIhEQIRUyZDZDZTZDZDdThUhUZDMiIhIRIRERAAEQMhIhMhQyMhIREQAAZThUdUdTUyMhIRMhQyMiQyQyIhAAAAZDVDZDZDVCQyQyMhMhQyZDlkl1l1l1l1lkhkhkhkhUhUZDQyMhMhVCdUdTVCZDVDMhEQIRQyQyIREAIRQyVDZDZDhkhkdUdTZDZTdUdUdUhkhUVDVCVDUyUyZDVDQyQyQyhUdTdTZDZDZDUyUyVDVDUzUzQyVDVDMiUyUyMiIhMhQyVDUyQyQyQyVDZDZDUzMiMiQyUyQyQiMiMiIhIRMhUyUyQyMhMhMiMhQiUyUyQyMiMhIRIRIhQiQyQyQyQiMhIhIhMiQyQyMiMiQyMiIhIREAEAIREQEQIhIhIRMhMhIRIRIhIRMhQyQydThkhkdUhkhkhkdUdTZDdTdUhUhUdUdUdUVDZDdUdTZDZDZDUyUyQyQyQyMhQyQyIRIRMiQyQyQyQyUyVDZDUyQiQyZTZDQyQyQyUyUyQyQyVCQyIhIRQydUhkhkdUdThUhkhkhUVDMhIRMhMhIRIRIhEREQMhQyUyMhAAAAlkhUdUVCMhIRMhUyUyMiQyQyEQAAEAhkl1llZDMiMiQyQiQyVCdUlkl1l1l1l1lkhkhkdTdTZDUyQyMiQyZDZDUyZDZTMhAAEQMhMhIhIRERMhVCZDZDlkl1lkhkdUdUhkhkhkhkhUdTdTdTUyMiUyVDQyMiMihUdTdTdTZDZDVDVDUzUyUyUyQyQyQyQyQyQyVDQyMhQyUyUyQyQyUyVDZDZDVDQyMhQyVDUzQyQyQyMhIhMiQyQyQiMhIRMiQyMiMhMiMiQiMhIRIRIRIRMhMiQyQyMhMhIhIhQiQyQyUyUzUyMiIREQEAIRIhERERIhIRMhQyMhIRIhMhIhQyZDdThkhkhkdUhkhkdUdTZDZDdThUdUdUdUdUZDQyZDdUZDZTZDQyMiQyQyQyQyQiQyMhEQIhQyQyQyVDVDUyVDZDQyMhQyZDVCQyQyVCVDVCVCZDZDQyMhMhZDlkhkhkdUhUhkhkhkdTQyMhMhUyUyQiMhIREQIhUyZDZDIhAAEAlkhUdTMhIRIhQyVDQyMhMhIRAAAAEAl1l1lkUyMhMhQyQyQyZDhkhklll1l1lkhkdUVDVCZDVDUyQyQyQyVDUyVDZTQyEQEAIRIRIRIhIhIhQyZDdThklklklklklkhkhkhkhUdUdUdUdUVCMhMhQyMiMhMidUdTZTZTZDZDZDVDVDUyUyQyQyMiQiQyQyMiQyUyUyQyQyUyQyQyUyZDZDUyUyUyQyUyVDVDUyUyUyQyMhMiQyQyMhIRIRMhQyMiIhIRIRMiMiIRERIRIRIRIhMiQyMiIRIRIRMhQyQyUzVDVDQyMhIRERIRMhIRERIRMhMhQyQyMhIRMhMiQyZDdUhUhUhUdUdUhUhUdUdUZTZTdUdUdUdUdTZDQyQyZDdUdTZTZDQyUyZDUyQyMiMiMhERIRQyQyQyUyUyQyMhQyUyMiIRQyVDQyMhMiQyQyQydTdUVDQyMhMiZThkhkdUZDZDZDZDZDVCQyQyVCZDUyMiMhIRIRQyVDVCQyEREQIRlkZDQyEQIRMhQyVDQyMhMhEQAAAAIRl1l1dTMhIRMiUyVDZDlkl1l1l1l1lklkdUZDUyZDdTVDQyMiMhUyZDZDZTZDQiMhMhIhIRIhMhMhMiUyZDdUhkhkhkhkhkhkhkhkhUdUZDdUdUVDIRIRQyQiMhMihUZTZDZDZDZDZDVDVDUyUyQyQiMiMhQyQyMhIRMiQyMiMiQyQyQiQyVDZDVDUyZDZDZDVDVDUyUyUyQyMhMiQyMiIhIRIRIhMiMhIhIRIRQiUyMiIRIhMhIRIRMhQiQiMiMiMiMiMiMiMiQyQyQiIhIRIRIhIhIRERIRMhMhMhQiQyIhIhQyUydUdTdUdTdTdUdUdUdUdUdUdUZDdUdUdUdUZDUyQyMhQydTdTdTZDZDVDZDVDQyMhIhIRERIRMhQyQyQyQyQyIhIhQyQyMiIhMiQyMhIRIRIhMhZDhkZTQyMhMhMidThkhkUyQyQyQyQyUyVCVCUyZDVDQyQyQyIRMhUyQyMhMhMhMiERERQydUIRMhMhUyZDUyMiIhAAAAAAhkhUdTQyIhMhUyZTdUl1l1l1l1hklkhkZTZDZDUyZDdTVCMiMhQyZDdUdUdTZDUyQyMiMhMhMhQyQiQyVDZDdTdUdUhkhkhkhkhkhUdUZTdUdUVDMhEQIhQyQyMhhUdTZDVDZDZDZDVDVDUzUyQyMhMiMiMiQiMiIRIRMhMhIRIRMhMhMiUyZDZDZDZDZDZDVDVDUyUyQyQyMhMhMiMhIhIRIRIRMhIhIRMhMhMiUyUyMiMhMiMiIRIRMhQyQyUyUyQyMiMhIRIRMhMiMhIRIhIhIhEREAEQIRMhMhIhMhMhIRMiVDdTdTZTVDZDdUdUdUdUdUdTdTZDZTdUdTdTZDVDVDUyUyZDdTdTZDZDZDQyUyQyMiMhMhMhMhMhQiQyMiMiQyMhIRMhQyQyMhEREQEQEQERIRIRQyZTZDQyIhIhMiVChkhkZDMiQyQyQyQyVDZDVCUyZDVCVDVDIhEQMiVDQyMhUyVDMhEAIRl1MhMiMiMhQyUyMhIREAAAAAAAdThkZTUyQyQyVDdUlkl1l1lkhkZTdTdTZDZDVDUyZTZTQyQyVDZTdTdTdTZDQyMiQiMhMhQyUyUyUyVDZDZTdUhUhkhkhkdThkhUdUdUdUdUZDMiEQERMiQyMihUdTZDVDZDZDZDVDVDVDUyUyMiMiQiMhMhIhIRIRIRIhIhMhMhMiQyZDZDZDZDVDZDVDVDVDUyUyQyQyMhMhMiMhIRIREQEAEQIRIRMiQyQyQiQyQyQyMiMiMiIhMhQiQyUyQyQyMhIRIRIRIRMiQyMhIRIREREQAAEQIRIhMiMhIRIRIRMhVDdTZTZDZDUyZDdUdTdTdTdTdTVDZDZTZDVDZDZDZDdTZDZDdTdTZTZDZDUyQyQyMiMiQyQyQyQyMiMiMiMhQiQyMhIhMiQyQyIRAAAAAAEAIhMhIhQyVDQyIRIRQyZDdUhkdTQyQyVDUyQyVDZDZDVDZDZDZDZDMhEAIRUyVCQyQyZDUyIRMhQyQyUyVCAAIRIRIREAAAAAAAAAZDdUlkdTZDVDQyZDlkl1dUdUhkdTVCVDZTdTZDVDZTdUVDQyZDdTZDZDZDVCMhIRMhMiIhMhVDZDZDZDZDZTdUhkhUhUdUdTZDhUdUdUdTdTdTQyEQEQMiUyQyhUdTdTZDZTZDZDVDVDUzUyUyQyMiMiMiMhIhIhMhMhIhIhMiQyQiMiQyIhZDZDUyQyQyUyUyVDUyQyQyMhIhMhMhIhIREQAAAAERIRMiQyQyMiMiMiQyQyMiMiMiMhMhQiQyQyQyIhIREREQIRMiQyQiIhEQAAEAEAEQIRIRMhQiMhEAEQMhUyZDZDZDZDZDZDdUdUdTdTZDZDUyZDZTVDUyZDZTZTZTZTZDZDZTZTZDZDZDUyQyQiMhQyQyQyUyQyMhQyQyQyVCQyMhQyUyQyMiIRAAAAEQMhUyQyMhUyZDQyMhQyZDZTdUZTQyQyZDVDQyVCZDZDZDZDZDUyQyMhEQIRQyUyQyQyQyQyMhQyVDUyQyVDAAQyMiAAAAAAAAAAERZDVDhkdUZDZDVCUyhkl1hkZDdThkZDUyZDhUdUdTdUhkdTUyZDhkdTUyQyQyIRAAIRMiIRERQyZDVDUyUyZDdThkhUdUdUdUUyQydUdUdTdTdTVDIRAAMhZDUyMihkdTdTZTZDZDZDVDUzUyUyQyQyMiQiQyQyQyQyQyMhIRMhQiMhMhIhAAAAZDVDQyQyVDVDUzVDUyQyMiMhIhIRIRIREQAAAAIRQyQyUyQyMhMhMiQiQyMhIRIRIhIRIRMhMhQyMiIRIRIREQIRMiMiIhEQAAEQIRIhMhMiMhQyQyIhEQMhUyZDZDZDZDZDUydUdUdTdTZDVDQyZDZDVDQyVDZDZDZDZDZDZDZDZDZDZDZDZDVDQyQiMiQyQyQyUyQyQyUyVDVDVDQyUyVDQyMiMhIRIRIhMhUyVDQyUyZDdTUyQyUyZDZDZDUyMhQyVDUyQyUyZDVDZDZDQyMhIhIRIRQyUyQyMhMhMiMiQyVDVCQyMiUyVDZDAAEAIhQyVChkhUZDZDZDZDZDVDVDdTl1l1ZDZDdUhkZDZDhkhkhkhkhkhkZTZDhUhkVDMiIhEQAAEAIhIREAIhUyUyQyQyVCZThkhUdUdUdUVDMiUydUdUdTdTZDMhEAERQyZDQyMihUdTZDZDZDZDVDVDUyUyQyQyQiQyQyQyQyQyQyMiIRMhQiMiIhIRIRAAMiZDZDUyVDVDVDVDUyUyQiMiMhIRERIREQAAAAIhUyVDUzQyMiMhMiMiMiMhEREAERIRIRIRMhMiQyMhIRIRIREAIRMhIhIREAEQIRMhQiQyQyQyQyQyIRMhUyZDZDVDUyVDUyMhZDZDZDVCVDVDZDZDZDQyQyZDZDZDZDZDZDZDZDZDZDZDZDVDUyQyMiQiUyUyUyVDUyQyVDVDVDUyVCVDMhIRMhMhMhMhIRIhQyVDVDZDdTZDQyMiUyVDVDZDQyMhQyVCQyQyZDdTZTZDQyMhMhMiQiQyUyQyIhIRMhMhQiQyQyMiMhIhMhUydTlklllklkhkhkdTVDQyQyVDQyQyUyZDdTdTZTdThkhkdUdUdTdTdUdTdUdUZDZDdTdUVDMhIREAEQMhIhEQIhQyUyQyQyUyZDhUhkdUdUdTZDQyUydTdUdUdTZDQyEQEQMhQyUyQydUdTZDZDVDZDZDVDUzUyQyQyMiQyQyQyQyQiQiMhIRIRMiQiMiMhMhIRIRQyIhVDQyUzVDUyUyUyQyQyQiIREAEQEQAAAAIRQyQyQyQyQiMhMhMhMhMhIREAEAERIhMhMhQyQiIhEQERIREQAAIRMiIREQEQIRIRMhQyQyMhMhQiMiQyUyZDVDQyMiQyUyMiIRQyQyQyVDZDZDZDZDVDQyUyUyUyZDZDVDUzZDZDVDVDVDVDVDQyMiMiQyUyQyQyUyQyQyVDVDVDUyQyMhEAIRMhMiMiIhERIRQyUyVDZTZDQyMhMiUyUyVDZDQyQiUyVDVDZDdUdUZDQyMhMhQyQyQyQiMhIREAIRMhMiMiMhMhMhIhIRMiZDhklklklkhkhkdTVDMhIRQyQiMhMiQyUyZDdUhkhklkllhkZDVDZTdTVDZDdTZDUyZDdUVDQyMhIRMhQyMiMiUyVDUyQyVCZDdUhUdUdUdUdTZDVDZDdTdTdTZDVDMhERIRMhQyQyMidUZTZDQyZDZDVDVDUyUyQyQyQiQyQiMiMhMhIRIRIRMhQiMiMiMiIhIRIRAAEQQyQyUyUyQyQyQyQyQyMiIRERIREAAAIRQyQyMiQyQyMhMhMhMhMhIhEQEAEQIRMiQyQyQyIREQEQIRIhERERMhMhIRERIRIRIRMhMiIRIRMhQyQyUyUyUyMiIhMhQyQyMhMhMhQiVDZDVDVDZDZDUzMiMhMhQyVDZDVDZDVDVDVDUyQyQyQyQyMiQiQyMiMiQiQyQyQyQyQyMiMhIREAEQMhMiMhMhIRIRMhMhQyVCZDQyIhMhQyQyUydTdUZDUyUyUyZDZTZTVDMiIhQyUyQyQyMhIRIREAEQMhQyQyUyUyVDVCQiMiVDdTdUhUhkhkhUZDVDUyIhIRIRIRMhQyUyVDhkl1l1l1l1lkhkZDZTdUVDQyZDZTUyQyVDZDQyMhIhIhVCZTVDZDdTdUdTdThUhkhUdUdUdUdTdTVDUyVDZDVDQyUyUyMiIhMhMiMhMhMhdUZTVDZDZDZDVDUzUyUyQyQyQyQiMiIhIRIhIRMhMhMiQiMiMhIREQEQERAAAAVDVDVDVDUyUyUyQyQyMhIhIREQAAIRQiQyMiMhMhIRIRMhMhMhMiIREQEQIRMiQyQyQyIhEAEAIRMhMhIRERIREQEQERERIRMhMhIRERMhQyQyMiMhIhIREQIRMhQyQyQyMiMhUyZDVDUyZDZDZDQyIhIRIhQyZDZDVDVDVDVDUyMiMhQyQyQyMiMiIhIRMhMiMhMiMiMhIhIREREQEQIhMhMhIhIRIRIREQEQMhQyQyMhIRMhMiUydUhkhkZDQyQyVCZDZDVDQyMhQyZDUyQyMhEQEQEREQIhQyVCZDdUhkhkZDQyVDdTVDUyUyUyZDZDZDZDQiEQAAEAMhQyVCZDdUl1l1l1l1lllkhkdTdUZDQyVDZDVDMiMhQyQyMhMiQyVCdUdTdThkhkhUdUdUdUdUdUdUdTdTdTZDUyQyQyUyQyQyUyVDQyMhMhMhIRIRIhdUZDZDZDZDZDVDUyUyQyQyQyQiMiIhIRIhMhMiMiMhMhMiMiERAAEAEAAAAAERVDVDUzUyUyUyQyQyQiMiMhIREQIRMiQyMiIhIREREQIRMhIhIhMhIREQIRMhQyQyQyMhEQEAERIhMhIREQEAEAEAEQERIRIhMhIRIRIhQyMiIhEQAAEAAAAAIRQyUyVDUyMhUyZDZDQyVDZDZDZDQyMhIhMiVDZDVDVDUyQyQyMiMiQiQyQyQiMhIREQIhMiMhMhQiMiMhIhIREQEQEQMhMhIhIREQEQAAAAEQMhQiMhEQEQIRMhZDhkdUZDVDQyVCZDZDdTZDQyQyVDUyMhMhIREQEQEAEQQiZDdThklllldUQyQyZDUyQiQyVDdThkhkdUQyEQAAAAIhUyUyVCdThkl1l1l1lllkhkdUdTZTVDZDZTVCQyMhMhQyUyUyVDVDZDZTZDhkhUdUdUdUdUdUdTdTdTdTdTZTZDZDZDZDZDVCUyUyVDQyMhIREQEAIRMhdUZDZDZDZDVDVDVDUyQyQyQyQiMhIRIRMhMiMiMhIRMiMiIREAEQEREAEAAAIRUzQyMiQiUyQyQyQyMiMhIRIRIhMiQiMiIRIRIRIRIRMhMhIRIhIhIRIRMhMiQyQyQyMhIhIRIRMhIREQEAEQEQEQEQERIRMhIRERIhMhMhIREAAAEAEQEAEQMhQyQyQyMiIRZDdTZDUyZDZDZDZDUyMhMhUyVDVDVDUyMiMiMiQyQyQyQyQyMiIhIRIRMhMiMhQiQyMhIhIhIREQEQMhMiIREQAAAAEQEAAAIRQiMhEQAAEAIRQyZDZDUyVDVCQyZDZDZDdUZDQyQyQyMhMhMhMhIREAEQMiZDdUhklklklkZDMhMhQyQyUyZDhUlllkhkZDIREQEQMhUyQyQyVDZThUl1l1lllkhkdUZTdTZDZDZDVDQyQyQyQyVDZTdTZDVDZDZDZThUdUdTZTZDdTdTZDQyZDZTZTZDZDZDZDZDVDQyQyQyUyMiIREAAAEAMiVCdUZDZDZDVDVDVDUzUyQyQyQyMiIhIRIhMiMhIhIRIRIhIREQEQIREREAIRAAAAMhMhMhQyUyQyQyQiIhEREQMhMiMhMhIRERIRIRIRMhMhIhIhMhIhIRMhMiMhQyQyQyQyMiIhIRIREREAEQEQEQEAEQIRIRIRIRIRMhIhEREQEAERIRIRIRMhQyQyQyQyMhMhZDZDVDUyZTZDZDZDUyMiQyVDUyQyQyQyQiQyQyQyQyMiQiMiMhIhIRIhMhMhMiQyMiIRIRIREQEQMhQyIRAAAAEAEQIhIRIRMhQyIRAAEQMiUyZDZDUyQyVDUyQyUyUyZDZTQyMhMhMiQyQyMiMiIhIRQydThkhkhUdUdUdTQyIRQyZDZTdUhkl1lklkhUVDUyQyQyQyMhMhUyZDdTdThklllkdUhkhUdUdTZDUyQyQyQyVCVDVDdUhkdTdUhkhkdTdUdUZDZDZDdTdTZDMiQyZDZDZDZDZDQyQyQyMhIhMhQiQyMhIREAAAMhVDVCdUZDZDVDVDVDUzQyQyUyQyMiMhMhIhMiMiIRIREREQEAAAEAEQEAAAEAIRAAAAMiQyQyUyQyQyQiIhEQEAIhMiMhIREREQEQIRIRIRMhMiMhMhMhIhMiQyMiMhUyQyQyMiIREQEAEAAAAAEAEQEAEAIRMhIhIhIhMhMhIRIRIRMhMiMhIhQyUyVCUyUyUyQyQyVDZDVDVDZDZDZDZDVDQiQyQyMiQiQyQyQyQyQyQyMiMhMhMhMhIhIRIRIRMhMiQyMhEREREQEQIhMiIRAAAAERERIhQiMhIhMhMhEQIRQyVDZDZDVDUyUyZDVCQyQyQyUyUyMiMiQyQyQyMhMhQiMhMhZDhkhkhkdTZDZDZDQyVCdUhklll1l1lklklkhkhkhkZDQyMhEQQyZDdTdTZDZDdUZTdUhkhkdUZTQyMhMhQyUyVDZDdThkdUdUhkhkhUdTZDZDVDZDZDZDZDQyMiUyZDVDZDZDMiIRMhIhEQERMhMiMiIhIREQIRQyQyMidUZTVDUyUyUyUyUyUyQyQyMhMiMiMiMiIhEQEAAAAAAAAAEAAAAAAAEAAAAAAAVDQyUyUyQyQyIhEQEAERMhIREQEREQEAEAEAEQIhMiQyMiMhMhMiQyQyQyQyUyQyMiIREAAAAAAAAAAAAAEAEAIRMhMhIhIhMhMhIhMhMhQyUyQyMhQyZDZDZDZDZDVDUyQydTZTZDVDUyUyZDZDUyMhMhMhMhQyQyQiQiMiMiQiMiMhMhIhIRIRIREQIRMhMhMhIREQEQEAIRMhERAAAAERIRIRQiQyMhMhMiMhMhQiQyZDdUdTZDVDZDZDZDUyQyQyUyZDZDVDUyQyMhIRMhQyMhQydUhklkhkZTZDdTdUhUhkhkhklklklklklkhkhkhkZTQyMhERMhZDZTZDVCQyUyZDdUlkhkdUdTZDQyMiUyVDVCVDZThUhUZThkhkhkZDQyQyVCUyVDZDZDVDQyQyUyVDZDZDUyIRIhQyIhEQIhMiMhIhIhIhIRIRMhQiQydUUyZDZDUzUyUzUyQyQyMiQiQyMiMiIhEQEAEAAAAAAAEAAAAAAAEAAAAAAAIRUyQyUyUyQyMhEQAAEAERIREAERIREAEAEAEQIhQyQyQyMhMhMiQyQyQyQyQyQyMiIREQAAAAAAAAEAERIRIRMhQiMiMhIhMhQyMiMhQiQyUyQyMiQyVDVDVCZDZDVDQyQyQyZDVDQyQyQyZDZDVDQyMhMhIhMiQyQyQyMiMhMhQyMiMhIhIRIRIRIRERIRIhIhIhEREQEREQIREQAAEAERIRIRMhQyMhIRhkhkhkhkhklklkhkhkZDZDZTdTZDUyQyUyZDdUdUVDQyQyMhMhQyQyQidTlkhkhkdUZDdThkhkhkhkhkhkhkhkhkhkhkhkhkdTQyMhIhIRQyZDZDVDQyMiVCdThklkhkhkdUZDUyUyZDVDQyVDdThkdUZDhkhkZTMhIhVCZDUyVDZTZDZDUyQyUyZTZDVDMiIRMiQyMhIRMiMhIRIhMhMiMhIRMhQyVDVDdTZDZDUyUyVDUyQyQyMiQyQiMhMhIREQEQEQEAEQEQAAAAAAEQAAAAAAAAVDQyQyUyQyMiIRAAAAEAEQEQEQIREQEAERIRIRMiQyQyMiMhMhQyQyMiMhMhQyMiIREQEAAAAAAAEQIRIhMhMiQyMiMhMhMhQyQyMhMhQyQyQyQyMiQyQyQiUyVDUyQyQyQyQyQyMiMhQyZDZDZDUyMiMhIRIRQiUyUyQyMhIhQiQyMhIRIRIRIRIhIRERIRIhMhMhIhIRIRIRIREQEQIRIRIRMhMiMhhUhkdTdTdTdUdUdUdUdUZTdUhkdTZDUyQyQyQyUyZDUyMhMhMhIRIhMiQydUlkdUZDdTdTdUhkhkhkhkdUdTdUhUhkhkhkhUdUZDQyQyQyIhIRQyVDZDZDUyUydThklklkhkhUdTZDUyVDVDUyVDdThkhkdTZDhUhkZDMiUydUZDQyZDdUZDUyQyMhUyZDQyMhIRIRMiQyMhIhIRIRIhMiQyQyIRIRQyVDZDZDdUZDZDUyZDVDUyQyQyMiMiMiMhIhEQEAEQEQERIRAAAAAAEREAAAEAAAIRUyUyUyQyMiMhIREQERIRIRERIREREAEQIRIRIRMhQiMiIhIhMiQyQiMhIRMhMiIRAAAAAAAAAAEQIRIRIRIRMhMhIhIRIRMhQyMiIRMhQyQyMiMhMhMhIhMiVDUyQyQyUyVDUyMhMhMiVDZDZDUyQyMiMhIhMhUyVDUyQiMhMiQyMhIRIRIRIRIhMhIRERIRMhMiMhMhIhIRIRIREQEQIRERIhQidUdUdTZTZDUyUyZDdTdTdTdTdTdUdTZDhkMhMiQiIRMhQyMhIRIREREAIRQidUhkdUUyZDdUhkhkhkhkhkZTZDZDZTdThkhkVDQyVCUyVDZDQyIRIRQyZDZTZDZDdThkdUhklkhkhkdUVDUyVCVDZDdThkhkhkZDZDhUhkZTQyZDZDQyVDdTZDVDQyQiQyUyQyIhIRIRMhQyMhIREQEQMhQyQyUyMhEQMhVDZDdUdUdUZDVDVDZDVDUyQyQyMiMhMiMhIREAEQERERIREQAAAAIREQAAAAERAAIhUzUyUyQyMiMhIRIRIRIRIRIRIREQEAERIRIRIRMhMiMhIRIhQyQyMhIREQIRIREAAAAAAAAAEQIRIREQEAEQMhIhEQEQIRMhMhMhIRMhQiMiMhMhMhIhIRQyVDUyQyUyZDZDZDMiQiVDZDZDVDQyQyMiMiMiQyVDVDQyMiMhMhIREQIRMhMhMiQiMiIRERMhMiMhMhMhIhIRIRAAAAAAERIRMhdUZTZDZDUyMhQyVDdTZTZTZDZDZTdTZDdTIRMiQyIhIRQyVDQyMhMhIRMhQydUhkdUVCZDdUhkhkhUdUdUZTZDZDZDdUhkhUUyIhQyZDdTdTVDMhEQIRQyZDdTdTdThUZTVCdTlkhkhkZDQyQyUyVDZDdUdUdUZTVDZDhkhkZTUyZDZDZDdTZDZDVDUyQyUyVDQyMhMhMhQyMhIREQEAIRQyQyQyQyIhMhVCZDZDdTdTdTZDUyZDZDUzQyQyQyMiIhIhIREAEAIRIRIRIREAEAEREQAAAAAAAAAAVDUyUyQyQyQiIhEREREREQIRIRIREREQIRIhIhMhMiMhIRIRMiQyMiIREQEQIRERAAAAAAAAEQIREREQEAAAIRMiIREAERIRIRIRIRIhMhMiMiMiMhMhIhIRQyVDUyQyUyZDVDUyQyVDZDZDZDQyQyQyQyQyQyUyUyQyMiIRIRIREQIRMiQyQyQyQyIhERIRMhIhIRMhMhIREQAAAAAAEAIRMhdUZDZDZDUyMhMiUyZDZDZDZDZDZDZDZDQyIhIhMiMhIRUydUVCQyQyUyVDZDdThkdUVDZDdUdUdUdUdTdTdTZDZDZTdUhkhUVCIhQiZThkhkZDQyIREQIhUydTdUdTdTZDQyQyZTlkhkhkVDQyQyUyZDZDZTZDVDVDVDZThkhUZDVDZDdUdUZDVDZTZDUyUyZDVDMiMhMiMiMiIREQEQIRMiQyQyQyQyMhQyVCUyUyZDdTZDQyVDZDVDUyQyQyQiIRERIREQEAERIRIRIREREAEAEQAAAAAAAAAAVDVDUyQyQyQyMhEQEQEQEAEQIhMhMhIREQIRMhMhMiMiIRIRMhQyQyMhEREQIRIREAAAAAEAEQIREREQEQEQERMhMhEQERIREQEAIRIRIhMhQyQyMhMhMiMhIRQyVDQyQyUyVDUyQyQyZDZDVDQyMhMiQyQyQyQyQyQyMhIRIRIhIRIRMhMiQyQyQiIREAEQIRIRIRMhQiMiIREQEAEAERMhQydTZDZDZDVDQyQyZDZDZDZDZDZDZDZDUyUyMiMhMhMhIhAAdUZDQyZDdUdTdTZDZDZDVDZThkhkdUhkhkdUdUdTZTdThkhkhUZDMhMiZDdUhkdTVDQyQiQyQyVDdUhUZDUyUyQyUyhklkhkhUZDUyUyVCUyVDVCUyZDZDZDdTdUdTVDUyVDZDZDVDZDdUdTUyVDZDMiEQIhQyQyQiMhIRIRMhQyQyUyVCQiIhMhQyQiQydTZTUyMhQyZDVDUzUyQyMhEQEQEREAEAEQIRIRERAAAAEAEQAAAAAAAAZDZDVDUyQyQiMhIREAEQEAAAIRQiMiMhIRIRMhQyUyUyMhIRMhQiQyMiIREQIRIREQAAEAIRIRIRIREQEQIRIRIRMhIhIhMhIREQIRMhQyQyQyVDQyMhQyQyMhIhQyUyQyQyVDVDQyQyUyZDZDUyMiIhMiQyQyMiMiQyMiIRIRMhQiMiMhMhMhQyMiIREAAAEQIRIRMhQyQyQyIhIRIhMhQyUyQydTZDZDVDUyVDZDZDZDZDZDZDVDVDUyUyQyMiMiMiMiAAZDZTUydThkhkhUZDUyVDZDdThkhkhkhkhkhUdUdUdTdThUdUdUZDMhMhVDdUhUdUZDZDZDVDVDQyVDhkdUQyQyVDVDZDhkhkhkhkZTQyQyQyMiQyUyZDdTVDZDdTZTZDQyQyUyZDZDZDdUdUZDVDUyMiEAAAIhQiQyQyMiIRIRQyVCVDVCQyIhIRIhMhQyZDdTZDMhIRMiUyVDVDUyQiIREREREAAAEAEQIRIREAAAEAIREQAAAAAAZDZDVDVDUyMiMhIREQEAAAAAIRMiQiMhMiMhMhQyVDUzQyMhIhMiMiMhMhIRERIREQAAERMhMhIRIRIREQIRIhMhMiMiQyQyMhIRIhQiUyVCUyUyUyQyMiQyUyMiMhQyQyQyQyVDQyQyUyZDZDVDMiIhIRIhMhMiMhMiQyIhIRMiUyQyMiMhMhQyQyIREQAAAAERIRIRMiQyQyMiIRIhMhMiQyMiZTZDZDVDVDZDZDVDVDVDVDVDVDVDUyUyUyQiMhMhMhQyQyQyAAhkhkhkdTZDUyZDhUhkhkhUhUdUdUdUdTZDZTZDdTdUdUVCIRIhQyZTdUdUZDZDZDZDVCQyQydUhkZDMiUydTZDZDdUdTdUdUUyMhMhMhQyVCZDdUdTVDZDdUdTVDUyUyZTdUZDVDZDZDVDQyIhEQAAEAIRMhMhMiMhEQIhUyUyUyQyMiMhMiQyUyZDdTZDQyMhMhQyZDZTZDQyMhEREAAAAAAAEAIRIREQAAERIREREAAAAAZDVDVDUyQyQyMiMiIREAAAAAEQMhMhMiQyUyQyQiUyUzQyMhIRMhMhMhMiMhIhIhIRIRIhMhMhIREQEQEQEQMhQyQyUyUyQyMiIhMhQyQyQyQyMiQiQyMiMhQyQyMhMhQyQyQyUyQyQyVDZDZDVDMiMhIRIRIhMiQiMhQiQiMhMiVDUyUyMiMhMiQyIREAAAEAIRIhIRMhQyQyMiIhIhMhIRIRIRERZTVDVDVDVDVDVDVDUzUyUyUyUyUyUyUyQiIhIRIRMiQiIRAAdThkhkZDUyVCZThUdUdUdUdUdUdUdUdUVDUyZDZTdUdUVDIRIRMiUydUdUdUZDZDVDUyQyQyZDhkhUUyUydTdTZDZDdTZTdTZDMiIRMhQiUyVDdThUdTZDdTdTZDVDVCZDdTZDQyQyUyUyQyIREQIRERAAEQIRIhQiIhEAIhUyUyQyQyQyQyZDZDZTZTVDQyQyQiQyZDZTZDVDQyMhAAAAAAAAEQEQEREQAAIRMhAAAAAAAAVDVDUyQyQiQiMiMiMiIREAAAEAIRIhMhQyUyUyQyQyQyQyMiIhIhMhMiQiMiMhMhMhIhIRMhIREQEAAAEAERIRQyUyUyUyQyMhIhMiQyQyMiMhMhMhMhQyQyQyQyMhIRMiQyQyQyQyQyQyZDZDUyQyMiMiMiMhQyQyQiMhQyQyMiQyVDUyQiIRIhMhIRAAAAEQIRIhIRERMiUzQyMhMhMhIREAEAEQZDVDVDQyUyVDUzUzUzUyUyUyQyQyQyQyMiIRIRIRMhQyIRAAIRZDERZDVDVDdThUdUdUdUdTdTdTdTdTZDQyZDdUdUdUVDIhIhQiUyZDdUdUdTZDUyUyVDVDZTdUZDUyQyVDZTZDZDZDZDUyQyQyMhMhMhQyQyUydTdUVDQyQyQyQyQyZDdTVDQyQyQyQyQyIhEAIRIhAAAAERMhUyUyIREAMiUyQyQyQyQyUyZDZDVDUyQyUyVDUyUyZDZDUyQyQyAAAAEAEAAAAAAAAAAAAAAAAAAAAAIRVDVDUyMiMhMhMhMhMiMhEAAAAAEAIRMhQyUyUyQyMiMiQiQiMhMhQiQyQiMiIhIRIRIREQAAAAAAAAAAAAEQERIhQyUyUyUyMhIRMiQyQyMhIRIRMhQyUyUyQyQyMhIRQyUyQyQiMhMhQiQyZDUyQyMiMhQyQyQyQyQyMiQyQyMiMiUyVDQyMhIRIRIRERAAEAEQIRIRIRIRQyVDQyQyQiIhEAAAAAIRZDVDUzQyQyUzUyUyUyQyQyQyQyQyMiMhIRIRIhMhMiMhEAAAIRAAAAZTdUdThUdUdUdTdTdTZDZTdTdTZDZDdTdTdTVDMhMhUyUyZDdUdUdUdTQyMiVCZDdTdUVDMiQyUyZDZDZDZDZDUyMhMhQyQyMhMhQiQyUyZDVDMhIRMhMiQyZDdUZDUyVCUyMhIhIREQEQIREAAAEAMiUyZDQyEQIhQyQiMhQyQyQyVDZDVDUyQyUyZDVDUyUyUyQyMiQyVDQyMhMhAAAAAAAAAAAAIRIREQUyVDVDUyUyMiIRIRMhMhMhIhEAAAAAEQEQIRQyUyQyMiMhMhMhMhQiMiQiQyQiMiMhIREQEQAAAAAAAAAAEAAAEAEQIRQyVDUyUyQyMhMiUyQyIhEQEQMhUyVDZDUyMiMhIhQyVDUyQiMhIhMiQyQyUyQyIhIRMhQiMhMhMhMhMiQyMiIhQyVDVDQyMhIhIhIREQEAEQIRMhMiQiQyUyVDUyQyMhEQAAAAAAERZDVDMiMhUyUyUyQyQyQyQyQyQyQiMiMiMhMhMiMiMhIREAEAEQAAAAhkdUdTdUdUdTZTZDZDZDZDZDVDVDZDdTZTUyMhMhQyQyUyZDdUdUdTZDQyQyZDdTZTUyMhMiUyZDdTZTZDZDUyMhIhQyZDZDUyQyUyUyVDVDQyMhMhQyVDdUdUdTUyUyUyIhEAEQIRMhMhMhEQEQMiQyUyUyMhMhQyMiIRMhZDZDZDdTZTZDUyVDVDUyUyVCUyMhMhMiQyQyMiMhMhIhMhMiUyZDZDVDVDVDUzUyQyQyQyMhIRMhMiMiMhEQAAEAIRIRIRMiQyMhIRIRIRIRIRMiMiMhMhMhIRIhIREQAAAAAAAAAAAAEQEAAAAAEQMiVDVDQyQyQyQyUyUyMiIREQMhUyVDVDQyMiMhMhQyVDUyQiMiMiQyVDUyQyVDQyIRIRMhMhIRIRIRMhMiQyMhIhQyZDVDQyMhMhIhEQEAERIRMhQyUyVDUyVDUzUyQyIhEAAAAAAAEAZDVDMiQyUyUyQyQyQyQyQyQyQyMiMiMiMiMiQyMiMhIREAEQEQAAAAhkdTdUdUdTZTZDZDZDVDZDUyQyQyVDZDUyMhIhMiQyQyUyZDdTdTdTZDQyVDdTZTQyMhMiUyZDdTZDZDVDQyMhIRMiZDdUdTZDVDVDZDVDVDVDUyQyZDhUdUdUVDQyQyMhAAEAMhUyVDUyQyIhMhUyQyQyQyQyQyQyIhIhVDdUdTdTZTZDZDUyUyQyQyVCVDMhIRMhQyQyQyQyQyMhMhMiUyZDZDVDUyVDUzUyQyMhMiMiMhMiQyQiMhIREQERMhMhIhMiQyMhERERIRIRIRMhMiIRIRIRIRIRIRIRAAAAAAAAAAAAAAERAAAAEAMhUyQyQyUyUyUyUyUyQyMiIRIRQiUyUyQyMhMhMhMhQyUyQyMhQyUyVDVDUyVDVDQyMhMhMiMiMhIRMhQiQyQyMhMhUyVDVDUyQyQiIhERIhMhIRMhUyVDVDUyUyUzUyQyIRAAAAAAEAIRZTZDVDUzUyMiQyQyQyQyQiMiMiMhMiMhIRIRIRIREREAEAERIRAAERhUdUdUdTdTZDZDZDUyQyQyMiMhQyVDUyMiIRMhQyVCZDZDZDZTdTdTVDQyVDZDUyMhQyUyUyVDUyQyQyQyMhEQIRQyZDdTZDUyUyZDZTZDdTdUZDZDhkhUdUVDQyQyQyIhIRIhQyZDZDUyMiMhQyZDUyQyUyVCZDVDUyVDhkdUdTZTZDUyQyQyQyQyQyVDQiIRMhUyVDUyVDVDQyMiQyUyZDZDZDQyUyVDUyQyMiMhMhMhMiQiMhIREQEQEQIRMhMhQyUzQyMhIhMhIhIRMhQyMhERIRMhIhIRIREQAAAAAAEAEAEAIhMiIhIRQyUyQyMhQyUyQyQyQyQyMiIRERIRMiQyQyMiIhIhIhIhQiQyMiMhQyUyQyMhQyUyQyMiQyQiQyQyMiMhMiQyQyMiMhQiVDVDVDUyQyMiIhMhQyIhIRQyVDVDUzQyQyUzUyMiIREAAAAAIRIhZTVDVDUzQyQyQyQyQyQyMiMhMhMhMhIREQEAEAEREQAAEAIRIhAAMhdUdUdUdTZTZDZDVDQiMhMhIhMhQyQyMiIhIhQyVDZTdTZDVDZDZDZDQyQyVDVDQyQyVDQyQyQyMhMhMhIhEQAAIRUyZDVDUyVDZDdUhkdUhkhkhkhkhkhUUyQyQyVCUyMhMhMiUyZDVDUyQyUyZDVDQyUyVDdTdUdTdTdUhUdUdTZDQyQyQyQyUyQyQyQyMhMhUyZDZDVDVDUyQyQyVDZDZDVDQyQyUyUyQyQiMiMhMhIhMhIREQEQEQEAEQIRMhQiVDVDQyMhMhMhIhMhMiQiIhIRMhMiMhIREQAAAAAAEQIRIRMhQyUyQyQyUyQyIRIhMiMiMhMhMhMhIREQEAIRMiQyMiMhIRIhIhIRMhMiMhMhMiMiIhMhQyQyQyQyQiMiMiMiMhIRMiQyMhMhMiUyVDVDUyQyMhMhMhMhIhERMiVDVDVDQyMhQyUzUyMhEQEAEAEQIRMhZDVDVDUzUyUyQyQyQiMiMhMhIhIhIREQERERIRIhEAAAEQIhMhAAMidUdUdTZTZDZDVDQyMhIhIhIhMiQyQyMhMhQyVCVDZDZDQyQyQyUyQyMiMiQyUyVDZDUyQyQiMhIRIREREREAAAMhZDdTZDdUhUdUhkdUdThkhkhkhkdTUyQiQyVDZDQyIhMhMiVCZTZDZDZDZDVCQyUyZDZTdUdTZDdTdUdUdUdTQyUyVDUyUyQiMhQyUyQyUyVDZDUzQyQyQyQyUyUyQyQyQyQyUyQyQyQyQiMhIRIRERERIRIRMhIRERIRMiQyUyZDVDMiMhMhIhMhMhMhMhIRIRMiQiIhEREAAAEAEQIRIRMhQyUyVDUyQyQyMhIRMhMiMhMhMiMhMhEREQIRMhMiQiMiMhIRIhIRIRIhMhMhMiQyQiQyQyVDVDQyQyMhIRIRMhIRIRMhMhIRMhQyUzVDQyMiIhIRIRIRIRIRIRQyUzUyQiIhIhQyUzQyIREQERIRIRMhQyZDUzUyUyUyQyQyQyMiMiMhIRIRIRIRIRIRIRIRIRAAAAERIRIRAAQydTdTZTZDZDVDUyQyMhMhIRMhQyUyMiMhQyUyQyQyUyQyMhMhUyQyMhIhMiUyZDZDUyMiMhMhERAAEAERIhIRMhZDhkhkhkhkdUZTZTZDZThUdTZTZDQyMiQyUyZDZTQyMhMhQyVDdTdTZTZDVDQyQyZDZDdTdUZDZDdUdUdUdTVDVDZDZDUyQyMhQyVDVDUyVDVDQyQiMiQiQyQyQyMhMhMiQyVDUyQyQyQyMiIRIREQEAERIhMiMiIhIRMhQyVDVDVDQyMhMhMhMhMhIRIRIRERIhQyMiIREAEAERIREQEQIRMhUyVDUyQyMiMhIRMhQiQyQyQyQyMiIRERIhMiMhMhQyQiMhMhMhIRIRMhMiQyUyUyUyVDZDZDVDQyUzIREQIhMhMhMhMhMhMiUyVDUyQiMhMhMhMhMhMhMhMhQyUyUyQyMiMhMiUyUyQyIhIRMhIRERIRMhZDUyQyQiQiQyQyQyQyMiIhIRIRIRIRIhIREQEAAAAAEAEAEQMhAAQyZDZDZDZDZDVDZDUyQyMhMhQyVDQyMhQyUyQyMhQyUyQyMhUyZDQyMhMiUyZDZDQyIRIRIREQAAAAIRQiQyQyVDdUhkhUdUdUVDVDZDZDdTdTZDZDVDQyQyVDdTdUdTQyMhMhQyVCZDZTZDZDVDUyZDZDZDdUhUdUdUdUdUZTVDZTdTZDUyQyQyQyVDUzQyUyVDQyMiMhMhMhMhMiMhMhMiQyUyQyMhIhMhMhIRIREQEAEAIRMhQiMiIhIRQiUyUyUyQyMhQiQyMhIRIREQIRIhMhMiIhEQAAAAAAEQEAAAIRMiUyVDQyMhIRIRIRERMhQyQyQyQyQyQyMhMhQyMhIhQyUyQyMiQyQyQiMhMiQyUyUyQyQyUyUzUyQyUyQyERIRMiQyQyMiMiMiQyVDVDMiIRMhMiMhMhMhMiQyQyQyUyQyQyMhMhQyUzUyQyMhMhIhEQEAEQIRIhQyUyMhQiQyQyQyQiMhIRIRIRIRIRIREQAAAAAAAAAAEAIRAAAAZDZDZDZDZDZDZDVDVDQyMiMhQyQyMiMiQyQyMhMhQyUyQyUyZDZDMiIhQyZDZDUyIREREQAAAAAAEAMiUyVCVCZDdUdUdUdTVDQyUyZDZDZDVDZDZDUyQyUyZTdUdUZDMiMhMhMiUyZDZDZDZDZDZDVDZDdUdUdUdUdUdUdTVDZTdTVDQyUyQyQyVDUyQyQyUyQyMhMhMhIhIhMhMiMhMiUyVDQyIRERERIhIhEREQEAAAEAIRMiQyMhIhMhQyQyQyQyMiQyQyMhEQERERIRMhMiMiIREAAAAAAAAAAAAAIRQyUyVDQyIREAAAEQIRIRQyUyUyQyQyZDVDQiQyQyMhQyVDVDQyUyVDUyQiMhMhQyUyQyMhMhQiQyQyQyQyMhIRMhMiMiMiMhMhMhQyVDQyIRIhMiIhIRIhMhQiQyMiMiQyQiIhIhMiQyUyUyMiIhIRERAAEAIRIhQiZDQyQyQyQyQyQiMiIRIRIRIREQEQEQAAAAAAAAEAEAEAIRAAMhZDVDZDZDVDVDVDVDUyQyMhMhQyQyQiQyMiMhMhQyUyVDUyUyQyMiIRIRQyZDVDQyQyMhEQAAAAAAIRQyVDVDZTdUdUdUdUdTQyMhQyVDUyUyZDZTZDUyQyZDdTdTZDUyMiMiMiQiUyZTdTdTZTZDVCUyZDdUdUdUdUdUdUZTZDdTVDMhQyVDQyQyUyQyQyQyMiMhMhQiMhIhMhQiQiQyVDZDQyIhIRERIRMhIREQEQERIRIRMhQiMiIRIRMhQyQyQyQyQyUyMiEREQIRIRMhMhMiMhEQEQEQAAAAAAAAERQyQyQyQyIREAAAEQIhIhMhVDZDVDUyZDdUUyQiQyQyQyVDVDQyQiQyMiMhMhIhMiUyQyMiMhMhQyVDUyQyMhIRIRIhMhMhMhMhIhIhQiQyMiIRMhIRERIRMhMiQyMiMhMiMiIRIRMiQyQyQyMiIhIRIREQEAIRMiQyVDVDVDQyQyQyMiMhIhIRIRIREAAAAAEAAAAAEAEQEREAAAAAAAZDVDZDVDVDVDQyQyQyQyMhIRMhQiMiMhMhMhMhQyQyQyUyQyMhIhIhIRIRQyQyUyZDVDMhAAAAAAERMiVDZDZDdUdUdUdUZTVCMiQyUyQyQyZDdUdUZDQyQyZDdTZDVCUyQyQyQyQyZDdUdTdTZTVDQyUyZDdTdTdTdTdTZDZDZDZDQyQyZDUyQyVDVDQyQyMiMhMhQyQyMiMhMhQiQyUyZDQyIRIRIRIRMhMhIRIRMhMiMhIRMhQiMhERIRMiQyQyQyQyQyMiIREAEQIRIRIhMhMiMhIRIREQAAEQEQEQMhQyQiQiIhEQAAAAIRIhMhUyZDZDVDUyVDVCMiQyVDUyUyVDUyMhIhIhIRMhMhIhQyUyQyMhMhQyVDVDQyMhIRMhMhMhMhMhMhMhMhMhMiQyIREQIRIRMhQyQyQyMiIhMiQyMhERMhQyQyMhMhIRERIRIRIRMhQyQyQyUyQyVDQyMiIhMhMhMhIhIhIREAAAEREREAEAEAEQAAAAAAAAMhZDZDVDVDQyQyMhMhMiIhIRIhMhIREQEQIRIhMhMiMhQiQyMhIREREQAAEAIRMhVDZDMhAAAAAAIRQiUyVDUyUyZDdTZDUyUyQyUyVDVDUyUydTdUdTVDMiQyZDZDVDZDZDVDVDVDUyZDdUdTZDUyMiMiQyVDZDZDZDZDUyUyVDVDVDUyVDVDQyZDZDVDQyQyMiMiQyUyQyMhIRIRIhMiQyQiIRIRIhIRIRMhMhIRMhQyQyMhIRQyQyMiMhQyVDUzUyQyMhIhIREQAAEQIRIRMhMiQyMhEQEAEAIRMhIRERMhQiQyQyIREAAAEAERIhQyZDVDQyMhIhMiMiQyVDUyQiQyUyQyMhIhMhMhMhIhIRMiQyMhIhMiUyVDVDQyMhMhMiQyMhIhIhMhMiMhIhMhIhEQAAEQIhQyQyQyMiMhMhQyQyIhIRQyQyMhIREREQEQIRIhMiQyMiMiQyQyMiMhMhIRIRMhMhMhIhIREREAERIREQAAAAAAAAAAAAAAAAZDZDVDVDQiMhIhIRIRIRERIRIhERAAAAAAIRIhIRIhIRIhMhIREAAAAAAAAAEQMhUyMhAAAAAAEAMiQyQyQyMhQyUyQyQyQyUyVDZDZDZDQyVCdTdTZDQyMhQyZDZDdTdUZDVCZDZDVDZDZDZDUyMhMhMhQyQyVDVDVDQyQiQyUyVDVDVDZDZDZDZDZDUyUyQyMiQyVDUyMhEREQEQMhMiMiMhIhMhMhMhMhMhMhIhQyUyMiIhQyVDUyQyVDVDUzUyUyMiIRIREREAAAEQIRMhQyQyQyMhEQERMhQyMiIRERMhUyVDMhEAEAEAEAIRQyVDUyIhEQEAIRMhMhQyVCQyMhMiQyQiIhMhMhMhMhIRIRMhIhIRIhQyVDVDQyMiQiQyMhMhIRIRIRIhMhIRIRIhERAAEAIRMiQyQyMiMhMiQyQyQyMhMhMiMiIhIREAEAEQIRIhMiMiMhMiQyMiIRIRIRIRIhAAMhIhIREREAEAEREQAAAAAAAAAAAAAAAAZDZDVDUyMiIhIREREQEREQIRIhIRAAAAAAAAIRIREQEREQIRIhEREAEAAAEAERIRMiMiEQAAAAEAMhMhMhIhMhQyQyUyUyVCZDZDZDZDZDUyQiVCdUZTVDQiIhQyZDdUdUZTUyVDZDVDVDZDZDVCQyQyQyMiQyQyQyQyQyMhMhQyUyVDVDZDZDZDZDZDVDUyVDQyMhQyVDQyIRIRIRMhQyQiMiQiMhMhIhIRIRIhMhQyZDQyMhQyVDUyQyVDVDUyUyUyMiIREQEAEQEQEQIRMhQyUyVDUyIhERMhUyQyIhEQERQiUyMhAAAAERERIRQiVCQyIhEQEQEQIRIRIRUyVDMiIhIhMiMiIhMhMiMhMhIRIRIREQIRMhMiQyQyMhMiQyMhIRIhEQEQIRIhIhIRIhIREAAAEQMhQyQyQyMhMiUyUyUyMiIhMhMiMiIREQEAIRIRIRIRMiMiMhMiQiMhIRIRIRMhAAMiMhAAEREQAAAAEAAAAAAAAAAAAAAAEQUzVDUyQyQiMhIhIRIRIRIRIRIRMhEREAAAAAEAIREREQIRIRIhMhIhIhIhIhMhIRIhMiIhEAAAIRMhIhIRIRIRQyVDUyVCZDdTdTdTVDUyUyQyMiVDdUZDUyQyQiVDdUdUZDUyQyUyVCQyUyVDUyUyVDVDQyMiQyQyMhIhMhMhMhQyUyVDVDVDVDVDVDUyQyUyQyMhIhQyUyMhIRIRMhQyQyQyUyQyIhIRIRIRIhMiQyZDVDQyQyVDVDQyVDVDUzUyQyMiIhEREAEAIRIRIRMhQyUyVDUyMiIRIhQyUyQiEREAIRQiIhAAAAEQIhMhMiUyQyIhIRIRIRIRIRIRQyZDUyMhIRIRQyQyMiQyMiMhIRIRIREQEQIRIRMhQyMhMhQiQiIRIRIhIRIRIhMhMhMiMiEQAAEQIRMiQyQyMiMhMiQyQyMiIRMhQiMiMhIREQMhMiIRIRMhQyMhIhMiMiMhIhIhIRMiQyQyEAQyIhAAAAAAAAAAAAAAAAAAEQUyMiQyUyQyUyQyMiIhIRIRIRIRIRMhMhIREQAAAAIRMiMhMhIhIhMhMiMhMhIhIRIREAERMhEQAAIRMiIhERIRMhQyZDUyQyZDdUdUdTZTUyUyQyQiMiVDdTVDQyQyQyZDZTUyQyQyQyQyQyQyVCUyVCZDZTVDMiMhQyMhERMhMiMhMhQyQyQyQyUyUyUyUyQyQyQyQyMhIRMhMiIRIRMhQyQyQyUyVDQiIRMhQyQyQyZDZDZDUyUyVDVDUyVDVDVDUyQyMhMhIhIRIRIRMiMhMhMiQyQyQyMiIhMhQyUyQyIRAAEQMhIhERIRIhMhQyMiQyMiIRIRIhMhMhMiQiUydTZDMiMhIRMhUyQyQiMiMhIhIRIRIhIRIRIRIRMiQyQyMiQyMiIRIRMhMhMhIhMhQyQyIhEAERMhMhMiQyQyMiMhMhMhMhIhIhQiQyMiMhIhMiQyMiIRIhMiMhMhMiQyMiIhMhMhMhQiQyQyUyQyAAAAAAAAAAAAAAAAAAQyQyMhMiQyQyQyQyQyMhIREQERMhMhMiQyIhEQIREQIRQyUyQyMhIhMhMiMiMhMhIhIREQAAEQIREQEQMhMhIRMhQyVCZDUyQyVDdUdUdTZTZDVDVDQyMiMiUyZDUyMiQyVDZDQyMhUyUyQyQiQyVCVDZDdTdTZDUyMhIhMhIRIRMhMhIRMhMiQiQyUyUyUyUyQyQyUyUyQiIREQIRIRIRMhQyUyUyQyUyQyMhMiVDUyUyZDZDZDVDVDZDZDVDVDVDVDUyQyMhMhMhMhMhMhMiMiMhMhMhMhMhMhMhMhQyQyMiIRAAEAIRIRIRMhQyQyQyQiMhQyMhIRIRMhMhQyVDVDZTZDQydUdUdUhUdUdUdUdTdTMhIRIhMiMhIRIhMhQyUyQyQyQyMhIRMhMiMiIRERMhQyMhIRIRMhIhIRMiUyUyQyQyMiMhMhMhMiQyQyQiQiQyQyQiIRIRMhIRIRMiQyQyMhMhMiQiQiMiMiQyUyQyQiQyQyMiIhMiQyMiMhMiMiQiQyMiMiQyQyMiIhEQEQMhQyQyQyMhERMhQiMiQyQyQyMhMhQyQyQyQyQyQyMhIREQEAIRMhMhQyUyQyQyUyZDZDUyQyUydUdUdTZDZDZDZDUyQyMiMiUyVDQyQyVDZTQyIRMiZDQyMhMiUyZDZDdTZTZDUyMiIRMhMiIhIhMhMhMiQyUyUyVDZDUyQyQiMiQyUyMiIREAEAERIhQyVDUzUyQyMhMhQiQyVDZDQyUyZDVDUyVDVDVDVDVDVDVDUyUyQyQyQiQiQiMhMhMhMhIRIRIRIRIRIRMiQyQyMhIREAIRIRIRIRMhQyQyMhMhMiQyUyQiIhIhMhQyVDVCUyUydUdUdTdTdTdTdTZDZDZDQyQydTMhQyMiMhQyUyUyVDUyQyQyQyQyQyMiMhIRIRMhMhIhMhQyMiIhMhQyVDZDVDUyMhMhMiQyQyQyQyQyQyQyMiIRERERERERMhUyQyQiIhMhQyQyMhMhQyQyQyQyUyUyQyMhMhQyQyMhIhMhQyQyQiMiQyQyQiMhIRERIhQyQyMiMhIRIhQyQyQyMiMhMhIhQyVDUyUyUyUyQyMhIREQIRMhUyVDVDZDUyUyZDZDQyMiQyZTdUdUdTZDZDZDVDQyMiMhMhQyVDUyUyZDUyIhIRQyUyMhMhQyVDZDdTdTVDQyQyMhIhMiMhIhMhQiQyVDVDZDZDZDVDQyMiMhQyUyQiIREQEAEQMhUyZDZDUyQyMiIRIhQyVDVDVDMhMiQyQyQyUyUyUyUyUyUyQyQyUyUyUyQyQyMiMhMhMhEREQEQEQEQERMhQyMiMhIREQIRMiIREQMhQyQyMiMhMiUyZDVDQyIhMhQyUyQyMidUdUZTdTUyZDdTZTZDZDZDVDUyZDMhQydUQyQyVDUyUyUyQyUyUyVDUyMhMhMhIREQIRIhQiUyQyQyQyQyUyZDZDVDMiIhMiQyUyUyQyQyQyQyMiIREREQERIRMhQyUyQyMiIRMhQyMhIRMhQyQyQyUyQyQyMhMhMhMiMhIRIRMiQyQiQiQyUyQiMhIhIRMhQiMiMhMhMhMhQyQyMhMhMhMhMhQyUyQyMiQyQyQyQyMiMhMhMiUyVDQyQyQiMiVDdTZDQyQyVDZDdUdTZTZDVDUyQyMhIREQIRMhQyQyQyQyIhIRMhQyQyMhMiUyZDdTZDVDQyQyUyQiMhMhIRIRMhQyUyVDVDdTdTZTVDQyMiQyVDQyMhIRIREQIRQyVDZDUyUyQyIREQMhQyUyUyMhEQIhQyQyUyUyQyQyQyQyUyQyQyQyQyMiMhMhMhMiMiIREAEQIRERERIRMiMiIREREAEQMhMhEQMhQyMhMhMhIhQyUyUyQyMhIRMhQyMiIRdTZDZDQyQyUyZDZDZDZDZDZDVDUyQyQyZDUyUyUyQyQyQyUyVDZDZDZDQyIhMhIhEREQIhQyUyUyQyUyVDUyVDZDZDQyIhMiUyUyUyQyQyQyQyQiIRIRIRIRIhMhQyUyQyQyMiMhMiMiIhIRMhQyQyQyQyQyMhIRIhMhMhIREQIhQyQyMiUyUyMiMhMhMhQiQyMiMhQyQyQyQyQyMhIRIhMhMiQiQyMhIhQyVDQyQyUyUyUyUyVDVDQyMhMhMhUydUdUZDUyQyUyVDZDZDZDVDQyMiIhEQAAAAEQMhQyQyMhIRIRIhQyUyMhIhQyVCZDZDUyQyQiQyUyQiMhIREAERMhQyVDVDZDdTdTZDUyQyQyUyUyQiIhIREREQIRQiUyUyQyQyIREQIRMhMhQiQyIRERMhQyQyUzUyUyQyQyUyUyQyQiMiMhIRIRIhMiQiMhEREQIRIRIRIRIRMhIREQAAAAAAIRIRMhQyMhIRMhIhMhMiQiQyQyMhIRMhMiIRdTZDZDVDMiMiQyZDZDZDZDZDZDVDUyQyUyVDUyQiQyMiQyUyZDZDZDZDUyMhIRMiMiMhMhQyVDUyQyUyZDZDZDZDZDVDMhMiUyUyQyQyQyQyQyMiIhIRIRIRMhMhMiQyQyQyQyMhMhMhIhIRIRMhMiMiMiMiIhIRIRMhMiIhIRMhQyQyQiQyUyMiIhMiQyQyQyQyMiQyQyQyMiMhMhIRIRIhMiMiMiMiMhUyZTVDMiQyVDUyQyQyQyMhIhMhQyZDdUdTZDZDQyMiQyVCZDdTZTQyMhIhEREAAAAAEQMhQyMhIRIRIRQiUyMiEQIRUyVCUyQiMhMhQyVCUyQyMhEQAAERQyUyZDZDZDdTZDVDQyQyQyQyQyMhIRIRIRIRMhQyUyUyQiIREQEQIRIRIRMiQyMhIhMhMiQyUyQyQyQiMiQyQyMhMhIhIhMhMhMhQiMhIRIRIRIhIhIRIRIRIhERAAAAAAEAIhMhQiMhERMhQyMiMiMiQyVDVDQyMhMhMidTZDZDZDQyMhMhUyZDZDZDZDVDVDVDUyUyUzQyMiMiMiUyVDdTZTZDUyUyQyERIRQyQyQyQyVDUyQyUyZDZDZDZDZDVDMiMhQyUyQyQiMiMiQyMiIhIRIRIhMhMhMhMhMiMiMiMiIhIRIRIRIRIRIhMhIhIREREQEQIhMiMhIRIRMhQiMiMhMiMiIRMhQyQyQyQyQyMiQyQyMhIRIRMhIRIRMhMiMiQyQiQyZDZDQyIhMiQyMiIhIRIRIRMhQyVDdTZDUyZDVDMhMhUyZDdUdUZDQiMhIRIREQEAEQIRMhMhIRIRIRMhQyQyIREAMhUyQyIhIRMiQyVDZDVDQyIRAAAAIhUyZDZDVDVCVDZDVDQyQyQyQyQyMhIhIhIhMhMhQyVDQyMhIRIRIRIREQIRQyUyQyIRIRMiQyMiMhMhMhIhMhIhIRIRIhMhMiMhMhMiIhIhIhIhMhIhIRIRIhIREQAAAAAAIhMiMiIhERIhQyQyMiQiQyZDdTZDVCMiMhdUZDZDZDZDQiMhMiVDZDZDVDVDVDVDUyQyUyUyQyQiQyQyUyZTdTZTUyQyMiIREAIRQiQiMiQyQyMhMiQyVDZDVDVDQyMhMhQyQyQyMiMhMhMhMhMhMhMhMhMhMhMhIhIRIhMhMiMiMhMhIhIRIhIhIhIhIRIRIRERIRQiQyMhMhIhMhMhMhIhIhIRMhMhMhMhQyQyMiMhMhIhEREQIhMhIRIRMiQyQyUyQyUyVDUyMhIRQiQyMhIhMhMhMhMiMiQyQyQiZDdUUyIRMiZDdUdUdUVDQyQyQyMiIhIRIRIhIhIhMhMhMhMiQyQyIREQMhQyMhIRMiZDZDdTZDQyIhEQAAEQQyZDZDVDUyQyVDVDUyQyQyQyQyQyQyMiQiQyMiMiUyZDQyMhMhMhMhIhIRIhUyVDIhEQIRMhMhIhMhMhIhIhIhIRIRIRMhMhMhIRMhMiMhMhIRIRIREREQIRIRIRAAAAEAMhMhMhIREQIRMhMhMhMiQiQyZDZDVCQiIhdUZDZDZDVDQyIhIRQiVDZDVDVDVDUzUyUyUyVDVDQyQyQyQyVDZDIhZDUyQyMhEAEAIRMhIhIRMhMhMhMiQyQyQyQyQiIhIRMhQyQyMiIhMhMhIhMhMhMhMhMhIhIRIRIRIRIRIhMiMiMiMhMhIRIhMhIhIRIRIRIRIRMhQyQyMiMhIRIRIRIRERIRMhMhIRIRMhQyQiMhIREREAAAERMhMhIRMhQyQyUyQyQyMiQyQyMhIhQyQyMhQyQyMhMhIREQIRIhQydTZDMiIRQydUdUdUdTZDVDZDVDQyMhMhMhIRIRMiQiMhMhQyUyQyIREQIRMhIhIhVDdTdTZTUyMhIREQIRMhVCZDVDQyQyQyQyQyQiQyQyQyUyUyQyQyUyUyQyQyVDZDQyQyQyQyQyMhIhQyVDMhEAEQIRMhMhMhMhMhIRMhIREQEQIRIRIhIRIRMhMhIRIhIRIREREAEAIRIREQAAEQMhMhIhIREQEQIRIRIRMiQyMhQyUyUyQyMhMhdUZDQyUyQyMhIRIhQyUyZDVDVDUyUyUyUyUyUyUyQyQyQyUyVDIRZDVDQyMhIRAAERMhMhMhMhMhMhMhMhQyQyMiMiMiIRIRQiQyMiMhMhMiMhIRMhMiMhIhIRIRIRIhIRIRIRMhMhMhIhIRERERIRIhIREQIRIhIRIRMiQyQyMhIREAEQEREAEAIRMiMhIRMhMiMhMhIREQAAAAIRMhMiMhMhMiQyQyQyQyMiMhMiMiIhIRMhIhMhQyMhEREREQEQIRQyVDQyMhIRMhZDdUdUdUZDVCZDVDQyMhMiMiMhMhQyQyMiIRIhQyMiIhIREQIRMhMhQydTdUZDVDMiIREQERIhQyUyQyMhMhMiMiQyQyQyVDUyQyQyQyQyQyQyQyMiQiVDVDQyQyQyQyMhIRMhQyMhEQIRMhMhMhIhIhIhIRIRIRAAAAEAIhMhIhIRMhMhMhMhMhIREREAAAIRMhIREQIRMhMhIREQEQIRIRERIRQiUyMhIhQyUyQyQyMidTZDMiQyUyQyMhMhMiQyQyUyUyVDUyQyQyQyQyQyQyMiQiQyUyQyQyQiAAMhIREAAAIRMhMiQyQyMhIRIhMhMiMiMhMhMhIhMhQyQyMhQiQyMhIhMiQyMhIhMhMhIhMhMhMhMhMhIhMhIREREQEQERIRIRERERIRIREQIRQyQyMhERAAAAEAAAAAEAIhQiMhIRMhIhIRIRIREQEQMhQyQyMiMiMhMiQiQiQyQyMhIhMhMhIRERIRIRMhMhEREAERIRMhMhQyQiIRIhMhQyZDdUdTVDQyVDVDQiIhQyQyQyQyQyUyQyIREQIRMhMhMhMhIRMhQyQyZDdUZTUyMiIREQIRIhMiUyQyIhIRQyQyQyQyUyZDZDVDQyQyQyQyQyQyMhMhQyUyQyMiMiMiIREQIRMhIhIRMhQyMiMhMhIhIhIhIhIREAAAAAIhQiQiMiMiQyQyQyQyIREQEQEAERMhMhIRIRMhIREAAAAAIRIhEQIRQyZDQyIRMiQyQyQyQyQydUZDQiUyVDQyMiQyQyQyQyQyVDUzUyQyQiQyMiIhIhMhMhMiIhIRIhAAERIRERAAAAIRIRMiQyMhIRIRMhMhMiMhIhMhMhMhMiQyQiQiQyMhERMhQyMiIhMiQyQyQyQyQyMiMiIhIRIRIhIRIRIRIhIRIRERIRIREQIRMhMhMhIREQEQEQAAAAEQIhQyQyIhERIRERIhMhIRIRMhQyQyMhMhMhMhMiQyQyQyQyMhIhMiMhIRIRMhMhIRIREQEAIRIhMhMhQyMhMhUyVDZDdTdUZDQyVCZDUyMiUyZDUyQyMiMiMhIhIRIRMhQyQyUyMiIRMhQiQyZDdTVDUyQyMiQyQyUyVDVDQiIRMhZDZDVCZDdTdTZTUyQyMiQyQyQyMiIRMhQyQiMhMiQiIhEQERMhMhMhMiUyUyQyQyQyQiMiMiMhIRAAEQMhQyVDUyQyUyUyUyQyMhEQERIRIRMhIhIRERIREQEAAAAAERMiMhIRUydUZTQyQyVDUyQyQyUydUZDUyUyZDZDUyQyQyUyUyQyUyVDUyUyQyQyMiMhIhMhIhMhIREAEQIREAAAAAEAAAAAIRIRMhMhIRIRMhMhMhMiMhIhMhQiQyQyQyQyMiMhERIRQyQyMhMiUyUzUyQyQyQyQiMhIRIRMhMiMhIRIRIhIRIRIRIhIhIRIRIRIRMhIhEQEQEAAAEQMhMiQyMiEREAEQIRMhMiMhMhQyMiIhIhMhMiMiMiQyQyQyQyMhQiQyMhIRIRIhEAAAEAAAEAIRMhMhQyUyQyVCdUdUZDdTdUZDVDZDZDVCVDZTVCMiMhIhIRIRIRMhMhQyVDVDVDQyMhQiQyUydTdTdTZDVCUyZDZDZDZDVCMhMhVDdUdUdTdTdTdTZDQyMhMhQiQyQiMhIRMhQyMiQyQyMiIRIRIhQyQiMiQyVDVDVDZDVDQyQyQiMhIRIRMiUyZDZDZDVDVDUyQyMiIRERIRIRIRIhIREQEQEQEAEQERERMhMiMhVDdUdUZTQyUyZDUyMiQyZDdUZDZDZDZDZDVDUyUyVDVDQyUyVDUyQyQyQyQiMhMhMhIRIREQAAEAEQAAAAAAAAAAEQMhIhIREQEQIRIRIRMhMiMiMhMiQyQyQyQyMiMiIhIRMhMiMiMiQyVDUyQyQyQyQyMiMhIRIRMhMiIREAERIhIRERIRMhIREQEQEQIRMiIREQEQEQEQIRMhMhIRIREQEAERIRMhMhMhMhMhIhMhMiQyQyMhIRMhQyQyMiMiQiMhEAAAEQAAAAAAAAAAEQMhQyQyQyQyQyZDhkZTZDdTdUZTZDZDVDVDZDVDMiMiQyMiMhMhQyUyVDZTZDZDZDVCQyQyQyZDhUdUdTZDQyQyVDZDUyQyQyMiQyZTdTdTdTdTZDVDQyQyQiQyQyQyQiMhIRQiQyQyQyQyMhMhMhQiQyQyQyUyVDVDVDVDQyQyQyQyMhMhQyVDZDZDZDZDZDUyQyQyMhEREQEQEQERIREQEAEQIRIRIRIRIRIhMhUydUdUdUZDQyVDZDQyIhQyVDdTZDZDZDVDVDUyUyVDVDUyQiUyUzUyQyQyMiMiMhIhIREREQAAAAEAAAAAAAAAEQIRMhMhIhEAAAEAIRIRIRMhQyQyMhMiQyQyQyQyQyQyMhMhMiMiQyQyUyUyQyMiQyQyMiMhMhIRIRMhIhEQEAIRIREREQIRIREREQEQEAIRMhIRIRIRERIRIRIREQEAIRERIRIRIhMhMhIRIRIRMhQyQyQyIhEAEQIhQyQyMhMhMhEQAAAAAAAAAAAAEQIRMiQyQyMhMhMhQyZTdTVDVDdTdUZDVDUyUyVCVDQyMhQyUyQyMhQiZDdTdTdTVDZDZDVCQyQyQyVDdTZDZDUyMiQyVDVDQiMiQyQyVDdTdTZDZDVDQyQyQyUyQyQyQyQyQiMhMhQyUyQyQyQyMiQiQiQyQyQyQyQyUyUyVDUyQyQyQyQyMiQyZDZDZDZDVDVDQyQyQyQyIRAAAAAAEAEREREQERIRIRIRIhIRERIRMiVDZDZDZDVCQyVCQyMhIhQyQydUZDZDVDVDQyQyUzVDUzQiQyUzUyUyQyMiMiMhMhIREQEAAAAAAAEAAAAAAAAAMhMhIhIRMiEQEQIhMhIRIRQyUyMhMhQyQyQyQyMiQyQiMhMhQiQyQyQyQyMiMhMiQyMiMhMhMiIRIRMhIhEQEQIRIRIRIRMhMhIREREAEAMhMiMhMhIREQIRIREREQIRIhIRIRMhMhMhMhMhMhMhQyMiMiMhEQEAIRQyZDQyIhIhIRAAAAAAAAAAEQIRIRQyVCQyMhMhMhMiUyVDVCUyVDZDZDZDUyQyQyVDVDMiMhQyQyMhMhQydTdTZDMiIRMhQyMhMhMhMhQyZDZDVDQyMhQyVDQyMhQyZDZDdTdTZDVDVDMiMhQyQyQyMiQyQyMhMhMhMiVDVDQyMiMhIhMhMhMiMiMhMhQyQyUyVDUyMiQyQyMiMhQyVDZDVDVDQyMiMhQiQyIRAAEQIRIRIhIRIRIhMhIhIRIRIREQEQIRMhUyVDUyVCVDQyMiMhIhMhQyQydUZDZDVDUyQyUyUzUyQyQyQyUyUyQyQyQyQyQyMiIREQEAEAEAEQEAAAAAAAAAIRIRIRMhVCIRMhQyMhIRQyVDQyMhQyUyQyQyMhIhQyMiIhMhMiQyQyQiMhIhMhQiQiMiMhQiMiIhMhMhIRERIRIRIRIRIhMiMhIREQEAIRMiMiMiMhIRIRMhIRIRIRIhIREQMhQiMhMhQyQyMiMiMhIhMhIREAIRQyZDVDMiIRIRAAAAAAEQEQIRIhMhQyVCQyMhMhMhMhMiQyQyQyQyUyZDZDVDQyMiQyVDQyMhIhMiMiMhQyZDdTZDMhAAEAEREREQIRIRIhQyZDZDQyMhQyUyUyQyQyZDdTdTdTdTVDUyQiIRMhQyMiMiQyQyMhIRMhMhVDZDQyMhIREQEQIRMhMhIhIRMhQyUyUyVDQyMiMiMiIhIRMiQyQyQyMiIhIRMhMiIREAIRMiMiMiMhIhMiQiMhIREAEAEQAAEAIRMiUyQyQiUyUyMhIhIhMhQyVCVCdUZDZDVDQyQyUyUyQyQyUyUyUyQyQyQyQyQyQyMiIREREQEQIRIREAAAEAAAAAIRIRIhUyZDIRMhIRERMhVDUyMhMiUyQyMhIREQMhQyMhIRIhMiQyUyQyMhMiUyUyQyQyQyQyQyMiMiMhERERIREQEQERIRIhIREAEAIRMhQiMiQyMiIhMhIhIRIRIREAAAIRQyQiIhQiUyMhIRIhIRMhMiIREAIhQyQyQyIhIREAAAAAEAAAEAIhMhQyQyMiIhIRMhMiMhQyUyQyQiMiQyVDZDUyMhMiQyQyMiMhMiQyQyUyZDZTZDQyERERIREREQIRMhIRIRQiVCUyQyQyVDQyQyUyVDdUdTdTdTZDVDUyQiMhMhMhMhQyUyMiIRMhQyVDZDQyMhIRIRIRIhMhMhIREQIhQyUyVDZDVDQyMiMhMhIRIRMiQyQyMhIhIRMhQyMhIRIRMiMhMhMhMhQiQyMhEQAAAAAAEAAAAAIRMhMiIhMiVDQyMhMhQyUyZDVDUydUZDZDVDVDUyUyQyQyQyQyQyQyMiQiQyMiMhMhIREREQEAEQERIREAAAAAAAAAIRIRMhUyVDIRIRERIRQyZDUyMiQyMiIREQEQIRQyQyIhIRMhQyVDVDQyMiQyVDUyUyQyQyQyQyMiMhIREAEQEAAAEAERIRIREQEAIRMiMiMiQyQyMhIRMhIRIRIREAAAEAMhQyMiMhMiMhERIRIRIhMhIhEQIRMiMiMhMhIRIREQAAEAAAAAIRQyQyQyIREQEQIhQyQyMiQyVCQyIhMhQyZDZTUyMhMiQyQyQyQyQyQyVCZDZDVDQyIRIhMhIREQEQIhMhIRIRQyZDZDUyVDUyQyUyZDdTdTZDVDZDVDZDZDQyMhIRIhQyVDQyIhMhQyZDZDVDMiMiMiMhMiMiMhIhEQIRMhUyZDZDZDQyMiMhIRIhIhMhQiQyMiIhIhMhQyQyMhIhMhIRERMhMiQiQyMiERAAAAAAAAAAAAEAIRMhIhIhQyUyQyMiQyUyVDVDQyQydUZDZDVDVDUyQyQyQyQiQiMiIhIhMhIhIRIRIRIREQEAEAEQEREQAAAAAAAAAAIRIhMhQyQyMhMhQyUyZDZTQyMhMhMhIRMhQyUyUyQyQiMiQyUyQyQyMiMhUzVDUyQyQyQyMiIRIRIREAEAIRERERIRIRMhIRERMhQyMiIhMhMiIREAERIhIREREAAAAAIRMhQyMiMhMhIRIRIhIhMhIhIRIRMhMiMhMiQiMiMhIREAAAAAIRQyQyMhEREAEQMhQyZDQyIhMiQyMhIRQyZDdTdTUyMhQyUyVDVDUyQyQyVDVDUyMhIRIhMhMhEQEAIRQyQyQyQyZDdTZDVCVDUyVCZDdTdTVDQyUyZDZTZDQyMhIRIRQyZDVDMiMiQyVDZDZDUyQyUyMiMhQyQyMiIhIRMhUyVDUyQyMiIhMhMhMhQiQyQyQyQyMiMhQyQyUyQyMhIRIRIRMhQyQyQyQiIRAAAAEQEQEQEQIRMhQyQyMiMiUyVDQyQyVDVDUyQyMiQydUZDZDVDUyQyQiMiMhMhIRIRIRIRIRIRIRIhMhIREQAAEAEAAAAAAAAAAAAAAAMhMhQiVDUyVDZDdTZDZDZDQiMhMhMiQyUyZDVDVDZDVDQyUyQyQyQyQiMiVDVDUyMiMhMhIREQEAEAEAIRMhIRIRIhMhMhMhMhQyQyMhIRIRIREAAAERIREQAAAAAAERERIhQyQyMhMhIhMhIhIhMhMhIRMhQiQyQyUyVDUyMhIREAEQIRQiQyMhEQAAIRMhQyUyQyIREQIhQyMhMhUyZDdTdTVCQyUyVDZDZDUyQyUyVDUyMhIRIRMhMhIREAIRQyZDVDVDZDdTZTZDZDZTZDZDdTZDZDQyQyZDZTZDVDMiMiMhMiZDZDUyQyUyVDZDZDZDVDVDQyIhMiQyQyQiMhMiQyUyQyMhIhIRIhMhIhMhVDVDQyQyQyMiQyVDUyQyMhIRIRIRMiUyUyQyQyMhAAAAEQIRERIRIhMhQyUyQyQyUyUyQyQyZDZDQyMiMiQyVDdTdTZDQyMiMiMiMiMhIRIRIRIRIRIRIRMhMiMhERAAAAAAAAAAAAAAAAAAAAIRMhMhVCdTZDZDZTdTZDZDVDUyQyUyUyVDZDVDVDZDZDZDUyUyUyVDVDQyQyUyVDQyMiMiMiIhEREQEQIRMhMhIRIRIRMhMiQiQiMiMhIRIRIREREAEAIRIREAAAEQIRIRERMiVDUyMiIhMhMhMhQyQyIREQMhQyVDVDVDUyMhIRIRERIhMhMhMhEQAAERMiQyQiQiMhIRIRMiQyMhMhUyZDdThUdTVDVDZDdTZDVDQyQyQyMiEREQIRIhIhIRIRQyZDZDUyZDZTZDZDdTdUdTZDZDZDVDVDZDdTdTZDZDUyUyZDVDVDZDZTZDVDVDVDZDZDVDUyQyMhMiQyQyQyQyMhQyUyQiIhMhMhMhMiMhIRQyVDQyMhMhMhMhQyQyMhIhIhIhMhQiQyQyMiMiMhEQAAEAIREQAAEQIRIRMhMiMhQyQyMhMhVDdTVCMhMhQyZDdTdTdTUyMiMiQyUyQyIRERIRIRIRIRIRIRMhMhIRAAAAEAAAAAAAAAAAAAAAAAIhMhQyZDdUZDVDZDZDVDVDZDZDVDZDZDVDUyUyZDZDZDVDUyUyUyVDUyMiMiQyQyQyQyQyQiMhIRIRIRMhMiIREAEQIhMhMiMiMhIRIREREREREQEAEQIREQAAIRMhIhIRIhUyZDUyMhMhQyUyQyQyIhAAEQMiVDZDVDQyMhERIRIRIRMhIREAEQAAEQMhQyQyMhMhMhMhMhQyQyMhQyUyZDhkhUdUVDVDdUdUZDUyQyMiQiIhEAEQIRMhMiMiMiVCZDUyQyVDVCUyZDdUdUZDVDVDQyUydTdTZTZDZDZDVDZDZDZDZDZDZDZDUyUyVDVDVDUyQyMiMhQyQyQyUyQyMhMiQiMhMhQyMhMiQyMiMhQyQyIRIhMhIRIhQyMhERIRMiQyQyQyQyQiIhIRIREAEQIRAAAAAAEAAAAAIRMhMhMhIRIRQyZDZDQyMhQyZDdTZTZTUyQiVDQyUyUyMhERIRIRIRIREQERIRIhIRAAAAAAAAAAAAAAAAAAAAAAMiQyQyVDdUdUZDUyVDVDUyVDVDVDVDZDZDVDUyZDZDZDQyMiMiQyQyQyMhIRMhQiQyUzUyQyMiIhIRERIRIRIREAAAERIhIhIRIRERERERIRIREREQERIREREAERMhIhIRERMhQyUyMiIRMiVDUyQyIhEAIRMiVDZDVDMiMhIRERIhIRIRIREQEQIRMhQyVCUyMhIRIhIhMhMhMhMiQyUyVDdThkdUdUQyZDdTZDQyQyQyQyQyMhIRMhMiQyQyMhMhMiQyQyQyQyQiQyZDdUdTVDUyQyQyZDdTZDZDZDZDVDUyZDZDVDVDUyQyMiQiUyVDZDZDQyMiIhIRIhMhQyUyIhEAEQIRIRMhIhIhQyUyMiIhIRIRMhMiMhIRMhQyIhEQMhQyQyMiQiMiMhIRIRIRIRIRAAAAAAIREQAAEQMiQyMiIRIRMhVDZDVDQyQyVDdTZTZDQyMhZTIhQyQyMhEQEQEREQEAEAAAEQIRIREQEAEAAAAAAAAAAAAAAAAAAAdTVDUyZDhUdUdTQyVDVDUyVDUyUyZDZDZDVDUyZDVDQyMhIhMiQiMiMhIREQIhQyVDVDUyQyMiIhEQEQEREQAAAAEAIRIREQAAAAEAEQIRIRIREQERIRIREQEQIRIREREAERMiQyQyMhMhQyVDQyIhERIhQyUyZDVDMiIhIRERIRIRIRMhMhIRIhQyUyVCUyMhEQIRMhIhIREQIRQyUyVCZDhkhkdUZDUyZDUyMiQyQyVDZDZDQyQyQyQyQyMhEREQIRMiMiMhMhMhQyZDdTVDQyVDUyQyZTdTZDZDZDUyQyUyVDVDUyMiIhIRIhQyZDVDVDVDQyIhEREQIRMhQyIhAAAAAAEQIRERIRQyVDQyIREAEQMhQyQiMhMhQyMiIRIRMiMhIhMhMhQiMhIhMhIRIREQAAAAMhIhEQAAIhUyQyIhIRMhUyZDZDUyUyUyZDdTZDQyMhIRIRMhMhMhEREQEQAAAAAAAAAAERIhIhIREQAAAAAAAAAAAAAAAAAAhUdUZDZDdUdUdUdUVCZDVDUyQyQyVDdTZDVDQyQyQyQyQiMiQyQyMiIhIREQIRMiUyZDVDUyQiMhIREAERIREQEAEQIRERAAAAAAAAEQERIRIREQIRIRIRERERERIRIREREQMhUyQyMhMhQyVDVDMiIRMhQyQyQyMiMhIRIREQEQIhMhQyQyIhIRMhQyMhQyMhEQIRMiMhIhIREQQyZTdTdThkhkhkdUZDUyQyMhMhQyVDZDZDVCQyQyQyMiMhIhIRIRMhQyMiMhMhMhUyZTZDQyVDZDUyUyZDZDZDZDUyQyQyQyQyQyMhIhMhMhQiVDVDQyUyUyMiIREAEAEQIRIREAEAEAERIRIRIRQyZDVDMhEREAIRQyQyMiMhMhMhIREAIRMiMhMiQyVDVDQyMiIhIRIREREQIRIhIREAAAIhQyMhIRMhQyVCVDVDVDZDZDZTZDUyMhERERIRMhMiMhIRIREQAAAAEQEAEQIhIhERAAAAAAAAAAAAAAAAAAAAZDZTZDZDdTdUdUdUdTVCZDUyMhMhUyZDZDVDQyMhIhMhQyUyUyVDQyIRIRIRMhQyQyVDZDVDQyMhMhIRIRIRIRIRIRIhIREAAAAAAAEQIRIRMhIRIRMhIRIRIRIREQERIRIRIRQiQyQiMhMiUyVDQyMhMhQyQyMhIREQIRIREAEAIhQiQyQyIREAIhMhEREQMhIhERMhMhIRMhIhIhVDhkhkdUlkhkhkdUZDMiIRIRMhUyZDZTVDMiMhQyQyIhIRIRIRMhQyQyMiMhMhMiUyZDVDVDZTZDUyVDdTZTZTZDQyQyQyQyQiMhMhQiQyMiQyUyQyMiQyQyMhEAAAAAEQIRIRIhMhMhMhIhIRMiZDZDQyIhEREAMhUyQyQyQyMhIRAAEQQyUyUyVDZDZDVDQyMhIRIRMhIRIRIRIREQEAEAMhQyMhQyVDUyUyUyVDdTZTZDZDVCMhERERIRMhQyQyQyQiMhIREQIRIREQIRMhEQAAAAAAAAAAAAAAAAAAAAVDZDVDVCZDdUdUdTdTZDQyQyMhIRMiVDVDQyMiIhIRMhQyZDZDVDQyMhMhMhQyQyQyMiUyVDVDQyMiMhIRERIRERIRIhMhIREAEAEAERIhMhMiQyMiMhIREQIRIRIREQIRIRIRMhQyQyMiMhQyUyMiIRMhMhMhIhEAAAIRMhEQAAIRQyUyQyIRAAERMhERAAERMiIREAERIRIhQyMhMhZDhkdTZTlkhkhUZTUyMhIhMhQyVDZDZDMiIRMhQyMhEQERIhMiQyQyQyQyQyQyUyVDZDVDZDZDUyQyVDZDVDVDVDVDVDUyUyQyQyQyUyQyMhMiQyMiMhMhMhIRAAAAEAMhQyQyQyQiMhMhMhMhUyZTZDQyIREQEQQyVDQyQyMhIRIREQQydUdTZDZDZDZDVDMiIRIRIhIREQEAEQEQERIRIRMiUyZDZTVDQyUyZDdUdTZTZDUyQyIRIhQiQyVDVDQyQyQyMiAAEAEAEAIRMhIRAAAAAAAAAAAAAAAAAAAAZTZTZDVCUyZTdUdTdTVCQyIhIhIRERMiQyQyMhIRIRMhQyVDZDZDVDQyMiQiUyUyQiMhMiUyZDVDQyMhIREAEAEQIRIhMhMhIREQIRIhMiQyMiQyQyMhIREAEQIRIRIREQIRIhMhMiQyQyMhMhMiMhIRIRIRIREAAAAAAAIREQAAEQMhQyQyMhEAEQIREQAAAAIRIhEAAAEQIRQyUyQyQydTdUZDdUlkhkdUZDUyMiMiQyUyZDZDQyIRIRMhMiIREQIhQyUyQyQyVDUyQyUyVDVDUyUyVDUyMhMhUyUyQyVCZDZDZDVDVDVDUyVDUyMiMhMiMiMhIRIRIREQAAEQIhUyZDVDQyMhQyQyQyUyZDZTZDMiIRERMhVDUyMhIhIRMhMiQydUdTdTZDZDZDZDUyMiIRIRIREQAAAAEAIRMhMhMhQyZDdUZDQyQyZDdUdUdTZDUyQyMiMhUyZDZDZDUyQyUyUyAAEQEAAAEQIRIRAAAAEAEAAAAAAAAAAAAAZDdTZDZDVDVDZDZDVDQyMhQyIRIRIRERIhMiMhIRIRIhMiQyUyZDZDVDQyQyQyVDQyMiQyVDZDZDVDQiMhMhIRIhMhMhQiMiIRIRMhQyQyQyMiMhMiMiIREAEQIRIRIhEREQIRMhMhQiMiMhIhIRIRIRIREREQAAAAAAAAEAEQAAAAIRMhMhIhEQEAEAAAAAAAAAEQEAAAEQMhMiUyVDUyVDdUhkhklklkhkZDUyMhIhMiQyVCZDVDQyMhMiQyQyMhMhMiUyUyQyQiQyMhMhQyQyMhMhQyVCQiIhQyVCQyQyZDZDZDVDZDVDVDQyUyQyMhMhIhMhIhIRIRIREAAAEQMhZDZDUyMiQyZDVDVDZDZDVDUyMhIRIhQyQyMhMhIhMhVDZDZDdTdTZDZDZDZDZDVDMiIREQEQAAAAAAIRQyUyQyMhVDZDVDQyQyUyZTdUdTZTZDQyQiQyVDZDZDZDVDQyUyZDVDMhMhAAIRMhAAAAAAAAAAAAAAAAAAEAVDUyVDZTZTZDUyQyVCUyQyMhQiMiIRIRIREQIRMiMhIRMhQyQyQyUyZTZDZDUyQyQyUyQyQyZDZDZDVDUyQyQyQyQyQyQyQyQyIhIRQiUyQyQyMiIhIRIhERAAEQIRIRIRIREQIRMhMhMhMhIhIRIREQEQIRIREAAAAAAAAAAAEQEAAAEQIRIREREQEQEAAAAAAAAAAAEAEAEQMhQyQyUyUyUyZDhkhklklkhkZDQyIREQMiQyQyVDZDVDQyQyZDZDUyMiMiQyVDUyMhIRIREQIhMhIRIRMhUyUyQyQyVCUyQyZDZTZDZDZDVDVDQyQiQyMiIRIRIRIhIhIRIRIREAAAIRUyZDVDQyQyZDZDZDZDZDQyMiQyMiIhMhMiMiMhMhMhQydUdTZTZTZDZDZDZDZDZDUyMhEQAAAAAAEAIRUyZDUyMiQyVDUyMiQiQyZDdTdTZDZTVDQyQyZDZDZDVDVDVDQyVDZDVDQyQyMhMhAAAAAAAAAAAAAAAAAAVDZDUyQyVCZTZDUyQyQyUyQyQyQyQyMhIhIhIRIRMhQyMiMhQyVDUyQyVDdTZDVDUyMiMiQyQyUyVDVDUyQyQyQyMiMiMhMhMhMhIhIRQiVDQyMhIhIhIRIREQEAIRMhMhIRIRIRIRMhMhIRIhIREQERIRERIhMhIRAAAAAAAAEAIRIhEQAAAAEAEAEQIhIhEQAAAAAAEAIhMhIRMhQyQyQyQyQyUyZDdTdTdTdTVDMiIRIhQydTZDVDZDZDVDUyZDdUZDQyQyQyUyZDQyIRMhMhQiUyQiMhQyVDQyQyUyVDZDVCVDdTZTZDZDVDUyMiMhMhMhIRERERIRMhIhIREREREQEQMhVDQyIhIhMiQyQyVDZDMiERMiUyMhIRIRIhIRIRIRMhdUdTZTZDZDZDZDZDVDQyQyQyMhIRERIRERIRQyVDUyMhMhQyQyQyQyVDZDdUdUdTdTZTUyQyVDZDZDUyQyQyMiMhVCZDQyMiMhERMhQyMiQyVDZDVDMiMhQyUyQyIhIhUyZDVDQyQyUyQyQyQyQyMhMhMhMhIhMhQyUyQyQyVDVDQyQyZDZTZDVDQyIRIhQyQyQyQyQyMhMiMiMhIhIRIREAEQIRIRQiUzUyMiERERIRIREQEQMhQyQyMiMhIRIRIRMhIRIREQAAAAIhMiMhMhMhEREQEQEQIRIhMhIRAAAAAAEAEQMhQyMhEREQEAIRQyQyQyMhQiMiMhQiQiMhQyZDZDVDVCQyQiMhMhVDhkhkdUZDZTdTZDZDdTZDQyQyQyQyUyUyMhQiUyQyVCUyQyVCZDQyMiUyZDdUdUZDdTdTZTZDZDQyIhIRIRIhIREQEQIRMhIhIREQEQIRIRERMhMiIREQIRIRMhQyUyQyIRIRQiMiIRAAEAEQEQEAIRZDdUdTZDZDZDUyUyQyMhMhQyQyQiIhIRIRIRMhQiQyMiIhMhUyUyUyZDZDdTdUdTdTdTZDQyVCZDVDQyMhMhMhIRMhUyQyMhIhIREQIhMhMhQyZDZDQyIRIhQyQyIREAMhUyVDUyQyQyQyQiMiMhMhMhQyQyMhMhQyZDZDZDZDZDVDQyUyZDZTZTZDMiEQMhUyQyMiQiMiQyQyMhIhMhMhEQAAIRMhQyUzUyQyIREAERIhIREQIhQyQyMiMhIhIhIRMhQyIhEREAAAMhUyQyIREQEQEQEQEQIRIhMhIREQAAAAAAIRMhQyQiIREQEQERMhQyUyQyQyQyMiMhQyIRIRZDdUZDUyQyQyQyQyVDdUhUdUdUdUdUdUdTZDVCQyQiQyMiMiQyUyUyVDQyMhMhQiVCZDQyMhVDdTdUdUdTVDdUdTZDZDUyMiIhIRMhMhEREAIRMhIhIREQEQIRMiIREQIhIhERIRMhQiUyVDUyMiIRIRIREQAAAAEAEQEQIRUydTZTZDZDZDUyQyMhMhMhQyVDUyMiIREQEAIRMhMhMhIRIhQyVDVDVDVDUyVDdUdTdTZDUyUyZDUyMiMhIRIRIhIhMhMiMhMhMhIRERIRIRQyVDUyQyIhEQMhVCMiERMhQyUyQyQiMhQyMiMhIhMhMiQyQyQyMhMiZDhkhkdUZDVDVCUyVDZTdTZTZDMhIRQiQyMiMiQyQyQyMiMhMiMiIREAIRMhQiUyUyQiMhEQAAERIRIRIRMhMhMhMhMhMhMhMhQyQyIREAEAMiVDUyMhEAAAEAIRIRIRMhMiMhERAAAAAAIhQyQyQyMhEREQIRIhQyUyUyUyVDVCMhIhIhIRUyhkdUVCQyQyQyVCVDZDdTdThUhkhUdUdUZDQyMiMhMiMiMhQyUyZDZDQyIREAERQyVDQyMhVDdUdTdTdUZDZDdTdTZDZDUyQyMhMiQyMhERIhMiMhIhIRERIhMiMiIRERIhIRIhQyUyZDZDUyQyMhIREREAEQEQERIRIRIRMhZDdTZDVDUyQyQiMhMhMiQyVDVDUyMhEREAEQIRIhIhIhIRMiVDVDUyUyQyMhQyZTdTZTZDUyVDUyQiMhIRIRIhMhMhMiMiMhQyMiIhERIRMiUyQyMiQiIhIhQyVCQyQyVCQyQyQyMhQyUyMhIRMhMiQyUyMhQyMiZDhkdUdTZDUyVDVDVDdTdUdTZTQyIhMhQyQyMhMiQyQyMhIRMhQyMhEAEQMhMhQiVDUyMhIREAAAIRMhIRIRIRIRIRIhIRIRIRIRMhMhEQEAMhVCUyMhIREQERMhMiQyQyQyMiMhEREAMhQyVDZDVDUyQyMhMhQyVCVDQiMhQyQyMiEQIRMiZDhkhkZTUyUyVDVDVDVDVCZDdThkhkdUdUZDQyMiMiMiQyQyQyVDdTdTUyIhEAAAIhUyQyIRQydUZTUyZDdUdTZDdTZTZDQyQyQyMiQyQyMhMiQyQiMhIRIRMhMhMhIRERIRIRERMiVDVDZDUyQiMiMhMhMhIhMhMhMhMhMhMhQydUdTZDUyUyVDQyQiMiQyQyVDUyQiMhEREAEQIRIhMhIhMhQyVCQyQiMiIRERUydUdTdTZDUyQyMiIhIhMhMhQyQyUyUyMiMiMiMhIREQIRQyQyMhQyVCQyQyVDZDZDZDQyMhQyUyZDZTQyIRMhUyVDZDZDQyUyZDdUZTVDZTZDZDZTZDdTdUdUdTVCMiMhQyQyMiMhQyQyMhIRIhMiMiIREQIRMhMiQyVDQyIREAAAEQIhMhIREAAAEQEQEAAAAAAAEQIRIREQEQMiQyMhMhIhIhQyUyVDZDZDQyMhMhMiUydTdUdUdUZDZDVCVDVDZDZDMhEQMhMiMhIREQMhdTlllkdUZTZDdTdTUyQyQyQyVCdThkhkZDUyMiMhQyQyQyQyUyVDZDdTVDMhEQAAEQMiQiIRMhVDZTVCQyZTdUdUVDVDVDQyQyQyMiMiQyQyQyQyQyMhIhIRIhMhIRIRIRIRIRIRIRQyZDVDZDQyQiQyQyQyQyQiMhMhMiMiQyQyZDdUdTZDVDZDZDVDQyMiMhQiUyQyMiIhEAAAEQIRMhMiMhQiUyUyMiMhIRIRQydUdUdTZTZDQyIhERIRMhQyQyVDVDVDUyMiMiMhIhEQAAIRQyQyQiUyZDVCQyUyZDZDQyMhQyZDdUhUZDMhQiZDZTdTdUdTVDUyVDUyQyZDhkdTZDdTZThUdUdUZTUyMiQyUyMiIRMhQyMhIRMhQyMiMhIRIRMhMhMhMiMhEQAAAAAAIRIhIRAAAAAAAAAAAAAAAAEQIRIhIREQEQMhMhIhIRIRMhQyVDZTZDUyMhMiQyQyZDdTZDZTdTdTZDZDZDVDQyIhEAIhUyQyMiMhIRVChkhUdTdTdTdTdUZDMhMiQyQyZDdUhUZDQyQyMiQyUyQiMhMiQyUyVDQyMhEQAAAAEQIRIRIRMhUyZDUyQyZTdUZDQyQyUyUyVDUyMiMiQyQyMiMhMhIhIhIhMhIhIRIRMiMiQiMhMiVDdTdTZTVDQyQyQyQyQyMiMhQyUyZDZDZDZTdUdTVDQyUyUyQyMhIRIhQyQyMhIRAAAAAAIRMhQyMiMhQiQyQyIRERIRQiZDdTdTdTZTUyMhEREQMiUyQyQyQyQyQyQyQyMiIhIREAAAMhVDUyMiQyVDQyMhQyUyQyMiUydThUhUZDUyVDdUhUdUdUdUZDUyQyMiMiVDhkhkdTZTZTZDdUdUdTZDUyQyQyQyIRIRIhMhIRMiQyMiIhIhIhMhMhIREQEREAEAAAAAEQIRERAAAAAAAAAAAAAAAAEQMhMhIhEAAAEQIRIRIREQIRQyVDZDZDQyMhMhMiQiQyZDZDQyVDdTZTUyUyQyQyIhEQMhVDZDUyQyQyQyZDdTZDZDdUdUhUdUUyMhQyUyVDdTdUZTUyUyUyUyVDQyIhIRMhQyQyMiMhERAAAAEAIRIRIRIhQyVDZDVDVCdTdUUyQyUyZDZDZDUyMiMiQyQiIRIRMhMhIRIhMhMhIhQyUyUyQyQiQyZDZDZDZDUyQyQyQyQyMiMhMiUyZDdTZDZDVDZDVDQyQyQyQyMhEREQIhMiMhEQAAAAAAIRIRMhMiMhIRMhQyMhEQEQQiZDdTdTZTZDVDQyIhIRMhUyUyMiMhMhQyQyQyQyIREQEQEQIhUyZDQyMhQyQyMiMhMiQyQyVDdUdUdUZDUyZDdUdUdUdUdUdTQyQyZDVDdThkdUZTZDZDZDZDdUdUZDVCMiMhMiMiIhIhMhMhMhQyMhERIRIRIhMhERAAEAIRIRIRAAAAIRIRAAAAAAAAAAEQAAAAEQMiQyMiERAAAAEQERIRIRIRUydTZTVDQyMhMhMhMhQyZDdTQyMhUyZDQyMhMhQyQyMhMhUyVDVDVDUyMiQyZDZTdTdUhkhkhkdUQyMiZDZTZTdTZTZDdTdTZDZDVDQyMhMiVDZDQyMiMhIhIhIhMhQyQyQiQyZDZDdTdTZDdTdUZDVDZDZTZDUyQyMhQyUyMiIhMhQyMhIhQiQyQiMiUyUyQiMhMiQyUyZDVDQyMhMhIhMhMhMhMiQyUyZDZDUyQyQyUyUyVCVDUyQyIRAAEQIRIhEREQEQIRMhIhIRMhMhIRERMhQyIRIRQydTdTZTZDZDVDQyMhIRIRMiQyQyQiMhQiQyUyQyIRAAAAIRMiUyVDUyMiIRMhQiMhMhQyVCZDdUdUdUZDQyUyZTdTdTdTZDUyQyQyQyhUhUhkZDVCVCVCZDZDZDdUdTVDMiIRIRMhMiMiMiMiIRIRIhEQEAIRIRIhIhEAAAIRMhMhIREAIRMhAAAAAAAAAAIRIREQIRQyUyQyMhEAAAAAAAEAIRMhUydUdUZDQyMhMhMhIhMhUyZDVDMhMhQyQyIhIRMiUyQyMiQyQyUyVDVCMhMhZDhUhkhkdUdUhkhUZDQyZDdUdTZTZTdThkhkdTZDZDVDQyQyZDdUZDUyQyQyQyQyMiQyZDZDUyVDZDdThkhUdTdUdUdTVDZDVDQyQyMiQyUyUyQyQiQyQyMhQyUzVDQyQyUyQyIRIhMhMhQyQyMhIhIRERIRMhMiQyQyQyUyZDUyQyQyQyVDZDZDVDQyMhAAAAEQIRIRIRIRMhMhMhIhMhMiIhEQERMhMhMhQydTdTZDZDUyVDQyIhIRIRIhQyQyUyUyQyQyUyQyIRAAAAERQyVDZDVDMiIRIRIRIhIhMhUyZDdTdUdUZDQyQyVDQyQyUyQyMiMhMiQyQyZDZDQyMiUyZDdTdTZDZDZDUyMiIREQIhMiQiMiMiIRAAERIhIRIRMhMhMiMhEQAAIRMhMhIRIRMhEQAAAAAAAAEQIRIRIRMhQyQyMhIRIREQAAAAEQMhUyZDZTZDUyQyMhMiIhIRQyVDVDQyMhMhMiMhIRIRMhQyMiIhMhQyUyZDQyIhVChkhkdUZTZDdUhkZDUyZDhkhkdUdTdUhkhkhkZDZTdUdTZDdTdUdTZDZDUyQyUyQyQyZDdUZDUyZDZTdUdUdUZTdTdUVDQyQyQyQyUyVDVDVDUyQyQyQyMiQyUzVDUyQyMiMiIRIRIhMhMhMiQyMiMhIRIRMhQyQyQyQyQyVDZDVDQyQyQyUyUyUyQyMhIREAEAIRMhMhIRIRIRIRIRMiQyMiIRIRIhMhQyVCZTZTZDZDMiQyQyIhEQIRMhQyVDZDZDQyQyUyUyMiIREAIRQyZDVDQyMiIhMhMhMhMhMiQyVDZDVDZDZDVCQyQyMiIhMiQyQyMiMiQiMhMhMiMhIRQiZDdTdUZDVDVDUyQiIhEQERQyQyMiMhMhEQAAIhQyQiMiQyQyQyMhEAAAIRMiMhIRIhMhAAAAAAEQIRIRIRIRIhMhMiMhIhMiMhAAAAAAIRUyZDZDVDVDUyMiMhMhIRIhQyQyQyQyMhMhIhIREQIRMhMhIRIRMhMiUyZDQyQydUlkhUZTZDdThkdTVDZThkhkhkdTdUhkhkhkZDZDhkhkhUdUdUdTZDdTZDUyQyQyQyVDdUdTUyUyVDZDZTdUZDUyVDZDQyMiQyVDZDdTZTVDUyQyQiQyQyQyUyVDUyMiIhMhIhEQIRMiQiMhMiUyQyIhIRMhQyUyUyQyQyQyVDZDUyMiMiQyQyQyQiMiMhIRIRIRMhQyMhEREQIRIRIRQyQyMiIhMhMhQyZDZTZDZDZDQyIhMiMiIRMhQyQyVCZDZDQyMiUyVDQyMhIhMhQyZDVDQiMhIRMiQyMiMhMhQyUyUyQyQyZDZDQyQiQyIhIRQyUyUyQyQyMhERIRQyQyQyZDdTdTZDUyVCZDUyMiIhIRQyZDQyIhMhMhEQEAMhQyQyQiQyUyQyIREQERMiQyMhERIRIRAAAAEQIREQERIRIRIhMhIRIRMhQyIhAAAAERQyZTdTZDVCUyQyIhIRMhMhMhMhIhIhIhIRIRIREQIRMhIhMhMhMhMhMiVCZDUyZDhklkhkdUdUhkdUZDdThkhkhkdTUyZDdTdTZDVDZDdTdTdTZDZDZDZTdTUyMhQyQyVDZDZDVCQyQyQyQyZDZDQyQiUyVDQyQyVDZDdUdTZDVDVDUyQyQyQyQiQyUyQyIhMhMiIREQIhQyMiMhUyVDMhIRMiQyUyVDQyQyQyQyUyUyQyMhMhQyQyMiQiMhIRIRIRMhMiQyMhEQERIRIRMhVDVCMiIhIRIRQyVDZDZDVDQyMhMhQyQyMiQyQyMiQyVDQyMhQyVDQyMhIhMhQiVDVDQyMiMhQyUyMiIRERIRMhQiMhIhQydTZDQyUyUyMhIhQyUyUyQyQiIhIRIhVDVDZDZDZDZDVDQyVCZDQyMhMhQyZDQyIhMhMhMhEQEAMhUyQyMiQyQyMhIhIhMiQyMiIRERIRAAAAAAEREAEAIRIRIRIRIREQIRQyQyIRAAEQMhZDhUdUVDQyUyMiIRIRQyQyIREQEQEQEQEQIRIRIRIhIRIRQyQyMhMhQyVDZDZDhUhkhkhkhUhkhUZTdUhkhkhkdTQyMhQyVCVCVCZDZDZDZDZDZDVDVDZDVDMiMiQyUyVDUyQyVCQyMhMhUyZDQyMhQyVDVDUyUyZDdUdTdTZDZDZDUyQyQyMiMiQyQyQyQiQyMhIRIRMhQyQyUyZDQyIRQyVDUyVDUyQiQyQyQiQyQyMhEQIRMiMiMiMiERAAEQIRIRMhQiIREQIRIhMhVCZDQyIhEREAERMhUyVDUyMiQiQyQyUyQyQyQyMhIRMhQyMiMhQyQyMhIhMhMhQyVDVDUyQyUyUyMhEQEQEQEQIRIRIRMiZDdUZDZDZDUyMhMhQyZDZDUyQyIhIRMhMhMiQyUyVDVDQyQiUyUyIhEQMhUyUyMhQyUyQiMhIREQQiVDQyMhQyQyMiMhMhMiMiIREQEQAAAAAAIhIREQMhMiIREQEQEQIRMhMhMhIRAAIRQyZThkZTUyVDVDMhEQMhUyMhEQIRIhIhIRIRMhIhIREREAMhUyMiIRMhQyUyZDhUhkhkhkhkdTdTdTdThUhkdUZTVCQyQyVDZDZDdTdUhUdUdUdUdTZDZDVDUyQyQyQyQyQyQyUyZDQyMhQyZDVDMiMiQyUyVDUyVCdUdUdTZTZDZDVDQyQyQyQyQyQyUyUyQyMhIRIRMhQyQyVDZDQyIhMiVDUyQyQyQyUyUyQyMiQyMiIRAAERQyQyQyMhEQEQIRIhMhQyQyIRERIRMhQyVDQyIRIREQEQIRQyVDZDQyQyQyQyQyQiMhMhMiIhIRMhQyMhIhMiMhMhMiQyQyVDZTZDVDQyQyIhEAERIREQEQIhMhQyZDdUdUdTZDUyMiMhMhUyZDVDUyMiIREQIhEAMhQyQyQyQyMiMhQyIhAAEAMhQyQyUyVDQyMhMhIRERQyVDQyMiQyQyMiMhMhMiMhEQEQEAAAEAMhMiIhMhQyMhEQEAEQIhMhIRIRMhIhEQMhUyZTdTZDZDZDQyIRERMhQyIRIRMhQiMhIRIRMhIhIREQIRQyQyMhMhQyMiQydThkhkdUhkdTVDZDdTdTdUdTZDZDZDZDZDdUdUhUhUdUdUdUdUdUZTZDQyQyUyUyQyQyQyQyQyVDVDQyQyVDZDUyMiQyQyUyZDVDZDdTdTdTZDUyZDVDQyUyUyQyQiQyVDUyMhIRIhMhMiQyUyVDQyMhMhUyUyQiMhQiVDZDQyMiQyQyMiIRAAIhVDVDUyMiERIRIhMhQyUyMhEQIRMhMiQyMhEQIRMhMhMhMhUyZDZDVDUyQyMiMiMhMhMhMhIRIRMhMhIRMhMiMhMiUyVDVDZDZDZDQyMhIREAEQMhIhIRIRMiQyZDdTdUdUZDQyMhMiMiMiUyVDQyQyIhAAAAMhQiVCQyMhMhMhIREQIRAAAAIRQyVCUyUyMiIREQEQAAEAQiVCQyQyQyQyQyMhQiQyIREAEAAAEAIRMhMhMhQiMhEREQERIRMhIREQMhUyMhIRUyZDZDZDZDVDQyEREQIRMhMhERIRMhIhEAAAIhQyMhIRERIRMhMhMhQyQyMhZDhkhkZDdTdUUyQyZDdUdUhUdUdUdTdUdTdUdUdUdUdUdTVDUyVDUyUyQyMhQyUyQyQyQyQyMiMhQyQyMhMhQyQyMhIRMiUyZDdUdTdTdTdTZTZDZDZDVDQyMiMiMhIhQyVDMiIRIRMhMhMhMiMiMiMhMhQyQyQyQyQyVDZDUyMiQyUyQyMhEQEQQyZDVDQyMhEAEQIRMhQyMhEAIRMhMhMhIREQIRQyQyMhIhMhUyZDZDVDUyQyQyQyMiMhMhIhMhMhMhMiUyVDQyQyVDZDVDUyUyVDQyMhIRIRIhMiQiIhEQIRMhQyVCZDZDUyQyMhMiQyQiMiQyQyQyQyEQAAAAMhVCUyMhIhIREQAAAAEAAAERMiUyVDUyMiIRAAAAAAAAERQyVDUyUyUyUyQyQyQyQiIREAEAAAEQIhMhQyQyMhIRIRIhIRIRIREQMhUyQyMiUyZDQyQyUyQyQyIREAIRIRIREQAAIRIRAAAAEQQyQyIhEAAAEQEQMhQyQyQyVCdUhUZDVDVDUyMhUydUdUdUdUdUdUdUdUdUdUdUdTZTZTVDMhMhQiQyUyQyMhMhMiMhQyQyMiIRIRIhIREQERERIREQIRQyZDdTdTdTdTZTZTZDZDZDZDUyIRIRIhIRIhQyQyIhIRMhIRIRIRMhIhIhMhQyQyQyUyVDVDVDUyMiMiQyQyQiIhEQIRUyVDUyQyIRAAEAIRMiMhIRIRQiQiMhIREQIRQyUyQyMhIRQyVDZTZDVDVDZDZDQyMiMiMhMiQyMhQiZDdTZDUyZDZDZDUyQyQyQyMiIRIRMiQyQyMiERAAIRIRIhQyQyQiIRERIRMhQyQiMhQyQyQyIRAAAAEAMhQyMiMhMhMhEQAAAAEQERMiZDZTZDUyQiIRAAAAAAERQyZDZDZDZDUyUyUyQyVDUyMhIREAAAIRQyVDUyMhIRIRMhIRERMhMhQiVCUyQyUydTVCIRMhQyQyMhAAAAEQEQEAEAIhMiEQAAAAMhQyMhEQAAEQIRQiUyUyUyVCZDZDVDVDUyUyQyVDdUhUdUdUdUdTZDdTdTdTdTdTdTdTZDQyIRMhQyVDZDQyIRIhMiQyQyMhMhMhMhIhIRIRIhIhMhMhQyZDdTdTZTZDZDZDZDZDVDVDVDMhEQIRMiMiMiQyQyQyQiMhIhMhMhIhIRMhQyQyQyUyVDVDVDQyMhMiQyQyQyQiMhMhQyUyQyQyMhEAAAIRMiQyMhMhQyQyMhEREAEQMhQyUyQyMiUyZDdTdUdTZDZDZDUyMiQyQyQyMiIhIRQyZDVDQyZDZDZDUyQyMiMiMhIREQMhQyQyMiIhEAEQIREQIRQyQyMhEQEQIRMhMhMhMhQyMiIRAAAAAAIhQyQiMhQyVDQyEQAAIhMiQyZThkdUZDUyQyMhIRIRIhQyZDdUhUdTVCQyVDZDZDZDUyMhIRAAEAMhVDZDMhEQIRIRIRIRIhQyQyUyUyQyQyVDZDQiEQMhQyMhEAAAEAIREQERMiUyMhEAEQMhQyMhIhIRIRMhUyZDZDVDVDVDUyUyZDZDVDZDdUhkhkhUdUdUdTZTZDdTdTdTZTZTZDZDQyIhIRQyZDdTZDQyIhMhUyVDQyMhUyUyQyMiQiQyUyUyUyVCZDZTZTZTZDVDQyQyUyUyQyQyQyIRIRQyVDUyQyQyZDVDQyMhMiMiMhIhMhQyQyQyUyVDUyQyQyMhMhQiQyQyQyMiMhMhMiQiMhIhERAAIRQyQyQyMhMhQyMhEREAEAIRMhQyZDZDZDdTdUdUdUZDVDVDZDUyQyUyQyMiIREQIRQyVDQyQyZDZDVDQyMhMhMhIhIRIhQyQiMhMhIREAEAAAEAQyVDUyMhERERIRIRMhMhMhMhIREAAAAAIRUyZDQyQyVDdTQyEAIhVCZDZDhUhkZTUyQyQyMhIhIhMiVDdThkdUUyMiQyZDVDUyQyIhIREQEQIRQyVDMhAAAAIRIRIRIRIRIRIRIhMhMhQyZDZTMhEQMhQyIhEAIRQyQyIhQyVDQyIRMhQyQyQyMhIhIhMhQyZDZDVCUyVCUyVCZThUdUZTdUhkhkhUdUdUdTdTZDUyVDUyUyUyQyQyMiIREQIRQyZDZDUyMhIhQyVDQyQiZTdUVDQyQyQyUyVDVDQyQyVDZDZDZDVDMiMhQyVDQyQyQyMhMhMiQyVDQyQyZDVDUyMhMhQiMhIhMhMhMhMiQyQyQyQiQyQiMhIhMhMiMhIhIREQIRIRMhIhMhMhMiVDUyQyIREAMhQyMhERIRMhQyVDdUhkdUZDZDZDVDZDZDVCZDZDUyQyQyQiIREQIRMiQyQyMiQyUyUyQyMhMhMiMiMhMiQyQyMiMiMhIRAAAAAAEQVCUyMhIREAEQIRMhQyMiMiMhIREREQMhQyVDVDVDVDZTZDQiIhUyZTdTdThUdUVDMiMhMhIhIhMiVCdThkhkVCMhMiUyVCQyMhIRIRIRIRIRMhQyIhAAAAERIRIRIREQEAAAAAEAIRMhUydTVDIhIRQyUyMhIhQyVDUyQyVCQyMhMhUyVDUyMiIhMhMiUyZDZTZDQyQyQyVCdUlklkhUdThkhkhkdUdUdUdTZTUyQyQyMhMhIhIRIREQAAEAIhQyUyQyQiMhQyVCQyQydTdUdTQyVCVDUyVDZDUyMhMhZDdTZDVDMiMhQyZDUyQiQyQyMhMhMiQyUyQyVDZDVDMiMhMhMhIhMhMiIRIRMhMiQyMiMhMiMhIRIRIRIREQEQEAEAEQIRMhQyUyUyVDZDQyIRAAAAMhMiIhIRMhQyZDdUhkhkdUVDUyQyUyZDZDVDZDVDQyQyQyMhIRIRMhQyQyMiMhQyQyQyQyMiMiQyMiQiQyUyQyMiMhMhERAAAAAAMhUyMiIREQEAIRMhQyQyMhMhIhMhMiMiQyUyQyQyZDZDZTZDQyQyUydThkhkhkhkdTUyQyVDZDZDdThkllhkZDIRIRQyQyQyMhIRIhMhIREAEQIRIREAEQIhMhMhIhIREAAAAAAAIRQiQyVCQyMiMhMhMiQyIRIRQyUyQyQyQyQyUyZDdTdTVDQyQyVDZTdUdUdTQyMhQyZDhklklkhkdTZDhkhkdUZDdUdUdTZTVDUyQyMhIRIRIhIhIREQIRQyUyQyQyQyUyZDQyMhZTdUdUUyVDdUZDUyVDZDMiERQydTZDUyMhMhQyZDZDQyQyQyMhMhMiQyVDZDZDZDVDQyMhIhIRIRMhQyMhERIhMiQyQyMhMhMhMhIhIRIREQIRIREQEQIRMhMiQyQyUyZDUyIREAEAEQIRIREQIRMiQyZDdUhkhkZDQyQyQyVDZDUyQyUyUyVDVDMiIRIRMhQyQyMhIhQiUyQyQyQyMhMhMhMhQyVDVDQyIRMhMhAAAAAAEAMhhUdUdUdUdUhUhkMhIRMhMhMhQyQyMhMhMhQyQyZDZTdTZDUyQyUyhklkdUhkl1hkZDdTlkl1hkl1lllkdTMiERMhQyQyMiMhMhQyIhEAAAAAEQEAEQMhMiMhMhIREAAAAAEAIhQyUyQyQiMhQyQyIRIRIREQIRMhQyMiMhQyZDdUdUdUhUZDVDZDdThkhkZTQyIhMiZDhklklkhkdTZDZDhkdUZDdTdUdUdTZTZDVDQyMhMhMhQiQiMhMhMiQyQyQyUyZDZTZDQyUydUdUdTUyZDdTVDQyUyQyIRIRUyZDUyMiMhUyZDZDZDMhMhMhIhQiUyVDZDZDZDVDQyMiMhEQEQMhQyQyMhIhQiQyQyMiMhMhMiMiMhIRIRIhMhIREQIRMhMhQiQyQyVDVDMhEAEQIREQEQERIRQiUyQyVDhUhkZDQyQyQyUyZDVDQyUyZDZDZDUyIhIRIhQiQyMhIRMhQyUyQyQyMiIhIRERIRQyZDQyIhIRIREAAAAAAAdUhkdTdTdTdTdTdTQiMihkMhMhMiUyQiIRIRQyUyQyhkdUZDUyQyQyZThkZDVDhkl1hkZDdUllhkdUl1lkhkVDMhMhVCdTdUZDVDZDQyMhEQEAIRMhIRMhMiMhIREREAAAAAEQIhQyVDUyQiMiUyZDMhAAEQIRIhMhQyUyVDVDZThkhkdTdTdTVDQyQyZDdTdTZDQyQyUyZThklkhkZTZDZDZDdTZDZDhUdUdTdTZDVDQyIhIRIRIhMhMhMhMhQyQyQyQyZDdTZDVCUyZDdUdTZDUyZDdTUyMiQyQyIhMhVDZDUyQyVCdTZDZDQyIRMhMiQyZDVDVDZDVDVDQiMhMhIREQMhUyUyQiIRIRIhMhMhMhMhQyQyQyMhIhMiQyMhIRIhQyQyQyQyQyQyUyMhAAAAEQEQEQMhMiUyZDUyQydThkdUVDUyUyVDZDdTZDZDdUdTZDZDQyMhMhQyUyMhIRMhQyQyQyQyQyMhIRIRERMhVCQyIREQEREAAAAAEQdUdTdTdTdTZDZDZDVDQydUMiMhIRQyVDQyIRIhQyMhMhhkZDQyQyQyVCZTVCQiZDlllldUZThUhkdUhklllkdTQyMhUyhUlklkdUZDZDQyMhIRMiUyQyMiQyMhIREAEQAAAAAAIRQyVDVDQyMiVDZTQyEAEAIhQyQyQyVCdUhkdUhkhkdUZTdTdTVCMhQyZDdUdUZDVCUyQyZDhklkdTZDZDZDVDZDZDdUhUdUdTdTZDQyIhEQEQEQEQIRMhMhMhQyQyQyZDdUZDQyUyUyVDZDdTVDUyZDZDQyMiQyMhMhQyVDUyUyVDZTdTZDVDMiMhQyUyZDZDVDZDZDVDQyMhMhMhIRMhUyVDQyIhEQEQERIhMhMhQyUyUyQyMiQyUyMiIhMhQyUyQyUyUyMiMiMiEQAAAAAAEQMhVCVDZDVDQyZThkhkdTZDZDZDdTdUdUZTdUdTdTZDZDUyQyUyVDQyIhIhQiQyQiQyQyQyMiIhIRIRQyQyIhEQEREQAAAAEQdUZDZDZDZDZDZDZDZDUyQyQyMhIRMhUyZDQyIRIRIhEQIRZDQyQyQyUyVDQyMhVClkl1lkhkhklkhkhkhklkdUQyMhQyZTlklkhkQyQyUyQyMiQyVDVDQyQyMiEQAAAAAAAAAAEQMiQyZDVCQyZDdUVDIREQMhQyUyQyQydTllhkdUhkhkdTZDdTdTQyMhZDhkdUZTUyQyMhIhZDlklkdTdUdUZDUyVDZThkdUdUdTZTVDQyMhIRIRIREQIRMiMiMiQyQyZDdTVCQiQyVDVDVDZDdTVDQyMiQyMhIhIhIRMhQyQyQyZDZTZDZDVDQyMhMiQyUyZDZDZDZDVDQyMiMhIhIhMhQyUzUyQyIhIRIRMhQyQyQyUyVDUyQyUyVDQyMhMiQyQyUyUyUyQyIRMhMhAAAAAAEAIhQyQyQyQyQyZDhUZTZDVDUyVDVDVDZDVDVDdTdTZTZDZDQyUyZDQyMhIhMhMiQyQyUyUyQyMhIRERIRMiQyMhIhIREAAAAAdUZDZDZDZDZDVDQyVDVDUyQyMiMhMiQyVCUyIhEQIhMhIRMiVDUyVCQyUyUyMhUyhkl1l1l1l1lllkdUdThUdTQyMhQyZDdThkhkUyIRMhVDVDQyUyZDVCQyMiEQAAAAAAAAAAEQQiQyUyZDVDVDdTZDMiIRIhUyZDVDVDdTl1l1hkhkhkZTZDZTdTVDMiUydUZTVDQyMhMhIRMihklklkhkhkdTUyQyZDhkhkdUdUZDZDVDQyQiMhIRIRIRMhQyQyQiQyZDdTUyMiQyVDZDZDVDZDZTUyIRERMhIRIRIRIRMhMiQyVDdTVCQyUyQyQiMhQiQyUyZDVDVDUzQyMiIhIRIRMhMiQyUyQyQiIhMhQyQyVDUyVDVDVDUzVDUzUyMiMiQyMiMiQyQyQyMhEQIREQAAAAAAEQMhMhIhMiQyQyZDVDQyUyUyQyQyQyQyUyQyVCdUdTZDZDVDUyZDUyMiIhMhMhQiQyVDVDUyMhIREQERIhQyUyQyIhEQAAAAdUZDZDZDZDVDQyMiQyUyVDUyQiMiQyQyQyMhIREQMhQyMiQyVDQyQyMhMhQyQyQyZDlkl1l1l1l1lkdTUyVCZTVDMiUydTZDVDZDZDQiIRUydTVDQyQyVDUyQyIRAAAAIREQEAIhUyUyQyZDZDQyQyQyMhIREQMhZTdUZTdUl1l1l1lkhkdTUyZDdTZDUyVCZDVDQyQyQyQyQyMiZDlklkhkhkdTVDQyQiZDhkhUdUZDVDZDUyQyMiIhIRIRIRQiUyUyUyZTdTZDQyQyUyVDZDVDUyZTdTQyERIhQyMiIhIRIhMhMiUyZDVCMhQyUyUyQyUyUyQyQyQyQiMiMhIhIhIhIRIhMiQyQyQyMhIRIRQyUyVDVDUzUyUyQyUyUyQyMiIhIRIRERMhMhIhIREQAAAAAAAAAAAAEAIRMiUyVDQyQyUyQyUyZDUyQyUyQyZDZDVDZDdUdTZDZDUzVDUyMhIRERIRIhMiQyMiMiMhIRIRIRIRMhQyQyMhIRIRERdTZDZDZDZDVDUyQyQyUyZDVDQyMhQyQyMhIREQEAAAZDVDQyQyVCIRIRIRMhQyMhQydTlkl1l1l1l1dTQyMhQyZDVCVDdTZDQyQyUyVDQyQyZDdTUyMhQyVDUyMiIRIRIhIRIRMiVDVCQyVCZDMiEQEREQIRIRERUylklkhklkl1l1l1lkhkZDQyZDdUZDVDZDQyMhQyQyQyQyQyUyhklkhkhUdTVDQyMhMhVDdUhUdUZDZDZDQyMiMhIhIRMhMiUyVDVDZDdTdTVDQiQyUyUyZDZDZDZTZDQyIhQyVDQyIRIRMhQiQyUyVDQyMhUyVDZDZDZDQyIhIREQIRIRERIRMhMhIhMhQyMiMhIRERERMiUzVDVDVDUyQyQyQyQyQyMhIREQAAAAEQIREQAAEQAAAAAAAAAAAAAAEQMiZThUZDQyQyUyUyZDVDQyVCZDdTdUZDZDdUdUdTZDVDUyVDQyIRAAEAEQIRIRIRERIhMhMhMhIRIRMhQiIhIRMiQyMhdUZDZDZDVDVDQyUyVDVDVDQyIhMhQiMhIRIREQAAUyhkZDQyQyQyMhMhQyQyMhMhZDl1l1l1l1l1dTQyIhIRQyVDVDZDZDUyQyQyVDZDQyQyZDVDQyMiUyZDQyMhMhMhIRIRMhQyQyMiQyUyMiIRMhMiMhMhMhQyhkl1l1hkl1l1l1hkdUdTUyQyVDZDQyQiMhIRMhQyMhIRMhQydTllhkdTdUdTUyQyMhQydUhkhkhUdTZDVCQiQyQyMhMhMiQyQyUyZDZDdTdTVDQyQyUyVDZDZDZDZDUyMiMhQyUyIhAAEQIhIRIhMhQyQyQyVDZDZDZDQyIREREQIRMhIRIRMhMiMhIhMiQiIhIRIRIRMhUyUyUyUyUyUyQyQyQyMiMhIREQAAAAAAIREQAAEAIRAAAAAAAAEAEQIRMhZDhkZTQyUyZDZDVDVCVCZDdTdUhUZDUyZDdUdUZDVDUyVDVDMhEAAAEQIRIRIREQIRMiMiMhIREAERMiMiIhMhUyQydTZDZDVDVDVDUzUyUyUyUyQyMhIRMhMhIRERIhIREQUyIhZDQyUyQyQyVCUyMhMhZDl1l1l1l1l1dUUyMhIhIRQyUyVCVDVCVCUyQyZDZDUyVDZDUyUyVDZDZDQyQyQyQyMhMhQyMhIhQyQyMhIRQyZDUyQyUyVCdUl1l1l1l1l1l1lkZTZDZTUyQyUyQyMhIhIRIRQyMhIRIRQyZTlkhkZTdTdUZDQyQyUydThkhkhkdUZDZDUyUyUyQyMiMhMhQyQyUyZDdTdTZTVDQyUyVCVDVDVDZDVDQyMhMhQiMhEQAAEAEAAAERIhQyUyUyZDZDZDVDMhIRIRIRMhQiMhMhMiMiMhMhQiMhIRMhMiMhQyUyQyUyUyUyQyMiMhMhIhIREAAAAAAAEQIREAAAIRIhEQAAAAIRIhIRMhVCdTZDQyQyZDZTZDUyVCZDdUhkhUdTVDVDdTdUdTVDUyVDZDVDMhEQEQIRIhIhIRIRMiQyQyMhEREQIhQyQyMhQyVCMidTZDVDVDUyUyUyQyQyQyQyMiIRIRIhIREQIRMhIREQAAEQZDUyVDUyZDZTUyMiVDlllkdThklkhkdTZDVCQyQyQyZDdTdUdUZDUyQyZDZDZTdUZDVDZTdUZTZDZDZDUyQyQiMhMhIhQyZDQyERMhZDVCMhMhQyZDlll1l1l1l1l1lkdTZDdTdUVDQyVDQyIhIRERIhMhMhMhMiVDdUhkZTZDdTZDQyVDZDZDdUhkhUdUZTZTZTZDVDQyMhMhIhMhQyQyUyZDZTZTZDVDUyUyVDZDZDZDZDQyMhMhMhMhIREAEAEQEQIRMhMhQyVCQyQyQyQyQyMhIhIhMhQyQyMiMhMhMhMhMhIhIRMhQyQyQyUyVDVDUzUyQyMhERIRIRIREQEAAAAAEAIRIREQEQIhIhEQAAEAIhIREQQyZDVDUyUyVCVDVDQyMhQyZDhkhUdTVDUyVDZDdTZDVDZDZDZDZDQyIRIRMhQiMiMiQyUyVDUyQyMhMhQyVDQyMhUyZDUydTZDVDUyUyQyMiQiMiMiMiIhEREQEREQEQIRMhEQEQAAAAQyMiMiQydTdTZDZDhkl1hUdUhklkhkhkhUdUZDUyZDhkl1llhkVDQyUyZDdUhkdUZDdUhkhUdTdUdUZDUyQyMhERIRQyZDZDMhEQMiUyMhEQIRQydTl1l1l1l1lkdTZDZDZThkdUVDZDVDIRAAEAEQIhMiQyQyQyVDdTdTZDZDVDQyUyZDZDZDdTdTZTdTdTdUdUZDMiIRMiQyIhMhUyUyVDZTZDZDZDZDUyUyZDZDZDZDQyIhMiMiMhIhIREQIRIhIRMhMhMhUyQyIhIRMiQyQyQiMhMhQyUyQyMhIRIRMhMhIRIRMhQyUyUyUyVDVDUyUyQyMiEREAERIRIREQEQEQEQIRIREREQIRMhIREAAAEAEREQMhVCVDQyVDZDUyQyQyIRIRQydUhkdTVDVDVCVDZDZTZDVDZDZDZDZDUyIhIhQyVDUyUyUyZDZDVDQyQyQyUyVDQyQyZDdTZDdTZDVDUyQyIhIhMhIRIRMhIREQEQEAEQIRMhIREAEQAAAAMhMhMhVDdTdUdUhUlkl1lklkl1l1lkhkdUdTVDUydTl1l1lkdTQyVCZDdThkhUdTdThkhkhUhkhkZTUyVCUyMhERMiZDZDQyEQEAMhQyIREQQydTl1l1l1l1hkdTUyQyVCdUhkdUdUdTMhAAAAIRMiUyUyQyMhMhZDhUhkhUdTZDZTdTZDZDZDdTdTdUhkhUdUdUQyIRMiZDQyMhQyVDUyVDVDVDZDZDUyQyZDZDUyQyMhIRMhQyMhIRIRIRIRMhIhEQEQIRMiVDQyIRMiUyUyUyQyMiQyZDVDQyMhMhQyQyMiIhMhQyQyUyVDUzVDUyUyQyMiMhIRERIRIREQEQIRIRMhMhIRIRMhQyMiIREQEAERIRMhUyVDQyQyUyQyMiQyMiIRIRVChkdUVDVCVDVDZDdUdTVDVDZTZDZDVDQyIRMhUzUyQiMiQiQyQyMiMhIRMhQyQyUyUyZDZTQydTZDVDUyMhIRIREQEAIhMhIREREQEQIhMhMhIRIREQAAAAQyVCZDdTdThkhkhkhkl1l1l1l1llhkdTZDZDUyVDdUllllhkZDZDdTVDZDdUdTZDdThUdUdUhUdTVCUyZDUyMhIhUyZDUyIhEAEQMhMhIRQydUl1mFl1l1lkdTVCMiMiZDlklkhkdUUyEAAAIRQyZDZDVCMiIhQyhUl1l1lkhklkhkZDVDZDdTdUdUhkhUdUdUZDMiMiVDZDUyQiQyUyQyQyQyVDZDUyQyUyZDUyMhIREQIRMiMiIRIRIRIRIRIREQAAAAIRQyZDUyQyZDZDZDZDVCQyZDZDVCQyQyUyZDQyMhMiQyQyQyVDUzUyUzUyQyMiMhMhMhIRIRIREQIRMhMiMiMhIRIhQyQyMiIRERIRMhMiQyVDUyQiMhMhMhQyUyQiIhMhVDdTZDVDVDVDZDdTdUVDQyZDdTZDZDVDMhIRMiQyMiIREQIRIRIhIREQEQMhQyVDUyQiQyUyMhZTZDVDQyIhIREAAAIRQiMhIREQEQIRMhIREREREAAAAAAAdTZDdTdUZDhUhkhUhkhkhkhkdUZDUyQyQyZDZDZDdThkhkZTZDdTVDQyZDhkhkZTZTdUdUdTVDQyQyUyVCMiEQIRUyVCIhEQEQIRIRIRQyhkmFmFl1l1l1hkdTVDUyVDhkl1lkdUVDIhAAEQQyZDZDVDQyMiQydUl1l1l1lklklkdTUyZDhUhkdUdUhkdUZDZDUyQyQyUyVDQyQyQyQyQyQyQyVDQyMhQyVDUyMiIhIRMhMhMhMhMhMhIhIRIRERAAAAEQMiZDdUZDZDhUdUdUdUZDVDZDVDMiIhMhUyUyQyUyZDZDZDZDVDVDUyUyQyQiMhMhMhIhIRIREQIRMhMhIREREAEQIRMiQyMhIRIRIhMhQyUyVDQyMhMhMiUyZDVDMhIhMhVDdUdUdUZDVCVDZTVDQiUydTZTZDZDVDMhIRMhQyIRAAEAIRMiMiMhIRMhUyVDVDMhIRMiQyMhZTZDVDQiIRAAAAERMiMhIRIREQIRIREAAAAAAAAAAAAAEQZDQyVDZDVDhkl1hkhkhUdTZTVCMiIhIhQydTdTQyQydTZDUyUyZDVCVDhklkhkdTZTdUdTVDQyQyQyVCUyIRAAIhQyIhEAIhMhIRIRQyhkl1mFmFl1l1l1lkhUZTZDhUl1l1dTVDMiIRIRQiVDUyQyVDUyQyZDlkl1l1l1l1lkhkZTZTlkhkhkdTZDZTZDZDVDQyQyMiQyUyQyQyQyQiMhMhMiMiMhQyVDVDQyMiMiQyQyIRIRIhMhQiMhEREQEAAAEAMhZDhUhkdUhkhkhUdUdUZDUyUyQiIRIRMhQyUyVDZTZDZDZDZDVDUzQyQyQyQyMhMhIhIRIRERIRMhIREAAAAAAAEAIRMhQiMhIRIhMiQyUyVDUyQyQyQyVDdTdTUyMhMhQydThkhkhUZDQyQyUyQyQyVDZDZDZDVDQyIREQIRIhEQAAERQyUyQyQiQyUyVCUyQyIRMhMiMhIhQyZDVDIREAAAAAIRMhIRIRIRERERAAAAAAAAAAAAAAAAVDMhMhVCZDhkl1l1dUZTZDVDVCQyMhIhMhVCdTQyEQMhUyMhIRQyZDZDZDhkhkdTVDdThUZTVDVDZDVDZDQyEQIRMiIRAAMhVDQyIRQydTl1l1l1hkhkl1l1hkZDUyUyZDZDZDZDVCMiIhMhUyQyMhUyZDQyQydTlkl1l1l1lllklklkhkhkhkdTUyVCZDdUdUZDQyMhMhUyQyQyQyMhIRIRIRMhQyUyVDVDQyMiMiQiMiEQAAEQMhQiQiIRAAAAAAAAIRUydUhkhkhkhkhUdUdUdUdTUyQyMhIhMhUyZDZDZDZDZDZDZDVDVDUyQiQyUyQyMhIhMhIhIRMhMiIRAAAAAAAAAAERMhQyQyMhIRMiQyUyVDUyQyMiQyUyVDZDZDQyMhMiVCdUhkdUZDQyMhQyVDUyUyVDVDZDZDQyMhEQEAIRIREAEAIhUyUyQyQyQyQyQyQyMhMhMhIREAIRMiZDIRIREAAAEAIRERIRIREQAAAAAAAAAAAAAAAAAAAAQiMiUydUhkl1l1hkZDVCVDVCZDVDQyQyQyZDVDIhEQMhMhEQMhVDdTdTdUhUZTVDZDhUdUZDZDZDZDVDUyMhIRIREAAAIRVCZDQyMhVCdThkhkdUdUhklkhkdTUyMhMhMhQyZDZTZDQyMiQyQyMhQyVDQyQyVDhUl1l1l1lllkhkhkhkhkhkdUQyQiVDhUhkdUZDQiMhQyVDMiMhMhIhMhMhMhQyZDZTVDQyMiMhMiMhEAAAAAIRMhMiIhAAAAAAAAIRQyZDhkhkhkhkhkdTdUdUdUZDQyMhMiQyVDZDZDZDZDZDZDZDVDVDVDQyQyUyUyQyMhMhMhMhMhMiMhEQAAAAAAAAERMhQyQyQyMhMiQyQyUyQyMiIhMhQyUyUyVCQyMiMhQyVDZTZDVDVDQyQyVDVDVCZDZDZDZDUyMiIREAIRMhIREAIRMiUyQyMiQiQiMiMhMhMiMiIRAAAAIRMhIRMhIREQAAEAEAEAEQEQAAAAAAAAAAEQEAAAAAAAQyQyZDdUhkhkdThkdUZDdTdUdUhkdUZDZTZTZDVDQyQyQyQyVCdThkhkhkdTUyMiQyZDZDVDZDZDZDVDQyQyIRAAAAAAEAQyVDVCMhIhMiVCdTdUhkhkl1l1lkZTQyMhQyQyVDdUdUZDQyQyQyQyQiQyMiIhQyhUl1l1l1l1lkhkhkdUhkhkdUVDQyQydThkhUdUVDMhMiUyMiIRMhQyQyUyQyMhVCdTVDQyMhMhMiQyIRAAAAIRIhIRIREQAAAAAAIRQyZDdUdUdTZDZTdThUdUdUZDQyIRMiUyZDdTdTZDZDZDZDZDVDQyVDVDQyQyQyQyMhMhMiMiMhMhIRERAAAAEAEQIhQyUyVDQyQyQyQyMiMiQyQiMhIRQiVDUyUyQyQyMhMhQyZDVDQyVDZDUyQyQyQyVDZDVDVDUyQyMiMhMiUyMhEQEQMhQyQyMhIRIRIRIRIRMhQyMhIREQEQIhMhMhIhIRAAAAAAAAAAEQEREAAAAAAAEAIRAAAAAAZDVCZDdThkhkhkVDdUhUhklllkl1l1l1hkhkdTZDZDVDVCVDdThkl1lkhkdTQyIRIRQyVDVDZDZTZDZDQyMhMhEAAAAAAAMhQyUyUyMhIRIRQyZDlkl1l1l1l1dUQyMhUyVCQydTlkhkVDQyQyQyQyQyMhIRMhdTl1l1l1l1l1lkhkhUdTdUdTZDVDVCVDhkhkdUdUVCMiMiMhIRIhQyVCVDVDQyMiUyVDQyMhMhMiQyQiERAAEQIhIhIREREQAAEQIhQyZDdUdUZDVCZDdTdUdUZDUyQyMhMhVCZTdTdTZDVDVDZDZDVDQyQyUzQyMhQyQyMhIhMiQyMhIhIREQAAAAEQIRMhQyVDVDUyQyQyQyMhIRMiQyMiMhMhQyUyQyQyQyIhIRMiUyZDZDVCZDZDQyMiQyUyVDUyQyUyUyUyUyUyVDUyIRAAEQQyQyMhEQEQEQEQIRIhQyMiMhIhIRIRMhMhMhMhIRAAAAAAAAEAIRIREQEQEQAAEQEQAAAAVDZDVDZDdTdUdTZDdUhkhkhklklklklklkdUZDQyUyUyQyQyVCdThkhkhUdTVDQiMhQyZThUhkdUdTZDQyIRIhIRAAAAAAERMhQiZDdTVCMhMhUyhkmFl1hkhkZTQyIRQyZDUyMidTlkdTQyQyVCVDUyMiMhMiZDl1l1l1l1l1lllkhkhkhkdTZDZTZTZDZDhkhUdUZDQyMhIRIhMhQyUyVDZDZDQyMhMhQyQyMhIhMhQiMhEQAAIRMhMhIRIRIRIRMhMiQyZDdUZTUyVDdTdUdUdTQyQyUyQyUyZDZDZDVDUyQyQyQyUyQyMiQyMiIRMiUyMiIRQiQyQiMhIhIRIREQEQIRIhMhMiQyMiMhIhMhIRERIhQyMhMhIhMhQyUyVDVDMiIRMhUyZDdUdTVDVCVDUyQyQyVCVDQyQyVCUyUyVCUyQyMiERAAMhUyQiEREQIRIRIRIRMhMhMhMhMhIRIRIRIRIhMhIREAAAEQAAEQIRIRIRERAAAAAAAAAAQyUyUyUyVDdTZDVDVChkdTdUlkl1lklkhkZTQyIhIhMhMhIRMhQyZDdUdUdTZDVDVCZDdUlkhkhkdUZDQyIhIhMhIRAAAAAAIRMhZDlklkZTMiMhZTl1lkdTZDUyQyMhMhZDZTQyQydUhkZDUyVCVDUyMiIhMiVDhkl1l1lkl1lklkhkhkhUhUZTdTdUdTZDZDhUdTVDVCQiIRIRMiUyQyUydTdTUyMhEQIRQyQyIhIhQiQiIhEQEQMhMhIhIhMhMiQyQiQyQyVDZTZDVDZDdTdTdTUyQyVCUyUyVDVDQyQyUyQyIhIhQyQyMhMhQiMhMhQyQyMhMiQyQyMhIhIhIhIREQERIRERIRIRIREQAAEAIRIRIRMhIhIRIRIhMhUyZDZDUyMhIRQyZDdUdUZDQyQyZDVDQyQyVDUyMiQyUyQyUyUyQyMhIhEQERQyUyMhEQIRMiMhIRERIRIRQiQyIREAEAERIRMhQyMhERIRAAMhMhAAAAAAAAAAAAAAEQUyQyQyQyQyZDZDUyVCUyZDZDhkl1l1hkdUVDQyIRAAEQERERMhQyZDhUhkhkdUdTdTdUhklklkhkhkZDUyQiQyQyMhIREQAAERMhQyZTdUdTQyEQMhdThkdTdTZTZDUyMiUydUdTZDdTlklkdTVDUyVCUyMiQiVCdThkhkhklklllkhkhkhkdUVDZDZTZTZDVDVDZDVCVDZDMiIRMhUyUyQyZDdUZDQiIREQMiZDQyMhQyVDQyMhIRIRIRIRIhIhIhMhMhMhQyZDdTdUZDZDdTdTZDUyQyQyMiQyVDZDUyQyQyUyMiIRQyZDQyMhQyQyQiQyQyMiQiQyQyMhIRIRIRIRAAAAAAEAERIREQEQAAAAERIhIRIhIREQIhQiQyQyUyVDUyQiIRIRUydUdUdTQyIRQyVDQyMhQyVDQyMhQyUyUyVDVDMiIREREQIRQyQyIREQMhQyIREAEQIRMhQyIRAAEQIRMhQyUyVDQyMhMiQyUyAAEQEAAAAAAAIhdTVCQyQyVDZDdTZTQyMhQyUyZTZDhkl1dUZDQyMiIRAAAAAAEAMhUyZDdUlkl1lllkhkhklklllllkhkZDVDUyUyUyQyIhMhIhIRMhMhMiVCUyUyMhEQQydUhkhkhkhkdTQyQydThkhkhkl1l1lkdTZDVCZDZDQyUyZDdTdUdUhklllklkhkhkhUVDUyVCVDVDUyQyUyUyUyVDVDMhIRMhUyUyQyZDdTUyQyMhIhVDdTVDUyZDZDUyMhIREQEQMhMhIRIRIRMhQyZDdUdUdTZTZDZDZDUyQyMiIRIRUyZDUyQyQiQyUyMiMiZDZDQyMiQyQyQyQyQiQyQyQyMhIRIRIRIRAAAAAAAAEQIREQEAEQAAEAIhMhIhIhIRIhQyUyUyQyQyUyQyMhIhQyZDdTZDQyIRIRMiMiIRMiVDVDQyQyUyVDVDdTVDIREAEQIRMhMiMhIRMhQyMhEAEQIRIRMhMhEAEQIhMhQyQyVDZDUyQyQyQyUydTdUZDQyUydTZDUyQyQyZDdUdUZTQiIRMhQyUydTZThkdUUyQyMiIRAAAAAAEAIhQyUyZDdThkhkhkhkhkhklkhklklkhkZTZDUyQyQyIhIhMhIREQEQIRMiZDZTZDMiIhVDhkhkhUhkdUUyMhZDl1l1lkl1l1l1hkdUZTZDZDQyIRMiUyVDVDZDhklklklkhkhkdUdTZDVDUyQyQyQyQyQyQyVDVDQyMhMiQyMiQydUdUZDVDQiMiZDdUZDZDdTZDQyIRERIRMhUyMhIRMhQyUydTdTdTdTZDZDZDVDQyQiMiIhEQMhVDQyIhMhMhQyUyQyUyVDQyMhMhMiMiQyQyVDUyQyMiIRERIhMhERAAAAAAEAEREQAAAAEQEQEQIRMhMiQyQyQyQyUyMiMhQyUyQyMhQyVCVDVDQyMhMhQiQyQiQyZDZTZDVCVDZTZTdUdUMhAAEQMhMhQyQiIhIhQiMhIRIRMhIhIRIhIRIRIRERIRMhQyVDZDVDUyQyQyZDdUZTVCVDZDZDVDUyVCdTdUdTUyIhEAIRQyQyVDdTdTdTQyMhQyQyIhAAAAAAMhQyQyQyZDdTZDdTdUhUhkhkdTdTlklkhkdTVDQyQyMhIRIhIREQEAEAIRUydUhUZDQyUydThUdUhUdUVCMhQydUl1l1l1l1l1hkhUdUZDUyQiEQEQMhQyQyUyZDhklklkhkhkhkdUdUZDQyQyQiQyQyMiMhUyZDZDUyMiMhMhMhdTdUdUdTUyMiQydTdTZDZDZDUyMhIRIRMhUyUyQiQyUyVDZTdTdTZTVDUyVDUyQyMiMhMhIREQMhQyIRIRIhMhQyVDUyQyQyIRERIRMhMiUyZDVDQyMhIRIRIRMiMhEQAAAAAAEAAAAAAAAAIRIREAERMiQyUyUyMhMhMiMhIhQyQyQiQyUyQyQyQyQyQyUyZDVDQyVDdTdTZDZDdUdUdTdTQyEAIRQyQyQyUyQiIRIhIhIRMiQyMhIRIRIRMhMhEQAAIhQyQyZDZTVDQyQyUydTdTZDZDdTZDZDZDZDdUdUdTQyIRAAEAMhQyUyVDZTZTQyIRUydTVDQiIREQMhUyUyQyVDdUdTZDhklkl1lldTZDhklkhkdTUyMiMiQyMhIRIRIRIREQIRMiZDhkZDQyQyVCZDZDdTdUVDMhMhUydTdUdTdTZTZDZDZDVCQyQyMhIhQiVCVDUyZDhkl1lllkhkhkhUdUdUQyMiMiQyVCQyMhQyVDVCQyQyMhIRIRVDhUdUdUVDQyQyUyVDUyVDZDUyMiMhMhQyQyUyVDVDZDVDVDdTdTZDUyQyQyQyQyMhIhMhMhIRERIhMhIRIRIRMhQyVCQyMhEQAAEQIhMiUyZDZDUzMhIRIRIhMiMiIREAAAAAAAAAAAAAEAERMhEQAAERQyQyQyIREAIRMhIhMhUyVDVCVDQyMhMiQyQyQyUyZDVDQyZDdUdUZDZDdTZDQyMiEQIRQyQyMhQyUyMhIRMhMhMiQyMhERIRIRIRMhMhIRMhUyUyUyZDdTVDUyUyVDZDZTdTdUdTZDZDZDdTdUdTUyMhIRIRIhQyQyQyUyZDUyMhMhdThkZTVDQyQyZDZDZDVCZDhkdUdTlkl1llhUdTlklklkhkQyIhMhMiQyMiIhIRIRIRIRMiZDdUZDQyMhMhQyVCdTdUVDMhIRMhQyUyUyQyQyQyVCVDQyQiUyUyMiQyVCZDVCVChkl1l1lllkhkhkhUdUZDQyMiQyVDVDQyMhQyQyMhMiMhIRIRMhdTdUdUZDUyQyQyQyQyQyVCUyQyQyQyQyUyQyUyZTdTZDVDVDZDZDQyQyQiMhMhIhIRMhMhMhIRERIhMhMhIRIRMhQyQyIhEAAAEAIRMhQyZDZDZDQiIRIRMhMhMiMhIREAAAAAAAAAEAERERIRIhEAAAIRQyMiIRAAEAIRIhMhVDdTZDVDQyIhIRMhQyQyMhQyVDVDZDdUdUdTUyUyVCMiIREQIRMiQiMhMiQyUyMhMhQyMhMiMiIRIRIRERIRMiMhMhUyVDUyVDdTdTZDVDVDUyZDZTdTZDVDUyUyUyZDdUZTQyMhMhMhMhMhMhMhQydTUyMhQiZDdTZDZDZDZDZDdTZTZDhkl1dUZThkl1lkhkl1lklkhkQyIRIRMiQyVCQyMhEAAAEQIRQyZDVDMhIREQMhVDhkl1hkVCQiMhQyQyQyUyUyVDZDdUZDQyQyZDMiIRQyUyQyQyZDlklklkllhkhkhUdUdUZDQyQyUyQyQyMhMhQyQyMiQyIREQIRQydTdUdUZDUyQiQyQyQyUyVDUyUyUyQyQyMiMhVCdUZDZDVDVCVCQyQyMiMhIREQEQIhMhIRIRIRIRMiQyMhIRMhQyQyMiMhIRIRMiMhMhUydTZDVDMhIRMhQiQyQiMhEREAEAEAEAEQIRIREQEQEQAAAAIRMiIRAAAAIRIRIhVCdTZDUyUyQiIRIhQyUyMhMhUyZDZDVDVDZDQyMhQyQyIRAAAAEQIRMhUyVDZDVDQyMiMhIRMhMhMhMhIREAIRMiQiMiQyVDZDdTdUdUdTZDVDQyVCZDUyQyMiMhMiQyZDdTVDMhMhMhIhIRIREQMhQidTQyIRMhQyVDZDZDZDZDZDdTdUdThklkdTZDhkl1l1l1lklkhkUyIRERMhVCZDdTUyIRAAAAEQIRQyUyMhEQEAIRUyhkl1l1hkZDUyUyVDQyUydTdUhkhklkdTQyVCUyMhQyUyQyQyVDhkl1lkl1lkhkhkhUdUdUZDUyQyMiMhMhIRMiUyQyMhMhIRIhMiVCdTdTZDZDQyMhMiQyUyUyVDUyUyUyQiMhIRMhZDdTZDZDVDQyQyQyQiMhIREAEAMhQyIRIRMhMhQyUyQiMhMhQiQyQyUyQyQyQyUyQiMhQydTZTVDMiIhMiQyQyMiMhIRERIRIRIRIRIRERAAAAAAAAAAIRMhIRAAEQIhMhUyZTVDQyVDVDMiMhQyUyQyIhQyZDZDUyMiMhQyMiMiQyMhEAAAAAEAIhVDdTZDVDUyMiMhIRIRQiQyQyMhEQAAIRQyQyMhQydThUdTdUdUdTZDQyQiQyQyMiMhMhIRMhUyZDZDQyIhMhMhIREAEAEAIhMhMhEQIRQyQyZDhkhkdTZTZDdTZTZDdThkZTZTl1l1hkhklkhkZDMhIRMhUyZTdTdUUyEREAIhQyUydTZDQyIRMhQydUl1l1hkZDUyQyUyQyQyZDlkl1l1l1lkZDVCdTdTdUhkhUZTdUlkl1l1l1l1lkhkhkhkdUdUVDQyMhIRIRIhMhQyQyMhIhMhQyVDZDZDZDZDdTZDMiMhQyUyQyQyQyQyQyQyMhMhMhQyZDZDZDZDQyMiUyUyQyQyMhIRQyZDQyIhQyUyQyQyQyIhIhMiQyQyQyVDQyQyVCVDMhMhZDdUdTUyMhIhQiQyQyMhIRERERIRIREREREQAAAAAAAAAAEQIhMiIREAIhMiQyZDUyMiVDZTQyIhMhQyQyMiQyVDUyQyMhIhQyUyQyMiIhEQAAAAAAIhVCdTVDQiMhMhMhMiQiQyVDVDQyMhIhIhUyZDQyMhVCdUZDUydTdUVDQyQyMhMiQyMiMhMhMhUyZDVDUyQyMiQiQyIREAERIRQyVDEQIhQyMhQyhkl1hkdUZTZDZDZDVDdThkhkhkl1dUZDdUhkdTQyMhMhQyVCZDZDdTQyEAEQQyVDdThUZDMiQiUyZDhkhkdTZDUyUyUyQyQyQyhkmFl1l1hkdUZDhkl1l1l1l1lkl1l1l1l1l1l1l1lkhkhkhUdUZTQiMiMhIRIRIRMhMhMhMhMhQyZDdUdUZDVDdTdUQyIRMiUyUyQyMiMiMiQyMiMhMhQyQyVDVDVDUyQyUyZDZDVCUyQyQyZDVDQyQyVDQyMhQiMhIhMhQyUyQyUyVCQyUyVDQyMiVDdUdUZDQyIhMhQyQyMiIREQEAEQIhIREQEAAAAAAAAAAAEQIRMhMhEQIRMhMhMhQyMhQyZDUyMhIhMiUyUyUyVDQyMhIhIhQyVDQyMhERAAAAAAAAEQQyZDVCMhEQIRMhQiVCZDVCZDVDQyQyQyUyZDZDMiMhVDdTVDUydTZDQyQyQyMhMiQyQyMhMhVDZTVDQyVDVCMiQyMiIRIhQyUyZDdUUyVDQiIhZDl1lkdTdTZDQyUyVDZDhkl1lkhkZDQyVDdUZTQyIhIRMhQyQyVCZDdTMiAAIRUyVDZDUyIhERMhQyVCZDZTdUdUdTdTVDQyQyZDmFl1l1hkdTdTl1l1l1l1l1lkl1l1l1l1l1lkl1l1lkhkhkdUdTQyQyQyMhIRERERIRMhMhQyUyZDhkhUdTVDZDdUVDIRIhQyUyQyQyMhMhMhMhMhMhQyQyQyQyQyQyUyVDZDVDQyQyQyQyUyVCQyQyVDUyQiQyVDVCQyUyZDVDQyVCVDVDZDUyMiQyZDZDVDUyQiMhQyQyQyIREQEAEAIRMhIRAAAAAAAAAAEAIRMhMhMhMhIRIREQEAIRMhQiQyUyQyQyQyQyVCUyQyIRAAEQIRQiUyMiIhIREAEQEQEAEQMhQyQyMhEQEQQiUyZDZDUyQyQyQyQyQyQyUyQyQyMhQyZDdTZDZDdUZDZDZDQyMhQyQyMhIhUydTZDQyUyZDQyIhMhMhMhQyQyVDZTdUdTVDMhQydThkdTdUdTQyMhQyZDdUlkl1hUUyMhQiZDZDQyIhIRQyQyMhQyVDZDVDMhEQMhQyQyQyIhAAAAIhMhMiUydUl1hkhkdTQyMiUyl1l1l1hkdTdTl1l1l1l1hkhklkl1l1l1lklkl1l1l1lkhkhkdUVDUyZDVDMiIREQIRMhMiQyZDdThUdUdUZDVDZTdTQyIhQyUyUyUyQyIhIhIRIRMhQyUyQyQiQiQyUyZDZTUyQyQyQiQyUyUyQyUyVDVDQyUyZDdTZDUyVDZTVDQyVDZDZDZDQyMhQyVDUyVDVCQyQyUyUyMhEQEQEQEQIRIRAAAAAAAAAAEAIRMiQyMhMhMhIRAAAAEQMhQyUyQyQyZDZDQyQyQyMiEAAAAAEQIhQyMhERIRIRIRMhMhIRIRMhQiMhIRIRUydTdTZDQyIhIhMhQyQyMiMiMiMhQyQyVCdTdUdThUdUdTdTZTUyQiQyMiIhQyZDZDQyQyUyQyIhERIhQyQyQyQyZDZDdTQyQyQyUyVDZThkhkVCIhMiZDdUlkl1hkVDMhQyZDZTZDQyMhUyZDQyIRMhQyQyMiIREQIRIhMhMhIREAIRQyQyUydTl1hkdTdTZDUyQydUl1l1hUZDZDhkl1l1l1l1lklll1l1l1l1hkl1l1l1lkhkhkhUdUZDZDVDUyQyMhMiQyQiQyZDdUhUdUdUZDZDZTdUdUVDQyVCZDZDZDQyIRIRMhQyVDZDVCMiMhMiQyZTdTZDQyUyUyUyUyUyQyUyVDZDZDZDZTdTdTVDQyZDdTVCQyZDZTZDZDVCQyUyZDVDVDQyMhQyUyMiEQEAEQEAAAAAAAAAEAAAAAAAEAEQMhMhIRIRMhAAAAIhQyVCZDUyQyZDdUQyERMhQyIRAAAAEAERMhQyIhIRMhIREQEREQAAEAIRMhMiMhQydUdTUyMhIRMhMiQyUyQyMhQyQyUyUyUyZDdUdUdTdUdUZDZDZDMiMhMiMhQyVDQyQyQyQyQyMhEREQIhQyQyQyUyZDZDZDMiUyVDQyQydThkZDMhMhUydTlkl1l1ZDQyUydTdTdTZDQyUyZDUyIREAERIRIRIhIREQIRIhMhMhIRIRQyUyZDdUl1lkdUdTdTdTZDZTlklkZTZDZDdUl1l1l1l1l1l1l1l1l1l1lllll1lllklkhkhkhUdUZDVCUyZDVDQyUyQyQiVDdTdTdTdTZDdTdUdUdUdUZDVDZDdTdTZDQiIRIhVDdUdTZDQyIhMiUyVDdUdTZDVDZDZDVDUyQyQyVDZDZDZDZDZDZDVDQyUyZDVDQyUyZDdTdTdTZDVDZDZDZDVDQyMhQyQyIhEAEAEAAAAAAAAAAAAAAAAAAAAAAAMhMhEQIRIREAMiZTZDZDZDUyUyZDUyEQEAMhQyIhEQEQEAIRUyUyIhIhMhEQAAAAAAAAEQMhQyUyMiVCZTQyIREQMhQyQyQyVDQyQyUyVDVDQyQyZDdUZTdTdUdTZDZDMiIRMhMiQiUyQyMhQyQyQyMiIREAEAIhUyUyQyUyZDVDUyZTdUZDQyZDdUZDMhIRQydThklll1ZTQyUydTdTZDVDQyQyQyMhERAAAAIRIRIhMiMhIhMhQyZDVCQyQyQyUydTlkhkdUdTdTdTdTZDdThkdUZDZDdUlkl1l1l1l1l1lllllllklklklklklkhkhkhkhkdUdUZDZDdUdTZDQyQyMhMhUyVDVDZDZDdTdUdTdTdTdTZDZDZTZDZDUyMhERQydTZDUyMiIRMhUyQyVCZDZDZDZTZDZDVDVDVDVDZDZDZDVDVDVDQyQyQyQyQyQiQyUyZDZDZDZDZDVDZDZDZDUyMiMhQyUyMhEQEREQEAAAAAAAAAAAAAAAAAAAIRQyMiIRMhMhQiZDZTVDZDZDVDUyQyMhERIRMiQyIREQAAAAMiZTQyERIhMhIREAEAEQIRQiUyVDQyMhUyZDQyIRMhUyQyMiUyUyMhMhUyVDQyMhUydUdTZDdUdUZDVDQiIRMiUyQyQyQyMiQyVCQyQiIhEQEQEQMiZDVDQyVDZDQyUyhkhUVDVCZDVDMhIhMhZThkhUdUdTUyQyZDdTVDUyQyMhIhEREAEAEAMhMiMhQyQyMiMiVChUhkUyMhMhQyZDhUdUZTdTdTdTZTVCVCdUhkZDZDdThkl1lkl1l1lllkhkhklkhkhkhkhkhkhkhkhkhkdTdTdUdUdTdTdTUyQiMhIRMhQyQyUyZDdTdUdTdTZDZDZDZDVDZDQyQyQyMhMhVDZDQyMiMhIhQyQyQyUyZDZDdTZDZDZDVDZDZDVDVDZDUzUyQyQyMiMhMhQyMiMiQyQyUyZDZDZDVDQyUyZDVDQiMhQyUyUyMiIhMhMhERAAAAAAAAAAEAIRIREQMhVDQyMiQyQyUyZDVCVDZDZDUyMhMhQiQyQiQyQyIREAAAIRUyZDMiIRMiQyIhIRIRMhQyUyVCUyMhMhUyVDQyQyVDVDQyUyVDMiIhQyVDUyQiQyZDdTZDdTdUZDUyQyMhQyVDQyMhQyQyQyVDQyMhMhIRIhIhIRQyZTVDUyZDVDQyVDZDZDUyVCUyQyQyVCZTlkhkZDdTdTVCUyVDZDUyMiIRIREQEQIRMhVCdTVCQyZDZDUyVDdUhkQyEAEQMhUydThkdUdUhUdTZTVDUydThkZDQyVCdTlkl1l1l1lllklkhklkhkhkhkhUdUhkhkhkdUZTZDdUdUdUdTZDUyQyMhIRERIhQyVDZDdUdUdUdTZTZDZDZDVDQyQiIhMhQyMiQyZDVDQyQyQiMiQyQyUyZTdUdTdTZDZDQyQyUyQyMiQyUzQyQyQiMhIRIRQiQyQyQyUyVCZDZTZDUyQyMhQyVCQyMhQyVDVCQyMhIhMhIhAAAAEAIRIRMhQyVCQyMhQyZDUyQyMhMhQyVDZDZDVCQyMhIRMiVDVDVCZDVDQyMhIRMhQyUyMiMhMhMiQyMhQyQyUyVCUyQyMhMhUyVCUyZDZDVDZDZDQyIhQydTdTZDUyVDZDZDZDdTdTZDZDVDUyVDUyMhQiUyQyQyQyIhMhMiQyQyMhMhVDdUZDVDUyQyQyVDQyQyQyQyQyVDdUdThkhkZDZTdUdTVDQyQyVDQyEREAIRIRIhUydUlkhkZDZThkdUZTdUhUUyEAAAIRUydThkhkhkhUdUZDZDVCZDdUZDMiMhVCdUl1l1l1lklkhkhkhkhkhkdUdUdUVDZDdUdTZDZDdTdUdUdUZDUyUyMiIREQIRQyZTdUdUdUdTdTdTZDZDZDVDQyMiIhIRMhMiQiUyZDQyQyUyQyMiQyVCdTdUdTdTZDZDQyMhMhMhMhMhQyQyMhQyMhEQEQMhUyVDUyVDVDVDZDVDQyMiMhMhQyQyMhQyVCUyQyIhIRMhMhEQAAEQQyUyVDZDdUdUZDQiQyZDQyIhIRIRQyZDZDVCMiMhIhMhUyZTZDZDdTdUZDMhIRMhQyUyMhIRIhUyZDQyUyVCVDVCQyQyMhQyVDUyVDZDZDdTZDQyMhQydThkhkdUZDZDZDZDZThUdUdTdTUyQyVDQyQyUyQyMhMiMhIRMhQyUyQiIhQyZTdTZDQyMiQyQyQyMhQyQyQyQyVCZDZDdTdTdTdUdTZDQyQyVCZTQyEQIRQyQyQyhkl1lkdTZDZTdTZDVDdTVDIhIRMiZDhkl1lllkhUZTZDZDVDVCVCQyMhMhQiVDhUlkl1lklkhkhkhkhkhkdTdUdUUyMhVDZDUyVCZDdUdUdTdUZDZDVDMhERIhQyZDdTdTdTdTZTZDZDZDZDVDQyQyMhIhIRIRMhMiQyMiIhQyVCQyQyZDZDdUdUdTZTZDQyMiMiMhMhMiQyQyQyQyUyMhEQMhUyUyQyQyQyQyQiQyMiMhIhIhMiQyMhMhQyMiIhIREQMhQyIhEQIhQyVCVDZTdTdTdTUyMhQyVDQiEQEAIRMhQyQyMhIhIhMiQyVDZDVCZDhkhkUyIRIhQyQyQyIRERUydTVDQyUyVCZDVDUyQyQyUyVDUydThkhkdUVCQiQydThkhkhkZTZDZDUyVChUhkdUZTUyMhQyZDVDUyQiIhMiUyQyIhMhQyMiIhMhUyVDUyQiIhMhQyQyQyMhQyQyMhMhQyUyZDdTZDdTdTZDVDQyQyZDdTQyEQIhUyUydTl1lkZDQyQyZDZDQyQyZDUyMhQydTlkl1l1llhkZDVCZDZDVCQyMhIRMhUyUyZDhkhklllkhkhkhkhkhUdUdTdTVDMiQyZDUyQyZDdUdTZDdTdTZDZDUyMhIhQyUyZDZDZDZTZTZDZDVDVDUyQyQyMiMhIhIRIRIhMhMhIhMiVCZDVDZDdTZDZDZDZDVDQyQyQyMiMhMiQyUyUyQyQyQyIhIRQyQyQyMiMhIhIRMhMhMhMhIRIhQyQiMhMhMhEREQERIhQyQyMhQyVCVCUyVDZDVDVCVDQyMhUyVDMhAAAAIRMhMhIhIhMhMiQyUyUyQyQydThkdTQyIRMhMiQyMiIhQydTZDQyUyVCZDZDUyQyQyQyUyVDZDhkhkhkZDQyUydThkhkhkZDZDZDQyQyZThkdUZDVDQyMhVDZDVCQyIhMhQyVDQyIhMhMhMhMhQyQyQyMiIhIhQyUyVCUyUyZDVCQyQyVDdUhUVDQyVDZDVDVDZDVDdTdTIhAAMhVCVDdTdTVCIhIRUyZTQyMhUydTQyMhZDhkl1lldUZDQyMhZDdTZDVCUyQyQyZDZTZDhUl1l1lklkhkhUhUhUdUdUZDQyMiUyZTZDQyZDhkdUVDUyVDZDUyQyMiIRMhUyZDZDZDdTZTZDZDZDQyQyQyUyUyQyMiMhIRIRMhMhMhQyUyVCVDZDZDUyMhQyVDVDVCQyQyQyMhMiQyUyUyQyMiQiMiIRIRQyQyQyQyQiMhMhQyQyQyQyMiQyVDQyMhMhIhEQIRMhQyUyUyVDZDVCQyQyVDVDUyVCZDUyQyZDVCERAAIhQyQyQyUyUyVCVDZDZDVCQyVDhkhkZDQyIhMhQyUyVCZDdUZDUyVDZDUyUyQyMhMhMiQyUyUyZDdUdTVDMiMiVDdThkhkZTZDdTUyQyVDhkdUVDVCVDQyMhQyUyQyMhIRIhQiUyMiEQIRMhQyQyUyVDVCQyQyQyVDZDZDQyZDdTZDVDZDhkhkZDMhQyUyUyVCdUhkdTdTUyEQEQQyQyUyZDUyIREAMhZDUyMhMiVDZDQyQydThkhkZDQyMhIRQyZTZDVCZDZDVDZThkhUdUl1l1lklkhkhkhUdUdUdUZTQiMhQyZTdUdTZDhkhkVDMiMiVDVDMiMhIhIRQyZDZDZTZDZDZDZDZDVDQiQyUyVDVDUyQyMiMhMhMiQyQyUyQyQyVDZDUyMhIRMiUyUyUyQyQyQyQiQyQyQyQyMiMhMhIhIRMiUyUyUyUyQyMiQyUyUyUyUyUyZDZDQyIhIRIRIRMhQyUyVCZDZTUyQiQyUyVDVDVDZDZTVDUyUyMhAAIRUyQyUyZDZTZTdTZTdTZTVCQyZDhkhkZDQyIhMiZDdUhUhkdTVDZDdTVDQyQyMhEQIRMiQyMiQyVCZDUyMhIRMhVCZDdUdTZTdTZDUyUydThUZDQyUyUyMhEQIhVCUyIRERIRMhQyIhEAIRQyUyVCZDdTZDZDVDVDVDZDVDQyZDdUdTZThUhkZDMiMhUyUyQydTlkdUZTZDMhIRMhQiQyZDZTQyERIRUyQyMhQiUyZDVDQyVDdTdUZDQyMiMhMhZDZDVCdThUdTZDdThkhkhkl1lkhkhkhkhkhUdUdUdUQyMhQyZDZTdTVDVDZDVDQyMhUyZDUyMhQyQyVDdTZDZDZDZDVDUyZDZDQyMiQyVDZDVDQyMiMhIRIRMhQyQyMiMhQyVDUyQyIhIRMhQyQyQyQyQyQyQyQyQyUyUyQyQyMiMhQyVDVDUyUyQyMiIhQyUyQyUyQyQyQyQiIREQEQERIRQyUyQyUyZDQyMhUyZDZDZDVDVDZTZDMiMhIREQIRQiQiMhQyZTZDVDVDVCVCVCQyMhdThkZTQyMhIRQydThkdUZDVDZDdTdTVCUyQyIREQIhQyMhIhQyVCQyMiIhMhQyZDdTdTdTdTdUZTZDZDdUdUVDMiMhMhEAAAMhZDQiIRIRIhMhQyIREAIhQyUyVDZDZDUyQyQyQyQyUyUyQyZDhUhUhUhkdTUyMhQyVCVCdThkhUZTdTZDQyMiMhMhUydTZTQyIhMhQyQiQyZDdTdUZDVDZDdTdTZDVCQyQyUydTdTdUlkhkdTZDdThkhkl1lllkhkhkhkhkhUdUdUVDMiQyZDVDQyQyQiQyUyQyMiUyZDZDUyZDZTdTdTZDUyVDZDUyQyVDZDUyMiQyUyVDVDQyMhMhIREQEQMhMiIhIRMhUyUyQyQyMhIRMhQyQyMiQyQyQyQyQyUyVDVDUzUyQyQyVDVDUyQyQyMiIhMhQyMiMhQyQiMhMhIREQEQIRIhMiQyQyMiQyQyMhUydTZTVDUyUyZDZDMhEAEQERMhQyMhIhMhUyZDVCQyQyQyQyUyQyQydTdTQyQyMhMhVCdUdUUyQyVCZDZDZDVCUyQyIRIRQiMiIhMiUyQyMiMhMhQyZDdTdTZDZDhUdUZDVDZDZDVDMiEQEQEQAAEQQyVCMiQyQyMhMhQiIRIRQiUyZDZDZDUyMiQiMiMhQyVCVDQydUlkl1lkhUZDUyQyUyZDhklkhkdTdUhkZDMhMhMhQyZDdTdTZTUyUyZDZDdThklkdUZDdThklklkhkhkhkdTdUlkhkhkhkdTVDVCdTlklklllklkhkhkhkhUdUdUZTVCVDdTZDQyQyQyQyUyUyQyUyZDZDVDdUdUZTZDZDQyUyZDUyQyVDZDVDQiMiQyUyUyQyMhMhIhEREQIhQiMhERIRQyVDZDZDZDUyMhQyVDVDVDZDZDZDZDZDZDZDVDVDVDQyQyVDUyQyMiMhIRIhMhIRIRMhQyMhIhIRIREQIRMhMiQyQyMiIhMhMhQiVDZDVDUyQyUyZDQyEQIRMhQyZDUyMhMhQyZDdTVDVCVDVCVDVDQyQyQyQyQyUyQyQyZTdUUyMhQyVDVCVDUyQyQyMiMhMiQyUyVDZDQyQyVDVDZDdTdUZTUyUyhUhkZDQyVDZDZDQyIRAAIRIhIhQyZDZDZDZDQiIRMiQyQyUyVCVDZDZDZDQyQyUyQyQyUyZDUyMil1mFl1lkdUZDVDQyVDhkl1lkdUdTdUdTQyIRIRMhQydThkl1l1ZTZDdUhklkl1l1hkhkl1l1l1l1l1l1l1llllllhkhUdTVDUyVDdUlkhkdUhkhkhkhkhkhUdUdUdTZDZDdTZDUyVDUyUyVCUyVDZDZDZDdUdUZDQyUyUyQyVDZDQyUyZDZDQyMiQiQyQyQyMhMhIhIREQIRQiMhIRIhQiVDdTdTdUdTUyQyVDdUdUdUdTdTdTZTZDZDZDZDVDVDQyQyUyQyMiMhIRIRIREREQIRMiMiMhIRIREQERMhQyUyUyQiIhIRIRMhQyVDVDVCQyMhQyQyIRIhQyUyZDdTVCMiQyZDdUdTZDZTZDZDVDQyMhMhMhQyVDZDVCVDdTVDMiQyZDUyQyUyQyMhMhQiQyQyZDhUhkZDVDhkhkdUdUhkdUUyQydThkdTQyQyZDdTZDMhEQEQMhQyQyZDZTdTdTQyIRIhQyVDVDVDVDZDZDdUZDQyQyZDZDVDZDVDQiMhl1l1lkdTZDVDUyQyZDlklkdUZDZDZDUyMhIRMhQydThkl1l1lkZDdThklkl1l1l1l1l1l1l1l1l1l1l1llhklkhkhkhkdTVDVDZDhUlkhkhUlkhkhkhkhkdUdUdTZDVDVDZDQyQyQyMiMhQyQyVDZDZDdUdUZDQyQyVDUyUyZDVDUyVDVDUyQyMiQyUyQyQyQiMiIhIRIRMiMiMhMhQyUyVDVDVDUyUyQiQydTdTdTdTdTdTZTZDZDZDZDVDUyQyQyQyQyQyMiMhEREQERIRIhMiMiMhIhIRIRERMhQyUyQyMhIRERIRMhQyZDdTZDVDMiIRMhMhMhQiQiMiZDdTQyMhQyZTZTZDdTdTZDUyQyQyQyQyQyVDZTdTdTdTZTUyVCdTZDQyUyUyMhIRMhQyQyUydThkdUVDdUhkhkZThkhkZDQyZDhkdUQyQyZDdTdUQyIREQIRMhQyVCZDZDZDVCMhIRMiUyUyUyVDZDZDhUdUQyMhVCdUZDVDVDQyIhMhl1hkZDVDVCZDVDQyZDhkdTVDUyVCUyMiMhQiVDdUlkhkl1l1lkdTdUhkl1l1l1l1l1lkl1l1l1l1l1l1lkhkhkdUdUhkdTZDZTdThkl1lklklkhkhkhkhUdUdTdTVDQyQyMiMhQyMiIRIRMhQyZDZDZTdUZDQyQiUyVDVCZDZDVDVCVDUyQyQyQyVDUyQyQyQyMiIhIRMhQyQiMhMiUyUyMiMhMhMhQiMiQydTdTZTZTZDZDZDZDVDZDZDQyQyQyQyQiQyQiMhIREAERIRMhQyQiMhMhIRIRIRMhQyUyQyIhEQEAIRQyVDZDdTZTZDQyMhMhQiMhMhMhMhQyVDUyIhIRQyZDZDdTdUZDQyQyQyVDZDVCVDdThUhkhkdTZDVDZDdTVDUyUyMhEQIRQyUyVCUyZDhUdTZDhkdUZDdThkZDQyQydTdUVDVCZDdTdUZDQiIRIRERMhUyVDQyUyZDQyERIRQyUyQyQyZDdTdTdUUyIRMhZDdTZDVDUyIhEQMhlkdTZDdThUhUVDQiZDhkdTVDZDZDQyQyVCZDdUhkhkdUl1l1lkdTdTdUl1l1l1l1hkhkl1l1l1l1lllklkhkdTZDdTdUZDZDdTdUl1l1lklkhkhkhUhUdUdUZDQyMhIhMhMhQyUyQiIRMhQyZDdUdTZDUyMiMiQyUyVDZTZTZDQyQyVDQyQyQyQyQyMiMhIhMhIhIRIRQiQyMiMhQyUyMhIRMhQyQyUyQyVDdTZTZDZDZDZDZDZDZDZDVDQyUyQyMiMhMiMiIhEAEAERIRMhMhMhMhIhIRIRMhQiQyQyMhEQEQERMhVCUyUyVDQyQyQyQyQyMiMhMhQyVCUyQyMhIhMhVCZDVDZTZDQyMhQyZDdTZDUyVDdThkhkZDVDUyQyZDZDQyMiIhERMhUyZDdTZTVDdThkdTZDZDVDdThUVDMhMhQyUyVDZDZDZDZDZDUyIhIREQEQMhVCUyQyZDZDIhEAQyZDUyMiUyZDVDUyQyIRMhQyVDVDVCUyMhEQIRQyhkdTdThkhkZTQyUydTlkdUVDZDVDQyZDdUdThUl1hkl1l1l1dUdTdUl1l1l1l1hkdUlkl1l1lllklklkhUdTVDZDdUZDVDZDdUlkl1lllkhkhkhkdUdUdTQyIRIRIRMhQyMiQyUyQiMiUyVDdTdUZDQyMhMhQiQyUyZDdTdTUyMiQyQyQiMiQiMiIhIREREQIREQEQMhQyQiMhQyUyMhEQIhUyVDZDVDUyZDdTZTZDZDZDZDZDZDZDZDVDUyUyMiIRMhMhMhIRAAAAEQIRIRIhMhMhIhIRMhQyQyQyMhIREQERIRMiQyQyVCUyMiQyZDZDQyMhQiUyZDZDMhIRMhQiQyZDUyQyZDUyMhMhVDdTZDVCUyVDdThUdTUyUyQyQyUyQyMhEREQMiZDdTdUhkdTZDdThkdTVDVDdThUQyIREQERIRMiZDdTVDVDZDUyIhEQEREQEAMhVDVDZDdTQyEQMhZDVDMiMhQyMiMhMhIhMhQyQyQyUyQyQiIRIRMiUydTZDZTdTUyQyUyZDdUhkVDMiQyVCZDhkhkdUlkl1l1l1l1hUdThklll1l1l1llhklkl1l1lllkhkhkdUhkdUdTdUdUZDZDdTdUlklklklkhkhkhUdTZDQyIhMhMiMiQyMhIRMiQyMiQiQyUydTdTVDMiMhMhMiQyUyZDdTZDQyMhQyQyQiMiMiMhIREQEAEAEQEQIRQyQiMhQyVDQyIhMhQyQyUyUyUyVDdTdTZDZDVDVDVDUyUyUyVDVDQyMhERIRMhIhIREQAAEAIRIhMhMiQiMhIhMiQyQyQyMhIREQERIRIRQyUyZDdUVDMiVDdTUyMhUyVDZDZDMhAAIRQyQiQyMiMhVDdUVCMhUydTdTZDZDZDZThkhkdTZDVDQyQyQyQiMhIhQyZTZDZDZDZTVDUyZDdUdTVDZDdTUyEQEQIRIRIhVDhkZDVCZDVDMhEQIRMiIhIRQyZTZDZDQyIRMhVCQyIRMhMhMhIRMiQyQyVCUyQyQyUyQyQyMhMhMhQyVDVCVCMhIRQyZDZDZTZDQyMiUyZDhkl1lkdTl1l1l1lkhkdUhkl1l1l1lllll1lll1l1lklkhkhkhkhkhkhkdUhkdUZDZDZDdUlklklkhkhkhkhUVDVDQyQyUyQyQyMiIRIRQyQyMiMiQyZDZTVDQyIRIRMhMhMiQyZDdTZDQyQyQyQyQyQyQiMhIREREQERIRIRMiQyMiQyVDZDQyMiMiMhMiQyQyVDZDdTdTZDZDVDUyQyMiQiQyUzQyIREQIRMiMhIRIhEREAIRMhMhMiQiMhIhMhMiIhIhMhIRAAEAIRIhMhUyZDdTdTUyQyVDVDQyVDdTVDUyMiEAEAQyQyMiMiMhQydUdUVDQyZDdTZTdTdUZTdUhkhkdUZDVDQyQyQyVDVDVDdTZTVDUyUyUyQyQyZThkdTUyUyVDMhAAIRMhMhUydUdTZDZDZDQyIhMhQyVCQyMhUyZDUyQyMhMhQyIREAIRMhMhIRMhUyZDZDZDUyQyQyUyUyQyMiIhIhMhUyUyMhIRQydTdTZDZDZDQyUyZDdThkl1hUZDl1l1l1lkhkhklkl1l1lllkhkhkhklklklkhkhkhkhkhkhUZDdUhkZDUyVDdTlklkhkhkhkhkhUdUdUdTUyUyQyQyQyUyUyUyQyQyQyUyZDdTVDQiIREQIhQyMhMhUyZTZDVDUyUyUyQyUyUyQyMhIRIRIhMhQiQyUyVDQyQyVDVDQyMhIRERMhUyVDZDZDZDZTZDZDZDUyQyQyQyQyUyMhEAEAIhIhIRIhMiIRIRIhMhMhMhMhIRIRIhIREAIRIRAAAAERMhMhMhQyUyZDVDQiMiQyQyVCdTVDMhMiMhIhQyZDZTdTZTZDdUhkhUZDVDZDZTdTdUZTZDhUhkdUZDZDVDUyVDdTdUZDVDZDVDUyVDZDZDVCZDdUhUVDMiQyUyIRAAIhQyUyZDdTZDZDdUVDQyQyUyZDZDQyMhQyVCVCUyQyQyIRAAERQyQyMiMiQyZDdTZDVDMiMhQyUyUyUyQyMhMhMiQiQyMiUydUdUZDZDZDVDUyVDZDZDdUlkdUZTl1l1l1l1l1hklll1l1hkhUhkhkhklklkhkhkhkhkdUdUZDZDdTZDQyUydThkhkhkhkhkhkhUdUdUdUZDQyQyQyQyZDdUdTUyQyUyVDZTdTZDQyIhEREQMhMiMiQyVDdTZDZDZDVDUyVDVDUyMhIhIhMhQyQyUyVDVDUyQyQyUyUyMiIREAEQQiVDZDVDUyUyZDZDZDVDUyQyQyQyQyQyIRAAEAIRIRIRMhQyMhMhMhMhIhIhIREQEAEQAAAAEQAAAAAAIRMhMhIRMhQyUyQyMhMiQyQyVDZDQyMhQyQyUyZDhkhkhkhkhkhkhkhkZTVDZDdTdUdUZDZDdUdTZDdTdTVCVDdUhUdUZDUyQyVDZDhUhUZDZDZDdTZDQiMhQyMhEAEQQyZDZDZDZDZDdTdTVCVDZDZDZDZDUyQyUyZDZDZDVCQyIRERQyZDVDVDVDVCZTdTZDQyIhMhUyVDZDZDVDMiMiMiMhQyVCZDdTVCUyZDZDZDZDZTdTdTlkl1dTdTl1l1l1l1lkdUhkhkhkhklkhkhUhUdUdUhkhkhUZDdTdTZDZDVCQyQyZDhUhkhkhkhUhUhUdUdUdTZDUyUyVDVDZDdUdUVDQyVCZDZTdTZDQyMhIREQEQIhMiQyUyZDdUZDVDUyQyQyUyQyMhEREQIRMhMiQyQyQyQyMiMhMiQyQyMhEQEAIRQyVDUyQyQiQyZDZDVDQiQiQyQyMhMhMhEAAAEAIRIhMhQyUyQyMiMhMhMhIRIREQERIREAAAAAAAAAIRMhMhIhIRMiUyVCQyQyQyQiMiQyUyQyQyUyVDdThkhkhkhkdUhkhkhkdTZDZDhUhkhkhkdTdTZDVDdUdUZDUydTdUdUZDZDVDZDdUhUdUdTUyUyVDUyQyQyQyMhIRIRMhQyZDVDVCVDZDdTdUdTdUdUZDZDZTVDUyZDdTZTZDUyQyMhMhZDdTZDVDUyVCdUhkZDQyQiUyUyVDZDZDQyMhMhQyMhZDdTZDUyMiQyZDdTZDZDdTdUhkl1hkZDhkl1l1l1lkZTZDdUdTdUlkhkdUVDZDZDhkhkhkdTZTdTZDZDUyQyQyVDZDhUdUdUdUdUdUdUdTdTZDVDVDZDZDZDdTdUZDQyVDZTZDZDUyQyMhIRIRERIRMhQyUyVDZDZDVCQyMiMiQiQyMhEQAAAAERMhMhMhMhMhMhIhIRMhQiQyIhEQERIRQyQyQyMhMhQyZDZDMiMhMiQyMiIRIRIRAAAAIRMhMhQyUyUyQyMhIRMhMhIRIRIhMhIREQEAEAEQMhMhMhMiMhMhUyZDVDUyQyMiMhMhQyVDVDVDZDdUdUhUhkhUdUhUhkhkZTdTdUhUhUdUdUdTVDVDVDZThUdUZDdTdUdUZDdTdTdTdUdUdUdUVDQiQyQyQyVCVDMhIRMhQiMiQyUyQyQyVCZDdUhUhUhUdTZDZDZDVDUyVDZDZDUyQyQyMiQyZDVDQyQiQyZThkdUZDQyQyQyUyZDZTZDQyIhMiQydThkdTVDQyMhVCdUdTZDdThkhkhkdUZDZTl1l1hkdUdUZDdTdTZDhklkdUQyQyZDdThkhkhUdUdUZDQyUyUyVDZDZDdTdUdUdUZDdUdTdTZTZDVDVDVDVDUyZDZDVDQyQyZDZDUyQyQyQyQyQyMiMhMhMhQyVDUyUyUyQyQiQyQyQyQyIREAEAERMhQyQyQyMiMiMhIhIhMhQyUyMiIRIRIhQyUyQyMiQyVDZDVDQyQyQyQyIREAIRIRIRMhQyQyQyUyVDUyMhIRIhMiIREQIRIRIREREAEAEQIRIRIRMhMhMiMiQyVCVDQyQiMhQiQyZDZDUyUyZDdUdTZDdUdUdUdUdUZDZDZDZDdTdUdUdUVCQyZDdTdUdUdUdUdUdTZDdTdTdTZDZDZDdUdTUyMiQiQyVDZDQyIRMiVCQyQyUyVCQyUyZDdTdUdUdUdTUyQiQyQyQyQyQyVCVCUyUyQyQiQyQyMhIRIRUydTZDQyQyQyVCZDdUhkZTUyMhIRMhQil1hkZDZDUyQyZTdTZDdThkhkhkdUVDUydTl1llZTdTdTZDdTdTdThkhkVCQiUyZDdUhkhUdUdUdTUyQyVDZDdTdTdTdUdUdUZDZTdTdTZTZDVDUyUyUyUyUyUyQyMhMiUyZDUyQyQyQyUyZDVDUyQyIhMhUyVDMiMiQyQyQyUyUyQyMhIRERIRMiUyVDVDQyQyQyQiMhMhQyVDVDQyIRIRQiVDVDQyQyUyZDZDUyQyUyQyMhERIRMhQyQyVDVDQyUyZDVDMhIRIRMhIhEQEQERIREQEAAAEAEQEQIRMhMiQyQyMhQyZDVDQyQiQyUyZDZDQyMhQyUyZDZDUyZDZTZDZTVDQyQyQyQyUyZDdUZTQyUydUdUdUdUdTdTdTdTZDdTdTVDQyQyZDZTVDQyMiQyVDZDQyIhQyZDZDUyVDZDUyQyZDdTdUdUdTZDQyIhIhMhMiMhMiQyVCVDZDVDMiIRIREQAAAAMhUyQyMhMhQyZDdUhkhkdUUyQyIREQIhMhdTZDdThkdTZDZDZDdTdUhUdTZDUyQiQydUlkZTVCZDZDZDl1l1lllklklklkQyZDdUhkdUZDdTZDQyQyZDZDVDVDZTdUdTdTdTdTZTZTZDVDUyVCZDZDVDQyMiMhQyUyVDZDQyQyQyUyZDZDUyQyMiIRQyZDQyIRMhQyUyVDVDQyMhIRIRMhMiQyZDZDVDQyUyQyMhMhQyVDVDUyMhEQMhQyQyQyQyQyVDZDUyQiQyQyMhIRIRMhQyQyVDVDVDQyZDVDMiEQERMhMhMhMhMhMhIREQEAEQERIRIhQyVDZDZDUyMiZDdUZDQyQyQyQyQyMhIRMiVDZDdTZDQyUyZDZDZDUyQyMiMiQyZDdUdUZDQyZDdUdTdTdTZDdTdTZDUyVDVDQyQiVDZDUyQiMhMhQyVCQyMhQiVDVCUyVDZDVCQyUyZTdUdTZDUyMiIRIhMhMhMiQyQyVDVDVDVCMiEAAAAAAAAAAAMhMhIhMhQyZThkhkhkhUVDQyMhEQEQMhMhVDZDhklkdTVDVCZDdUdTZTVCQyQyQyVDdTZDUyZDZTl1l1hkhkhkhkhUhUZDdThkhUdTZDdUdUZDQyQyVDUyQyZDdUdTdTdTZTZTZDZDZDUyUyZDZDZDQyMhIhQyZDUyVDVDQyVDZDZDZDUyQiQyQyMhQyUyIhIRQyZDZTZDVDMhIRIRMhQyUyZDZDZDVDVDUyQiMhUyZDUyQyQyIhIhQiMhIhMhMiQyUyQyMiQyQyMhIRMhMiQyQyQyVDVDUzUyVDQyEQEQMhMiQyUyUyQiMhIRIRIRIhIRMhVDdTdTZTZDUyUydTdUZDUyUyQiMhMhIRMhVDZDdTdTZDQyUyZDZDUyQiMhMhQyVDdUdUdUVDUyZDZDZDZDVDUyZDZDQyMiQyUyQyQyVDQyMhMhMhMiQyMiIRMhQyQyQiVCZDVDQyMhUydUdUZDQyMhMhMhQyQyQyQyQyZDZDUyQyQyIRAAAAAAAAAAEQMhMhMhUydThkdUdTdUZDQyMhEQEAMhQyQyUyZDdUhkdTVDVDZDZDZDUyQyUyVCZDZDZDVDdThkl1lllkhkhkhUhUdUdUdUhUhUdUZDhkdUdUUyUyUyUyQyZDdUdTdTZTZDVDUyVDZDVDQyVDZDUyMiIhIRQyZDUyQyVCVDZDZTZDUyQyQiUyZDQyMhUyQyMiQydTdUdTZTUyMhMhQyZDZTdTdTZDVDZDVDQyMhUyZDVDQyUyUyQyQyQyMhMhQyQyQyQyQyQyQyQiIhMhQyMiMiQiQyUyVDQyMiIhEQEAIRIhMiUyQyMhIREAEAIRMhMhMhVDdUdUZTZDVDQyUydTZDVCUyQyQyQyUyUyZDdUdUdUdTVDQyVDZDVDQyQyQyMiQydTdUdUdTZDVDUyQyUyVDVDUyUyUyMiMiUyVCUyQyMiIRMhQyQyQyMhIRIRMhQyMhQyVDQyQyMiIhUydUZTQyMhMhQyQyUyVCQyQyVDZDQyMhIhIRAAAAAAAAAAIRQyVDVCZDhUlkhkdUhkhkVDMhEQEQMiZDZDVCQyZDdUhUdTZDZDVCUyUyUyZDdTdUdUZDZDZDdUl1l1lkhkhkdUdUdUdTdTdTdUdUZDhkhkdUZDVDZDUyVDZTdUdTdTZTZDQyMiQyUyZDUyQyVDQyMhIhIRMhVDVDQyQyVDVDZDZDUyQyQyUyZDVDQyUyZDVCUyZDdUdUdTZTUyMiQyZDdUdUdTdTZTZDZDUyQyQyZDZDUyVDZDZDZDUyQyQyUyZDVDQyQyQyQyQyMhMhQyMiIhMhMhQyQyMiIREAAAAAEQEQIRQiQyIRAAAAAAEQMhMiQyZDdUdUdTZDUyQyQyVDZDVDUyUyUyZDZTZDZDdUdTdTdTdTUyUyZDVDQyUyVDQyQyZTdUdUdTdTZDQyMiQyUyZDZDQyQyQyMiQyVDVDQyMhIRMhUyVCQyMhIRIRMhQyQyMhQyQyMhQyQyMhVDdUZDQyMhQyUyUyVCVCQyQiUyQyIRAAAAAAAAAAEAIRMhQyZDdTdThUlkhkdUhkhkdTQyEREQQydTdUdTZTUydThkhkhkdTVCQyVDZTdUhUdUhUdTZDVDZDmFl1l1hkhkdUdTdTdTZTZTZTZDZDdUdUQydTZDdTZDVDdTdTdTdTZDZDUyQyQyUyVDZDUyQyMiMhIhMhMhQyQyMiMiQyQyQyVCVDUyUyVDZDZDUyZDZTZDUyVDdTdTdTdTZDQyQyZDdTdTdTdTZTZDZDZDQyQyVDVDUyVDZDZDVDVDUyQyUyVDVDUyQyQyQyMhMhMhMiMiMhMiQiQyQyQyIhEREAEAEQEQEQIhQiIhEAAAEAEQIhQiQyVDdTdTdTZDQyQiMiUyZDVDUyZDZDdTZTZDUyVDdTdTZTZDVDVDVDUyQyVDVDQyMhQydTdTdTdTZDQyMiQyQyUyVDUyQiQyQyQyUyUyQyMhIRMiVCZDVDQyMhMhMhQyVDQyMhQyUyVDZDQyQyZDdUVCMhQiQyQyMiQyQyMhIRIhIRAAAAAAAAEQIRIRIhMhQyUyVDZDZDZDZDdUhkdTQyIhIRMhZDdTZTZDZDZDhUlkl1l1ZDUyVDdTlklkdTZTdUVDQyUyZDmFl1lkhkhUdUdTZTZDZDVDZDZDZDZTIRZDZDZTdUdTZTZTZDVDVDVDVDUyUyZDZDZDZDQyMhIhMhMhMiQiMiMhMhMhMhIhQiUyVDVDZDZDZDZDZDZDZDUyQyVDVDZDZDZDUyQyVDZTZTZTZDZDZDZDZDUyQyUyUyQyVDZDZDVDUyUyQyQyUyVDVDUyUyQyMhIRQiQyMiMiQyUyQyQyQyMiMhIREQERIRIRIRIhIhEQEAEQERIRMhQyQyZDZTZDVDQyMiMiQyVDZDUyZDZTZDZDZDUyMiQyVDZDZDVDUyUyMiMhQyUyQyIhMhUydTZTZTVDQyQyQyUyQyQyVDUyQyQyQyQyQyMiMhIRMhUyVDVDQyMhIRMhQiUyUyMiQyVDZDdTZDQyQyZDVDQyQyQyIRERIRIhIhEQEQEQAAAAAAERMhMiIRERIRIRIRIhQyVCMhMhZDdTZDUyMhMhMiVCZDZDUyUyVDl1mFmFl1hkVCUyZDhkl1hkZDdTdUQyQyZDmFl1lllkhkdUdTZTZDZDZDZDZDZDZDUyMhQyEQdUdUdTZDVDQyUyUyUyUyUyVDUyQyUyUyMiIhMhQyQyQyQyMhMhMhIhIRMhVDZDZDVDZDZDZDVDVDUzQyQiQyQyQyVDZDZDVDZDZDZDZDZDZDZDZDZDVDQyQyQyQyUyVDUyUyVDUzQyQyQyQyQyQyQyQyMhIRMiVDUyQyVDVDQyMhQiQyQyMiIRERIhMiMhIhIRIRIREQIRIhQiQyQyUyZDZDZDUyMiMhQyVDZDZDZDZTZDVDZDZDQyMhQyVDZDZDQyMhIhIRMhQyMiMhMiQyZDZTZDUyQyMiQyUyQyMiUyZDUyQyMhIhMhMhIREQEQMhQyQyQyMhIRIRIhMiQyQyMiMiQyQyQyMiMhQyQyQyUyQyERAAEQMhQyMiIRIREQEAIRMhQyVCMhEQIRIRERIRQiUyMhERQydUdTZDUyQyVCZDZDZDZDVDdTdTmFmFmFl1ZDUyVDZThkl1lkdThkZTQyVDdUl1l1lkhkhkdUdTZDZDZDVDZDZDZDQyIRIhAAEQdUdUdTVDQyUyUyQyQyQyQyQyMiMiQiQyMiMhQyVDZDUyQyMhIRMhMhMhUyZDZDVDUyVDVDUyUyUyQiIhMhMhMiQyZDZDZDZDZDZDZDZDVDZDZDZDVDQyMhMiQyQiQyQyQyUyVDUyQyMhMhMhMhMiMiMhIRMhUzVDVDUyVDQyIRIhQyVDUyMhIRIRMiQyQiIRIRMhMhIRMhUyVDUyUyUyZDZDVDMhIhMiVCZDZDZDZDZDVDQyUyUyMiMhUyZDZDQyIRIRIRIhQyMiMhQyVDVDZDVDQyQyMhMhQiMiMhUyZDVDQyIhERIRIREQAAAAERMhQyQyMiIhIREQIRMhMiMhIhIRIRIRIRERIRIRMhUyVDIRAAEQQyVDVDMiIRIhIRMhQyVDZDVDMhIRIhIhIhMhQyMhEQMhZDhkdTZTZDZDdTZDZDdUdTdUhkdUl1l1hkZDVCVDVDZDhUl1lkdUhkZDQydThkl1lllkhkhUdUdTZDVDQyQyUyUyQyIhIRIhAAAAdUdTZDUyUyVDQiIhMhQyQyQyMiMiQyQyMiQyZDZDVDQyMhIRMhQyQyQyZDZDZDUyZDZDZDVDUyUyMhIRIRMiQyZDZDZDZDZDZDZDZDVDZDVDVDUyMiIhMiQyMiMiMiMiQyVDVDQyMhIRMhMhQiQyMhMhMiQyUyUyQyQyMhIRIhMiUyVDQyIRIRMhQyQyMhIRIhMiIhIhQyVDQyQyQyQyZDZDQyIhMiUyVDZDZDZDZDZDUyQyQyUyMiMiVDZDUyMhMhMhMhQyQyMiUyZDVDQyQyMiMiQiMhIhMhMhQyVDUyMiMhIRIRMhIREAEQIRMiUyUyQyMhIREQEQIRMhMhMhIRIRMhMhIhEQEQMhUyZDMhEAIRQyUyZDUyIhMhQyQyQyZDZDVCQyMhERIREQEQIhIhEQMhVDdUhkhUdUZDVDUyUyZThkhUhkhkdThkZDQyVDZTVDVDZDdTl1l1hkdUUyQydTdTl1llhkhkdUdUdTVDQyQiMiQiMhIhIRIREAAAAAZTZDZDVDVDUyMhMhQyUyVDQyMiQiQyQyQyVDZDVDQyMiMhMhQyUyUyUyZDZDVDVDZDZDVDVDUyQyIRIRMhQyVDZDZDZDZDZDZDZDVDUyVDVDQyIhIRMiQyMhMhMiQiQyUyVDUyMhIRMiQyMiQyQyMhQyQyMiMiQiMhIREQIRMiQyUyQyIhEQEQIhMiMhIRIRMhMhIhQyVDQyMhQyVDUyVDVDMiMiUyVDZDZDZDUyUyVDQyMhMiQyQyQyUyQyMiQyQyQiQyUyQyUyZDZDQyQiMhMhQiQyMhIRIRMhQyQyMhIRIRMhMhMhIREQIRMiUyZDUyMiIhIRIRIRMhMiMiMhMhQyQyQyMhEQIRUyZDQyIRMiUyMiQyVDQyIhMiQyQyVDZDQyMhQyIhEQEQAAAAIhIhMhZDdThUlkhkdTZDQyQyVDdUhkhUhkhUdTVCMhQydUdUZDdThkl1l1l1dUZDMiQydTVDl1l1hkhkdUdTZDVDUyQyQiMiMhMhMhERAAAAAAdTZDZDZDUyQyIRMhQyUyQyMhMiQyUyUyVDZDVDQyQiMhMhMiQyUyUyQyVDZDVDVDVDUyVDVDUyQiIhIRMhQyVDZDUyUyUyQyUyUzUyUyUyUyIhAAIRQyMhEQMhQyMiMiQyQyQiMhMiQyMhMhQiMiMiQyMhIRMhMiIhIRIhMiMhMiQiMhEQEAEQMhQiMiMiMhIRIhQyVCQyMhMiVDUyQyVDUyQyQyUyQyUyZDQyMhQyUyMhIRMhQyQyQyQyIhIRMhIhIRIhMiMiQyUyQyQyQiMhMhQyQiIhIRMhQyQyQyMiMhMiMiMhIREREQMhQyVCVDQyIhIhIhIRIRMhQyQyMhQyVCVCQyIRAAMhZDVDMhQyVDMhEAIhQyIREQIhMhMhQyMhIRMhQyMhIhIhERMhUyQyQyZDdTlkl1hkdTZDUyVDdUhkhkhkhUZDUyMhMhVChkdUhUl1l1l1l1hkZTVDQiQyVDUyl1llhkhkdUdTVDVCUyQyQyQyQyQyMhEQAAAAIRdUZDdTVDQyMhIRMhQyUyQyMiQyVDZDVDZDVDUyQyQiMiMiMiQyQyQyQyUyVDQyQyQyVDVDUyQyMiIhIRMhQyQyMiMhQyQyMiQyVDVDQyQyMhAAAAIRMhIRERMiQiMhMhMhMiMiMiQyMhIRMhQyMhMiMhIRIRMhMiMhMiQiMhIRMhIhIREAEAIRQyQyQyQyIRIRMiUyUyQiMhQyQyQyQyUyQyQyQyQyQiQyQyMhIhMiMhEREAIhQyUyQyMhAAAAEQAAAAAAERIRMiQyMiQyMhIRMhQyMhIhMhQyQiQyUyQyQyQyMhEREREQIRQiQyQyQyMhIhIhIhIRIhMiUyQyQyUyZDVDMhEQERQyZDUyQyVDQyEAAAERIRAAAAEQEAEQIhIRIhQyQyMhQyQyQyUyVCQyVDdTlkl1hkdUdUdTZDdThklkhkhkZDQyIhQyQyZDhkhUhkl1l1l1hUZDUyMiMhQyQyVDl1llhkhUdUZDUyVDVDQyQyQiMiMhERAAAAAAMhdTVDZDQyMhMhQyVDVDUyQyMhQyUyUyQyQyQyQyQyMiMhIhIRIRQiQyQyQyQyQyQyQyVDUyQyMiMhIRERMhQyQyMhMiQyQyMiUyVDQyMhIhEQAAAAIRMhIRIRMhMhIRIRMhQiQyQyMiIhMhQyQyMhMiMhIhMhMiMiQyQyMhIRIRIhIREAAAEAIRMiMiMhIhEQMhUyUyUyQyQyQyQyUyVDVDQyQiQyQyMiMiMhIhIhMhERAAAAMhUyQyMiEQAAAAEQAAAAEQIRMhQyQyMiQyMiMiQyMiIRIRMhMhIhQyUyQyQyMhIRIhIhIhMhMhMhQiMiMhQyQiMhMhMhUyVDQyQyVDZDQyIRIRMhQyVDVDZDVCMhAAAAAAAAAAIRIREAIRMiMhQyQyMhMiVCVCQyZDVDZDdUl1l1hkZDdUhkdUZDhklllkhkdTQyMhIhZDZDdThkdUhkl1lkZTVDQyIhMhQyVDVDdThkl1hkhkdUZDVDZDQyMhMiMhIRERAAAAAAAAdUZDUyUyQyMhQyZDVDUyUyMiIRMhUyQyMiMiQyQyMiMhIREQAAEQQyQyQyQyQyMiMiQyUzQyMiMhMhIRIRMhQyMiMhQyQyQiQyVDQiIhIRIREREQEQMhMiIhIRIRIhIRIRMhUyVDQyMhMiQyQyMiMiQiMiMhMiQyQyQyMhIRIRIRIREAAAAAEAIRMhIRIhIRIhQyQyUyZDZDQyQyUyZDZDUyMiMiQyQyMiMhMhIhMhIREAAAIRQyQyMiIhAAAAEAEAAAIRMiMhMhQyQyVCVDQyQyMhIREQIRMhIhIRQyVDQyMhIhQyQyMhMhIhIhMiQyQyQyVDUyMiMhQyUyQyMiQyVDUyMhIRIRIhQiUyVDZDQyIRAAAAAAEQIhMiMhIRQiUyQyQyQyMiQyZDZDZTZTVDdTl1l1dUUydThklkdUdUlklklkhkZDQyQyMiZDdThkhkhklkl1lkdUZDMhMhZDhkdTZDdUl1l1lkhkhUZDVDQyIRIhMhIhIRAAAAAAAAERZDZDVDQyQyUyVDUyQyQyUyMiIhUyZDQyMiQyUyQyMhIhIREAEAMiZDQyMiQiQiMiQyUzVDUyMiMhIhERIRMhMhIRIhMiQyUyVDQyMhMhMiIhIREQERMhMiMhIRMhMhIhMhQyUyQyMhMiQyQyQiMiMhIhIRIRMhQiQyMhIREQIRIREQEQIRIRIhMiMiMiMiMhQiQyQyVDZDVDQyQyVDVDVDQyMiQyUyQyMhMhIhMhQiMhEQIhQyMiMhMhMhEQAAAAAAEQMiQiMhMiUyZDdTVDQiMhIRIRIRMhQyQyQiVDZDQyMhQyQyIREAAAEAIRQiUyUyZDVDMiIRIRMiMiMhQyUyQyMhIREQEQERMhQyUyVDQyEQAAAAERMhQyUyQyMhVDZTdTZTUyQyZDhUhUdUVCQydUl1hkUyZDlklkhkdUdThkhkdUdTUyQyQyQydThkl1lkl1l1l1l1hkQyMhVDlkhkZDZDhkl1l1l1hkdTUyQyMhERIhMiIhEQAAEQAAAAVDdTZTUyQyVDZDUyQiQyUyUyQyQyZDZDQyQyQyUyQyMhIhIREQIhUyUzQyMiQiQyQyUyVDVDQyMiMhIREQERIREREQMhQiQyVDVDQyQyQyMhIREREQIRMiQyMiMhMhMhMhMiQyQiMhMhMiQyMiQiMiIREQIRIRIhMiMiIREQERIRIRIRIhMhMiMiQyQyQyQiMhQiQyQyZDZDUyQyUyUyVDVDQyQyQyQyMiMhMhMiQyQyQiMhQyMiIRMhQyMhERAAAAAAMhUyQyMhUyZDdTdTUyMiMhMhMiMiUyZDZDVDZDZDQyMiQiEQAAAAAAAAIRQyVDZDZDMiEQEAERIhMhQyUyQyMhIREQEQEAERMhMhQyQyIhAAAAAAMhQyVCVCQyVChUhkhkdTVCZDdUhkdUZDQyQyhklkZTZDhkhkhUdUZDZTdTZDZDUyQyQyQyQylkl1l1lklklkl1l1ZDIRQyZDZDZDZTdTlkl1l1lkhUUyAAQyMhIRMhQyIREAAAAAAAZDZTdUVDMhQyZDVDQyQyUyVDVDQyUyVDUyQyQyQiQyQiIhIhMhMhQyQyQyUyUyUyQyQyUzVDVDQyQiMhIRERIREQAAERMhMiQiVDVDQyQyMiIRIRIRMhQyUyQyMhIhMiMiMhMhMhMhMhQiQyQyQyQyMhIRIRIhIRMhQiMiIRERIhMhMhMhMhMhMhIhMiMiMhIhMhMhMhMhQyUyQyQyQyQyVDVDQyMiQiQyQyQyQyUyQyQyQyMhIRIRIRMiMiMhEAAAEQQyZDdTQyMiQyZDdTZDUyMiMhMiQyQyZDZTVDVDUyQyMhMhEQAAAAAAEAIRQyVDZDZDQyIRIRIhMhMhQyUyQyMhIhIREQEAAAAAEQEQIhMhAAAAAAIRQyVCVCVDZDZTdUhkhkZDVCZDZDZTdTZDUyVDdTdTZDZDdUdUhkhkhkdUZDZDZDVCUyZDUyQyhkhkhkhkhkhklkdUUyQyQyQyVDhkhkdUhkdTdThkdTAAVDhkVDQyVCUyMiAAAAQydUVDVDZDQyQyVDZDVCQyUyUyVDVDUyVDQyQyMhIRMhUyQyMhMiQyQyMiQyUzVDUyQyQyQyUyQyMiMiQyMhIREQEQEAEQIhQiQiQyUzQyQyQyMhIRIhMhMiQyMiIRIRMhMiMhIhMhMhQyQyQyQyUyQyQyMhMhMhIRIhQyQyQiMhMhMiMhIhIRIRIRIRIRIhIhIhMhMhMhMhMiQyUyQyQyQyQyQyMiIhIhMiQyQyQyQyQyQiQyMhEQEAEQMhQiMiMhIRIRQyZDZDUyMhMhQyVDZTZTUyMhMhQyQyQyUyUyQyQyMiMhIhIRAAAAEAIhMhMiQyVDZDZDQyQiQyQyQyQyUyVDQyQyMhIREREAAAEQIRIRMhIRERIhMhMhQyQyUyZDZDZDdUlldUQyQyVCZDhkhkZDVCUyZDZDZDdTdTdThkhkdUZDZDdUdTZDZDZDZDZD" },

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
        #zh t 不是 0：文字顏色 P[t - 1]
        #en t not 0: text colour P[t - 1]
        #zh t 是 0：背景 G（32×32 的 R,G,B，放大 4 倍）
        #en t is 0: background G (32×32 R,G,B, scaled ×4)
        {0}
`,
    enc:``,
    pack:"1,30885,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" },

];

// 把玩家寫的程式放進洞：洞那一行的縮排加到每一行前面（空行不加）
const easyFill = (L, fill, key) => L[key].replace(/^( *)\{(\d)\}$/gm, (_, ind, k) =>
  (fill[k] ?? '').replace(/\s+$/, '').split('\n').map(l => l.trim() ? ind + l : l).join('\n'));
// 題目給好的 pack："寬度,個數,base64" → 整數的 list（多筆時每一份各自解）
const easyPack = p => Array.isArray(p) ? p.map(easyPack) : (([w, n, b]) => {
  const u = Uint8Array.from(atob(b), c => c.charCodeAt(0)), out = new Array(+n);
  for (let i = 0, j = 0; i < n; i++) { let v = 0; for (let k = 0; k < w; k++, j++) v = v * 2 + (u[j >> 3] >> (7 - (j & 7)) & 1); out[i] = v; }
  return out;
})(p.split(','));
