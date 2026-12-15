// 快速體驗：第零到三章，程式寫好一大半，核心演算法（第零章是那一題教的重點行）挖掉，玩家自己寫那幾行（不是填一個數字或選選項）。
// 資料借正式題目（from）。dec 是畫面上的 decoder，獨佔一行的 {k} 是第 k 個洞，玩家寫的程式會照那一行的縮排放進去；
// enc 是看不到的 encoder，pack 的格式固定。提示只寫成洞上方一兩行註解：#zh、#en 開頭的行只在那個語言顯示（判定時就是一般註解）。
// 第三章（圖片）的 encoder 太慢、也不是重點：enc 空著，pack 是題目給好的（作者二星解的 decoder 和 pack，和正式題同一個演算法），
// 寫成 "寬度,個數,base64"（每個值固定寬度、高位在前；多筆時是共用加每筆一份的 list），easyPack 解開後交給 judge。
// 某一題換了洞時給它 qv（預設 2）加一，舊存檔寫的和過關紀錄會清掉。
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
    #zh 選 base，total = 每個 s（0 到 42）的 (T[base + s] * 24 + 1) 加起來
    #en pick base; total = sum over s = 0..42 of (T[base + s] * 24 + 1)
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
    pack:"1,12352,IfnIU/+GErsNrX5qdlksvxPe5NjHXVZlQFtsiIvK645j14pB/kkk/sJHO8M5T6kMgLk9AFg3eLF+fXk8EbpfAjk+7zvKBOBL7ff77dIRoRZX6hjf717O/f4MXeqwQ7+fB3f6sbz/GCXPUdHf27W7W/4ri57dFH/f2ySSW/78or66jrzG1tttu06dcXW54+V62ONxy3OznPXntfQWxuSRuWibp89WfwGSRwpGOSQifyrIgySNttpNttySEFbEf02x5JNpLOWm/g5o7YRRJdJLpKKDbFNhTOUt9IEhLtmx6IND/muJEkkkkpR0/8Itf6RtJEtkpJuTfpmMf2tJEkkkkpJ2/hxH72NokkkkklNy/cr862NEkkAAkkpy3H+DC2bokAAAAlfS0YR8ettEkAAAAkpt3jsDOxpIgEAAgFJOV4AnXNvkkAAAAk9t64kr2OJEggAAEEpRy9FnvONEgAfgAEpx58t/aQoEgASAAEhGTbslauJEgDgcAEpR3Iln+NMsgCAQAFlpz8slauJEgDgcAEpR3Iln+NMsgCAQAFlpz8tnvONEgAfgAEpx58t/aQoEgASAAEhGTbsnXNvkkAAAAk9t64kr2OJEggAAEEpRy9F8ettEkAAAAkpt3jsDOxpIgEAAgFJOV4D862NEkkAAkkpy3H+DC2bokAAAAlfS0YSMf2tJEkkkkpJ2/hxH72NokkkkklNy/cpD/muJEkkkkpR0/8Itf6RtJEtkpJuTfplo7YRRJdJLpKKDbFNhTOUt9IEhLtmx6IPIgySNttpNttySEFbEf02x5JNpLOWm/g7ntfQWxuSRuWibp89WfwGSRwpGOSQifyq6jrzG1tttu06dcXW54+V62ONxy3OznPXPUdHf27W7W/4ri57dFH/f2ySSW/78or5X6hjf717O/f4MXeqwQ7+fB3f6sbz/GCV+fXk8EbpfAjk+7zvKBOBL7ff77dIRoRZj14pB/kkk/sJHO8M5T6kMgLk9AFg3eLENrX5qdlksvxPe5NjHXVZlQFtsiIvK647diVQ2IsNhlSmKwP4VrPxrgAtkAdOd5Ojiq9oEr8gH9EhP1UetT42HhIEhIcyneJ10P1MinjbYc0Fq9itqNVAwnb//YmEKpxMJwxgrX6pXe5EOGNBRy0Hb28Wj2/Yi2OKXmOHW4WgWjW4xw+zdVHj7yTW6Sfccqr6+xrhi2Vkuy0MdOX160r2yyRtuSWW9G3NNOfaSXxpOeyTbxprlD+yy1tSJu2WX8I+JgjWRtJttJuS4ENSUEWaSR9JLuSTSgiwgnOTR6FpMzOaR4kFw72xxJlEotKOW/GOkKiSJooklFNSQVA1GbSSL8oklH9SSbQqG62NsokNglFty3Uz8/2xcon/8lHqW/n9I3WvJEwWiEpZ26lIA2SxdEMABgrqWSkA/8TqEkgAAEkxeD/kLWRtkgAAAAEtuS5B8a2IowAAACFFS3DsLeR8osAAABlHuT5AHWttkAAAAAAtt24gjjNJHgAAAAcpJ4cFjIFNF0ANgCspohYNn2uIngAAAAclR28tjIFNF0ANgCspohYNn2uIngAAAAclR28sHWttkAAAAAAtt24gjjNJHgAAAAcpJ4cF8a2IowAAACFFS3DsLeR8osAAABlHuT5A/8TqEkgAAEkxeD/kLWRtkgAAAAEtuS5BI3WvJEwWiEpZ26lIA2SxdEMABgrqWSkCG62NsokNglFty3Uz8/2xcon/8lHqW/n+kKiSJooklFNSQVA1GbSSL8oklH9SSbQognOTR6FpMzOaR4kFw72xxJlEotKOW/GOJgjWRtJttJuS4ENSUEWaSR9JLuSTSgixNOfaSXxpOeyTbxprlD+yy1tSJu2WX8I++xrhi2Vkuy0MdOX160r2yyRtuSWW9G3OXmOHW4WgWjW4xw+zdVHj7yTW6Sfccqr4JwxgrX6pXe5EOGNBRy0Hb28Wj2/Yi2OJ0P1MinjbYc0Fq9itqNVAwnb//YmEKpxPiq9oEr8gH9EhP1UetT42HhIEhIcyneJ3diVQ2IsNhlSmKwP4VrPxrgAtkAdOd5Og=" },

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
                    #zh 第二步反 DCT（直的）：t = 所有 v 的 T[v * 8 + y] × G[v * 8 + x] 加總
                    #en second inverse-DCT pass (vertical): t = sum over v of T[v * 8 + y] × G[v * 8 + x]
                    #zh 定點：起始 1 << 25（四捨五入），>> 26 後加回 128
                    #en fixed point: start at 1 << 25 (rounding), >> 26, then add 128
                    {0}
            b += 1
    P.append(X)
