# 第六章「往外」的文字。全部是 ASCII（符號表 = 換行 + 可印出的 ASCII），英文，和第一、二章的資料一樣是船上的通訊。
# HEARD：太陽焦線上那個節點聽過的東西（一百年從地球漏出去的廣播、網路自己的基礎教材、它轉送過的信天翁號信標）。
#        relay(前文) 的狀態就是從這份算出來的；遊戲裡從來不整份給玩家看，只在 6-3 列出大小。
# ENCYCLOPEDIA：鴻雁號船上的百科（挑戰題「百科」的資料；6-2 送進網路的條目也出自這裡）。

import os
_B = ''.join(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'arecibo.txt')).read().split())   # 1974 年阿雷西博天文台送出的 1679 個脈衝（OEIS A248747），1 是有、0 是沒有
assert len(_B) == 1679 == 23 * 73
ARECIBO = '\n'.join(_B[i:i + 23].replace('1', '#').replace('0', ' ') for i in range(0, 1679, 23))   # 23 欄 × 73 列

# 網路自己的流量（外星的）：#R 路由（來源、目的、序號、內容），#Q 引用更早的訊息（一來一回 8.7 年），#A 很舊的存檔。
# 節點 01–0E 加上太陽焦線那一個（7F），十幾個。
ALIEN = '''#R 0E 7F 00 01 ?PROG
#R 7F 0E 00 01 =PROG
#R 01 7F 3A 2C > |:.|::|.:||:.|
#R 7F 0B 3A 2D > |:.|::|.:||:.|
#R 0B 7F 3A 2E =
#Q 0C 7F 4C1 <4C0 +8.7Y |::.|.::|
#Q 7F 0C 4C2 <4C1 +8.7Y |.::|::.|
#A 7F T-4812Y |.|..|...|.....|.......|
#A 7F T-1209Y |:|::|:::|
'''

PRIMES = ' '.join(str(n) for n in range(2, 300) if all(n % d for d in range(2, int(n ** .5) + 1)))

HEARD = '''. .. ... .... ..... ...... ....... ........ ......... ..........
1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20
''' + PRIMES + '''
1420405751
1420405751
''' + ALIEN + ALIEN + '#A 7F 1679\n' + ARECIBO + '\n' + '''This is London calling. Here is the news.
This is London calling. Here is the weather.
At the tone the time will be twelve hours exactly.
At the tone the time will be twelve hours and one minute.
CQ CQ CQ DE W1AW W1AW K
CQ CQ CQ DE JA1 JA1 K
The weather tomorrow is fine and dry. The weather tomorrow is fine and warm.
The weather in the north is fine. The weather in the south is rain.
And now the weather. And now the news. And now the music.
Good morning, children. Today we learn the planets.
Mercury is the first planet. Venus is the second planet. Earth is the third planet.
Mars is the fourth planet. Jupiter is the fifth planet. Saturn is the sixth planet.
Uranus is the seventh planet. Neptune is the eighth planet.
Jupiter is the largest planet. Mercury is the smallest planet.
The Moon goes around the Earth. The Earth goes around the Sun.
Very good, children. Say it again with me.
Jupiter is the largest planet. Jupiter is the largest planet.
Houston, Tranquility Base here. The Eagle has landed.
That's one small step for man, one giant leap for mankind.
Twinkle, twinkle, little star, how I wonder what you are.
Up above the world so high, like a diamond in the sky.
Ladies and gentlemen, the final score is two to one.
The final score is three to nothing. What a game.
Seven three one nine. Seven three one nine. Four four zero two. End of message.
Calling all stations. Calling all stations. This is a test.
This is only a test. Had this been a real emergency, you would have been told.
Here is the news. Prices went up again. The bridge is closed.
Here is the news. The launch was a success. The crew is well.
Here is the news. The first crewed ship has left for the outer planets. The ship is called Albatross.
Here is the news. Contact with Albatross has been lost. Communication failure, under investigation.
Here is the news. The second ship, Anser, has left Earth. Eight crew on board.
Thank you for listening. Good night.
Happy birthday to you. Happy birthday, dear Stella.
I love you. Come home soon. I love you too.
Dear Henry, the garden is fine. The children are well.
ALBATROSS BEACON . - - . - . - - . . - - . - . - - .
ALBATROSS BEACON . - - . - . - - . . - - . - . - - .
ANSER STATUS MET 11y 198d
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
ANSER STATUS MET 11y 199d
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
ANSER STATUS MET 11y 200d
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
ANSER STATUS MET 11y 201d
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
ANSER STATUS MET 11y 202d
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
ANSER STATUS MET 11y 203d
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
NNNNNNNNNN
All systems normal.
'''

