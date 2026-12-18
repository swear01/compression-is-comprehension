// 說明書。解鎖條件：open = 某一章打開時一起打開（跟著章節門檻走，改門檻不用改這裡）、cleared = 過關（拿到一星）的題數、stars = 總星數、level = 過了某一題、chapter = 某一章一般題全部過關。
// quick = 只在快速體驗列出。現成的函式一開始全部能用；huffman、rice、gamma、copy 的說明頁和第二章一起打開。價錢見 engine.py 的 LIBSRC／LIBCOST。
// 說明書的圖：直接產生 inline SVG，顏色跟著頁面的 CSS 變數走。
const FIG = {
  screen(l) {
    const T = l === 'zh'
      ? { name:'← 題名', run:'結果與星星', area:'程式', bits:'每行 bits' }
      : { name:'← level', run:'result and stars', area:'program', bits:'bits per line' };
    return `<svg viewBox="0 0 560 270" width="560">
<rect x="0.5" y="0.5" width="559" height="269"/>
<line x1="0" y1="28" x2="560" y2="28"/><line x1="0" y1="240" x2="560" y2="240"/>
<line x1="190" y1="28" x2="190" y2="240"/><line x1="440" y1="28" x2="440" y2="240"/>
<line x1="0" y1="52" x2="440" y2="52"/><line x1="0" y1="74" x2="190" y2="74"/><line x1="395" y1="52" x2="395" y2="240"/>
<text x="10" y="19">${T.name}</text><text x="550" y="19" text-anchor="end" class="hi">guide</text>
<text x="48" y="45" text-anchor="middle" class="hi">data</text><text x="142" y="45" text-anchor="middle">symbols</text>
<text x="18" y="68">1</text><text x="48" y="68">2</text><text x="78" y="68">3</text>
<text x="232" y="45" text-anchor="middle">encoder</text><text x="315" y="45" text-anchor="middle" class="hi">decoder</text><text x="400" y="45" text-anchor="middle">pack</text>
<text x="95" y="160" text-anchor="middle" class="gold">data</text>
<text x="292" y="150" text-anchor="middle" class="gold">${T.area}</text>
<text x="417" y="150" text-anchor="middle" font-size="11">${T.bits.split(' ').map((w, i) => `<tspan x="417" dy="${i ? 13 : 0}">${w}</tspan>`).join('')}</text>
<text x="452" y="50" class="gold">size</text><text x="452" y="110" class="gold">targets</text><text x="452" y="170" class="gold">steps</text>
<text x="452" y="128">★ ★★ ★★★</text><text x="452" y="146">raw</text><text x="452" y="188">limit</text>
<text x="10" y="259">${T.run}</text><text x="500" y="259" text-anchor="end">best</text><text x="550" y="259" text-anchor="end" class="hi">run</text>
</svg>`;
  },
  // 一排 bits；groups 是 [長度, 說明]，一組一行往下排；cursor 為 true 時在最後標出 p[0]
  bits(b, groups, cursor) {
    const w = 26, x0 = 4, y0 = cursor ? 22 : 4, n = groups.reduce((s, g) => s + g[0], 0);
    let s = '', at = 0;
    [...b].forEach((c, i) => s += `<rect x="${x0 + i * w + .5}" y="${y0 + .5}" width="${w}" height="${w}"${i < n ? ' class="on"' : ''}/>`
      + `<text x="${x0 + i * w + w / 2}" y="${y0 + 18}" text-anchor="middle" class="${i < n ? 'hi' : ''}">${c}</text>`);
    groups.forEach(([len, label], k) => {
      const a = x0 + at * w + 3, z = x0 + (at + len) * w - 3, y = y0 + w + 12 + k * 22;
      s += `<path d="M${a} ${y - 6}V${y}H${z}V${y - 6}"/><text x="${z + 8}" y="${y + 4}" class="gold">${label}</text>`;
      at += len;
    });
    const h = y0 + w + 12 + groups.length * 22;
    if (cursor) { const x = x0 + n * w + w / 2; s += `<text x="${x + 5}" y="${y0 - 6}" text-anchor="end">p[0] ↓</text>`; }
    return `<svg viewBox="0 0 ${x0 * 2 + b.length * w + 150} ${h}" width="${x0 * 2 + b.length * w + 150}">${s}</svg>`;
  },
  // A=0 B=10 C=110 D=111 的樹，左邊標出每一層對應的 c[L]
  tree(l) {
    const node = (x, y) => `<circle cx="${x}" cy="${y}" r="4" class="dim"/>`, leaf = (x, y, ch, code) => `<text x="${x}" y="${y + 5}" text-anchor="middle" class="gold">${ch}</text><text x="${x}" y="${y + 22}" text-anchor="middle">${code}</text>`;
    const edge = (x1, y1, x2, y2, bit) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2 - 10}" class="dim"/><text x="${(x1 + x2) / 2 + (bit === '0' ? -10 : 10)}" y="${(y1 + y2) / 2}" text-anchor="middle">${bit}</text>`;
    const lv = (y, L, n) => `<text x="0" y="${y + 5}">c[${L}] = ${n}</text>`;
    return `<svg viewBox="0 0 440 200" width="440">
${node(230, 16)}${edge(230, 16, 160, 66, '0')}${edge(230, 16, 300, 66, '1')}${leaf(160, 66, 'A', '0')}${node(300, 66)}
${edge(300, 66, 240, 116, '0')}${edge(300, 66, 360, 116, '1')}${leaf(240, 116, 'B', '10')}${node(360, 116)}
${edge(360, 116, 310, 166, '0')}${edge(360, 116, 410, 166, '1')}${leaf(310, 166, 'C', '110')}${leaf(410, 166, 'D', '111')}
${lv(66, 1, 1)}${lv(116, 2, 1)}${lv(166, 3, 2)}
</svg>`;
  },
  // copy(data, 2, 5)：每一格都抄往回第 2 格
  copy() {
    const w = 34, x0 = 4, y0 = 40, v = [0, 1, 0, 1, 0, 1, 0];
    let s = '';
    v.forEach((c, i) => {
      const x = x0 + i * w, cls = i < 2 ? '' : ' class="on"';
      s += `<rect x="${x + .5}" y="${y0 + .5}" width="${w - 6}" height="26"${cls}/><text x="${x + (w - 6) / 2}" y="${y0 + 18}" text-anchor="middle" class="${i < 2 ? 'hi' : 'gold'}">${c}</text>`;
      if (i >= 2) { const a = x0 + (i - 2) * w + (w - 6) / 2, b = x + (w - 6) / 2; s += `<path d="M${a} ${y0 - 2}Q${(a + b) / 2} ${y0 - 30} ${b - 3} ${y0 - 4}" class="on"/>`; }
    });
    return `<svg viewBox="0 0 ${x0 * 2 + v.length * w} ${y0 + 32}" width="${x0 * 2 + v.length * w}">${s}</svg>`;
  },
};

