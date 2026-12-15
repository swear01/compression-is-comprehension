// 快速體驗：第零到三章，程式寫好一大半，核心演算法（第零章是那一題教的重點行）挖掉，玩家自己寫那幾行（不是填一個數字或選選項）。
// 資料借正式題目（from）。dec 是畫面上的 decoder，獨佔一行的 {k} 是第 k 個洞，玩家寫的程式會照那一行的縮排放進去；
// enc 是寫好的 encoder，在 encoder 分頁唯讀顯示（和正式題一樣的程式，只是寫好了），pack 由它產生、格式固定。
// 註解只放很碎的劇情，不解釋演算法或資料（大約一半的題目有）：#zh、#en 開頭的行只在那個語言顯示（判定時就是一般註解）。
// 框底下的底線是作者寫了幾行、每行多長，只是提示，不限制長度。
// 第三章（圖片）的 encoder 在瀏覽器裡跑太慢：enc 空著，pack 是題目給好的（作者二星解的 decoder，和正式題同一個演算法），
// 寫成 "寬度,個數,base64"（每個值固定寬度、高位在前；多筆時是共用加每筆一份的 list），easyPack 解開後交給 judge。
// encView 是產生這份 pack 的 encoder（遊戲語言），只在 encoder 分頁顯示、不在瀏覽器裡跑；tools/easy_check.py 會跑它，確認產生的 pack 和題目給的一樣。
// 某一題換了洞時給它 qv（預設 2）加一，舊存檔寫的和過關紀錄會清掉。
// 快速體驗沒有星數，輸出對了就過關。holes[k].answer 是作者的寫法，refs 是別的寫法，tools/easy_check.py 判定它們都要過關。
const EASY = [
  { id:'e0-1', from:'0-1', name:'第一則訊息', en:'The First Message', limit:5000000,
    holes:[
      { answer:`data = 'THIS IS GROUND CONTROL. IF YOU CAN READ THIS, YOU ARE READY.'
` },
    ],
    dec:`#zh 測試，測試。
#en testing, testing.
{0}
`,
    enc:`` },

  { id:'e0-2', from:'0-2', name:'船員名單', en:'The Crew List', limit:5000000,
    holes:[
      { answer:`line = '=' * 30 + '\\n'
` },
    ],
    dec:`#zh 通訊員換人了，名單不用改。
#en new comms officer; the list stays as is.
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

  { id:'e1-2', from:'1-2', name:'轉一圈看到的星星', en:'Stars in One Turn', limit:1000000,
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
    dec:`#zh 又斷了。
#en dropped again.
data = []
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

  { id:'e1-10', from:'1-10', name:'來路不明的訊號', en:'A Signal from Nowhere', limit:1000000,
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
    dec:`#zh 第二天，還是那個檔。
#en day two, same file.
data = []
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
S = '\\t eatosnilrh.wdympufb\\ncg,kIvTA\\rW:SxD8312qjROGLYCJ6NP0K'
C = [0, 0, 0, 2, 6, 4, 12, 3, 4, 7, 4, 12]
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
    dec:`#zh 又是這一段。
#en this bit again.
data = []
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
    dec:`#zh 換對手了，聽說是新一屆的學生。
#en new opponent: this year's class.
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
    dec:`#zh 他整理了兩年。
#en two years of his own sorting.
data = []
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
    dec:`#zh 這個格式很久沒人用了。
#en nobody's used this format in years.
data = []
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
    pack:"1,1024,DVgNWA1YDVgNWA1YGUwZTPKn8qfms+azDVgNWPKn8qcNWA1Y8qfypw1YDVjms+az8qfypxlMGUwNWA1YDVgNWA1YDVgNWA1YDVgNWBlMGUzyp/Kn5rPmsw1YDVjyp/KnDVgNWPKn8qcNWA1Y5rPms/Kn8qcZTBlMDVgNWA1YDVg=" },

  { id:'e3-4', from:'3-4', name:'窗花', en:'Paper Cut', limit:5000000,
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
    pack:"1,12352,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" },

  { id:'e3-5', from:'3-5', name:'兩張旗子', en:'Two Flags', limit:5000000,
    holes:[
      { answer:`c = read(8)
for k in range(gamma()):
    img.append(c)
` },
    ],
    dec:`#zh 不是我們的。
#en not ours.
img = []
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
    pack:["0,0,", "1,2222,+AT/4ZLwaf4z4Bn/jS8Hf+U1C3+CqSCn+CymP/g5+AS/4b+AW/4Tpgb/4nEBT/hfEDf+CXEBJ/hymFf4NvgEf+HcQGX+Opgz/gnxAR/4dLy/4O8QMf4KPgd/gykh3+DI1Ef4OPgHX+b4E/4N5Id/gyphH+DiSGf4NDUGX+ONQcf4g1DH+Cg1BX/hX4N/g6kga/4s1Br/i5IEn+HMQGn+MxAef5PgF3+EjUE/+GcQV/g2NQ5/gkLwdf5jUEH+CDEBf/hGSCn+CwvBl/jpIJ/4LS8HH+Ipi/4O8QT/g3phf+DXEH/4MaYZ/g0kgR/4dxAV/4VNQXf4SLwSf4ckgc/55ILf4KqYEH+CDEDv+CM1Bh/hCSBx/iA=", "1,10880,+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviX/guI6YSACDU1MaS0xi8xqbEIAL4l/4LiOmEgAg1NTGktMYvMamxCAC+Jf+C4jphIAINTUxpLTGLzGpsQgAviXw=="] },

  { id:'e3-6', from:'3-6', name:'幾何海報', en:'The Poster', limit:5000000,
    holes:[
      { answer:`c = P[read(3)]
for k in range(gamma()):
    img.append(c)
` },
    ],
    dec:`#zh 火箭比上次那張大。
#en the rocket is bigger than last time.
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
    pack:"1,8326,Af+n5PgvNfABUgsAFQgsAFQgsAFQgsB0JAEQgsBUNAEIgsDQRAEAgsCQTAPyCwUFQD4gsFBUA+ILEFwD0gsQXAPSCtBkA8IK0GQDwgrQZAPCCtBkA8IK0GQDwgrQZAPCCp0GQJgRAIiCp0GQJgRAIiCp0GQJgRAIiCppBcCoEQCIgqaQXAqBEAiIKm0FQLgRAIiGmJJ20FQLgRAIiGGNJWRBMDIEQCIhZhEtlQRA2BEAiIVYTKZ0NA+BGjQFSFGFTYlCXAQgRo0BUlo9hWjmYBCBGjQFSWjmF6NZgEIEaNAao5hejWYBCBGjQGqNYZoxmAQgRo0BqjWGaMZgLZYEaNAao1hmjGYC2WBGjQGqNYZoxmAtlgRo0BqjWGaMZgLZYEaNAao1hmjGYC2WBGjQGqNYZoxmAtlgRo0Bij2GaMZgLZYEaNAXoQYZoxmAtlgRo0BahJhejWYC2WBGjQFaE2F6NZgLZYEaNAVoUYVo5mAtlgRo0BWhRhWjmYC2WBGjQFaFWE6PZgEIEaNAVoWYRoQZgEIEaNAVoYY2hJmo4KBGjQFaGmJoUZqOygRo0Bag2ZqMxIEUNAXoEXGgRQ0BigQ8eBFDQGqBAwiBFDQGqDKDcJgRQ0BqgygzCoEUNAaoMoMwqBFDQGqDLi8LgRQ0AkYvgowuBFDQCNrCuCjBVBQAjawrgowVQrigCJvCuCjBZH4wAibwrgowWROPAIm8K4KMF0uEACJvHIQo2DcGOEgCJvHIQo2DcF+EwCJvHIQo2DcFuFACJvHIQo2DcFeFQCJvHIQo2DcFOFgicBlvHIQo2DcE+FxIkBlrHIQo2DsEeGCLAYaxyEANg7BHhgiwGXxyEANg/D+GSLAaxyEANg/DuGiLD40CschADYEMN4aIvhMHxyEANgRwzhoieFwXHIQA2BLCuGyfhsPHIQA2BPCeGxJeHQschADYFcbhwIrghxyEANgXxOHA+CMGIQA2BvhwLglBSEANgb4cHgnhCEIIBYG+HB4J4QhCCAWBvgRYyEIIAIOBGiIQggAg4EaIhCCACDgR5IQggAg4EeSEIIAIOBIIQggAg4EghCCACDyJ4PiEIIAICL4PiPggB8jeD0j4IAeI/g8I+CAHSEeDsj4IAdIR4OyPggB0hHg7I+CAHSEeDsj4IAdIR4OyPggB0hHg7I+CAHSEeDsj4IAdIR4OyPggB0hHg7I+CAHiP4PIFwHyN4PIGACAi+D2BgAhIng+gYALODuBkAt4OoGQDDg2gaAMuDSBoA84KYGwD3gngcAPeCeBwA+4JYHQD/gjgeAEDghAXwXAM+HQGcFwDThsBrBcA24XAcwXAOOEwHsFwDvjQCHBcAacFwBpwXAGnBcAacFwBpwXAGnBcAacFwC0" },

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
    pack:"1,20030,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" },

  { id:'e3-9', from:'3-9', name:'三張濾鏡照', en:'Three Filters', limit:10000000,
    holes:[
      { answer:`a = D[i - 3] if i % 192 > 2 else 0
b = D[i - 192] if i >= 192 else 0
d = D[i - 192 - 3] if i % 192 > 2 and i >= 192 else 0
` },
    ],
    dec:`#zh 邊上那一道是什麼？
#en what's that streak at the edge?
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
    pack:"1,61045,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" },

  { id:'e3-10', from:'3-10', name:'報紙上的照片', en:'Newspaper Photo', limit:10000000,
    holes:[
      { answer:`a = img[i - 2] // 85 if i % 128 > 1 else 0
` },
    ],
    dec:`#zh 報紙上有我們，很小一塊。
#en we made the paper. A small corner.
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
    pack:"1,23038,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" },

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
    dec:`#zh 不是天線的問題。
#en it's not the antenna.
def tab(m):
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
    pack:"1,13505,UxADATAkA1CGBGB2EXBnCXGn/4BYC4DYDoEIEoLZCpDJFZFpG5IJI5JJJ5KqD6FKF6HKIqNqnqpK3q+LGLGbHbH7IbJbLLLrMbOrP7QrSLSbTLU7V7WbW7XrZbZ7a7bbcbc7dbere7frf7g7irlLo7pbsLt70b0r2b2r4L7DUQBIAkANAEUBmAVwHcCHAlwKgC4AyANgD4BCQOkFJBigRoEqBOgVoFqBegaoYKG6wZsG7BywlsLLDOw0sNbDqw7sPLD+xAsRLEaxKsTLFWxcsXrGaxqserHyzmtBH/3/hj8n/H+3/U4907j0er/T8n9X8mPwf0fi/F+504/g/w/J/lxNnq936X73ga4+5/Z/N9HE6ej9b+7+L9EnHl+x+p837Z5eHd4fD7Hw9Xu9WOnq9Hl8n2vue7y7OT0cHh833vrdnu/B9ryMd3sxrs+H3vo9p8nu7p4fJ7vm+Hs8vR8PRO7jpj1e75Ow6fc/O+Y93ze88Ph6J3e75O7GPV9j6PqTGzp6vZ5mOz63unq+183Bjuxjy9nAnl9T4GTWTjs13eEhjy9nZ8nZNZOPZxx6PM7OPk6dPV6OJj7H3Pd3GOMd3u+Hid3hx83s6fR+Z8AxOMHSeXTpudNHdjEOTwncGD1Ty6YJ5Hhrb1O7ZiE12ncYDunl06Sdx6J5BjHmcYE4x04mQmuzHTU1PSeoxg8p4dMveeGuMgcY6dJSdh6jondrwx2k4npPIDHE7NkNGO6dpNa8OnmSTwPWdA414HdTZ2a46FNY6d2tk7MeqeLxx4dO6STsPLGISdmuOiGO7Xga1rs7PLRQwa1joccHYcU0Ls6GqYycaOpxowa2B0NUxjWgSmAkpgmpjpOJIFZk1ANanTpO6Y6nExkmOJgNawSUxqagE1ANaMLRmhCQxjXB0xrk7Ma2cmCa10xqQ6a1ydCbBJIE1IYkUlATWsdTjR2nGjqYkkwagYnBjqcaxg1oEkoYmjLJlK4JsxicTHSJETUwE0dMTvOmJxMYmoY6JOMdJKZNxJQTWzoa4kyQpgkhiTR0NcnZjjZ0xCSY6a0GTkyGtmElDE1ETYRKISmOpxrHU7tY6HGqmNawE4OrxMZNaMsgs2YlIFaLTYhkpqIZkiqLSRUpIqVgRKpEiRKwK7gV2VgmCk3BmxDM1WbECk2IZmohlJSTYhiUkQZIqQlKUVKSKlgibtFSEi4KTcETckEyUmxMFdsMzVZsTBSbEGbgyQk2IFZFZRUpRaKSFFJYISwFyQkXBCbmEJuGFwUm5gpNwzNtGYKTcGbCBQoqIFaIFaKSlMqKSFFJZhCWYRMpIuEJuYQm2CJmTcwhNswibYMzJuYK1gVogVCtECtFJSiksoUZLMpNlMITckXKTcwhNswibki4Qm5hE2wK7ksCtYFaIFaVgiVgyUpkCUpWDJSGUmymEJspqIZSbmEJSTCJZLMISzBEiQK2SKkSJErBErRYIlYImqUQJSiwZqkMpqlMASlHmtkWSiCy5vjBZKgssBbstXwygCyVBZYD5GSoLLtvr1ojLk2tgWS5MuV32zalUZKgsl5ruuVlAWSoMlQWW1xW5SSoLJYLS7rsemSxlu2vluwZLHjblLBkkoCySgMlVd7aPMDJYMlQWUtqNr0VBksBtbPMjm75Y5WzaSx9arzCLJUFkqDi70SSVGSVGSVHFbzgssGSVB431GS2dls5XvlyZKjL0JbuQCyVBZKgPVLBZKgslQWSoDEtnZSjZLYWSoLJVHar10lqtsyX1bwlgLJUFksvhu4WSoLJUBJaZbK02lQWSoCUlgxLkPTJUBKSx2tqWr03wDJd18DdtSwZLBklu0jmy2GSoLJKANr1NpUBJJUGS7rzjvkogy7bZ2uV0tNWnD1PlvmvwtXSW43luNS8HS0PJq03lq3Rq3fbatPc7HzPJq8rTVuDe8XDgatW44c7dzvY4Grelxaaulzf4fmdLm6OkuluNS01abudp4t7m01c3S6Wmrm+/fE+4+K9z1PBq+O03tDhpq5t5aauktN5aeLwluOHRztPJw8ntdHoujV7Wrm53g8WrccS03luPFstqW43lpq8be8bTV0lpw9tp9DnavZLccWmrTnacWmpcWnFoatx9ob3Nq04kt2rTyfgvz3lafZt3tc29p89+N4P5P23sfTfxv3P9XvcP8v+PvXyXX/1+m+xdfxXrf1v0Xa9br/N1/e7b/d/B169f730Pc1fqv/vnfkee/6+7fsve/K69f6OvXr+u/sA" },

  { id:'e3-13', from:'3-13', name:'彩色圖表', en:'The Chart', limit:20000000,
    holes:[
      { answer:`P.append([read(8), read(8), read(8)])
` },
      { answer:`img.append(P[huffman(c, s)])
` },
    ],
    dec:`#zh 地瓜比較撐得住。
#en the sweet potatoes are holding up better.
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
    pack:"1,31073,T6+vgUFB59SwoPUHNzHloeZB43Hm5zFBR9cw8EiAyoJBoRDIhQqcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACSSQAAAAAAAAAAAAAAAAAAAAkkkAAAAAAAAAAAAAAAAAAAAJJJAAAAAAAAAAAAAAAAAAAACSSQAAAAAAAAAAAAAAAAAAAAkkkAAAAAAAAAAAAAAAAAAAAJJJAAAAAAAAAAAAAAAAAAAACSSQAAAAAAAAAAAAAAAAAAAAkkkAAAAAAAAAAAAAAAAAAAAJJJAAAAAAAAAAAAAAAAAAAACSSQAAAAAAAAABVVVVVVVVVcAAAAAAAEkkgAAAAAAAAAVVVVVVVVVVVXd3AAAAAAAJJJAAAAAAAAAFVVVVVVVVVVVVV3d3dwAAAAAASSSAAAAAAAAAVVVVVVVVVVVVVXd3d3dwAAAAAAkkkAAAAAAAACqqqqqqqqqqqqqqu7u7u7u4AAAAABJJIAAAAAAAAKqqqqqqqqqqqqqqru7u7u7u4AAAqqqqACSSQAAAAAAAB+qqqqqqqqqqqqqqqru7u7u7u7uAAAqqqqACSSQAAAAAAAD//1VVVVVVVVVVVVVVXd3d3d3d3dwAAKqqqgAkkkAAAAAAAB////qqqqqqqqqqqqqq7u7u7u7u7u7gAAqqqqACSSQAAAAAAAP/////1VVVVVVVVVVVVXd3d3d3d3d3dwAAqqqqACSSQAAAAAAAf//////VVVVVVVVVVVVVd3d3d3d3d3d3cAAVVVVABJJIAAAAAAAP///////VVVVVVVVVVVVXd3d3d3d3d3d3AAFVVVQASSSAAAAAAAH////////+qqqqqqqqqqq7u7u7u7u7u7u7uAAVVVVABJJIAAAAAAA///////////VVVVVVVVVVXd3d3d3d3d3d3d3AAVVVVABJJIAAAAAAA///////////+qqqqqqqqqru7u7u7u7u7u7u7gAKqqqgAkkkAAAAAAA////////////9VVVVVVVVVXd3d3d3d3d3d3d3cACqqqoAJJJAAAMzMzAAAf/////////////6qqqqqqqq7u7u7u7u7u7u7u7ugAVVVVABJJIAABmZmYAAD//////////////+qqqqqqqru7u7u7u7u7u7u7pIAFVVVQASSSAAAZmZmAAA////////////////VVVVVVVd3d3d3d3d3d3d0kkACqqqoAJJJAAAMzMzAAA/////////////////9VVVVVVd3d3d3d3d3d3SSSSACqqqoAJJJAAAMzMzAAA/////////////////9VVVVVVd3d3d3d3d3dJJJJIAKqqqgAkkkLu7uwAzMzMAAD//////////////////qqqqqu7u7u7u7u7pJJJJJABVVVUAEkkhd3d2AGZmZgAA////////////////////qqqqru7u7u7u7pJJJJJJIAVVVVABJJIXd3dgBmZmYAAP////////////////////1VVVd3d3d3d0kkkkkkkkAKqqqgAkkkLu7uwAzMzMAAH/////////////////////1VVXd3d3d0kkkkkkkkkAKqqqgAkkkLu7uwAzMzMAAH/////////////////////1VV3d3d3SSSSSSSSSSQAqqqqACSSQu7u7ADMzMwAAf/////////////////////+qru7u6SSSSSSSSSSSAFVVVQASSSF3d3YAZmZmAAD///////////////////////qu7ukkkkkkkkkkkkgBVVVUAEkkhd3d2AGZmZgAA////////////////////////13SSSSSSSSSSSSSQAqqqqACSSQu7u7ADMzMwAAf///////////////////////5JJJJJJJJJJJJJJACqqqoAJJJC7u7sAMzMzAABmZmZmZmZmZmZmZmZmZmbdySSSSSSSSSSSSQAqqqqACSSQu7u7ADMzMwAAZmZmZmZmZmZmZmZmZmZu3d3JJJJJJJJJJJJACqqqoAJJJC7u7sAMzMzAABmZmZmZmZmZmZmZmZmZu7d3d3JJJJJJJJJJJACqqqoAJJJC7u7sAMzMzAABmZmZmZmZmZmZmZmZmbu7d3d3dySSSSSSSSSQAqqqqACSSQu7u7ADMzMwAAZmZmZmZmZmZmZmZmZm7u7d3d3d3JJJJJJJJJACqqqoAJJJC7u7sAMzMzAABmZmZmZmZmZmZmZmZm7u7t3d3d3d3JJJJJJJJACqqqo7u7uJJJC7u7sAMzMzAABmZmZmZmZmZmZmZmZu7u7t3d3d3d3dySSSSSSQAqqqqO7u7iSSQu7u7ADMzMwAAMzMzMzMzMzMzMzM3d3d3bu7u7u7u7u5JJJJJABVVVUd3d3Ekkhd3d2AGZmZgAAZmZmZmZmZmZmZmbu7u7u7d3d3d3d3d3ckkkkgAqqqqO7u7iSSQu7u7ADMzMwAAMzMzMzMzMzMzMzN3d3d3du7u7u7u7u7u7kkkkAFVVVR3d3cSSSF3d3YAZmZmAAAzMzMzMzMzMzMzd3d3d3du7u7u7u7u7u7u5JIAFVVVR3d3cSSSF3d3YAZmZmAAAzMzMzMzMzMzM3d3d3d3du7u7u7u7u7u7u7uSABVVVUd3d3Ekkhd3d2AGZmZgAAMzMzMzMzMzMzd3d3d3d3bu7u7u7u7u7u7u7u4AFVVVR3d3cSSSF3d3YAZmZmAAAZmZmZmZmZmbu7u7u7u7u3d3d3d3d3d3d3d3YAKqqqju7u4kkkLu7uwAzMzMAAAZmZmZmZmZm7u7u7u7u7t3d3d3d3d3d3d3dgAVVVVHd3dxJJIXd3dgBmZmYAAAzMzMzMzMzd3d3d3d3d3bu7u7u7u7u7u7u7AAqqqqO7u7iSSQu7u7ADMzMwAAAzMzMzMzN3d3d3d3d3d27u7u7u7u7u7u7sABVVVUd3d3Ekkhd3d2AGZmZgAAAzMzMzM3d3d3d3d3d3d27u7u7u7u7u7uwACqqqo7u7uJJJC7u7sAMzMzAAABmZmZmbu7u7u7u7u7u7t3d3d3d3d3d3dgAFVVVR3d3cSSSF3d3YAZmZmAAABmZmZm7u7u7u7u7u7u7d3d3d3d3d3d2AAKqqqju7u4kkkLu7uwAzMzMAAABmZmbu7u7u7u7u7u7u3d3d3d3d3d3YAAVVVVHd3dxJJIXd3dm7u7pmZmYAAABmZu7u7u7u7u7u7u7u3d3d3d3d3dgAAqqqqO7u7iSSQu7u7N3d3TMzMwAAABm7u7u7u7u7u7u7u7t3d3d3d3d2AABVVVUd3d3Ekkhd3d2bu7umZmZgAAAA3d3d3d3d3d3d3d3bu7u7u7uwAACqqqo7u7uJJJC7u7s3d3dMzMzAAAAA3d3d3d3d3d3d3d27u7u7u7AAAFVVVR3d3cSSSF3d3Zu7u6ZmZmAAAAAbu7u7u7u7u7u7t3d3d3YAAAKqqqju7u4kkkLu7uzd3d0zMzMAAAAAbu7u7u7u7u7u7t3d3dgAAAVVVVHd3dxJJIXd3dm7u7pmZmYAAAAAG7u7u7u7u7u7d3YAAAAqqqqO7u7iSSQu7u7N3d3TMzMwAAAAABu7u7u7u7u2AAAABVVVUd3d3Ekkhd3d2bu7umZmZgAAAAAAAAAAAAAVVVVHd3dxJJIXd3dm7u7pmZmYAAAAAAAAAAAAAFVVVR3d3cSSSF3d3Zu7u6ZmZmAAAAAAAAAAAAABVVVUd3d3Ekkhd3d2bu7umZmZgAAAAAAAAAAAAAVVVVHd3dxJJIXd3dm7u7pmZmYAAAAAAAAAAAAAFVVVR3d3cSSSF3d3Zu7u6ZmZmAAAAAAAAAAAAABVVVUd3d3Ekkhd3d2bu7umZmZgAAAAAAAAAAAAAVVVVHd3dxJJIXd3dm7u7pmZmYAAAAAAAAAAAAAFVVVR3d3cSSSF3d3Zu7u6ZmZmAAAAAAAAAAAAABVVVUd3d3Ekkhd3d2bu7umZmZgAAAAAAAAAAAAAVVVVHd3dxJJIXd3dm7u7pmZmYAAAAAAAAAAAAAFVVVR3d3cSSSF3d3Zu7u6ZmZmAAAAAAAAAAAAABVVVUd3d3Ekkhd3d2bu7umZmZgAAAAAAAAAAAAAVVVVHd3dxJJIXd3dm7u7pmZmYAAAAAAAAAAAAAFVVVR3d3cSSSF3d3Zu7u6ZmZmAAAAAAAAAAAAABVVVUd3d3Ekkhd3d2bu7umZmZgAAAAAAAAAAAAAVVVVHd3dxJJIXd3dm7u7pmZmYAAAAAAAAAAAAB73ve973ve973ve973ve973ve973ve973ve973ve973vAAAAAAAAAAAAB73ve973ve973ve973ve973ve973ve973ve973ve973vAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" },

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
    pack:"1,294232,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" },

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
    dec:`#zh 第七頁多了一條線。
#en an extra line on slide 7.
P = []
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
    pack:"1,30885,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" },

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
    pack:"8,27599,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" },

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