ENCYCLOPEDIA = '''ANSER SHIP ENCYCLOPEDIA, SMALL EDITION

SUN
The star at the centre of the solar system. It holds more than 99 percent of the mass of the system. Its light takes about 8 minutes to reach the Earth.

MERCURY
The first planet from the Sun and the smallest planet. A year on Mercury is 88 days.

VENUS
The second planet from the Sun. Its thick clouds trap heat, and it is the hottest planet.

EARTH
The third planet from the Sun. The only planet known to have life. It has one moon.

MOON
The only natural satellite of the Earth. It is about 384,400 km away.

MARS
The fourth planet from the Sun. It is red because of iron in its dust. It has two small moons, Phobos and Deimos.

ASTEROID BELT
A ring of rock and metal between Mars and Jupiter. Most of it is empty space.

JUPITER
The fifth planet from the Sun and the largest planet. It has more than 90 moons. The four largest are Io, Europa, Ganymede and Callisto.

EUROPA
A moon of Jupiter. Under its ice there is an ocean of salt water.

SATURN
The sixth planet from the Sun. Its rings are made of ice and rock.

URANUS
The seventh planet from the Sun. It rolls on its side.

NEPTUNE
The eighth planet from the Sun. It has the fastest winds in the solar system.

PLUTO
A dwarf planet beyond Neptune. It was called the ninth planet from 1930 to 2006.

KUIPER BELT
A ring of icy bodies beyond Neptune. Pluto is one of them.

HELIOPAUSE
The edge of the wind from the Sun, about 120 AU away. Beyond it is the space between the stars.

ASTRONOMICAL UNIT
The mean distance from the Earth to the Sun, about 150 million km. Written AU.

LIGHT YEAR
The distance light travels in one year, about 63,000 AU.

ALPHA CENTAURI
The nearest star system to the Sun, about 4.4 light years away. Light takes 8.7 years to go there and back.

GRAVITATIONAL LENS
A heavy body bends light that passes near it. Seen from far enough away, the Sun works as a lens. Its focus begins about 550 AU from the Sun, on the side opposite the star being watched.

HYDROGEN LINE
Radio light from cold hydrogen at 1420405751 Hz. It is the same everywhere in the universe.

PRIME NUMBER
A whole number greater than 1 that has no divisors but 1 and itself. 2, 3, 5, 7, 11, 13.

ARECIBO MESSAGE
A radio message sent from Earth in 1974. It is 1679 bits long. 1679 is 23 times 73, two primes, so it can be drawn as a picture.

INFORMATION
What a message tells you that you did not already know. It is measured in bits.

ENTROPY
The fewest bits a message can be written in, on average, if you know how its symbols are chosen.

COMPRESSION
Writing a message in fewer bits. A program that guesses the next symbol well can write the message in very few bits.

ARITHMETIC CODING
A way to write a message so that each symbol costs as many bits as it surprises the reader. A symbol that was easy to guess costs almost nothing.

IO
A moon of Jupiter. It has more volcanoes than any other body in the solar system.

GANYMEDE
A moon of Jupiter and the largest moon in the solar system. It is larger than the planet Mercury.

CALLISTO
A moon of Jupiter. Its old surface is covered with craters.

TITAN
A moon of Saturn and the second largest moon in the solar system. It has a thick air and lakes of methane.

ENCELADUS
A small moon of Saturn. Water shoots out of cracks near its south pole.

TRITON
The largest moon of Neptune. It goes around Neptune the wrong way.

CERES
A dwarf planet in the asteroid belt and the largest body in it.

PSYCHE
An asteroid in the asteroid belt. It may be made mostly of metal.

COMET
A small body of ice and dust. Near the Sun its ice turns to gas and it grows a tail.

OORT CLOUD
A cloud of icy bodies far beyond the Kuiper Belt. It may reach a quarter of the way to the nearest star.

PLANET NINE
A planet that some think lies far beyond Neptune. It has not been seen. Its pull may explain the orbits of some distant bodies.

PULSAR
A small dead star that turns very fast and sends a beam of radio light. Its ticks are as steady as a clock, so ships can use pulsars to find their way.

SOLAR WIND
A stream of charged particles that flows out from the Sun in every direction.

GRAVITY
The pull between all things that have mass. It keeps the planets going around the Sun.

ORBIT
The path of one body around another.

OBERTH EFFECT
A burn made at high speed, close to a heavy body, gives a ship more speed than the same burn made far away.

SPEED OF LIGHT
About 300,000 km in one second. Nothing goes faster. A radio message travels at the speed of light.

RADIO
Light with long waves. Ships talk to Earth by radio. The farther the ship, the weaker the signal, and the fewer bits it can send each second.

BIT
The smallest piece of information: a yes or a no, a 1 or a 0.

CODE
A rule for writing symbols as bits. A good code gives short words to common symbols and long words to rare ones.

HUFFMAN CODE
A code that gives every symbol a whole number of bits. It is the best such code when you know how often each symbol appears.

LEMPEL-ZIV
A way to compress a message by pointing back to something already written: go back so far, copy so much.

PREDICTION
A guess about what comes next. A program that predicts well can compress well, and a program that compresses well can predict well.

NUCLEAR REACTOR
A machine that makes heat by splitting atoms. Far from the Sun, where solar panels give too little power, a ship needs a reactor.

SOLAR PANEL
A panel that turns sunlight into electric power. At Jupiter it gives about one twenty-seventh of the power it gives at Earth.

GREENHOUSE
A room where plants grow under lamps. On a long voyage it gives food, water and air.

POTATO
A plant grown for the food it stores under the ground. It grows well in a greenhouse and gives much food for little space.

DEEP SPACE NETWORK
Large radio dishes on Earth that listen to far away ships.

VOYAGER 1
A probe launched in 1977. It passed Jupiter and Saturn and then left the heliopause in 2012. It still sends a few bits to Earth each second.

PIONEER 10
A probe launched in 1972, the first to cross the asteroid belt and pass Jupiter. Its last signal reached Earth in 2003.

CLAUDE SHANNON
An engineer who in 1948 showed how to measure information in bits, and how few bits a message needs.

DAVID HUFFMAN
A student who in 1952 found the best way to give each symbol a whole number of bits.

ABRAHAM LEMPEL AND JACOB ZIV
Two engineers who in 1977 and 1978 showed how to compress a message by copying from what came before.

HUTTER PRIZE
A prize for compressing a large piece of an encyclopedia. Its idea is that to compress text well, a program must understand it.

KOLMOGOROV COMPLEXITY
The length of the shortest program that prints a given message. No program can find it for every message.

MORSE CODE
A code of short and long signals. The common letter E is one short signal; the rare letter Q is four.

SPUTNIK 1
The first satellite, launched in 1957. Its radio sent only beeps.

APOLLO 11
The first crewed landing on the Moon, in 1969.

INTERNATIONAL SPACE STATION
A station that went around the Earth about every 90 minutes. People lived on it for more than twenty years.

LIGHT DELAY
The time a radio message takes to arrive. From Mars it is a few minutes; from the edge of the solar system it is most of a day.

STAR
A ball of hot gas that makes its own light. The Sun is a star.

GALAXY
A great group of stars. The Sun is one of some hundred billion stars in the Milky Way.

COSMIC MICROWAVE BACKGROUND
Faint radio light left over from the early universe. It comes from every direction, and an antenna pointed at empty sky hears it as noise.

NOISE
A signal with no pattern. It cannot be compressed, because there is nothing in it to guess.

WATER
The most needed thing on a ship. Almost all of it is cleaned and used again.

AIR
On a ship, air is made from water and cleaned by machines and plants.

ALBATROSS
The first crewed ship to the outer solar system. It left Earth two years before Anser. Contact lost. Communication failure, under investigation.

ANSER
The second crewed ship to the outer solar system. Eight crew.
'''
