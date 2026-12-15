# 2-20 船長的資料夾：船長這兩年自己整理的信天翁號資料，交給調查小組。每一份都有封面（檔名的大字）、
# 信天翁號每天送回的資料量、船長的筆記、信天翁號日誌的索引（關鍵字和出現在第幾天）、失聯前的線路紀錄（每秒一格，E 是收壞的一格）。
# 五種資料各有各的壓法，這題教的是看出每一段是哪一種。
import random
F = {
 'R': ["####.", "#...#", "#...#", "####.", "#.#..", "#..#.", "#...#"],
 'U': ["#...#"] * 6 + [".###."],
 'N': ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"],
 'L': ["#...."] * 6 + ["#####"],
 'E': ["#####", "#....", "#....", "####.", "#....", "#....", "#####"],
 'G': [".###.", "#...#", "#....", "#.###", "#...#", "#...#", ".###."],
 'T': ["#####"] + ["..#.."] * 6,
 'H': ["#...#"] * 3 + ["#####"] + ["#...#"] * 3,
 'O': [".###.", "#...#", "#...#", "#...#", "#...#", "#...#", ".###."],
 'A': [".###.", "#...#", "#...#", "#####", "#...#", "#...#", "#...#"],
 'I': ["#####"] + ["..#.."] * 5 + ["#####"],
 'V': ["#...#"] * 4 + [".#.#.", ".#.#.", "..#.."],
}
def banner(word, sx=3, sy=2, pad=3):
    line = [''] * 7
    for ch in word:
        for r in range(7): line[r] += F[ch][r] + '.'
    width = len(line[0]) * sx + 2 * pad
    rows = [' ' * width] * sy
    for y in range(7 * sy):
        row = ''.join(c * sx for c in line[y // sy]).replace('.', ' ')
        rows.append(' ' * pad + row + ' ' * pad)
    rows += [' ' * width] * sy
    return '\n'.join(rows) + '\n'
PROSE = [
 'The official report, four pages. A fold across the date on the first page. I held it up to the light and there was the date again, in my own hand, on the back. Page two: the name of the receiving station. Pages three and four are a list of the people who got a copy. My name is at the bottom. I had forgotten that.',
 'Albatross, year four. Printed another copy. I cannot find the first one. Coffee on the corner of this one already. Day 36, coffee. Day 66, coffee. Day 90, coffee. I meant to ask Tom who hid the coffee beans behind the spare filters. I still think it was Ana. He always said he could tell by the smell who had been on watch before him.',
 'The letter from Tom, day 1236. A strange noise on Tuesday. Next letter, day 1301. Manual restart. I had put the two letters in different drawers. The first was with the bills. The second was still in the envelope, folded so the line about the night watch was on the outside.',
 'Day 28, garden. Day 64, garden. I have a picture of the back row somewhere. White flowers and the end of a thumb over the lens. On the back, in blue ink: the other row too. I used to keep it under the glass on my desk.',
 'Link log excerpt. I took the headphones off to answer the door and left them on the chair. When I came back I could hear a little of it from the hall. I sat on the floor with my back against the door and let it play to the end. That pause is still there. I tried again from the hall today. I could hear nothing now.',
 'Day 39. Headache. I had written 93 in the margin. Day 59, the same word. Day 73. Day 97. The pencil went through the paper here. I put a clean sheet under it so I could see what I had written on the other side. What was on the other side? A list for the grocer. Bread, milk, a tin of pea soup and a new pencil.',
 'My shift is over. I still have my headphones on. The man who took over brought me a cup of coffee and left it on the chart. I moved it to the sill. There is a ring on the chart now, wide enough to go round the little dot that marks the Earth. Channel one. Same time tomorrow.',
]
TERMS = """airlock,alarm,antenna,battery,birthday,blanket,bread,cable,captain,coffee,cold,dark,dinner,doctor,dream,engine,fan,filter,fuel,garden,generator,greenhouse,hatch,headache,heater,home,lamp,letter,lettuce,link,medicine,meeting,music,noise,orbit,oxygen,packet,panel,pepper,pump,radio,reactor,repair,shift,signal,sleep,solar,soup,spare,storm,sun,potato,telescope,tired,tofu,turn,valve,water,window,wrench""".split(',')
# (word, seed, prose paragraphs, numbers, terms, sparse length)
CFG = [('LOG', 31, [0, 1], 30, 10, 320), ('AIR', 32, [2, 3, 4], 30, 10, 320), ('NAV', 33, [5, 6], 30, 10, 320)]
def parts():
    out = []
    for word, seed, ps, nn, nt, ns in CFG:
        r = random.Random(seed)
        nums = [str(int(10 ** r.uniform(2, 5))) for _ in range(nn)]
        idx = []
        for t in sorted(r.sample(TERMS, nt)):
            k = r.choice([2, 2, 3, 3, 4, 5, 6, 8, 10]); p = r.randint(1, 60); pg = [p]
            while len(pg) < k:
                p += 1 + int(r.expovariate(1 / 30))
                if p > 480: break
                pg.append(p)
            idx.append((t.capitalize(), pg))
        srv = ''.join('E' if r.random() < 0.02 else '.' for _ in range(ns))
        out.append(dict(word=word, ban=banner(word), nums=nums, txt='\n\n'.join(PROSE[i] for i in ps), idx=idx, srv=srv))
    return out
def text(p):
    return (p['ban'] + '\n'.join(p['nums']) + '\n' + p['txt'] + '\n' +
            '\n'.join(w + ' ' + ', '.join(map(str, pg)) for w, pg in p['idx']) + '\n' + p['srv'] + '\n')
def cases(): return [text(p) for p in parts()]
SYM = sorted(set(''.join(cases())))
