// 快速體驗：第零到二章，程式寫好一大半，核心演算法（第零章是那一題教的重點行）挖掉，玩家自己寫那幾行（不是填一個數字或選選項）。
// 資料借正式題目（from）。dec 是畫面上的 decoder，獨佔一行的 {k} 是第 k 個洞，玩家寫的程式會照那一行的縮排放進去；
// enc 是看不到的 encoder，pack 的格式固定，hint 把格式講清楚。
// 快速體驗沒有星數，輸出對了就過關。holes[k].answer 是作者的寫法，refs 是別的寫法，tools/easy_check.py 判定它們都要過關。
const EASY = [
  { id:'e0-1', from:'0-1', name:'第一則訊息', en:'The First Message', limit:5000000,
    hint:{ zh:'整支 decoder 只要一行：把 data 設成左邊那段文字（字串用引號包起來）。',
           en:'The whole decoder is one line: set data to the text on the left (put the string in quotes).' },
    holes:[
      { answer:`data = 'THIS IS GROUND CONTROL. IF YOU CAN READ THIS, YOU ARE READY.'
` },
    ],
    dec:`{0}
`,
    enc:`` },

  { id:'e0-2', from:'0-2', name:'船員名單', en:'The Crew List', limit:5000000,
    hint:{ zh:'下面用了三次 line。寫出 line：那一整排 = 加上換行。\n提示：字串可以乘上次數，換行寫成 \\n。',
           en:'line is used three times below. Write line: the whole row of = plus a newline.\nHint: a string can be multiplied by a count, and a newline is written \\n.' },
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
    hint:{ zh:'s 已經是貨艙編號 n 寫成的字。寫出一行，把「BAY 編號 貨物」加上換行接到 data 後面。\n第 i 個貨艙裝的東西，要怎麼從 bays 拿出來？',
           en:'s already holds the bay number n as text. Write the line that appends "BAY number cargo" plus a newline to data.\nHow do you get what bay i holds out of bays?' },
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
    hint:{ zh:'48 行幾乎一樣，只有排（A–F）和號碼（1–8）在變。\n寫出兩層迴圈，每一行是 PANEL、排、號碼、OK 再換行。',
           en:'48 lines that are almost the same: only the row (A–F) and the number (1–8) change.\nWrite two nested loops; each line is PANEL, row, number, OK and a newline.' },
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
    hint:{ zh:'每一行的時間和風速已經寫好了，最後還差 GO 或 HOLD 和換行。\n看左邊的資料：風速多少以下可以發射？用 if 和 else 寫出來。',
           en:'Each line already has the hour and wind speed; it still needs GO or HOLD and a newline.\nLook at the data: up to what wind speed is launch a GO? Write it with if and else.' },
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
    hint:{ zh:'下面呼叫了六次 tank(k, what)。寫出 tank 的內容：用 return 回傳一行「TANK k: what: FULL」加上換行。',
           en:'tank(k, what) is called six times below. Write its body: return one line "TANK k: what: FULL" plus a newline.' },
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
    hint:{ zh:'encoder 已經寫好了：pack 先用 10 bits 寫長度，再把每個字的編號寫成 5 bits。\n寫出 decoder 的核心：用 read 讀出長度，再一個一個讀出每個字放進 data。',
           en:'The encoder is given: the pack holds the length in 10 bits, then each character\'s number in 5 bits.\nWrite the core of the decoder: read the length with read, then read each character into data.' },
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
    hint:{ zh:'10 和 LIFTOFF 已經寫好了，中間是 9 倒數到 1。\n寫出這個迴圈。range 可以倒著數嗎？',
           en:'10 and LIFTOFF are written already; in between, count down from 9 to 1.\nWrite the loop. Can range count backwards?' },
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
    hint:{ zh:'pack 裡先是 5 bits 的字母編號（A 是 0），再來 11 bits 是字母重複幾次。\n整支 decoder 由你寫：讀出這兩個數，做出 data（一串一樣的字母）。',
           en:'The pack holds a 5-bit letter number (A is 0), then 11 bits for how many times it repeats.\nWrite the whole decoder: read both numbers and build data (one letter, repeated).' },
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
    dec:`{0}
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
    hint:{ zh:'pack：4 bits 是一圈有幾顆星 m，接著 m 個 5 bits 的字母，最後 7 bits 是轉了幾圈。\n整支 decoder 由你寫。一圈看到的星星，要怎麼變成整筆資料？',
           en:'The pack: 4 bits for how many stars one turn shows (m), then m letters of 5 bits each, then 7 bits for how many turns.\nWrite the whole decoder. How does one turn of stars become the whole report?' },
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
    hint:{ zh:'已經有 prime(n)（質數回傳 1）和 f(n)（把 n 的每一位數放進 data）。\npack：20 bits 是起點，12 bits 是從起點往後看幾個整數。\n寫出主迴圈：哪些數要寫出來？數字之間放一個空格（符號 10）。',
           en:'prime(n) (returns 1 for a prime) and f(n) (appends the digits of n to data) are given.\nThe pack: 20 bits for the starting number, 12 bits for how many integers to look at from there.\nWrite the main loop: which numbers get written out? Put a space (symbol 10) between numbers.' },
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
    hint:{ zh:'已經有月份 mon、月初餘額 bal、日期 day；下面那行會把 day、it、amt、bal 印成表格的一列。\n每一列的 pack：2 bits 是離上一筆隔幾天，3 bits 是項目 it（0 薪水 +45000、1 房租 −12000，其他是花費），花費再接 10 bits 金額。\n寫出一列：餘額沒有存在 pack 裡，要怎麼算出來？',
           en:'mon, the opening balance bal and day are given; the line below prints day, it, amt and bal as one row.\nPer row the pack has 2 bits for days since the last entry and 3 bits for the item it (0 salary +45000, 1 rent −12000, anything else is an expense), and an expense adds 10 bits for the amount.\nWrite one row. The balance is not in the pack: how do you get it?' },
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
    hint:{ zh:'已經有 n×n 的表 g（一開始全是 0）、位置 x, y 和方向 dx, dy（先往右）。\n你要把 1 到 n×n 依序填進 g[y * n + x]，下面會把 g 印成表。\n看左邊的資料：數字是怎麼走的？走到底的時候往哪邊轉？',
           en:'An n×n grid g (all zeros), a position x, y and a direction dx, dy (heading right) are given.\nFill 1 to n×n into g[y * n + x] in order; the code below prints g.\nLook at the data: how do the numbers walk? Which way do they turn at a dead end?' },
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
    hint:{ zh:'已經有寬 W、高 H，和這一張的細胞 b（b[y * W + x] 是 1 就是活的）；上面已經把這一張印出來了。\n你要算出下一張，最後放回 b。\n前後兩張比一比：一個格子什麼時候會活，什麼時候會死？周圍八格各有幾個活的？',
           en:'The width W, height H and this snapshot b (b[y * W + x] is 1 for a live cell) are given; the code above already printed it.\nCompute the next snapshot and put it back in b.\nCompare two snapshots: when does a cell live, when does it die? How many of its eight neighbours are alive?' },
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
    hint:{ zh:'每一筆的 id 由 step(x) 一步一步產生：記錄第一行就說了，產生器是 xorshift32。\n寫出 step 的內容：把 32 位元的 x 往前推一步（最後 return x 已經寫好）。\n提示：xorshift32 是三次「x 和自己位移後的值做 xor」，左移的結果要用 & 4294967295 留在 32 位元。',
           en:'Each id comes from step(x), one step at a time. The first log line names the generator: xorshift32.\nWrite the body of step: advance the 32-bit x by one step (return x is already there).\nHint: xorshift32 is three rounds of "xor x with a shifted copy of itself"; keep left shifts within 32 bits with & 4294967295.' },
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
    hint:{ zh:'已經有 bar(p)（印出進度 p 成的那一行）、warn()（印出 retry 那一行），時間 t 會在印的時候用到。\n每個套件的 pack：1 bit 表示有沒有中斷，有的話 4 bits 是在第幾成中斷；每印一行前，2 bits 是過了幾秒；中斷那一行也是。\n寫出一個套件從 1 成跑到 10 成的過程：中斷之後要從哪裡重來？',
           en:'bar(p) (prints the line for progress p tenths) and warn() (prints the retry line) are given; both use the time t.\nPer package the pack has 1 bit for whether the download breaks, and if so 4 bits for the tenth where it breaks; before each printed line, 2 bits for the seconds that passed, the retry line included.\nWrite one package running from 1 to 10 tenths. After a break, where does it start again?' },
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

  { id:'e1-9', from:'1-9', name:'圓周率背誦大賽', en:'The Pi Recitation Contest', limit:400000,
    hint:{ zh:'p 是 10 的 1010 次方，下面用 n = 16 * f(5) - 4 * f(239) 算出 π × p，再一位一位印出來。\n寫出 f(x)：回傳 p × arctan(1/x)，只用整數。\n提示：arctan(1/x) = 1/x − 1/(3x³) + 1/(5x⁵) − …，每一項都比前一項小 x² 倍。',
           en:'p is 10 to the 1010th; below, n = 16 * f(5) - 4 * f(239) gives π × p, printed digit by digit.\nWrite f(x): return p × arctan(1/x) using whole numbers only.\nHint: arctan(1/x) = 1/x − 1/(3x³) + 1/(5x⁵) − …, each term x² times smaller than the last.' },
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
    hint:{ zh:'pack 裡是 1200 個 5 bits 的數，每個數就是一個符號的編號。\n整支 decoder 由你寫。這份資料有規律可以省嗎？',
           en:'The pack holds 1200 numbers of 5 bits, each one a symbol number.\nWrite the whole decoder. Is there any pattern here to save on?' },
    holes:[
      { answer:`data = []
for i in range(1200):
    data.append(read(5))
` },
    ],
    dec:`{0}
`,
    enc:`def put(p, v, w):
    for i in range(w):
        p.append(v >> (w - 1 - i) & 1)
pack = []
for c in data:
    put(pack, c, 5)
` },

  { id:'e1-11', from:'1-11', name:'生日快樂', en:'Happy Birthday', limit:1000000,
    hint:{ zh:'已經有 line(年, 月, 日, 名字第一個字, 第二個字, 歲數)，會印出一行生日快樂。\npack：6 bits 是幾年、11 bits 是第一年；2 bits 是有幾個家人，每人 4 bits 月、5 bits 日、兩個 5 bits 名字縮寫、6 bits 是第一年的歲數。\n寫出整份：每過一年，哪些東西會變？',
           en:'line(year, month, day, initial 1, initial 2, age) is given and prints one birthday line.\nThe pack: 6 bits for the number of years, 11 bits for the first year; 2 bits for how many family members, each with 4 bits month, 5 bits day, two 5-bit initials and 6 bits for the age in the first year.\nWrite the whole thing. What changes from one year to the next?' },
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
    hint:{ zh:'pack：8 個 5 bits 的字母（這個頻道用到的字母表），11 bits 是長度，接著每個字 3 bits。\n寫出整份 decoder：3 bits 只分得出 8 種，要怎麼還原成字母？',
           en:'The pack: 8 letters of 5 bits (the letters this channel uses), 11 bits for the length, then 3 bits per letter.\nWrite the whole decoder. 3 bits only tell 8 things apart: how do they turn back into letters?' },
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
    hint:{ zh:'上面已經用 LZ 解出附件的原始位元組 txt（長度 n，是 3 的倍數），B 是 base64 的 64 個字。\n寫出 base64：每 3 個位元組變成 4 個字。\n3 × 8 = 4 × 6：24 個 bits 要怎麼切成四段 6 bits？',
           en:'Above, LZ already unpacked the attachment into the raw bytes txt (length n, a multiple of 3), and B holds the 64 base64 characters.\nWrite the base64 step: every 3 bytes become 4 characters.\n3 × 8 = 4 × 6: how do you cut 24 bits into four 6-bit pieces?' },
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
    hint:{ zh:'已經有招牌的寬度 n；每一列寫完會自動換行。\n每一列的 pack：一段一段 5 bits 的長度，第一段是空白、下一段是 #，輪流，加起來剛好 n。每段畫出來是長度的 3 倍寬。\n寫出一列。空白是符號 1，# 是符號 2。',
           en:'The sign width n is given; each row ends with a newline for you.\nPer row the pack has a run of 5-bit lengths: the first run is spaces, the next #, taking turns, adding up to exactly n. Each run is drawn 3 times as wide as its length.\nWrite one row. Space is symbol 1, # is symbol 2.' },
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
    hint:{ zh:'每個區的數量在 pack 裡是 17 bits 的二進位數。\n寫出一個區：讀出數字，用十進位一位一位寫出來，區與區之間換行。\n換行是符號 0，數字 d 是符號 d + 1。最高位數要從哪一位開始？',
           en:'Each zone\'s count is a 17-bit binary number in the pack.\nWrite one zone: read the number and write it out in decimal, digit by digit, with a newline between zones.\nNewline is symbol 0, digit d is symbol d + 1. Which place does the top digit start at?' },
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
    hint:{ zh:'已經有每個字的碼長 L[i]（40 種字）。函式庫的 huffman(c, s) 要兩樣東西：c[l] 是長度 l 的碼有幾個，s 是所有字照碼長由短到長排好（一樣長的照編號）。\n寫出 c 和 s，下面就會用 huffman(c, s) 一個字一個字解出來。',
           en:'The code length L[i] of each of the 40 characters is given. The library\'s huffman(c, s) needs two things: c[l], how many codes have length l, and s, every character sorted by code length, shortest first (ties by number).\nBuild c and s; below, huffman(c, s) decodes one character at a time.' },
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
    hint:{ zh:'已經有常用字表 t（32 個字，每個字是 9 bits 的編號）。\n每個字的 pack：1 bit 表示是不是常用字；是的話 5 bits 查 t，不是的話直接 9 bits。最前面 11 bits 是總字數。\n寫出整段解碼。',
           en:'The common-word table t is given (32 characters, each a 9-bit number).\nPer character the pack has 1 bit for whether it is common; if so, 5 bits look it up in t, otherwise 9 bits give it directly. 11 bits up front give the count.\nWrite the decoding loop.' },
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
    hint:{ zh:'pack：10 bits 是地震次數；每次地震前的空檔（幾個 .）用 Rice 碼存：先是幾個 1 再一個 0（q 個 1），再接 5 bits 的 r，空檔 = q × 32 + r。\n寫出整份：每次地震是空檔個 . 再一個 E。\n（函式庫的 rice(5) 就是這樣讀的，也可以自己寫。）',
           en:'The pack: 10 bits for the number of quakes; the quiet gap before each (how many dots) is a Rice code: some 1s ended by a 0 (q ones), then 5 bits r, and the gap is q × 32 + r.\nWrite the whole thing: each quake is that many dots, then an E.\n(The library\'s rice(5) reads exactly this; you can also write it yourself.)' },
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
    hint:{ zh:'已經有 inp(w)（讀 w bits）和 pr(x)（寫出 x 的十進位）。\n每一筆的 pack：x − 1 的商 q = (x − 1) // 4 用一元碼存（q 個 1 再一個 0），餘數用 2 bits。\n寫出一筆：還原 x，用 pr 寫出來，筆與筆之間換行（符號 0）。',
           en:'inp(w) (reads w bits) and pr(x) (writes x in decimal) are given.\nPer entry the pack stores q = (x − 1) // 4 in unary (q ones, then a 0), then the remainder in 2 bits.\nWrite one entry: rebuild x, write it with pr, and put a newline (symbol 0) between entries.' },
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
    hint:{ zh:'已經有 inp(w)、pr(x)，名字已經寫好了。\n號碼那一段的 pack：6 bits 是第一個號碼，4 bits 是有幾個；之後每個號碼存「比前一個大多少再減 1」：先 4 bits，後面每個 1 bit 的 1 再加 16，讀到 0 停。\n寫出號碼：號碼之間是「, 」（符號 2、1）。',
           en:'inp(w) and pr(x) are given, and the name is already written.\nFor the numbers the pack has 6 bits for the first one and 4 bits for how many; each later number stores how much bigger it is than the one before, minus 1: 4 bits, then each 1 bit adds 16, stopping at a 0.\nWrite the numbers, separated by ", " (symbols 2, 1).' },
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
    hint:{ zh:'已經有 L(訊息)（印出時間和套件名）、bar(q)（印出進度 q 成那一行），f 是這個套件在第幾成中斷（0 是不中斷）。\n每印一行前的 pack：1 bit 表示時間有沒有變，有的話 5 bits 是多了幾秒再減 1。每行結尾是換行（符號 0）。\n寫出從 1 成跑到 10 成的過程：中斷那一行印 WARN retry，之後從 1 成重來，而且只會斷一次。',
           en:'L(message) (prints the time and package name) and bar(q) (prints the line for q tenths) are given, and f is the tenth where this package breaks (0 for never).\nBefore each printed line the pack has 1 bit for whether the clock moved, and if so 5 bits for the seconds, minus 1. Each line ends with a newline (symbol 0).\nWrite the run from 1 to 10 tenths: the break prints WARN retry, starts again at 1 tenth, and only happens once.' },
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
    hint:{ zh:'已經有講義的長度 n。\n每一步的 pack：1 bit 旗標；1 表示「往回 10 bits 那麼遠，複製 6 bits + 3 那麼長」，0 表示接著 6 bits 的一個字。\n寫出解碼迴圈。往回複製的時候，複製的範圍可以蓋到正在寫的地方嗎？',
           en:'The handout length n is given.\nEach step of the pack has a 1-bit flag: 1 means "go back (10 bits) and copy (6 bits + 3) characters", 0 means a single 6-bit character follows.\nWrite the decoding loop. When copying, can the copied stretch run into what you are writing right now?' },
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
    hint:{ zh:'V 是 [回合, 血量, 金幣, x, y]，n 是道具數，都已經讀好了第一回合；下面會把 V 和 n 印成存檔。\n第二回合起，每回合的 pack：1 bit 選 x 或 y、1 bit 加一或減一；然後三個 1 bit 旗標，依序是掉血（再 4 bits 掉多少）、拿錢（再 5 bits 拿多少）、多一個道具。\n寫出一回合的變化。',
           en:'V is [turn, hp, gold, x, y] and n is the item count, already read for the first turn; the code below prints V and n as a save.\nFrom the second turn on, each turn the pack has 1 bit choosing x or y and 1 bit for +1 or −1, then three 1-bit flags: HP lost (4 more bits for how much), gold gained (5 more bits), one more item.\nWrite one turn\'s changes.' },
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
    hint:{ zh:'已經有 Huffman 碼表 C, S；huffman(C, S) 解出下一個字。b 是到目前為止的文字。\n每封信是一串 huffman 字：一般的字直接接上；\\t 表示「往回 10 bits 那麼遠、複製 6 bits + 4 那麼長」；\\r 表示這封信結束。\n寫出一封信。第二封可以抄第一封嗎？',
           en:'The Huffman tables C, S are given; huffman(C, S) decodes the next character. b is the text so far.\nEach letter is a run of huffman characters: ordinary ones are appended; \\t means "go back (10 bits) and copy (6 bits + 4) characters"; \\r ends the letter.\nWrite one letter. Can the second letter copy from the first?' },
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
    hint:{ zh:'上面是算術解碼器：c 是計數，給了「0 出現 c[h] 次、1 出現 c[h + 1] 次」，就會解出下一個 bit s。\n① 選這一個 bit 用哪一組計數 h（0 或 2）；② 解出 s 之後更新計數。\n看左邊的資料：每 100 個裡面，哪幾個特別容易是 F？',
           en:'Above is an arithmetic decoder: c holds counts; given "0 seen c[h] times, 1 seen c[h + 1] times" it decodes the next bit s.\n① Pick which pair of counts h (0 or 2) this bit uses; ② update the counts once s is known.\nLook at the data: in every 100, which ones are especially likely to be F?' },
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
    hint:{ zh:'上面是算術解碼器：c 是四種符號的計數，total 是總和，v 落在 0 到 total − 1 之間。\n符號照 0, 1, 2, 3 排，各佔 c[s] 那麼寬。\n寫出：找出 v 落在哪個符號 s，放進 data；把區間 [low, high] 縮到那一段；計數加 4，加之前的 total 超過 126 就全部減半（(c + 1) // 2）。',
           en:'Above is an arithmetic decoder: c holds counts for four symbols, total is their sum, and v lands somewhere from 0 to total − 1.\nSymbols sit in order 0, 1, 2, 3, each c[s] wide.\nWrite it: find the symbol s that v lands in and append it; shrink [low, high] to that slice; add 4 to its count, and when total (before adding) is over 126, halve every count ((c + 1) // 2).' },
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
    hint:{ zh:'上面是算術解碼器；T 是 43 × 43 的計數表，每個符號的權重是 T[base + s] * 24 + 1。\n① 選這個字用哪一列計數 base，並算出 total（43 個權重的總和）；② 解出 s 之後更新計數。\n日文羅馬拼音裡，下一個字母跟什麼最有關？',
           en:'Above is an arithmetic decoder; T is a 43 × 43 count table, and each symbol weighs T[base + s] * 24 + 1.\n① Pick which row base this character uses and compute total (the sum of the 43 weights); ② update the counts once s is known.\nIn romanized Japanese, what does the next letter depend on most?' },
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
    hint:{ zh:'已經有第一次收到的雜訊 R（1348 個 3 bits 的字，查 T 變成字母），i 是寫到 R 的第幾個。\n每個改動的 pack：11 bits 是位置 p，2 bits 是種類 o（0 換掉、1 插入、2 刪除），換掉和插入再接 3 bits 的新字。最前面 6 bits 是改動數。\n寫出改動：先把 p 之前的照抄。結尾剩下的會幫你抄完。',
           en:'The first copy of the noise R is given (1348 values of 3 bits, looked up in T for letters), and i is how far into R you have written.\nEach edit in the pack has 11 bits for the position p and 2 bits for the kind o (0 replace, 1 insert, 2 delete); replace and insert add a 3-bit new value. 6 bits up front give the number of edits.\nWrite the edits: copy everything before p first. The rest at the end is copied for you.' },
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
    hint:{ zh:'已經有 Huffman 碼表 Q, R（huffman(Q, R) 解出下一個字母），w 記著上一個字。\n每個字的 pack：先是 rice(1)，表示和上一個字開頭有幾個字母一樣，再一個一個 huffman 字母直到換行。\n寫出一個字。字典照字母排序，相鄰的字開頭常常一樣。',
           en:'The Huffman tables Q, R are given (huffman(Q, R) decodes the next letter), and w keeps the previous word.\nPer word the pack has rice(1) for how many leading letters it shares with the previous word, then huffman letters up to a newline.\nWrite one word. The list is sorted, so neighbours often start the same way.' },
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
    hint:{ zh:'pack 前 350 bits 是字型：第 g 個字的第 r 列第 c 行在 pack[35 * g + 5 * r + c]（5 × 7 點陣）。\n已經有放大倍數 sx（橫）、sy（直）、斜度 sl（每 sl 列往左移一格）、字的編號 L、總高度 H、最大的移動量 S。\n寫出第 y 列：左邊先空幾格、每個字 5 格加 1 格間隔、每格寫 sx 次。右邊的空白和換行已經寫好。',
           en:'The first 350 bits of the pack are the font: row r, column c of glyph g is pack[35 * g + 5 * r + c] (a 5 × 7 grid).\nGiven: the scale sx (across) and sy (down), the slant sl (shift one left every sl rows), the glyph numbers L, the height H and the biggest shift S.\nWrite row y: some spaces on the left, then for each glyph 5 cells plus 1 gap, each cell written sx times. The right padding and newline are done for you.' },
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
    hint:{ zh:'這是資料夾裡一份清單的一行：名字已經用 huffman 寫好了。\npack：rice(1) + 2 是這行有幾個數；每個數存「比前一個大多少再減 1」，用 rice(4)，第一個是從 0 算。\n寫出這些數，數之間是「, 」（符號 3、1），num(v) 會寫出十進位。',
           en:'This is one line of a list in the folder; the name is already written with huffman.\nThe pack: rice(1) + 2 says how many numbers the line has; each number stores how much bigger it is than the last, minus 1, as rice(4), the first one counting from 0.\nWrite the numbers, separated by ", " (symbols 3, 1); num(v) writes one in decimal.' },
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
    hint:{ zh:'已經有每個位元組 b 的碼長 L[b]（0 表示沒用到），put(v, w) 把 v 寫成 w 個 bits 放進 data。\n你要做出 canonical Huffman 碼：照碼長由短到長、一樣長照 b 的大小，依序配碼，存進 C[b]；同時記 Q[e]（長度 e 有幾個）、R（照順序的 b），每配一個就 put(b, 8)、put(e, 5)。\n下一個碼是怎麼從上一個碼算出來的？',
           en:'The code length L[b] of each byte b is given (0 when unused), and put(v, w) writes v as w bits into data.\nBuild the canonical Huffman code: by length, shortest first, ties by b, assign codes in order into C[b]; also keep Q[e] (how many have length e) and R (the bytes in order), and for each one put(b, 8) and put(e, 5).\nHow is each code worked out from the one before?' },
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

];

// 把玩家寫的程式放進洞：洞那一行的縮排加到每一行前面（空行不加）
const easyFill = (L, fill, key) => L[key].replace(/^( *)\{(\d)\}$/gm, (_, ind, k) =>
  (fill[k] ?? '').replace(/\s+$/, '').split('\n').map(l => l.trim() ? ind + l : l).join('\n'));