img = []
for i in range(65536):
    for p in range(3):
        img.append(min(255, max(0, P[p][i])))
`,
    enc:``,
    pack:"1,294294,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" },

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
    pack:"1,30885,/r69f7XKP5aRgUQRNI0kAIdwgTCiwgbGEwgTCgC8jZCQoo2RZRshI2UYoHwAwWNEwgbGiB2NCADCkUYoUUKDpFCgDElkBZLIAzpZCYQHSxog0sgDGgD9cIG4wnIbkCnII5BHGALKNyLlG5A9xBuINyjcgDGlyLlBLlIIkAZ3CI3KCXKICUuNAwAI6MD3CA7lG5AG9GKEAGFxogGXGjcaBgA5+BsAJSAGLZnmWnriuIeYVoVmWnoH+z12elrkUVnrs9CMgnZ6JsBAEkPdoN0EtgII+IEZnnLFBrYCEPMSRxWs2YN3QEXQVugRXYCDnINxBLodnCc5HdgBYGZ5lp64riHmE5hOZaegf7PXZ6WuRRWeuz0fZ6Ps9E2AgCSHu0GogIbAQR8QIzPOWKFbCB9gIQ8xJHFazZhWwke6Ai6Ct0P2FBF2Ag5yDcQS6G4sIzkd2AFeaNmWnrp6E6JmeYRiFiHiAIFZhOwnI9nrs9CJ6U9dgehujbCx8hMgF66JsMG2ibQnOWJPMBIuRXQQ2R7IJnpQnQEiiXQ+ZzAU8Qswu6EZzznnCMSQ2JACsvZfP75X5/fKE/E9hPsvn8vZ+y8peQCf8/hEUeGej/P8JZ+n0/n9/P5RfwKwJaJED7+hkgP/YT7BH8KC/Ifsvc/YFXwqKPDRvwsaRzEkcJ+BTfyAl/DAEi+r+XuXll7l5Qj2XlCPYdfcvK+SAFX+R8r8/vkCPKXsvn98oR7CPn8DP8Vijz/CWKz9PooX+fwEz4O39AUr7P2d+BF7hPkCPJA3+UUr6BuRw8JmAh0C/8IA48kvKEe4UL7CfIEeoSBxACfuZ8y6fXiFxC4pcQuIPxS5lxD4jxQLez69n0uvIp9KfSi9i9hbHZs+vY7AvEkPe0Ag+cuJLiT5z5hPMJ5z5gIUjitZsJ7F6ERxax+gb9BW9AovQOrznzkH3pcR4kuJCB+Yt68SIBjACjuK9PrxXp9COI8V6fXiQE5mPFDOxWKPPoC90F+gLfELmd6E3mfM70BamcUryhfSileQDNQXoC/xA3iS4oRzgBU4oUywsVSwsVSwsVSwuVSwwVywyWyw0Wy48XS5AXy5GZTBOaTRYcTRmdThyfzaAhTiQjTyglzywoUDAq0TMs0bat0jiv0jsw0rwx0zuxUzqxUzmwUrcuUbQs0jErUS0o0AsVyouVyouVyguWSgyWSo0XSg2Wyo8XSpAXyZEZS5KaTBYbzBidTJsezJ8hTSMjTiYkTisoTq8qT7KsUDkvULowUb0y0kAz0kC0UsA0Ur+z0r2yUjuw0bgvUbOtUDCq0AwWyQwWSYwWSgwWyY2XSY2XSQ6XyY8YShCZShIZypMbypWay5meS5wfzB+hTKUkTSkmzi2pTrIrz7SuUDowUT4zUcA00cK1UUO2UkO2UsK10kE00b6zUbsw0LcvUDMsTwyXSIyWyI0XyI2XyQ2XSQ6XyQ8XyJCYyZGZyRMaSRUcSZecyhseyp2hSyGjS6YlTKqnTa+qTrQszjivzzwyT8A0UMM2UUW3Uca4Uca4UcY3UcQ20UE0UL2y0DmwT7Wtzo0Xx42YR42XyA6YyA8YyA+YyBAZR5EZyJIaSJQbyJadSRkeSZwfyp8hyiMjyyelzCwoTLEsTTWuzjowzz2zT8I1UEU3UMg4UUi40Mg5UMe40MY30MM10D+zzzuxTzYuzo4ZRw8Yxw6ZRo8ZSA+ZSBAZSBEax5EayJObyBScSRcdSJkeyR0gyR+iyiOkyqgnSywpS7EszLavTTsxTj80TsK1z0Y3z8g5T8m50Ek5UEi5T8a3z8O2T0C0TruxzjcvTQ8ZxpAaRo+aRw+aRpCaxxCaxxIaxxKbxxQcSBWdx5ceyBqgSJ0hSSAiyCQlySinyi0qSrGsy7YuzDsyzT60TUG2TkY3zse5Tsk5z0m6T0e4z0Y4TsO2zj+0zTuxzLcvTA+axhAbRhAbxpCbRpEbxpGcRhKcRhMcxpQeRxYfRpefRxqgyByhyCEkyCOmSKioSayqSjEryrcvy7syTT40TME1zUU3zcc4zcc4zce4zca4zcU3zUK2TL6zzDqxzDavSxEbxZCcRhGcxhGcxpIdRhIdxpMdxxQeRxUfRhcfRxggRxuhxx2jRyEkyCOmSCgnyKwqSTAsyjSvSjixSrwzSz81TEO3TMQ3TMa4TUW4TES3zEM2S7+0S72zSrkwyjUuSRIdRRIdxZKeRhKexZOfxZSfRpSgRhUgRhagRpehxhkhxpqiRp0jxyClxyMnRycox6sqSC4sSDIuSTYwSbkySj2zSj61SsE2SkI2SkE2ysG1yb81Sj0yybqxybcwSbMsyBMexRMfxZMfxRQgRhQgxhQgxpUhRhWhxpaiRpgiRhmjRpsjxh2kRqAlxqKmxqYoRymqRy2sR7Etx7SvSDcwyLoySTwzyb40ST80yb80yb4zyT0yyLqxyLgvyDStx7EsRxQhRZQhRZSiRhSiRhUixhYixhYjRhaixpckRpijxhmkxpukxZ0lxh+mRaInxqSoxiiqxisqxq2sxrGuxzQvx7awx7gxxzmySDsyx7uyx7qyRzixRrcwRrSuRrGtRa6qxRUjRRWjxhUjxpWkxpYkxpalxpclRpglxpilxhmmRpqmRhsmRZ0nRZ8nRSGoRaSoxSapxamqxausRS6tRbGtxjOvRjUwRbavxjcwRjcvxjavxjUvRbMtxLEsRS6rRKspw5YlRZYmRhcmxxcmxpenRpgnxxgnxxinxxmnxxonxpqnRhunxh0oRZ8oRaCpRSKoxSUpRKcqxKmrxSwsxK4sxTAtxLEuRLKuRDMuxDKtxLItRDEtQ6+rw64qwyspQyknQheoRhgpRpgpxxiqRxkqR5iqR5mqx5mqR5qqxxsqR5uqRpuqRhypxh6pxR+pRKGqRSOpxCUpxCcqQ6mrQyqrQ6yrw62sQy4sQ68sQq6sQy4rwq0qQiwpwiopQainwSamwRkqxxkrxxmsR5osSBqtSJotSBqsyBqtSBssx5utRxwsRxyrxp4rRh4qxSAqxSCqRKIpw6OpwyWqwycqQiiqQimqwqqqQaqqwauqwSspwaqpwSmpwKkoQKcmv6WmP6Okv5qtx5quSBsvyRuwSRuwSZwwSRwwSJywSJyvSJyvxxwux52txp2sxh6sxR8rRSArQ6Eqw6KqQqMqQiSpwiYpQSaqQKcpwKepQKgpQCgov6enwCcnPqYmvqSlvqMkvqIkPhuwyJyySRyyyZ0zSZ2zyh20Sh20Sp2zSh0zSZ4yyJ4wx54vxx4vRh6uRZ8txR+rw6CqwqGqwiIqwSMpQKOpQCSov6UoP6UoPyUnvqSnPqQmviQmPaMlPaIkvSGjvSAivJ00SZ41Sh21yp42yx63S563Sx83Sx62yx82Sp81SR60SR6yyJ8wxx8vxh8uxB+tw5+rwp+rQaEqQSGpwCEov6GnvqInviMnPaImPSKmPaGlPKIkvKEjvKCjO5+ivB4iO583Sh+4yqA5y6A6TCC7S6A7TKA6zCC6S5+5SyA3yqA2yh+1SJ8zRx+xxZ8wRJ+uw5+tQh+rwJ+qQCApPyAoPqCnPiCmvSCmPKElvSAlPCCkuyAjux8iux6iux4iOp0huaC6yyE7y6E8zSI9zSI+TaI/TSI9zSG9zKI8y6G7SqG5yqE4SKC1xyAzRh+xxJ+wQ6AuQh+swJ8qv58qPqAovh+nvR+mvB+mOx8lOx8kOh6jup4jOp4iuR2huZyhuZyiOSG8y6M+zCNATSNBTiPCTiNBTqPBziPBTyK/TKI+S6I8SyG6SaE4R6C1xqCzRKAww5+vQR+twJ8rvx6qPh8ovJ6nu56mOx6lux2kuZ2kOZ4juJ0iuJ0iOByiOBwhOBwhN6PATCPBzSRDziTDzyTEz6VFT6TEzyTDzqRCTiRAzCO+yqK8SaK6x6E3xqE1RSAywyAwwR+uP56sPp4qvZ4pPB2oOx4mup2lOR2kuJ2juJ0jOB0jN5witxuhNxuhtpuhNyRCzSVETiXGTyZGzybHT6bIUCbHUCZGTyVFTiXCzSRAzCM+yiM8SKI5xqG2RKE0QyExwJ+wQB8tPh6rPJ4pu54oup2muR0lOJ2kuByjtxyjtxyiNpwithuiNhugthqgtSXEzKbHTqdHz6fJT6fJUCfJ0KdJ0CfJTybGzibFTSVDSyTASaQ9yCM7RiI4Q6I2QqEzQKAwvp8uPR6ru56qOp2ouR2nOJyluB0ktxykNpwjNhwhtZuitRuiNRshNJqhNSbGTKdITahJzyjLz6jMUKlMUChL0ChKz6hIzidHTKbESyXCyaS/R6O8xiM5Q6G2waGzwCCxviAuvJ+sOx4quh2pOJ2nN50mNx0lthyjtRyjNJwjNBuhtBshtBuhNBuhNCfHzChJzajLTqnMzypNTynNzynMT6jLzqjKTahITKdFyqZDSaXARyO9RaO6wyK3QSIzv6ExvSAvO58suh8quR4otx0ntp0mth0ktJ0kNByjtB0isxwiMxwiMxuhsxshsqhIS6jKzKpLzanNTypOT6pNzynNzypMzijLTSjIy6fGyibESCbBRqU+RCS7QiM4QCG0vqEyPCCwOyAtOR6rN54ptp6oNJ4mtJ0lNB0ks5yksp0jMp0jMhwisZwiMhwhsSlISqnKy6tMTSrNTitOTitOTirOTapMTKnLTCnJSyhGyafERyZBRSY9wyS7QSO4P6M1vSGyu6AvuiAuOKArNx8pth6oNJ4nM54mMp4lMx2kMh0jMZyjMZ0isRwisRyisKlIySpKSirMS6tNTKtNzKtOTKtNzCtMy6rKyqpJyKlHR6fDxqbBw6a+wiU7QKQ4PiM1vCKyuaGwOSCttyAsNZ8ptJ8pNB8nMp4lsh4lMZ2ksJ2jsJ2jsJ0jMB0jMB0jL6nHxqpJySrLSStMyqvNSqvNSytMyqtLyapJyapISClGRqjDxKhAwqY+QKW7PyQ3vSO1OyKyuSKwN6IuNiCsNR8qNB+osp8nsh4mMR6lsJ4lMB4kL52kLx2jrx4jrx4jrqpGxSrIxqrJx6tLR6vMSSxMSCtLSCtKx6tIxqpHxalExKjCwifAQKa9PyW6vSS3u6Q0uSKyN6KwNiIttKCss6CqMiCpMZ+nsR+msB8lrx6lrp4krx4kLh4kLh4jrh4jrg" },

  { id:'e3-16', from:'3-16', name:'地表的原片', en:'The Raw Surface', limit:50000000,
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
        #zh 看到 0：Pr[k] 往 2048 靠近 1/32（>> 5）
        #en saw a 0: move Pr[k] 1/32 of the way toward 2048 (>> 5)
        {0}
        v = 0
    else:
        S[1] -= b
        S[0] = r - b
        #zh 看到 1：Pr[k] 往 0 靠近 1/32
        #en saw a 1: move Pr[k] 1/32 of the way toward 0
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
        #zh 情境 q = D 超過 T 裡的幾個門檻（0–7）
        #en context q = how many thresholds in T that D exceeds (0–7)
        {2}
                q += 1
        v = res(q)
        ew = -(v + 1 >> 1) if v & 1 else v >> 1
        img[i] = p + ew
`,
    enc:``,
    pack:"8,38548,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" },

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
        #zh D 存的是 G、R − G、B − G：還原 R, G, B
        #en D holds G, R − G, B − G: rebuild R, G, B
        {0}
        i += 1
        m = 0