const GUIDE = [
  { id:'screen', group:{ zh:'基本', en:'Basics' },
    zh:{ title:'畫面', body:`
${FIG.screen('zh')}
<p><b>data</b>：這一題要送出去的資料。按下 run 之後，你還原的結果會疊在上面：一樣的字變金色，少掉的是紅字加刪除線，多出來的是紅底。</p>
<p><b>symbols</b>：這一題用到的符號。符號表是免費的。</p>
<p><b>encoder</b>：把 data 變成 pack 的程式。不算錢，可以不寫。</p>
<p><b>decoder</b>：把 pack 還原成 data 的程式。要算錢，右邊的數字是每一行花了幾 bits。</p>
<p><b>pack</b>：壓縮後的資料。可以手寫（照 UTF-8 算，每個 byte 8 bits：英文字母 8，多數中文字 24），也可以讓 encoder 產生 0 和 1（每個 1 bit）。</p>
<p><b>size</b> 是 decoder 加 pack，也就是你的分數。<b>targets</b> 是一到三星的門檻，<b>raw</b> 是完全不壓的大小。</p>
<p><b>steps</b> 是 decoder 跑了幾步，不能超過 <b>limit</b>。</p>
<p>現在的程式不是你最好的那一版時，run 旁邊會出現 <b>best</b>，按下去載回最好的解；原本寫到一半的會留著，按 <b>draft</b> 換回來。</p>
<p>有好幾筆 data 的題目，data 上面那排數字切換第幾筆。decoder 只有一支，每一筆各跑一次；每一筆的 pack 不同。</p>` },
    en:{ title:'The screen', body:`
${FIG.screen('en')}
<p><b>data</b>: what this level has to send. After you press run, your result is laid over it: matching characters turn gold, missing ones are struck through in red, extra ones get a red background.</p>
<p><b>symbols</b>: the symbols this level uses. The symbol table is free.</p>
<p><b>encoder</b>: a program that turns data into a pack. It costs nothing and is optional.</p>
<p><b>decoder</b>: a program that turns the pack back into data. It is paid for; the numbers on the right are the bits each line costs.</p>
<p><b>pack</b>: the compressed data. Type it by hand (counted in UTF-8, 8 bits per byte: 8 for a letter, 24 for most Chinese characters) or have the encoder produce 0s and 1s (1 bit each).</p>
<p><b>size</b> is decoder plus pack: your score. <b>targets</b> are the one- to three-star marks; <b>raw</b> is the size with no compression at all.</p>
<p><b>steps</b> counts how long the decoder ran; it must stay under <b>limit</b>.</p>
<p>When your current code isn't your best version, <b>best</b> appears next to run and loads your best solution; what you were writing is kept, and <b>draft</b> brings it back.</p>
<p>When a level has several data sets, the numbers above data switch between them. There is one decoder, run once per set; each set has its own pack.</p>` } },

  { id:'quick', quick:true,
    zh:{ title:'快速體驗', body:`
<p>框裡的程式空著，換你寫；框外的已經寫好，不能改。</p>
<p>框底下淡淡的底線是作者自己寫了幾行、每行大約多長，只是參考，寫長寫短都可以。</p>
<p>pack 不用手寫。有 encoder 的題目，pack 由寫好的 encoder 產生，在 encoder 分頁看得到它怎麼做。</p>
<p>不算星星，輸出符合這一題的要求就過關。</p>` },
    en:{ title:'Quick play', body:`
<p>The lines in the boxes are blank for you to write; everything outside the boxes is already written and can't be changed.</p>
<p>The faint lines under a box show how many lines the author wrote there and about how long each one was. They are only a hint: write as much or as little as you need.</p>
<p>There is no pack to type. Where a level has an encoder, it is already written and produces the pack; the encoder tab shows how.</p>
<p>There are no stars: the level is cleared once your output meets its requirements.</p>` } },

  { id:'size',
    zh:{ title:'大小怎麼算', body:`
<p>decoder 不是照字數算，而是照程式的結構算：每個敘述、運算、名字、數字都有自己的價錢。空白、縮排、名字取多長都不影響。</p>
<p>常用的東西便宜：一個 for 3 bits，一個 + 2 bits。名字第一次出現比較貴，之後用越多次越划算。數字大約是位數的兩倍：7 是 7 bits，1000 是 19 bits。字串裡每個字的價錢和 data 的一個字一樣（圖片題沒有符號表，一個字 8 bits）。</p>
<p>手寫的 pack 照 UTF-8 算，每個 byte 8 bits：英文字母 8，多數中文字 24。encoder 產生的 pack 見 encoder 那一頁。</p>
<p>一星：用上一個基本的壓縮方法。二星：用對方法。三星：作者找到的最好的解，容許多一點點（約 5%，最少 32 bits）。</p>` },
    en:{ title:'How size is counted', body:`
<p>The decoder isn't priced by its characters but by its structure: every statement, operator, name and number has a price. Spaces, indentation and name length don't matter.</p>
<p>Common things are cheap: a for is 3 bits, a + is 2. A name costs more the first time and gets cheaper the more you reuse it. A number costs about twice its bit length: 7 is 7 bits, 1000 is 19. Each character in a string costs the same as one character of data (8 bits on picture levels, which have no symbol table).</p>
<p>A hand-typed pack is counted in UTF-8, 8 bits per byte: 8 for a letter, 24 for most Chinese characters. For an encoder's pack, see the encoder page.</p>
<p>One star: a basic compression method. Two stars: the right method. Three stars: the best solution the author found, with a little room to spare (about 5%, at least 32 bits).</p>` } },

  { id:'steps',
    zh:{ title:'步數', body:`
<p>每執行一行算 1 步，每做一次算術或位元運算再加 1 步（比大小不另外算）；數字很大時，每 64 bits 再多 1 步。很長的 list 或字串也一樣：接起來（+）、重複（*）每 64 個元素多 1 步；in、==、max、min 這種要一個一個比的，每 16 個元素多 1 步。</p>
<p>上限是為了擋掉「把整份資料當成一個超大整數來算」這種萬用解，一般的寫法碰不到。有好幾筆 data 的題目，是所有筆加起來算。</p>
<p>encoder 也有上限，但寬得多（圖片和影片題的 steps 底下寫著 enc limit），可以放心慢慢找最好的壓法。</p>` },
    en:{ title:'Steps', body:`
<p>Each line executed is 1 step and each arithmetic or bit operation adds 1 more (comparisons are free); very large numbers add 1 step per 64 bits. Long lists and strings too: joining (+) or repeating (*) adds 1 step per 64 elements, and anything that compares them one by one (in, ==, max, min) adds 1 step per 16 elements.</p>
<p>The limit is there to stop catch-all solutions that treat the whole data as one huge integer. Ordinary programs never get near it. With several data sets, the steps of all of them are added up.</p>
<p>The encoder has a limit too, but a much wider one (picture and video levels show it under steps as enc limit), so it can take its time searching for the best packing.</p>` } },

  { id:'write', group:{ zh:'寫程式', en:'Programming' },
    zh:{ title:'第一支 decoder', body:`
<p>程式碼就是 Python 的一小部分。沒寫過 Python 也沒關係，接下來幾頁從頭教。</p>
<p>decoder 跑完時，要留下一個叫 <b>data</b> 的變數，內容和這一題的 data 一模一樣。最簡單的寫法是直接抄一遍：</p>
<pre>data = 'HELLO'</pre>
<p>如果目標是 HELLO，這樣就能過關，但沒有壓縮。要變小，就把資訊放進 <b>pack</b>，讓 decoder 去讀它。</p>
<p>手寫的 pack 是一段文字，decoder 拿到的是字串。例如 pack 寫 <b>937</b>：</p>
<pre>data = 'A' * int(pack)</pre>
<p>int() 把文字「937」變成數字 937，'A' * 937 就是 937 個 A。</p>
<p>int 也能讀別的進位，第二個數字寫幾進位：int('101', 2) 是 5，int('ff', 16) 是 255。最多到 36 進位，0–9 後面接 a–z。</p>
<p>有好幾筆 data 時，decoder 對每一筆各跑一次，它不知道現在是第幾筆，只看得到這一筆的 pack。所以 decoder 寫的是「怎麼解」，pack 放的是「這一筆有什麼不同」。手寫的 pack 一行一筆；最前面多一行是每一筆都會讀到的共用部分，可以空著。</p>` },
    en:{ title:'Your first decoder', body:`
<p>The code is just a small part of Python. If you have never written Python, the next few pages teach it from the start.</p>
<p>When the decoder finishes, it must leave a variable called <b>data</b> that is exactly this level's data. The simplest way is to copy it out:</p>
<pre>data = 'HELLO'</pre>
<p>If the target were HELLO, this would pass without compressing anything. To get smaller, put the information in the <b>pack</b> and have the decoder read it.</p>
<p>A hand-typed pack is text, and the decoder gets it as a string. Say the pack is <b>937</b>:</p>
<pre>data = 'A' * int(pack)</pre>
<p>int() turns the text "937" into the number 937, and 'A' * 937 is 937 A's.</p>
<p>int can also read other bases; the second number says which: int('101', 2) is 5 and int('ff', 16) is 255. Bases go up to 36, with a–z after 0–9.</p>
<p>With several data sets, the decoder runs once per set. It doesn't know which set it is on; it only sees that set's pack. So the decoder says how to decode, and the pack says what is different about each set. A hand-typed pack has one line per set, after a first line that every set reads; that first line may be empty.</p>` } },

  { id:'values',
    zh:{ title:'數字、字串、變數', body:`
<p><b>=</b> 把右邊的值存進左邊的名字：</p>
<pre>n = 3
s = 'AB'</pre>
<p>數字只有整數。<b>+ - *</b> 照常；<b>//</b> 是除完捨去小數，<b>%</b> 是餘數，<b>**</b> 是次方：</p>
<pre>7 // 2    # 3
7 % 2     # 1
2 ** 5    # 32</pre>
<p>字串用引號包起來。<b>+</b> 接起來，<b>*</b> 重複：</p>
<pre>'AB' + 'C'   # 'ABC'
'AB' * 3     # 'ABABAB'</pre>
<p>'\\n' 是換行：'A\\nB' 是兩行。</p>
<p>n += 1 是 n = n + 1 的簡寫，其他運算也一樣。# 後面是註解，不算錢。</p>` },
    en:{ title:'Numbers, strings, variables', body:`
<p><b>=</b> stores the value on the right under the name on the left:</p>
<pre>n = 3
s = 'AB'</pre>
<p>Numbers are whole numbers only. <b>+ - *</b> work as usual; <b>//</b> divides and drops the remainder, <b>%</b> is the remainder, <b>**</b> is a power:</p>
<pre>7 // 2    # 3
7 % 2     # 1
2 ** 5    # 32</pre>
<p>Strings go in quotes. <b>+</b> joins them and <b>*</b> repeats them:</p>
<pre>'AB' + 'C'   # 'ABC'
'AB' * 3     # 'ABABAB'</pre>
<p>'\\n' is a line break: 'A\\nB' is two lines.</p>
<p>n += 1 is short for n = n + 1, and the same works for the other operators. Anything after # is a comment and costs nothing.</p>` } },

  { id:'lists',
    zh:{ title:'list 和索引', body:`
<p>list 是一串值，用方括號寫：</p>
<pre>x = [5, 8, 2]
x[0]       # 5，從 0 開始數
x[-1]      # 2，負數從後面數
len(x)     # 3
x.append(7)   # 接到最後，x 變成 [5, 8, 2, 7]
x[1] = 0      # 改掉第二個</pre>
<p>字串也能用索引取一個字：'ABC'[2] 是 'C'。所以要把數字 0、1 換成字，寫 'AB'[b] 就好。</p>
<p>[0] * 4 是 [0, 0, 0, 0]，用來先準備好一個 list。</p>
<p>data 可以是字串，也可以是 list。list 裡放字（'A'）或數字；數字是 symbols 裡的編號，從 0 開始。</p>` },
    en:{ title:'Lists and indexing', body:`
<p>A list is a row of values in square brackets:</p>
<pre>x = [5, 8, 2]
x[0]       # 5, counting from 0
x[-1]      # 2, negatives count from the end
len(x)     # 3
x.append(7)   # add to the end: x is now [5, 8, 2, 7]
x[1] = 0      # replace the second item</pre>
<p>Indexing works on strings too: 'ABC'[2] is 'C'. So to turn the numbers 0 and 1 into letters, write 'AB'[b].</p>
<p>[0] * 4 is [0, 0, 0, 0], handy for setting up a list in advance.</p>
<p>data may be a string or a list. A list may hold characters ('A') or numbers; a number is a position in symbols, counting from 0.</p>` } },

  { id:'loops',
    zh:{ title:'重複和判斷', body:`
<p>縮排決定哪些行屬於迴圈或 if，一般用 4 個空白。</p>
<p><b>for</b> 走過一串東西；range(n) 是 0 到 n−1：</p>
<pre>data = []
for i in range(3):
    data.append('AB'[i % 2])
# data 是 ['A', 'B', 'A']</pre>
<p>for 也能走過字串，每圈拿到一個字。沒有 str()，要把數字寫成字就這樣：</p>
<pre>data = ''
for c in '123':
    data += 'BAY ' + c + '\\n'</pre>
<p><b>while</b> 在條件成立時一直做：</p>
<pre>while n > 0:
    n -= 1</pre>
<p><b>if</b> 判斷；elif、else 接在後面：</p>
<pre>if b == 1:
    data.append('A')
elif n < 3:
    data.append('B')
else:
    data.append('C')</pre>
<p>比較用 == != &lt; &gt; &lt;= &gt;=，再用 and、or、not 組合。break 跳出迴圈，continue 直接進下一圈。</p>` },
    en:{ title:'Repeating and choosing', body:`
<p>Indentation decides which lines belong to a loop or an if; four spaces is usual.</p>
<p><b>for</b> walks through a row of things; range(n) is 0 up to n−1:</p>
<pre>data = []
for i in range(3):
    data.append('AB'[i % 2])
# data is ['A', 'B', 'A']</pre>
<p>for also walks through a string, one character per round. There is no str(), so to write digits as text:</p>
<pre>data = ''
for c in '123':
    data += 'BAY ' + c + '\\n'</pre>
<p><b>while</b> repeats as long as a condition holds:</p>
<pre>while n > 0:
    n -= 1</pre>
<p><b>if</b> chooses; elif and else follow it:</p>
<pre>if b == 1:
    data.append('A')
elif n < 3:
    data.append('B')
else:
    data.append('C')</pre>
<p>Compare with == != &lt; &gt; &lt;= &gt;= and combine with and, or, not. break leaves a loop; continue skips to its next round.</p>` } },

  { id:'funcs',
    zh:{ title:'函式', body:`
<p>同一段做很多次，就包成函式。<b>def</b> 定義，<b>return</b> 交回結果：</p>
<pre>def twice(s):
    return s + s

data = twice('AB')   # 'ABAB'</pre>
<p>函式裡不能直接改外面的數字變數，但可以改外面 list 的內容。想記住「讀到第幾個」，就放在一格的 list 裡：</p>
<pre>p = [0]
def next():
    p[0] += 1
    return pack[p[0] - 1]</pre>` },
    en:{ title:'Functions', body:`
<p>When you do the same thing many times, wrap it in a function. <b>def</b> defines it and <b>return</b> hands back the result:</p>
<pre>def twice(s):
    return s + s

data = twice('AB')   # 'ABAB'</pre>
<p>A function can't reassign a number variable from outside, but it can change what is inside an outside list. To remember a position, keep it in a one-item list:</p>
<pre>p = [0]
def next():
    p[0] += 1
    return pack[p[0] - 1]</pre>` } },

  { id:'encoder',
    zh:{ title:'encoder', body:`
<p>手寫的 pack 一個字 8 bits（中文 24），要真的壓小，就讓 encoder 產生 0 和 1。</p>
<p>encoder 一開始有 <b>data</b>：每個字已經換成 symbols 裡的編號。結束時留下 <b>pack</b>：</p>
<pre>pack = []
for c in data:
    pack.append(c)</pre>
<p>pack 是數字的 list 時，每個數字都用「最大那個數要幾個 bits」來存：只有 0 和 1 就是每個 1 bit，最大是 3 就是每個 2 bits。decoder 拿到的也是同一個 list。</p>
<p>有好幾筆 data 時，encoder 的 data 是每一筆的 list，pack 也要給每一筆一份。最前面可以多一份共用的，每一筆讀到的是「共用的接上這一筆的」。</p>
<p>encoder 還拿得到 <b>program</b>：你寫的 decoder，是一段文字。可以在 encoder 裡改寫它，例如把算好的數字寫進去：</p>
<pre>program = 'n = ' + str(len(data)) + '\\n' + program</pre>
<p>encoder 跑完時的 program 才是真正拿去執行、算大小的 decoder，decoder 分頁會顯示它。str() 只有 encoder 能用。</p>` },
    en:{ title:'The encoder', body:`
<p>A hand-typed pack costs 8 bits per character (24 for a Chinese one). To really compress, let the encoder produce 0s and 1s.</p>
<p>The encoder starts with <b>data</b>, each character already turned into its position in symbols. It must leave <b>pack</b>:</p>
<pre>pack = []
for c in data:
    pack.append(c)</pre>
<p>When pack is a list of numbers, each number is stored with as many bits as the largest one needs: just 0s and 1s cost 1 bit each, and a largest value of 3 costs 2 bits each. The decoder gets the same list.</p>
<p>With several data sets, the encoder's data is a list of the sets, and pack needs one part per set. It may start with one extra shared part: each set reads the shared part followed by its own.</p>
<p>The encoder also gets <b>program</b>: your decoder, as text. The encoder can rewrite it, for example to write a number it worked out into the decoder:</p>
<pre>program = 'n = ' + str(len(data)) + '\\n' + program</pre>
<p>The program as it stands when the encoder ends is the decoder that actually runs and is paid for; the decoder tab shows it. Only the encoder can use str().</p>` } },

  { id:'lang',
    zh:{ title:'可以用的東西', body:`
<p>現成的函式：range、len、abs、min、max、int 不用錢；read、huffman、rice、gamma、copy 用到才算錢。</p>
<p>list 用 <b>.append</b> 加東西，這是唯一能用的「點」。</p>
<p>位元運算：&lt;&lt; &gt;&gt; &amp; | ^ ~。</p>
<p>也可以一次給好幾個名字：a, b = b, a。一行裡的選擇：x = 1 if b else 0。比較可以連著寫：0 &lt;= x &lt; 8。函式可以呼叫自己。</p>
<p>沒有的：小數和 /、切片 x[1:3]、字典、str()、print、pass、其他的「點」（.pop、.index…），名字也不能用底線開頭。</p>` },
    en:{ title:'What you can use', body:`
<p>Ready-made functions: range, len, abs, min, max and int are free; read, huffman, rice, gamma and copy are charged only when used.</p>
<p>Add to a list with <b>.append</b>; it is the only method there is.</p>
<p>Bit operations: &lt;&lt; &gt;&gt; &amp; | ^ ~.</p>
<p>You can assign several names at once: a, b = b, a. Choose inside a line: x = 1 if b else 0. Comparisons can be chained: 0 &lt;= x &lt; 8. Functions may call themselves.</p>
<p>Not available: decimals and /, slices like x[1:3], dictionaries, str(), print, pass, other methods (.pop, .index…), and names that start with an underscore.</p>` } },

  { id:'read', group:{ zh:'讀 bits 和函式', en:'Bits and functions' },
    zh:{ title:'讀 pack', body:`
<p>pack 是 0 和 1 的 list 時，用 <b>read(n)</b> 讀下 n 個 bits，當成一個數。每次呼叫都接著上次讀到的地方往後讀：</p>
<pre>n = read(10)        # 先讀長度
data = []
for i in range(n):
    data.append(read(5))</pre>
${FIG.bits('10111001', [[3, 'read(3) = 5'], [2, 'read(2) = 3']], true)}
<p>read 一開始就能用，但不是白送的：用到哪個現成的函式，就照它的標準實作收錢，只收一次；跑的步數也和你自己寫一份一樣。read 是 <b>164 bits</b>，實作就是這樣：</p>
<pre>p = [0]
def read(n):
    v = 0
    for i in range(n):
        v += v + pack[p[0]]
        p[0] += 1
    return v</pre>
<p>覺得太貴，可以自己寫一份更省的；自己 def 了 read，就用你的、不收這筆錢。</p>` },
    en:{ title:'Reading the pack', body:`
<p>When the pack is a list of 0s and 1s, <b>read(n)</b> reads the next n bits as one number. Each call carries on where the last one stopped:</p>
<pre>n = read(10)        # read the length first
data = []
for i in range(n):
    data.append(read(5))</pre>
${FIG.bits('10111001', [[3, 'read(3) = 5'], [2, 'read(2) = 3']], true)}
<p>read is available from the start, but it isn't free: each ready-made function you use is charged once at the size of its standard implementation, and it runs for as many steps as your own copy would. read costs <b>164 bits</b>; this is its implementation:</p>
<pre>p = [0]
def read(n):
    v = 0
    for i in range(n):
        v += v + pack[p[0]]
        p[0] += 1
    return v</pre>
<p>If that is too expensive, write a leaner one: once you def read yourself, yours is used and this charge goes away.</p>` } },

  { id:'lib-huffman', open:'2',
    zh:{ title:'函式：huffman', body:`
<p><b>huffman(c, s)</b> 讀一個 Huffman 碼，回傳符號的編號。碼表用 JPEG 的寫法：c[L] 是碼長 L 的符號有幾個（c[0] 不用），s 是依碼長排好的符號；同樣長的碼照 s 的順序從小排到大。</p>
<pre>c = [0, 1, 1, 2]      # 長 1 的 1 個、長 2 的 1 個、長 3 的 2 個
s = [0, 1, 2, 3]      # A=0  B=10  C=110  D=111
data = []
for i in range(read(10)):
    data.append(huffman(c, s))</pre>
${FIG.tree()}
<p>價錢 <b>272 bits</b>，用到時 read 也要算。實作：</p>
<pre>def huffman(c, s):
    v = 0
    k = 0
    for L in range(1, 66):
        v += v + read(1)
        if v &lt; c[L]:
            return s[k + v]
        v -= c[L]
        k += c[L]</pre>
<p>常用的給短碼，不是新想法：1830 年代設計電碼時，據說 Alfred Vail 去數印刷廠裡每個字母的鉛字有幾個，所以 E 是一個點，Q 是「— — · —」。一百多年後 Huffman 證明了怎麼分配才會最短。</p>` },
    en:{ title:'Function: huffman', body:`
<p><b>huffman(c, s)</b> reads one Huffman code and returns the symbol's index. The table is written the JPEG way: c[L] is how many symbols have code length L (c[0] is unused), and s lists the symbols in code-length order; codes of the same length go up in the order of s.</p>
<pre>c = [0, 1, 1, 2]      # one of length 1, one of length 2, two of length 3
s = [0, 1, 2, 3]      # A=0  B=10  C=110  D=111
data = []
for i in range(read(10)):
    data.append(huffman(c, s))</pre>
${FIG.tree()}
<p>Costs <b>272 bits</b>; read is charged too. Implementation:</p>
<pre>def huffman(c, s):
    v = 0
    k = 0
    for L in range(1, 66):
        v += v + read(1)
        if v &lt; c[L]:
            return s[k + v]
        v -= c[L]
        k += c[L]</pre>
<p>Short codes for common symbols is an old idea: designing the telegraph code in the 1830s, Alfred Vail is said to have counted the pieces of type for each letter in a print shop, which is why E is one dot and Q is dash dash dot dash. Over a century later, Huffman proved how to assign codes so the total is as short as possible.</p>` } },

  { id:'lib-rice', open:'2',
    zh:{ title:'函式：rice', body:`
<p><b>rice(k)</b> 讀一個 Rice 碼：先數有幾個 1（遇到 0 停），這是商 q；再讀 k 個 bits，這是餘數。回傳 q × 2<sup>k</sup> + 餘數。</p>
<pre>rice(2)   # pack 是 1 1 0 0 1 → 2×4 + 1 = 9</pre>
${FIG.bits('11001', [[3, '兩個 1 → q = 2'], [2, '01 = 1']])}
<p>價錢 <b>128 bits</b>，用到時 read 也要算。實作：</p>
<pre>def rice(k):
    q = 0
    while read(1):
        q += 1 &lt;&lt; k
    return q + read(k)</pre>` },
    en:{ title:'Function: rice', body:`
<p><b>rice(k)</b> reads one Rice code: count the 1s until a 0 (that is the quotient q), then read k bits (the remainder). It returns q × 2<sup>k</sup> + remainder.</p>
<pre>rice(2)   # pack 1 1 0 0 1 gives 2×4 + 1 = 9</pre>
${FIG.bits('11001', [[3, 'two 1s → q = 2'], [2, '01 = 1']])}
<p>Costs <b>128 bits</b>; read is charged too. Implementation:</p>
<pre>def rice(k):
    q = 0
    while read(1):
        q += 1 &lt;&lt; k
    return q + read(k)</pre>` } },

  { id:'lib-gamma', open:'2',
    zh:{ title:'函式：gamma', body:`
<p><b>gamma()</b> 讀一個 Elias gamma 碼：先數有幾個 0（遇到 1 停），假設是 z 個；那個 1 和後面 z 個 bits 合起來就是答案。最小是 1。</p>
<pre>gamma()   # pack 是 0 0 1 0 1 → 101 = 5</pre>
${FIG.bits('00101', [[2, '兩個 0 → z = 2'], [3, '101 = 5']])}
<p>價錢 <b>127 bits</b>，用到時 read 也要算。實作：</p>
<pre>def gamma():
    z = 0
    while not read(1):
        z += 1
    return (1 &lt;&lt; z) + read(z)</pre>` },
    en:{ title:'Function: gamma', body:`
<p><b>gamma()</b> reads one Elias gamma code: count the 0s until a 1 (say z of them); that 1 and the next z bits are the number. The smallest value is 1.</p>
<pre>gamma()   # pack 0 0 1 0 1 gives 101 = 5</pre>
${FIG.bits('00101', [[2, 'two 0s → z = 2'], [3, '101 = 5']])}
<p>Costs <b>127 bits</b>; read is charged too. Implementation:</p>
<pre>def gamma():
    z = 0
    while not read(1):
        z += 1
    return (1 &lt;&lt; z) + read(z)</pre>` } },

  { id:'lib-copy', open:'2',
    zh:{ title:'函式：copy', body:`
<p><b>copy(data, back, n)</b>：往回數 back 個，抄 n 個接到 data 後面。n 可以比 back 大，抄到的東西會接著被抄。data 要是 list。</p>
<pre>data = [0, 1]
copy(data, 2, 5)   # data 變成 [0, 1, 0, 1, 0, 1, 0]</pre>
${FIG.copy()}
<p>價錢 <b>107 bits</b>。實作：</p>
<pre>def copy(data, back, n):
    for i in range(n):
        data.append(data[-back])</pre>
<p>這是 1977 年 Abraham Lempel 和 Jacob Ziv 發表的想法，今天的 zip、gzip、PNG 用的還是它的後代。</p>` },
    en:{ title:'Function: copy', body:`
<p><b>copy(data, back, n)</b> goes back back items and copies n of them onto the end of data. n may be larger than back: what was just copied gets copied again. data must be a list.</p>
<pre>data = [0, 1]
copy(data, 2, 5)   # data becomes [0, 1, 0, 1, 0, 1, 0]</pre>
${FIG.copy()}
<p>Costs <b>107 bits</b>. Implementation:</p>
<pre>def copy(data, back, n):
    for i in range(n):
        data.append(data[-back])</pre>
<p>This is the idea Abraham Lempel and Jacob Ziv published in 1977. zip, gzip and PNG still use its descendants.</p>` } },

  { id:'image', open:'3', group:{ zh:'圖片和影片', en:'Pictures and video' },
    zh:{ title:'圖片題', body:`
<p><b>target</b> 是要還原的圖。下面那格點 <b>output</b> 看你還原的結果，點 <b>difference</b> 看哪裡不一樣，越亮差越多。指著一個像素會寫出它的數值。</p>
<p>decoder 讀 pack，最後留下 <b>img</b>：一串整數，一個像素接一個像素，由上到下、由左到右。img 可以是多層的 list（例如一列一個 list），判定時會攤平。</p>
<p>encoder 拿到的 <b>img</b> 是目標的像素值，結束時留下 pack。</p>
<p><b>format</b> 寫這一題的大小和格式：</p>
<pre>gray     每個像素 1 個值，0–255
RGB332   每個像素 1 個值：前 3 bits 紅、中間 3 bits 綠、最後 2 bits 藍
RGB      每個像素 3 個值，R,G,B,R,G,B…</pre>
<p>右邊 targets 下面的 <b>tolerance</b> 是容許多少誤差：<b>lossless</b> 要一模一樣；<b>psnr ≥ 32</b> 是整張圖的 PSNR 至少 32 dB；<b>maxerr ≤ 1</b> 是每個值最多差 1。</p>
<p>PSNR = 10·log₁₀(255² ÷ 誤差平方的平均)，越高越像，30 左右肉眼就很難看出差別。RGB332 比較時，紅綠藍各自先放大到 0–255。</p>` },
    en:{ title:'Picture levels', body:`
<p><b>target</b> is the picture to rebuild. In the box below, click <b>output</b> to see your result, or <b>difference</b> to see where it differs: the brighter, the bigger the error. Point at a pixel to see its values.</p>
<p>The decoder reads pack and must leave <b>img</b>: a list of integers, one pixel after another, top to bottom, left to right. img may be nested (say one list per row); it is flattened when judged.</p>
<p>The encoder gets <b>img</b>, the target's pixel values, and must leave pack.</p>
<p><b>format</b> gives this level's size and format:</p>
<pre>gray     1 value per pixel, 0–255
RGB332   1 value per pixel: top 3 bits red, middle 3 green, last 2 blue
RGB      3 values per pixel, R,G,B,R,G,B…</pre>
<p><b>tolerance</b>, on the right under targets, is how much error is allowed: <b>lossless</b> means identical; <b>psnr ≥ 32</b> means the whole picture's PSNR is at least 32 dB; <b>maxerr ≤ 1</b> means no value is off by more than 1.</p>
<p>PSNR = 10·log₁₀(255² ÷ mean squared error). Higher is closer; around 30 the eye can hardly tell. For RGB332, red, green and blue are each scaled to 0–255 before comparing.</p>` } },

  { id:'video', open:'4',
    zh:{ title:'影片題', body:`
<p>影片有好幾幀。上面的 ▶ 播放，‹ › 是上一幀、下一幀，數字是現在第幾幀和最後一幀，從 0 數。</p>
<p>decoder 留下的 img 是所有幀接起來：一幀接一幀，每一幀裡由上到下、由左到右。也可以一幀一個 list。</p>
<p>encoder 拿到的 img 是一幀一個 list：<b>img[t]</b> 是第 t 幀。</p>
<p>PSNR 和最大誤差是整段影片一起算。</p>` },
    en:{ title:'Video levels', body:`
<p>A video has several frames. ▶ plays it, ‹ › step back and forward, and the numbers are the current frame and the last one, counting from 0.</p>
<p>The decoder's img is all frames joined: one frame after another, each top to bottom, left to right. One list per frame is fine too.</p>
<p>The encoder's img has one list per frame: <b>img[t]</b> is frame t.</p>
<p>PSNR and max error are taken over the whole video.</p>` } },

  { id:'sound', open:'5', group:{ zh:'聲音', en:'Sound' },
    zh:{ title:'聲音題', body:`
<p>聲音是一串取樣：每秒 8,000 個，每個是 0–255 的整數，<b>128</b> 是安靜，離 128 越遠越大聲。</p>
<p>上面的 <b>▶ target</b>、<b>▶ output</b> 播放目標和你還原的聲音，再按一次停。波形上滾輪放大、拖曳左右移，點兩下看全部；播放只播畫面上的那一段。指著波形會寫出第幾個取樣（從 0 數）、第幾秒和數值。</p>
<p>decoder 讀 pack，最後留下 <b>snd</b>：一串整數，一個取樣接一個取樣。有好幾個聲道時，一個聲道接一個聲道，也可以一個聲道一個 list。</p>
<p>encoder 拿到的 <b>snd</b> 是目標的取樣；有好幾個聲道時，<b>snd[c]</b> 是第 c 個聲道。</p>
<p>右邊的 <b>wave</b>、<b>spectrum</b>、<b>Hz</b> 切換波形、頻譜圖和頻率：頻譜圖橫軸是時間，縱軸是 0–4,000 Hz，越亮越大聲。<b>Hz</b> 是畫面上這段時間的平均頻譜，最大聲的幾個頻率會標出 Hz 和音名；先放大到一個音再看，就是那個音的頻譜。再按一次 <b>Hz</b> 切換對數和線性的頻率軸（線性的看泛音比較清楚：f、2f、3f… 一樣寬）。−40 dB 那條線以下的頻率不算分。</p>
<p>有損的聲音題只看 lsd，右邊的 maxerr 只是參考；無損的（tolerance 是 0）每個取樣都要一模一樣。</p>
<p>有損的聲音題用頻率判（tolerance 寫成 <b>lsd ≤ 2 dB</b> 這樣）：每 512 個取樣切一段、往後 256 個再切一段，乘一個兩頭小中間大的窗，做傅立葉，比兩邊每個頻率的大小差幾 dB（只比聽得到的頻率：比目標最大聲的那格小 40 dB 以內），一段取均方根，再對所有段平均。只比大小、不比相位，所以波形長得不一樣也沒關係，聽起來一樣就好。0 Hz（整段往上或往下偏）不算。</p>` },
    en:{ title:'Sound levels', body:`
<p>Sound is a list of samples: 8,000 per second, each an integer 0–255. <b>128</b> is silence; the farther from 128, the louder.</p>
<p><b>▶ target</b> and <b>▶ output</b> at the top play the target and your result; press again to stop. On the waveform, scroll to zoom, drag to move, double-click to see it all; playback plays only what is on screen. Point at the waveform to see the sample number (from 0), the time and the values.</p>
<p>The decoder reads pack and must leave <b>snd</b>: a list of integers, one sample after another. With several channels, one channel after another, or one list per channel.</p>
<p>The encoder gets <b>snd</b>, the target's samples; with several channels, <b>snd[c]</b> is channel c.</p>
<p><b>wave</b>, <b>spectrum</b> and <b>Hz</b> switch between the waveform, the spectrogram and the frequencies: the spectrogram has time across, 0–4,000 Hz up, brighter is louder. <b>Hz</b> is the average spectrum of what is on screen, with the loudest frequencies marked in Hz and as notes; zoom into one note first to see that note. Press <b>Hz</b> again to switch between a log and a linear frequency axis (linear shows harmonics better: f, 2f, 3f… are evenly spaced). Frequencies below the −40 dB line do not count.</p>
<p>Lossy sound levels go by lsd only; maxerr on the right is just for reference. Lossless ones (tolerance 0) need every sample to match exactly.</p>
<p>Lossy sound levels are judged by frequency (tolerance reads like <b>lsd ≤ 2 dB</b>): cut the sound into pieces of 512 samples, a new piece every 256, multiply by a window that is small at both ends, take the Fourier transform, and compare how loud each frequency is on both sides, in dB (only frequencies you could hear: within 40 dB of the target's loudest). Take the root mean square per piece, then average over the pieces. Only loudness is compared, not phase, so the waveform may look different as long as it sounds the same. 0 Hz (the whole thing shifted up or down) does not count.</p>` } },

  { id:'lib-sin', open:'5',
    zh:{ title:'函式：sin', body:`
<p><b>sin(a)</b>：角度 a 一圈是 4096（1024 是直角），回傳 -32768 到 32768 的整數。cos(a) 就是 sin(a + 1024)。</p>
<pre>ph = 0
snd = []
for i in range(8000):
    ph += 440 * 4096 * 8192 // 8000   # 一秒 440 圈，多乘 8192 留小數
    snd.append(128 + (60 * sin(ph >> 13) >> 15))</pre>
<p>價錢 <b>517 bits</b>。表在第一次呼叫時用 sin(a+1) = 2cos(1)·sin(a) − sin(a−1) 一格一格算出來，只用整數，每台電腦算出來都一樣。實作：</p>
<pre>SIN = []
def sin(a):
    if not SIN:
        c = 1099510334147
        s0 = 0
        s1 = 1686629052
        for k in range(4096):
            SIN.append(s0 + (1 &lt;&lt; 24) &gt;&gt; 25)
            s2 = (2 * c * s1 &gt;&gt; 40) - s0
            s0 = s1
            s1 = s2
    return SIN[a % 4096]</pre>` },
    en:{ title:'Function: sin', body:`
<p><b>sin(a)</b>: angle a goes 4096 to a full turn (1024 is a right angle); returns an integer from -32768 to 32768. cos(a) is sin(a + 1024).</p>
<pre>ph = 0
snd = []
for i in range(8000):
    ph += 440 * 4096 * 8192 // 8000   # 440 turns a second, times 8192 to keep the fraction
    snd.append(128 + (60 * sin(ph >> 13) >> 15))</pre>
<p>Costs <b>517 bits</b>. The table is built on the first call, one entry at a time, from sin(a+1) = 2cos(1)·sin(a) − sin(a−1), with integers only, so every computer gets the same numbers. Implementation:</p>
<pre>SIN = []
def sin(a):
    if not SIN:
        c = 1099510334147
        s0 = 0
        s1 = 1686629052
        for k in range(4096):
            SIN.append(s0 + (1 &lt;&lt; 24) &gt;&gt; 25)
            s2 = (2 * c * s1 &gt;&gt; 40) - s0
            s0 = s1
            s1 = s2
    return SIN[a % 4096]</pre>` } },

  { id:'lib-fft', open:'5',
    zh:{ title:'函式：fft、ifft', body:`
<p><b>fft(x)</b>：x 是整數的 list，長度是 2 的次方（最多 4096）。回傳 [re, im]：第 k 個是頻率 k × 8000 ÷ len(x) Hz 的成分，大小是 √(re² + im²)。<b>ifft(re, im)</b> 反過來，回傳整數的取樣；fft 完直接 ifft 會回到原本的 x。</p>
<pre>f = fft(x)
re = f[0]
im = f[1]
# 只留最大聲的幾個頻率，其他改成 0，再 ifft 回來</pre>
<p>聲音會變，整段一起 fft 不好用。一般的做法（MP3 也是）是切成一段一段：每段 512 個取樣、每次往後 256 個，每段先乘上 sin(π(i + ½) ÷ 512) 再 fft；還原時 ifft 完再乘一次、疊起來。兩次窗相乘、隔半段疊起來剛好是 1，接縫就不見了。這裡的 sin 一圈是 4096，所以窗是 <b>sin(4 * i + 2)</b>（÷ 32768）。</p>
<p>fft 的結果前後對稱：第 k 個和第 n − k 個實部一樣、虛部相反。只存前半段的話，ifft 前要補回去：<b>re[n - k] = re[k]</b>、<b>im[n - k] = -im[k]</b>，不然還原出來不對。</p>
<p>價錢 fft <b>1720 bits</b>、ifft 再加 <b>419 bits</b>，都要加 sin。這是 1965 年 Cooley 和 Tukey 發表的做法（Gauss 1805 年就用過），把 n² 次乘法變成 n log n 次。實作：</p>
<pre>def fftcore(re, im, sg):
    n = len(re)
    j = 0
    for i in range(1, n):
        b = n &gt;&gt; 1
        while j &amp; b:
            j ^= b
            b &gt;&gt;= 1
        j ^= b
        if i &lt; j:
            t = re[i]
            re[i] = re[j]
            re[j] = t
            t = im[i]
            im[i] = im[j]
            im[j] = t
    m = 2
    while m &lt;= n:
        h = m &gt;&gt; 1
        for k in range(h):
            wr = sin(k * 4096 // m + 1024)
            wi = sg * sin(k * 4096 // m)
            for s in range(k, n, m):
                t = s + h
                xr = re[t] * wr - im[t] * wi + 16384 &gt;&gt; 15
                xi = re[t] * wi + im[t] * wr + 16384 &gt;&gt; 15
                re[t] = re[s] - xr
                im[t] = im[s] - xi
                re[s] += xr
                im[s] += xi
        m &lt;&lt;= 1
def fft(x):
    re = []
    for v in x:
        re.append(v &lt;&lt; 8)
    im = [0] * len(x)
    fftcore(re, im, -1)
    for i in range(len(x)):
        re[i] = re[i] + 128 &gt;&gt; 8
        im[i] = im[i] + 128 &gt;&gt; 8
    return [re, im]
def ifft(re, im):
    a = []
    b = []
    for i in range(len(re)):
        a.append(re[i] &lt;&lt; 8)
        b.append(im[i] &lt;&lt; 8)
    fftcore(a, b, 1)
    n = len(a) &lt;&lt; 8
    out = []
    for v in a:
        out.append((v + n // 2) // n)
    return out</pre>` },
    en:{ title:'Functions: fft, ifft', body:`
<p><b>fft(x)</b>: x is a list of integers whose length is a power of 2 (at most 4096). Returns [re, im]: item k is the part at frequency k × 8000 ÷ len(x) Hz, of size √(re² + im²). <b>ifft(re, im)</b> goes back and returns integer samples; fft then ifft gives x back exactly.</p>
<pre>f = fft(x)
re = f[0]
im = f[1]
# keep the loudest few frequencies, set the rest to 0, ifft back</pre>
<p>Sound changes, so one fft over the whole thing works poorly. The usual way (MP3 does it too) is to cut it into pieces: 512 samples each, a new piece every 256, multiply each by sin(π(i + ½) ÷ 512) before fft; to rebuild, ifft, multiply again, and add the pieces up. The two windows, overlapped by half a piece, add up to exactly 1, so the seams disappear. Here sin goes round once in 4096, so the window is <b>sin(4 * i + 2)</b> (÷ 32768).</p>
<p>An fft result is symmetric: item k and item n − k have the same real part and opposite imaginary parts. If you keep only the first half, put the other half back before ifft: <b>re[n - k] = re[k]</b>, <b>im[n - k] = -im[k]</b>, or the result comes out wrong.</p>
<p>Costs <b>1720 bits</b> for fft and <b>419 bits</b> more for ifft, plus sin for both. This is the method Cooley and Tukey published in 1965 (Gauss used it in 1805): n log n multiplications instead of n². Implementation:</p>
<pre>def fftcore(re, im, sg):
    n = len(re)
    j = 0
    for i in range(1, n):
        b = n &gt;&gt; 1
        while j &amp; b:
            j ^= b
            b &gt;&gt;= 1
        j ^= b
        if i &lt; j:
            t = re[i]
            re[i] = re[j]
            re[j] = t
            t = im[i]
            im[i] = im[j]
            im[j] = t
    m = 2
    while m &lt;= n:
        h = m &gt;&gt; 1
        for k in range(h):
            wr = sin(k * 4096 // m + 1024)
            wi = sg * sin(k * 4096 // m)
            for s in range(k, n, m):
                t = s + h
                xr = re[t] * wr - im[t] * wi + 16384 &gt;&gt; 15
                xi = re[t] * wi + im[t] * wr + 16384 &gt;&gt; 15
                re[t] = re[s] - xr
                im[t] = im[s] - xi
                re[s] += xr
                im[s] += xi
        m &lt;&lt;= 1
def fft(x):
    re = []
    for v in x:
        re.append(v &lt;&lt; 8)
    im = [0] * len(x)
    fftcore(re, im, -1)
    for i in range(len(x)):
        re[i] = re[i] + 128 &gt;&gt; 8
        im[i] = im[i] + 128 &gt;&gt; 8
    return [re, im]
def ifft(re, im):
    a = []
    b = []
    for i in range(len(re)):
        a.append(re[i] &lt;&lt; 8)
        b.append(im[i] &lt;&lt; 8)
    fftcore(a, b, 1)
    n = len(a) &lt;&lt; 8
    out = []
    for v in a:
        out.append((v + n // 2) // n)
    return out</pre>` } },
];