`,
    enc:``,
    pack:"8,27599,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" },

  { id:'e3-18', from:'3-18', name:'空拍的地面', en:'From Above', limit:50000000,
    holes:[
      { answer:`t = 1 << 25
for v in W:
    t += T[v * 8 + y] * G[v * 8 + x]
` },
    ],
    dec:`Pr = [1024] * 600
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
    md = 0
    for by in range(0, n, 8):
        for bx in range(0, n, 8):
            A = []
            for k in range(16):
                A.append(R[(by - 1) * n + min(bx + k, n - 1)] if by else 128)
            L = []
            for k in range(8):
                L.append(R[(by + k) * n + bx - 1] if bx else 128)
            cr = R[(by - 1) * n + bx - 1] if bx and by else 128
            if 0:
                md = (md + 1 + 2 * bit(g + 6) + bit(g + 7)) % 5
            s = 8
            for k in range(8):
                s += A[k] + L[k]
            s = s >> 4
            F = [0] * 64
            if bit(g + 20 + (md > 0)):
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
                    if md == 0:
                        q = s
                    elif md == 1:
                        q = A[x]
                    elif md == 2:
                        q = L[y]
                    elif md == 3:
                        q = A[x + y + 1]
                    elif x > y:
                        q = A[x - y - 1]
                    elif x < y:
                        q = L[y - x - 1]
                    else:
                        q = cr
                    #zh 反 DCT 的殘差 t = 所有 v 的 T[v * 8 + y] × G[v * 8 + x] 加總，起始 1 << 25（同 3-14）
                    #en inverse-DCT residual t = sum over v of T[v * 8 + y] × G[v * 8 + x], starting at 1 << 25 (as in 3-14)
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
    pack:"8,5017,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" },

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
